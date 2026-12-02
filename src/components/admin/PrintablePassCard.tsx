"use client";

import { QRCodeSVG } from "qrcode.react";
import { BrandMark } from "@/components/brand/BrandMark";

type PrintablePassCardProps = {
  fullName: string;
  passUrl: string;
};

/**
 * School-ID orientation (portrait): 2.125" wide × 3.375" tall
 * Same CR80 plastic as a credit card, printed upright for a lanyard.
 *
 * QR uses SVG (not canvas) so print stays sharp at any DPI.
 */
export function PrintablePassCard({ fullName, passUrl }: PrintablePassCardProps) {
  return (
    <article className="printable-pass box-border flex h-full w-full flex-col items-center overflow-hidden rounded-[2mm] border border-[#b8c4d6] bg-white px-2 pt-2 pb-1.5 text-center">
      <div className="flex shrink-0 flex-col items-center gap-0.5">
        <BrandMark size="md" className="shrink-0 [&_img]:!size-[3.25rem]" />
        <p className="text-[9px] leading-none font-semibold tracking-[0.12em] text-[#004b93] uppercase">
          PCPPI Christmas Party
        </p>
        <h2 className="mt-1 line-clamp-2 w-full px-0.5 text-[16px] leading-tight font-bold tracking-tight text-[#0b1220]">
          {fullName}
        </h2>
      </div>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center pt-1 pb-3">
        <div className="printable-qr flex shrink-0 items-center justify-center rounded-[2mm] border border-[#d7e0ee] bg-white p-1">
          <QRCodeSVG
            value={passUrl}
            size={320}
            level="H"
            marginSize={1}
            bgColor="#ffffff"
            fgColor="#000000"
            className="h-[28mm] w-[28mm]"
            imageSettings={{
              src: "/brand/pepsi-santa-badge.png",
              height: 72,
              width: 72,
              excavate: true,
            }}
          />
        </div>
      </div>

      <p className="line-clamp-2 w-full shrink-0 break-all px-0.5 text-[7px] leading-[1.2] text-[#5b6b86]">
        {passUrl}
      </p>
    </article>
  );
}
