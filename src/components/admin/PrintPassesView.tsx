"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowLeft, Download, LoaderCircle, Printer } from "lucide-react";
import { toast } from "sonner";
import { PrintablePassCard } from "@/components/admin/PrintablePassCard";
import { Button } from "@/components/ui/button";
import { downloadPassesPdf } from "@/lib/attendance/passes-pdf";
import { getEmployeeCheckInUrl } from "@/lib/app-url";
import type { Employee } from "@/lib/sheets/types";

type PrintPassesViewProps = {
  employees: Employee[];
  appBaseUrl: string;
  singlePass: boolean;
};

/** A4 fits 3×3 portrait school IDs (2.125" × 3.375"). */
const PASSES_PER_PAGE = 9;

function subscribeMobile(onStoreChange: () => void) {
  const media = window.matchMedia("(max-width: 767px)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function getMobileSnapshot() {
  return window.matchMedia("(max-width: 767px)").matches;
}

function getServerSnapshot() {
  return false;
}

export function PrintPassesView({
  employees,
  appBaseUrl,
  singlePass,
}: PrintPassesViewProps) {
  const isMobile = useSyncExternalStore(
    subscribeMobile,
    getMobileSnapshot,
    getServerSnapshot,
  );
  const [pdfState, setPdfState] = useState<"idle" | "working" | "done" | "error">(
    "idle",
  );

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

  const handleDownloadPdf = useCallback(async () => {
    setPdfState("working");
    try {
      await downloadPassesPdf({ employees, appBaseUrl, singlePass });
      setPdfState("done");
      toast.success("PDF downloaded");
    } catch (error) {
      console.error(error);
      setPdfState("error");
      toast.error("Could not create the PDF. Try again.");
    }
  }, [employees, appBaseUrl, singlePass]);

  useEffect(() => {
    if (!isMobile || employees.length === 0 || pdfState !== "idle") return;
    const timer = window.setTimeout(() => void handleDownloadPdf(), 0);
    return () => window.clearTimeout(timer);
  }, [isMobile, employees.length, pdfState, handleDownloadPdf]);

  if (employees.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-4 px-4 py-16 text-center">
        <h1 className="text-xl font-semibold text-[#0b1220]">
          {singlePass ? "Guest pass unavailable" : "No guests to print"}
        </h1>
        <p className="text-sm text-[#5b6b86]">
          {singlePass
            ? "Return to the guest list to select a pass."
            : "Add guests to the roster, then come back to print their QR passes."}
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

  if (isMobile) {
    return (
      <div className="mx-auto flex min-h-full w-full max-w-md flex-col justify-center gap-5 px-4 py-10 text-center">
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-[0.18em] text-[#004b93] uppercase">
            Mobile
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-[#0b1220]">
            {singlePass ? "Download guest pass" : "Download guest passes"}
          </h1>
          <p className="text-sm leading-6 text-[#5b6b86]">
            {employees.length} school ID{employees.length === 1 ? "" : "s"} · {pages.length} A4 page
            {pages.length === 1 ? "" : "s"} · PDF download (no on-screen preview)
          </p>
        </div>

        <div className="rounded-md border border-[#d7e0ee] bg-white px-4 py-5">
          {pdfState === "working" || pdfState === "idle" ? (
            <p className="inline-flex items-center gap-2 text-sm text-[#0b1220]">
              <LoaderCircle className="size-4 animate-spin text-[#005eef]" />
              Preparing PDF…
            </p>
          ) : null}
          {pdfState === "done" ? (
            <p className="text-sm text-[#0b1220]">
              PDF ready. Check your downloads folder.
            </p>
          ) : null}
          {pdfState === "error" ? (
            <p className="text-sm text-[#e32934]">
              Download failed. Tap below to try again.
            </p>
          ) : null}
        </div>

        <div className="grid gap-2">
          <Button
            type="button"
            className="h-12"
            onClick={() => void handleDownloadPdf()}
            disabled={pdfState === "working" || pdfState === "idle"}
          >
            <Download className="size-4" />
            {pdfState === "working" || pdfState === "idle"
              ? "Creating PDF…"
              : "Download PDF again"}
          </Button>
          <Link
            href="/admin"
            className="inline-flex h-12 items-center justify-center gap-1.5 rounded-md border border-[#d7e0ee] bg-white px-3 text-sm font-medium text-[#0b1220]"
          >
            <ArrowLeft className="size-4" />
            Back to admin
          </Link>
        </div>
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
              {employees.length} school ID{employees.length === 1 ? "" : "s"} · {pages.length} page
              {pages.length === 1 ? "" : "s"} · {singlePass ? "A4" : "9 per A4"} · portrait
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
              variant="outline"
              className="h-10"
              onClick={() => void handleDownloadPdf()}
              disabled={pdfState === "working"}
            >
              <Download className="size-4" />
              {pdfState === "working" ? "PDF…" : "Download PDF"}
            </Button>
            <Button
              type="button"
              className="h-10"
              onClick={() => window.print()}
            >
              <Printer className="size-4" />
              {singlePass ? "Print" : "Print all"}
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
                if (singlePass) return null;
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
