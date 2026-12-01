"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

const QrScanner = dynamic(
  () => import("@/components/scan/QrScanner").then((mod) => mod.QrScanner),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-4">
        <Skeleton className="aspect-video w-full rounded-3xl" />
        <Skeleton className="h-12 w-full rounded-full" />
      </div>
    ),
  }
);

export function QrScannerLazy() {
  return <QrScanner />;
}
