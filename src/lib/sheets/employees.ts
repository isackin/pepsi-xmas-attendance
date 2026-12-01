import { getSheet, withSheetsRetry } from "@/lib/sheets/client";
import { invalidateCache, remember } from "@/lib/sheets/cache";
import {
  EMPLOYEE_HEADERS,
  type AttendanceStatus,
  type CheckInVia,
  type Employee,
} from "@/lib/sheets/types";
import { slugifyName } from "@/lib/slug";

const EMPLOYEES_CACHE_KEY = "employees:list";
const EMPLOYEES_TTL_MS = 8_000;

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

export async function markEmployeePresent(options: {
  slug?: string;
  id?: string;
  via: Exclude<CheckInVia, "">;
  checkedInAt: string;
}): Promise<{ employee: Employee; alreadyPresent: boolean }> {
  const sheet = await employeesSheet();
  const rows = await withSheetsRetry(() => sheet.getRows());
  const row = rows.find((candidate) => {
    const employee = mapEmployee(candidate);
    if (options.id && employee.id === options.id) return true;
    if (options.slug && employee.slug === options.slug.toLowerCase()) {
      return true;
    }
    return false;
  });

  if (!row) {
    throw new Error("Employee not found");
  }

  const current = mapEmployee(row);
  if (current.status === "Present") {
    invalidateEmployeesCache();
    await remember(EMPLOYEES_CACHE_KEY, EMPLOYEES_TTL_MS, async () =>
      rows
        .map((item) => mapEmployee(item))
        .filter((employee) => employee.id || employee.fullName),
    );
    return { employee: current, alreadyPresent: true };
  }

  row.set("status", "Present");
  row.set("checkedInAt", options.checkedInAt);
  row.set("checkedInVia", options.via);
  await withSheetsRetry(() => row.save());

  invalidateEmployeesCache();
  return { employee: mapEmployee(row), alreadyPresent: false };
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
