"use client";

import { jsPDF } from "jspdf";
import { BRAND_BADGE_SRC } from "@/components/brand/BrandMark";
import { formatManilaTimestamp } from "@/lib/datetime";
import type { Employee } from "@/lib/sheets/types";

type ExportAttendancePdfOptions = {
  eventName: string;
  finalizedAt: string;
  employees: Employee[];
};

const COLORS = {
  blue: [0, 75, 147] as const,
  electric: [0, 94, 239] as const,
  red: [227, 41, 52] as const,
  ink: [11, 18, 32] as const,
  muted: [91, 107, 134] as const,
  line: [215, 224, 238] as const,
  headerBg: [0, 75, 147] as const,
  presentBg: [237, 243, 255] as const,
  presentText: [0, 94, 239] as const,
  absentBg: [255, 241, 242] as const,
  absentText: [227, 41, 52] as const,
  zebra: [248, 250, 252] as const,
  white: [255, 255, 255] as const,
};

function sortByName(a: Employee, b: Employee) {
  return a.fullName.localeCompare(b.fullName);
}

async function loadBadgeDataUrl() {
  const response = await fetch(BRAND_BADGE_SRC);
  if (!response.ok) return null;
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);

  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Badge failed to load"));
      img.src = objectUrl;
    });

    const size = 192;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(image, 0, 0, size, size);
    return canvas.toDataURL("image/png");
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function downloadAttendancePdf({
  eventName,
  finalizedAt,
  employees,
}: ExportAttendancePdfOptions) {
  const present = employees
    .filter((employee) => employee.status === "Present")
    .sort(sortByName);
  const absent = employees
    .filter((employee) => employee.status !== "Present")
    .sort(sortByName);
  const rows = [...present, ...absent];

  const badgeDataUrl = await loadBadgeDataUrl();
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const tableRight = pageWidth - margin;
  const tableWidth = tableRight - margin;
  const colNo = margin;
  const colName = margin + 36;
  const colStatus = margin + tableWidth * 0.58;
  const colTime = margin + tableWidth * 0.72;
  const rowH = 22;
  let y = margin;

  function drawPageChrome() {
    doc.setFillColor(...COLORS.electric);
    doc.rect(0, 0, pageWidth, 6, "F");
    doc.setFillColor(...COLORS.red);
    doc.rect(0, 6, pageWidth, 3, "F");
  }

  function ensureSpace(needed: number) {
    if (y + needed <= pageHeight - margin) return;
    doc.addPage();
    drawPageChrome();
    y = margin + 18;
    drawTableHeader();
  }

  function drawTableHeader() {
    doc.setFillColor(...COLORS.headerBg);
    doc.roundedRect(margin, y, tableWidth, 26, 3, 3, "F");
    doc.setTextColor(...COLORS.white);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("#", colNo + 8, y + 17);
    doc.text("Guest", colName, y + 17);
    doc.text("Status", colStatus, y + 17);
    doc.text("Checked in", colTime, y + 17);
    y += 30;
  }

  drawPageChrome();
  y = margin + 18;

  if (badgeDataUrl) {
    doc.addImage(badgeDataUrl, "PNG", margin, y, 42, 42);
  }

  doc.setTextColor(...COLORS.blue);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("PCPPI CHRISTMAS PARTY", margin + (badgeDataUrl ? 54 : 0), y + 12);

  doc.setTextColor(...COLORS.ink);
  doc.setFontSize(18);
  doc.text(eventName || "Attendance Report", margin + (badgeDataUrl ? 54 : 0), y + 34);

  y += 56;

  doc.setFillColor(238, 243, 251);
  doc.roundedRect(margin, y, tableWidth, 54, 4, 4, "F");

  const cardW = (tableWidth - 16) / 3;
  const cards: Array<{
    label: string;
    value: string;
    accent: readonly [number, number, number];
  }> = [
    {
      label: "Total guests",
      value: String(employees.length),
      accent: COLORS.blue,
    },
    {
      label: "Present",
      value: String(present.length),
      accent: COLORS.electric,
    },
    {
      label: "Absent",
      value: String(absent.length),
      accent: COLORS.red,
    },
  ];

  cards.forEach((card, index) => {
    const x = margin + 8 + index * (cardW + 4);
    doc.setFillColor(...COLORS.white);
    doc.roundedRect(x, y + 8, cardW - 4, 38, 3, 3, "F");
    doc.setFillColor(card.accent[0], card.accent[1], card.accent[2]);
    doc.rect(x, y + 8, 3, 38, "F");
    doc.setTextColor(...COLORS.muted);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(card.label, x + 10, y + 22);
    doc.setTextColor(...COLORS.ink);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text(card.value, x + 10, y + 40);
  });

  y += 68;

  doc.setTextColor(...COLORS.muted);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(`Finalized: ${formatManilaTimestamp(finalizedAt)}`, margin, y);
  y += 16;

  drawTableHeader();

  if (rows.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setTextColor(...COLORS.muted);
    doc.setFontSize(10);
    doc.text("No guests in this report.", margin, y + 8);
  } else {
    rows.forEach((employee, index) => {
      ensureSpace(rowH + 4);
      const isPresent = employee.status === "Present";

      if (index % 2 === 1) {
        doc.setFillColor(...COLORS.zebra);
        doc.rect(margin, y - 4, tableWidth, rowH, "F");
      }

      doc.setDrawColor(...COLORS.line);
      doc.setLineWidth(0.4);
      doc.line(margin, y + rowH - 4, tableRight, y + rowH - 4);

      doc.setTextColor(...COLORS.muted);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.text(String(index + 1), colNo + 8, y + 10);

      doc.setTextColor(...COLORS.ink);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      const name = doc.splitTextToSize(employee.fullName, colStatus - colName - 8);
      doc.text(name[0] ?? employee.fullName, colName, y + 10);

      const badgeW = 52;
      const badgeH = 14;
      const badgeX = colStatus;
      const badgeY = y + 1;
      if (isPresent) {
        doc.setFillColor(...COLORS.presentBg);
        doc.setTextColor(...COLORS.presentText);
      } else {
        doc.setFillColor(...COLORS.absentBg);
        doc.setTextColor(...COLORS.absentText);
      }
      doc.roundedRect(badgeX, badgeY, badgeW, badgeH, 2, 2, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.text(isPresent ? "Present" : "Absent", badgeX + badgeW / 2, badgeY + 10, {
        align: "center",
      });

      doc.setTextColor(...COLORS.muted);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.text(
        isPresent ? formatManilaTimestamp(employee.checkedInAt) : "—",
        colTime,
        y + 10,
      );

      y += rowH;
    });
  }

  const stamp = finalizedAt.slice(0, 10) || "attendance";
  doc.save(`pcppi-attendance-${stamp}.pdf`);
}
