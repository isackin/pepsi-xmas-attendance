import Link from "next/link";
import { BrandMark } from "@/components/brand/BrandMark";
import { cn } from "@/lib/utils";

type AppHeaderProps = {
  className?: string;
  actionHref?: string;
  actionLabel?: string;
};

export function AppHeader({
  className,
  actionHref = "/login",
  actionLabel = "Admin",
}: AppHeaderProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-[#d7e0ee]/80 bg-white/80 safe-pt shadow-[0_8px_24px_-20px_rgba(0,75,147,0.45)] backdrop-blur-xl",
        className,
      )}
    >
      <div
        className="h-0.5 w-full bg-[linear-gradient(90deg,#005eef_0%,#004b93_55%,#e32934_100%)]"
        aria-hidden
      />
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="touch-target flex items-center gap-3">
          <BrandMark size="sm" />
          <span className="max-w-[14rem] truncate text-sm font-semibold tracking-wide text-[#0b1220] sm:max-w-none">
            PCPPI Christmas Party Attendance
          </span>
        </Link>
        {actionHref ? (
          <Link
            href={actionHref}
            className="touch-target inline-flex items-center justify-center rounded-md px-3 text-sm font-medium text-[#004b93] transition hover:bg-[#e8eef7]"
          >
            {actionLabel}
          </Link>
        ) : null}
      </div>
    </header>
  );
}
