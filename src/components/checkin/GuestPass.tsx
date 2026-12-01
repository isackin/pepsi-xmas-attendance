"use client";

import { QRCodeCanvas } from "qrcode.react";
import { BrandMark } from "@/components/brand/BrandMark";
import { PepsiAurora } from "@/components/brand/PepsiAurora";
import type { Employee } from "@/lib/sheets/types";

type GuestPassProps = {
  employee: Employee;
  passUrl: string;
};

export function GuestPass({ employee, passUrl }: GuestPassProps) {
  return (
    <div className="relative flex min-h-full flex-1 flex-col overflow-hidden bg-white text-[#0b1220]">
      <PepsiAurora />
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-12">
        <div className="surface-raised brand-rail fade-up w-full max-w-sm space-y-6 rounded-md p-6 text-center sm:p-8">
          <BrandMark size="lg" priority />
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
              level="M"
              includeMargin
              bgColor="#ffffff"
              fgColor="#000000"
            />
          </div>

          <p className="text-xs break-all text-[#5b6b86]">{passUrl}</p>
        </div>
      </main>
    </div>
  );
}
