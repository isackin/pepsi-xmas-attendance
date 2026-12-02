import { randomUUID } from "node:crypto";
import { getSheet, withSheetsRetry } from "@/lib/sheets/client";
import {
  invalidateCache,
  peekRemembered,
  remember,
  setRemembered,
} from "@/lib/sheets/cache";
import {
  EMPLOYEE_HEADERS,
  type AttendanceStatus,
  type CheckInVia,
  type Employee,
} from "@/lib/sheets/types";
import { slugifyName } from "@/lib/slug";

const EMPLOYEES_CACHE_KEY = "employees:list";
const EMPLOYEES_TTL_MS = 120_000;

function normalizeStatus(value: unknown): AttendanceStatus {
  const status = String(value ?? "").trim().toLowerCase();
  if (status === "present") return "Present";
  if (status === "absent") return "Absent";
  return "";
}

function normalizeVia(value: unknown): CheckInVia {
  const via = String(value ?? "").trim();
  if (via === "admin_scan" || via === "public_link") return via;
  return "";
}

function mapEmployee(row: {
  rowNumber: number;
  get: (key: string) => unknown;
}): Employee {
  const fullName = String(row.get("fullName") ?? "").trim();
  const slug =
    String(row.get("slug") ?? "").trim() || slugifyName(fullName);

  return {
    rowNumber: row.rowNumber,
    id: String(row.get("id") ?? "").trim(),
    fullName,
    slug,
    status: normalizeStatus(row.get("status")),
    checkedInAt: String(row.get("checkedInAt") ?? "").trim(),
    checkedInVia: normalizeVia(row.get("checkedInVia")),
    notes: String(row.get("notes") ?? "").trim(),
  };
}

function toRowValues(employee: Omit<Employee, "rowNumber">) {
  return {
    id: employee.id,
    fullName: employee.fullName,
    slug: employee.slug,
    status: employee.status,
    checkedInAt: employee.checkedInAt,
    checkedInVia: employee.checkedInVia,
    notes: employee.notes,
  };
}

async function employeesSheet() {
  return getSheet("Employees", EMPLOYEE_HEADERS, 0);
}

async function readEmployeesFresh(): Promise<Employee[]> {
  const sheet = await employeesSheet();
  const rows = await withSheetsRetry(() => sheet.getRows());
  return rows
    .map((row) => mapEmployee(row))
    .filter((employee) => employee.id || employee.fullName);
}

export function invalidateEmployeesCache() {
  invalidateCache([EMPLOYEES_CACHE_KEY]);
}

export async function listEmployees(
  options?: { fresh?: boolean },
): Promise<Employee[]> {
  if (options?.fresh) {
    const employees = await readEmployeesFresh();
    invalidateCache([EMPLOYEES_CACHE_KEY]);
    await remember(EMPLOYEES_CACHE_KEY, EMPLOYEES_TTL_MS, async () => employees);
    return employees;
  }

  return remember(EMPLOYEES_CACHE_KEY, EMPLOYEES_TTL_MS, readEmployeesFresh);
}

export async function getEmployeeBySlug(
  slug: string,
): Promise<Employee | null> {
  const target = slug.trim().toLowerCase();
  const employees = await listEmployees();
  return employees.find((employee) => employee.slug === target) ?? null;
}

export async function getEmployeeById(id: string): Promise<Employee | null> {
  const target = id.trim();
  const employees = await listEmployees();
  return employees.find((employee) => employee.id === target) ?? null;
}

export async function addEmployee(fullName: string): Promise<void> {
  const identifier = randomUUID();
  const nameSlug = slugifyName(fullName).slice(0, 60).replace(/-+$/, "");
  const employee = {
    id: `emp_${identifier}`,
    fullName,
    slug: `${nameSlug || "employee"}-${identifier}`,
    status: "",
    checkedInAt: "",
    checkedInVia: "",
    notes: "",
  } satisfies Omit<Employee, "rowNumber">;
  const sheet = await employeesSheet();

  try {
    await sheet.addRow(toRowValues(employee), { raw: true, insert: true });
  } catch (error) {
    // An append may have reached Sheets even if the response was lost.
    const rows = await readEmployeesFresh();
    if (!rows.some((row) => row.id === employee.id)) throw error;
  }

  invalidateEmployeesCache();
}

function matchesEmployee(
  employee: Employee,
  options: { slug?: string; id?: string },
) {
  if (options.id && employee.id === options.id) return true;
  if (options.slug && employee.slug === options.slug.trim().toLowerCase()) {
    return true;
  }
  return false;
}

function patchEmployeesCache(updated: Employee) {
  const cached = peekRemembered<Employee[]>(EMPLOYEES_CACHE_KEY);
  if (!cached) {
    invalidateEmployeesCache();
    return;
  }
  setRemembered(
    EMPLOYEES_CACHE_KEY,
    cached.map((employee) =>
      employee.id === updated.id || employee.slug === updated.slug
        ? updated
        : employee,
    ),
    EMPLOYEES_TTL_MS,
  );
}

export async function markEmployeePresent(options: {
  slug?: string;
  id?: string;
  via: Exclude<CheckInVia, "">;
  checkedInAt: string;
}): Promise<{ employee: Employee; alreadyPresent: boolean }> {
  // Fast path: warm cache avoids a full sheet read for duplicates.
  const cached = peekRemembered<Employee[]>(EMPLOYEES_CACHE_KEY);
  const cachedMatch = cached?.find((employee) =>
    matchesEmployee(employee, options),
  );
  if (cachedMatch?.status === "Present") {
    return { employee: cachedMatch, alreadyPresent: true };
  }

  const sheet = await employeesSheet();
  let row = null as Awaited<ReturnType<typeof sheet.getRows>>[number] | null;

  if (cachedMatch?.rowNumber) {
    const rows = await withSheetsRetry(
      () => sheet.getRows({ offset: cachedMatch.rowNumber - 2, limit: 1 }),
      2,
    );
    row = rows[0] ?? null;
  }

  if (!row) {
    const rows = await withSheetsRetry(() => sheet.getRows(), 2);
    row =
      rows.find((candidate) =>
        matchesEmployee(mapEmployee(candidate), options),
      ) ?? null;

    if (rows.length > 0) {
      setRemembered(
        EMPLOYEES_CACHE_KEY,
        rows
          .map((item) => mapEmployee(item))
          .filter((employee) => employee.id || employee.fullName),
        EMPLOYEES_TTL_MS,
      );
    }
  }

  if (!row) {
    throw new Error("Employee not found");
  }

  const current = mapEmployee(row);
  if (current.status === "Present") {
    patchEmployeesCache(current);
    return { employee: current, alreadyPresent: true };
  }

  row.set("status", "Present");
  row.set("checkedInAt", options.checkedInAt);
  row.set("checkedInVia", options.via);
  await withSheetsRetry(() => row.save(), 2);

  const updated = mapEmployee(row);
  patchEmployeesCache(updated);
  return { employee: updated, alreadyPresent: false };
}

export async function resetAllEmployees(): Promise<number> {
  const sheet = await employeesSheet();
  const rows = await withSheetsRetry(() => sheet.getRows());
  const next = rows
    .map((row) => mapEmployee(row))
    .filter((employee) => employee.id || employee.fullName)
    .map((employee) =>
      toRowValues({
        ...employee,
        status: "",
        checkedInAt: "",
        checkedInVia: "",
      }),
    );

  await withSheetsRetry(() => sheet.clearRows());
  if (next.length > 0) {
    await withSheetsRetry(() => sheet.addRows(next));
  }

  invalidateEmployeesCache();
  return next.length;
}

export async function finalizeUncheckedAsAbsent(): Promise<{
  employees: Employee[];
  markedAbsent: number;
}> {
  const sheet = await employeesSheet();
  const rows = await withSheetsRetry(() => sheet.getRows());
  let markedAbsent = 0;

  const next = rows
    .map((row) => mapEmployee(row))
    .filter((employee) => employee.id || employee.fullName)
    .map((employee) => {
      if (employee.status === "Present" || employee.status === "Absent") {
        return toRowValues(employee);
      }
      markedAbsent += 1;
      return toRowValues({
        ...employee,
        status: "Absent",
        checkedInAt: "",
        checkedInVia: "",
      });
    });

  await withSheetsRetry(() => sheet.clearRows());
  if (next.length > 0) {
    await withSheetsRetry(() => sheet.addRows(next));
  }

  const employees = next.map((employee, index) => ({
    ...employee,
    rowNumber: index + 2,
    status: employee.status as AttendanceStatus,
    checkedInVia: employee.checkedInVia as CheckInVia,
  }));

  invalidateEmployeesCache();
  await remember(EMPLOYEES_CACHE_KEY, EMPLOYEES_TTL_MS, async () => employees);

  return { employees, markedAbsent };
}

export async function replaceEmployees(
  employees: Array<Omit<Employee, "rowNumber">>,
): Promise<void> {
  const sheet = await employeesSheet();
  await withSheetsRetry(() => sheet.clearRows());
  if (employees.length > 0) {
    await withSheetsRetry(() =>
      sheet.addRows(employees.map((employee) => toRowValues(employee))),
    );
  }
  invalidateEmployeesCache();
}
