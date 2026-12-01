import { Skeleton } from "@/components/ui/skeleton";

export default function CheckInLoading() {
  return (
    <div className="flex min-h-full flex-1 items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm space-y-6 rounded-3xl border border-white/10 bg-card/70 p-8">
        <Skeleton className="mx-auto size-24 rounded-full" />
        <Skeleton className="mx-auto h-4 w-28" />
        <Skeleton className="mx-auto h-8 w-48" />
        <Skeleton className="h-12 w-full rounded-full" />
      </div>
    </div>
  );
}
