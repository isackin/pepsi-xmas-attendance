"use client";

import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import { BRAND_BADGE_SRC } from "@/components/brand/BrandMark";
import { getEmployeeCheckInUrl } from "@/lib/app-url";
import type { Employee } from "@/lib/sheets/types";

const PASSES_PER_PAGE = 9;
const CARD_W_MM = 53.98;
const CARD_H_MM = 85.6;
const GAP_X_MM = 3;
const GAP_Y_MM = 2;

type DownloadPassesPdfOptions = {
  employees: Employee[];
  appBaseUrl: string;
  singlePass?: boolean;
};

async function loadBadgeDataUrl() {
  const response = await fetch(BRAND_BADGE_SRC);
  if (!response.ok) {
    throw new Error("Could not load Pepsi badge for PDF");
  }
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);

  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Badge image failed to load"));
      img.src = objectUrl;
    });

    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(image, 0, 0, size, size);
    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function qrWithBadgeDataUrl(passUrl: string, badgeDataUrl: string) {
  const size = 512;
  const canvas = document.createElement("canvas");
  await QRCode.toCanvas(canvas, passUrl, {
    errorCorrectionLevel: "H",
    margin: 1,
    width: size,
    color: { dark: "#000000", light: "#ffffff" },
  });

  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas.toDataURL("image/png");

  const logo = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("QR badge overlay failed"));
    img.src = badgeDataUrl;
  });

  const logoSize = Math.round(size * 0.22);
  const x = (size - logoSize) / 2;
  const y = (size - logoSize) / 2;
  const pad = 6;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x - pad, y - pad, logoSize + pad * 2, logoSize + pad * 2);
  ctx.drawImage(logo, x, y, logoSize, logoSize);

  return canvas.toDataURL("image/png");
}

function chunkEmployees(employees: Employee[]) {
  const sorted = [...employees].sort((a, b) =>
    a.fullName.localeCompare(b.fullName),
  );
  const pages: Employee[][] = [];
  for (let i = 0; i < sorted.length; i += PASSES_PER_PAGE) {
    pages.push(sorted.slice(i, i + PASSES_PER_PAGE));
  }
  return pages;
}

export async function downloadPassesPdf({
  employees,
  appBaseUrl,
  singlePass = false,
}: DownloadPassesPdfOptions) {
  const badgeDataUrl = await loadBadgeDataUrl();
  const pages = chunkEmployees(employees);
  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  const gridW = CARD_W_MM * 3 + GAP_X_MM * 2;
  const gridH = CARD_H_MM * 3 + GAP_Y_MM * 2;
  const originX = (pageW - gridW) / 2;
  const originY = (pageH - gridH) / 2;

  for (let pageIndex = 0; pageIndex < pages.length; pageIndex += 1) {
    if (pageIndex > 0) doc.addPage();
    const pageEmployees = pages[pageIndex] ?? [];

    for (let slot = 0; slot < PASSES_PER_PAGE; slot += 1) {
      const col = slot % 3;
      const row = Math.floor(slot / 3);
      const x = originX + col * (CARD_W_MM + GAP_X_MM);
      const y = originY + row * (CARD_H_MM + GAP_Y_MM);
      const employee = pageEmployees[slot];
      if (!employee && singlePass) continue;

      doc.setDrawColor(184, 196, 214);
      doc.setLineWidth(0.3);
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(x, y, CARD_W_MM, CARD_H_MM, 1.5, 1.5, "FD");

      if (!employee) continue;

      const passUrl = getEmployeeCheckInUrl(employee.slug, appBaseUrl);
      const qrDataUrl = await qrWithBadgeDataUrl(passUrl, badgeDataUrl);

      const logoSize = 12;
      doc.addImage(
        badgeDataUrl,
        "PNG",
        x + (CARD_W_MM - logoSize) / 2,
        y + 3.5,
        logoSize,
        logoSize,
      );

      doc.setTextColor(0, 75, 147);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(5.5);
      doc.text("PCPPI CHRISTMAS PARTY", x + CARD_W_MM / 2, y + 18.5, {
        align: "center",
      });

      doc.setTextColor(11, 18, 32);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      const nameLines = doc.splitTextToSize(employee.fullName, CARD_W_MM - 6);
      doc.text(nameLines.slice(0, 2), x + CARD_W_MM / 2, y + 24, {
        align: "center",
      });

      const qrSize = 28;
      const qrX = x + (CARD_W_MM - qrSize) / 2;
      const qrY = y + 34;
      doc.setDrawColor(215, 224, 238);
      doc.roundedRect(qrX - 1, qrY - 1, qrSize + 2, qrSize + 2, 1, 1, "S");
      doc.addImage(qrDataUrl, "PNG", qrX, qrY, qrSize, qrSize);

      doc.setTextColor(91, 107, 134);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(4.2);
      const urlLines = doc.splitTextToSize(passUrl, CARD_W_MM - 4);
      doc.text(urlLines.slice(0, 2), x + CARD_W_MM / 2, y + CARD_H_MM - 5, {
        align: "center",
      });
    }
  }

  const filename = singlePass && employees[0]
    ? `pcppi-pass-${employees[0].slug}.pdf`
    : "pcppi-christmas-party-passes.pdf";
  doc.save(filename);
}
