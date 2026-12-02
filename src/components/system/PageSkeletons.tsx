import { Skeleton } from "@/components/ui/skeleton";

export function HeaderSkeleton({ withAction = true }: { withAction?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#d7e0ee]/80 bg-white/80 safe-pt">
      <div
        className="h-0.5 w-full bg-[linear-gradient(90deg,#005eef_0%,#004b93_55%,#e32934_100%)]"
        aria-hidden
      />
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-full" />
          <Skeleton className="h-4 w-40 sm:w-56" />
        </div>
        {withAction ? <Skeleton className="h-8 w-16 rounded-md" /> : null}
      </div>
    </header>
  );
}

export function HomePageSkeleton() {
  return (
    <div className="relative flex min-h-full flex-1 flex-col overflow-hidden bg-white text-[#0b1220]">
      <HeaderSkeleton />
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <div className="flex w-full max-w-lg flex-col items-center gap-7">
          <Skeleton className="size-36 rounded-full sm:size-40" />
          <div className="flex w-full flex-col items-center gap-3">
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-12 w-56 sm:w-72" />
            <Skeleton className="h-1 w-16 rounded-full" />
            <Skeleton className="h-16 w-full max-w-md" />
          </div>
          <Skeleton className="h-11 w-44 rounded-md" />
        </div>
      </main>
    </div>
  );
}

export function LoginPageSkeleton() {
  return (
    <div className="relative flex min-h-full flex-1 flex-col overflow-hidden bg-white text-[#0b1220]">
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-12">
        <div className="surface-raised brand-rail w-full max-w-sm space-y-8 rounded-md p-6 sm:p-8">
          <div className="flex flex-col items-center gap-4 text-center">
            <Skeleton className="size-24 rounded-full" />
            <Skeleton className="h-3 w-40" />
            <Skeleton className="h-8 w-36" />
            <Skeleton className="h-10 w-full" />
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <Skeleton className="h-4 w-14" />
              <Skeleton className="h-11 w-full rounded-md" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-11 w-full rounded-md" />
            </div>
            <Skeleton className="h-11 w-full rounded-md" />
          </div>
          <Skeleton className="mx-auto h-5 w-28" />
        </div>
      </main>
    </div>
  );
}

export function AdminPageSkeleton() {
  return (
    <div className="flex min-h-full flex-1 flex-col text-[#0b1220] safe-pb">
      <HeaderSkeleton />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
        <div className="surface-raised brand-rail flex flex-col gap-4 rounded-md p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-center gap-4">
            <Skeleton className="size-10 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-7 w-52" />
              <Skeleton className="h-4 w-40" />
            </div>
          </div>
          <Skeleton className="h-11 w-28 rounded-md" />
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="surface-raised rounded-md p-4">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="mt-3 h-8 w-12" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-12 items-center gap-2 sm:gap-3">
          <Skeleton className="col-span-10 h-11 rounded-md" />
          <Skeleton className="col-span-2 h-11 rounded-md" />
        </div>

        <div className="hidden flex-wrap gap-2 md:flex">
          <Skeleton className="h-9 w-24 rounded-md" />
          <Skeleton className="h-9 w-32 rounded-md" />
          <Skeleton className="h-9 w-24 rounded-md" />
          <Skeleton className="h-9 w-24 rounded-md" />
          <Skeleton className="h-9 w-36 rounded-md" />
        </div>

        <div className="surface-raised hidden overflow-hidden rounded-md md:block">
          <div className="border-b border-[#d7e0ee] bg-[#eef3fb] px-4 py-3">
            <div className="grid grid-cols-5 gap-3">
              {Array.from({ length: 5 }, (_, i) => (
                <Skeleton key={i} className="h-4 w-full" />
              ))}
            </div>
          </div>
          <div className="divide-y divide-[#d7e0ee]">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="grid grid-cols-5 gap-3 px-4 py-4">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-5 w-16 rounded-sm" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-20" />
                <div className="flex justify-end gap-2">
                  <Skeleton className="h-8 w-20 rounded-md" />
                  <Skeleton className="h-8 w-14 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3 md:hidden">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="surface-raised space-y-3 rounded-md p-4">
              <div className="flex items-start justify-between gap-3">
                <Skeleton className="h-5 w-36" />
                <Skeleton className="h-5 w-16 rounded-sm" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Skeleton className="h-11 w-full rounded-md" />
                <Skeleton className="h-11 w-full rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export function AdminScanPageSkeleton() {
  return (
    <div className="flex min-h-full flex-1 flex-col text-[#0b1220] safe-pb">
      <HeaderSkeleton />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
        <div className="surface-raised brand-rail space-y-2 rounded-md p-4 sm:p-5">
          <Skeleton className="mx-auto h-3 w-20 sm:mx-0" />
          <Skeleton className="mx-auto h-7 w-40 sm:mx-0" />
          <Skeleton className="mx-auto h-4 w-64 sm:mx-0" />
        </div>

        <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 lg:grid lg:max-w-5xl lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
          <Skeleton className="aspect-[3/4] w-full rounded-md sm:aspect-video lg:min-h-[420px] lg:aspect-auto" />
          <div className="space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-24 w-full rounded-md" />
            <Skeleton className="h-11 w-full rounded-md" />
          </div>
        </div>

        <Skeleton className="mx-auto h-5 w-40" />
      </main>
    </div>
  );
}

export function AdminPrintPageSkeleton() {
  return (
    <div className="min-h-full bg-[#eef3f9] text-[#0b1220]">
      <div className="sticky top-0 z-20 border-b border-[#d7e0ee] bg-white/95 px-4 py-3">
        <div className="mx-auto flex max-w-[210mm] flex-wrap items-center justify-between gap-3">
          <div className="space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-4 w-48" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-20 rounded-md" />
            <Skeleton className="h-10 w-28 rounded-md md:block" />
            <Skeleton className="hidden h-10 w-24 rounded-md md:block" />
          </div>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-10 md:hidden">
        <Skeleton className="mx-auto h-7 w-48" />
        <Skeleton className="mx-auto h-12 w-full" />
        <Skeleton className="h-24 w-full rounded-md" />
        <Skeleton className="h-12 w-full rounded-md" />
        <Skeleton className="h-12 w-full rounded-md" />
      </div>

      <div className="mx-auto hidden w-full max-w-[210mm] px-3 py-6 md:block sm:px-4">
        <div className="grid aspect-[210/297] w-full grid-cols-3 grid-rows-3 place-content-center place-items-center gap-2 bg-white p-4 shadow-[0_10px_28px_-18px_rgb(0_75_147_/_0.35)]">
          {Array.from({ length: 9 }, (_, i) => (
            <Skeleton
              key={i}
              className="h-[85.6mm] w-[53.98mm] max-h-full max-w-full rounded-[2mm]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function GuestPassPageSkeleton() {
  return (
    <div className="relative flex min-h-full flex-1 flex-col overflow-hidden bg-transparent text-[#0b1220] sm:bg-white">
      <main className="relative z-10 flex w-full flex-1 flex-col items-center justify-center px-0 py-10 sm:px-6 sm:py-12">
        <div className="w-full max-w-none space-y-6 bg-transparent p-5 text-center sm:surface-raised sm:max-w-sm sm:rounded-md sm:p-8">
          <Skeleton className="mx-auto size-36 rounded-full sm:size-40" />
          <div className="flex flex-col items-center gap-2">
            <Skeleton className="h-3 w-40" />
            <Skeleton className="h-8 w-52" />
            <Skeleton className="h-10 w-full max-w-xs" />
          </div>
          <Skeleton className="mx-auto size-[236px] rounded-md" />
          <Skeleton className="mx-auto h-3 w-64" />
        </div>
      </main>
    </div>
  );
}
