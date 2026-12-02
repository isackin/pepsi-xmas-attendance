import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { PrintPassesView } from "@/components/admin/PrintPassesView";
import { getAppBaseUrl } from "@/lib/app-url";
import { requireAdminSession } from "@/lib/auth/session";
import { getEmployeeBySlug, listEmployees } from "@/lib/sheets/employees";
import type { Employee } from "@/lib/sheets/types";

export default async function AdminPrintPassesPage({
  searchParams,
}: {
  searchParams: Promise<{ employee?: string | string[] }>;
}) {
  await connection();

  const session = await requireAdminSession();
  if (!session) {
    redirect("/login");
  }

  const { employee: slug } = await searchParams;
  const singlePass = slug !== undefined;
  const retryUrl =
    typeof slug === "string"
      ? "/admin/print?" + new URLSearchParams({ employee: slug })
      : "/admin/print";

  let employees: Employee[];
  try {
    // Prefer cache first; a hard refresh from admin already warms the list.
    if (singlePass) {
      const employee = typeof slug === "string" && slug
        ? await getEmployeeBySlug(slug)
        : null;
      employees = employee ? [employee] : [];
    } else {
      employees = await listEmployees();
    }
  } catch {
    return (
      <div className="mx-auto flex min-h-full w-full max-w-lg flex-col items-center justify-center gap-4 px-4 py-16 text-center">
        <h1 className="text-xl font-semibold text-[#0b1220]">
          Couldn’t load guest list
        </h1>
        <p className="text-sm leading-6 text-[#5b6b86]">
          Google Sheets didn’t respond. Check your connection, confirm the sheet
          is shared with the service account, then try again.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Link
            href={retryUrl}
            className="inline-flex h-11 items-center justify-center rounded-md bg-[#005eef] px-4 text-sm font-medium text-white"
          >
            Retry
          </Link>
          <Link
            href="/admin"
            className="inline-flex h-11 items-center justify-center rounded-md border border-[#d7e0ee] bg-white px-4 text-sm font-medium text-[#0b1220]"
          >
            Back to admin
          </Link>
        </div>
      </div>
    );
  }

  return (
    <PrintPassesView
      key={retryUrl}
      employees={employees}
      appBaseUrl={getAppBaseUrl()}
      singlePass={singlePass}
    />
  );
}
