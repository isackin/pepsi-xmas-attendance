"use client";

import { QRCodeCanvas } from "qrcode.react";
import { BrandMark, BRAND_BADGE_SRC } from "@/components/brand/BrandMark";
import { PepsiAurora } from "@/components/brand/PepsiAurora";
import type { Employee } from "@/lib/sheets/types";

type GuestPassProps = {
  employee: Employee;
  passUrl: string;
};

export function GuestPass({ employee, passUrl }: GuestPassProps) {
  return (
    <div className="relative flex min-h-full flex-1 flex-col overflow-hidden bg-transparent text-[#0b1220] sm:bg-white">
      <PepsiAurora />
      <main className="relative z-10 flex w-full flex-1 flex-col items-center justify-center px-0 py-10 sm:px-6 sm:py-12">
        <div className="fade-up w-full max-w-none space-y-6 bg-transparent p-5 text-center sm:brand-rail sm:surface-raised sm:max-w-sm sm:rounded-md sm:p-8">
          <BrandMark size="hero" priority />
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#004b93] uppercase sm:tracking-[0.28em]">
              PCPPI Christmas Party
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-[#0b1220]">
              {employee.fullName}
            </h1>
            <p className="text-sm text-[#5b6b86]">
              Show this QR at the door. Only the official admin scanner can mark
              you Present.
            </p>
          </div>

          <div className="mx-auto w-fit rounded-md border border-[#d7e0ee] bg-[linear-gradient(180deg,#ffffff,#f7f9fc)] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_20px_-16px_rgba(0,75,147,0.45)]">
            <QRCodeCanvas
              value={passUrl}
              size={220}
              level="H"
              includeMargin
              bgColor="#ffffff"
              fgColor="#000000"
              imageSettings={{
                src: BRAND_BADGE_SRC,
                height: 72,
                width: 72,
                excavate: true,
              }}
            />
          </div>

          <p className="px-4 text-xs break-all text-[#5b6b86] sm:px-0">{passUrl}</p>
        </div>
      </main>
    </div>
  );
}
