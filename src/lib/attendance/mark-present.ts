import { nowManilaIso } from "@/lib/datetime";
import { markEmployeePresent } from "@/lib/sheets/employees";
import type { CheckInVia, Employee } from "@/lib/sheets/types";

export type MarkPresentResult = {
  employee: Employee;
  alreadyPresent: boolean;
};

export async function markPresentDetailed(options: {
  slug?: string;
  id?: string;
  via: Exclude<CheckInVia, "">;
}): Promise<MarkPresentResult> {
  if (!options.id && !options.slug) {
    throw new Error("Employee not found");
  }

  return markEmployeePresent({
    slug: options.slug,
    id: options.id,
    via: options.via,
    checkedInAt: nowManilaIso(),
  });
}
