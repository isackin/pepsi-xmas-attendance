import { redirect } from "next/navigation";
import { logoutAction } from "@/app/actions/auth";
import { AddEmployeeDialog } from "@/components/admin/AddEmployeeDialog";
import { EmployeeTable } from "@/components/admin/EmployeeTable";
import { AppHeader } from "@/components/brand/AppHeader";
import { BrandMark } from "@/components/brand/BrandMark";
import { Button } from "@/components/ui/button";
import { getAppBaseUrl } from "@/lib/app-url";
import { requireAdminSession } from "@/lib/auth/session";
import { listEmployees } from "@/lib/sheets/employees";
import { getMeta } from "@/lib/sheets/meta";

export default async function AdminPage() {
  const session = await requireAdminSession();
  if (!session) {
    redirect("/login");
  }

  const [employees, meta] = await Promise.all([
    listEmployees(),
    getMeta(),
  ]);

  return (
    <div className="flex min-h-full flex-1 flex-col text-[#0b1220] safe-pb">
      <AppHeader actionHref="/" actionLabel="Home" />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
        <div className="surface-raised brand-rail fade-up flex flex-col gap-4 rounded-md p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-center gap-4">
            <BrandMark size="sm" />
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#004b93] uppercase">
                Admin
              </p>
              <h1 className="text-2xl font-semibold tracking-tight text-[#0b1220]">
                {meta.eventName}
              </h1>
              <p className="text-sm text-[#5b6b86]">
                Signed in as {session.name || session.email}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <AddEmployeeDialog />
            <form action={logoutAction}>
              <Button type="submit" variant="outline" size="lg">
                Log out
              </Button>
            </form>
          </div>
        </div>

        <EmployeeTable employees={employees} appBaseUrl={getAppBaseUrl()} />
      </main>
    </div>
  );
}
