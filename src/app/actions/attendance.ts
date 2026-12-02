"use server";

import { revalidatePath } from "next/cache";
import { markPresentDetailed } from "@/lib/attendance/mark-present";
import { requireAdminSession } from "@/lib/auth/session";
import { nowManilaIso } from "@/lib/datetime";
import {
  finalizeUncheckedAsAbsent,
  invalidateEmployeesCache,
  resetAllEmployees,
} from "@/lib/sheets/employees";
import { setMeta } from "@/lib/sheets/meta";
import type { Employee } from "@/lib/sheets/types";

export type ResetAttendanceState = {
  ok?: boolean;
  error?: string;
  updated?: number;
} | null;

export type FinalizeAttendanceState = {
  ok?: boolean;
  error?: string;
  markedAbsent?: number;
  eventName?: string;
  finalizedAt?: string;
  employees?: Employee[];
} | null;

export type MarkPresentActionResult = {
  ok?: boolean;
  error?: string;
  alreadyPresent?: boolean;
  employee?: Employee;
};

export async function resetAttendanceAction(): Promise<ResetAttendanceState> {
  const session = await requireAdminSession();
  if (!session) {
    return { error: "Please sign in again" };
  }

  try {
    const updated = await resetAllEmployees();
    await setMeta({ lastResetAt: nowManilaIso(), eventActive: true });
    revalidatePath("/admin");
    return { ok: true, updated };
  } catch {
    return { error: "Failed to reset attendance" };
  }
}

export async function refreshEmployeesAction() {
  const session = await requireAdminSession();
  if (!session) {
    return { error: "Please sign in again" as const };
  }

  invalidateEmployeesCache();
  revalidatePath("/admin");
  return { ok: true as const };
}

export async function finalizeAttendanceAction(): Promise<FinalizeAttendanceState> {
  const session = await requireAdminSession();
  if (!session) {
    return { error: "Please sign in again" };
  }

  try {
    const finalizedAt = nowManilaIso();
    const { employees, markedAbsent } = await finalizeUncheckedAsAbsent();
    const meta = await setMeta({ eventActive: false });
    revalidatePath("/admin");
    return {
      ok: true,
      markedAbsent,
      eventName: meta.eventName,
      finalizedAt,
      employees,
    };
  } catch {
    return { error: "Failed to finalize attendance" };
  }
}

export async function markPresentAdminScanAction(
  slug: string
): Promise<MarkPresentActionResult> {
  const session = await requireAdminSession();
  if (!session) {
    return { error: "Please sign in again" };
  }

  try {
    const result = await markPresentDetailed({
      slug,
      via: "admin_scan",
    });
    // Skip revalidatePath here — it adds latency on every scan.
    // Admin list reads the in-memory Sheets cache which we patch on write.
    return {
      ok: true,
      alreadyPresent: result.alreadyPresent,
      employee: result.employee,
    };
  } catch (error) {
    const message =
      error instanceof Error && error.message === "Employee not found"
        ? "Guest not found"
        : "Unable to mark present";
    return { error: message };
  }
}
