"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { PrintablePassCard } from "@/components/admin/PrintablePassCard";
import { Button } from "@/components/ui/button";
import { getEmployeeCheckInUrl } from "@/lib/app-url";
import type { Employee } from "@/lib/sheets/types";

type PrintPassesViewProps = {
  employees: Employee[];
  appBaseUrl: string;
};

/** A4 fits 3×3 portrait school IDs (2.125" × 3.375"). */
const PASSES_PER_PAGE = 9;

export function PrintPassesView({
  employees,
  appBaseUrl,
}: PrintPassesViewProps) {
  const pages = useMemo(() => {
    const sorted = [...employees].sort((a, b) =>
      a.fullName.localeCompare(b.fullName),
    );
    const chunks: Employee[][] = [];
    for (let i = 0; i < sorted.length; i += PASSES_PER_PAGE) {
      chunks.push(sorted.slice(i, i + PASSES_PER_PAGE));
    }
    return chunks;
  }, [employees]);

  if (employees.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-4 px-4 py-16 text-center">
        <h1 className="text-xl font-semibold text-[#0b1220]">No guests to print</h1>
        <p className="text-sm text-[#5b6b86]">
          Add guests to the roster, then come back to print their QR passes.
        </p>
        <Link
          href="/admin"
          className="inline-flex h-11 items-center justify-center rounded-md border border-[#d7e0ee] bg-white px-4 text-sm font-medium text-[#0b1220]"
        >
          Back to admin
        </Link>
      </div>
    );
  }

  return (
    <div className="print-root min-h-full bg-[#eef3f9] text-[#0b1220]">
      <div className="print-hidden sticky top-0 z-20 border-b border-[#d7e0ee] bg-white/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-[210mm] flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-[#004b93] uppercase">
              Print preview
            </p>
            <p className="text-sm text-[#5b6b86]">
              {employees.length} school IDs · {pages.length} page
              {pages.length === 1 ? "" : "s"} · 9 per A4 · portrait
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-[#d7e0ee] bg-white px-3 text-sm font-medium text-[#0b1220]"
            >
              <ArrowLeft className="size-4" />
              Back
            </Link>
            <Button
              type="button"
              className="h-10"
              onClick={() => window.print()}
            >
              <Printer className="size-4" />
              Print all
            </Button>
          </div>
        </div>
      </div>

      <div className="print-pages mx-auto w-full max-w-[210mm] px-3 py-6 sm:px-4">
        {pages.map((pageEmployees, pageIndex) => (
          <section
            key={`print-page-${pageIndex}`}
            className="print-page mb-6 grid grid-cols-3 grid-rows-3 place-content-center place-items-center gap-x-[0.12in] gap-y-[0.08in] bg-white shadow-[0_10px_28px_-18px_rgb(0_75_147_/_0.35)] last:mb-0"
          >
            {Array.from({ length: PASSES_PER_PAGE }, (_, slot) => {
              const employee = pageEmployees[slot];
              if (!employee) {
                return (
                  <div
                    key={`empty-${pageIndex}-${slot}`}
                    className="printable-pass-slot rounded-[2mm] border border-dashed border-[#d7e0ee] bg-[#f8fafc]"
                    aria-hidden
                  />
                );
              }

              return (
                <div
                  key={employee.id || employee.slug}
                  className="printable-pass-slot"
                >
                  <PrintablePassCard
                    fullName={employee.fullName}
                    passUrl={getEmployeeCheckInUrl(employee.slug, appBaseUrl)}
                  />
                </div>
              );
            })}
          </section>
        ))}
      </div>
    </div>
  );
}
