import Link from "next/link";
import { redirect } from "next/navigation";
import { AppHeader } from "@/components/brand/AppHeader";
import { QrScannerLazy } from "@/components/scan/QrScannerLazy";
import { requireAdminSession } from "@/lib/auth/session";
import { listEmployees } from "@/lib/sheets/employees";

export default async function AdminScanPage() {
  const session = await requireAdminSession();
  if (!session) {
    redirect("/login");
  }

  // Warm the employees cache so the first scan can skip a full sheet read.
  void listEmployees();

  return (
    <div className="flex min-h-full flex-1 flex-col text-[#0b1220] safe-pb">
      <AppHeader actionHref="/admin" actionLabel="Back" />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
        <div className="surface-raised brand-rail fade-up space-y-2 rounded-md p-4 text-center sm:p-5 sm:text-left">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#004b93] uppercase">
            Door scan
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-[#0b1220]">
            Scan guest QR
          </h1>
          <p className="text-sm text-[#5b6b86]">
            Signed in as {session.name || session.email}. Successful scans mark
            Present with an Asia/Manila timestamp.
          </p>
        </div>

        <QrScannerLazy />

        <div className="text-center">
          <Link
            href="/admin"
            className="touch-target inline-flex items-center justify-center text-sm font-medium text-[#004b93] hover:underline"
          >
            Back to employee list
          </Link>
        </div>
      </main>
    </div>
  );
}
