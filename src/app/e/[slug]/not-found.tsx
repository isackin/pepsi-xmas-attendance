import Link from "next/link";
import { BrandMark } from "@/components/brand/BrandMark";

export default function EmployeeNotFound() {
  return (
    <div className="flex min-h-full flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <BrandMark size="md" />
      <h1 className="text-2xl font-semibold text-foreground">Guest not found</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        This guest pass is invalid or the guest was removed from the roster.
      </p>
      <Link
        href="/"
        className="inline-flex h-11 items-center justify-center rounded-md bg-pepsi-electric px-5 text-sm font-semibold text-white hover:bg-[#0046b8]"
      >
        Back home
      </Link>
    </div>
  );
}
