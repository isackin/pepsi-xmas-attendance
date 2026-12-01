import { getSheet, withSheetsRetry } from "@/lib/sheets/client";
import { invalidateCache, remember } from "@/lib/sheets/cache";
import { ADMIN_HEADERS, type Admin } from "@/lib/sheets/types";

const ADMINS_CACHE_KEY = "admins:list";
const ADMINS_TTL_MS = 60_000;

function mapAdmin(row: {
  rowNumber: number;
  get: (key: string) => unknown;
}): Admin {
  return {
    rowNumber: row.rowNumber,
    email: String(row.get("email") ?? "").trim().toLowerCase(),
    passwordHash: String(row.get("passwordHash") ?? "").trim(),
    name: String(row.get("name") ?? "").trim(),
    active: String(row.get("active") ?? "TRUE").trim().toUpperCase() !== "FALSE",
  };
}

async function adminsSheet() {
  return getSheet("Admins", ADMIN_HEADERS, 1);
}

async function readAdminsFresh(): Promise<Admin[]> {
  const sheet = await adminsSheet();
  const rows = await withSheetsRetry(() => sheet.getRows());
  return rows.map((row) => mapAdmin(row)).filter((admin) => admin.email);
}

export async function listAdmins(): Promise<Admin[]> {
  return remember(ADMINS_CACHE_KEY, ADMINS_TTL_MS, readAdminsFresh);
}

export async function findAdminByEmail(
  email: string,
): Promise<Admin | null> {
  const target = email.trim().toLowerCase();
  const admins = await listAdmins();
  return (
    admins.find((admin) => admin.email === target && admin.active) ?? null
  );
}

export async function replaceAdmins(
  admins: Array<Omit<Admin, "rowNumber">>,
): Promise<void> {
  const sheet = await adminsSheet();
  await withSheetsRetry(() => sheet.clearRows());
  if (admins.length > 0) {
    await withSheetsRetry(() =>
      sheet.addRows(
        admins.map((admin) => ({
          email: admin.email,
          passwordHash: admin.passwordHash,
          name: admin.name,
          active: admin.active ? "TRUE" : "FALSE",
        })),
      ),
    );
  }
  invalidateCache([ADMINS_CACHE_KEY]);
}
