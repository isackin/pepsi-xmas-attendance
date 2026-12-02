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

const brandBlue = "#004B93";

function sortByName(a: Employee, b: Employee) {
  return a.fullName.localeCompare(b.fullName);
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

  const doc = new jsPDF({ unit: "pt", format: "a4", compress: true });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 42;
  const tableRight = pageWidth - margin;
  const tableWidth = tableRight - margin;
  const colNo = margin + 4;
  const colName = margin + 36;
  const colStatus = margin + tableWidth * 0.56;
  const colTime = margin + tableWidth * 0.71;
  let y = margin;

  function drawTableHeader() {
    doc.setFillColor("#F2F6FA");
    doc.rect(margin, y, tableWidth, 24, "F");
    doc.setTextColor(brandBlue);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("No.", colNo, y + 15);
    doc.text("Guest", colName, y + 15);
    doc.text("Status", colStatus, y + 15);
    doc.text("Checked in", colTime, y + 15);
    doc.setDrawColor("#BCCCDC");
    doc.setLineWidth(0.6);
    doc.line(margin, y + 24, tableRight, y + 24);
    y += 24;
  }

  let headerX = margin;
  try {
    const response = await fetch(BRAND_BADGE_SRC);
    if (response.ok) {
      const badge = new Uint8Array(await response.arrayBuffer());
      const { width, height } = doc.getImageProperties(badge);
      const scale = 46 / Math.max(width, height);
      doc.addImage(badge, "PNG", margin, y, width * scale, height * scale);
      headerX += 58;
    }
  } catch {
    // The text header remains available if the logo cannot be loaded.
  }

  doc.setTextColor(65);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("PEPSI-COLA PRODUCTS PHILIPPINES, INC.", headerX, y + 12);

  doc.setTextColor(brandBlue);
  doc.setFontSize(26);
  doc.text("Attendance Report", headerX, y + 37);
  y += 56;
  doc.setDrawColor(brandBlue);
  doc.setLineWidth(0.9);
  doc.line(margin, y, tableRight, y);
  y += 20;

  doc.setTextColor(25);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  if (eventName.trim() && eventName.trim() !== "Attendance Report") {
    const eventLines: string[] = doc.splitTextToSize(eventName, tableWidth);
    doc.text(eventLines, margin, y, { lineHeightFactor: 1.2 });
    y += eventLines.length * 14;
  }

  doc.setFontSize(9);
  doc.setTextColor(70);
  doc.text("Finalized: " + formatManilaTimestamp(finalizedAt), margin, y);
  y += 19;

  const summary = [
    { label: "Total guests", value: employees.length },
    { label: "Present", value: present.length },
    { label: "Absent", value: absent.length },
  ];
  const summaryColumn = tableWidth / summary.length;
  summary.forEach(({ label, value }, index) => {
    const left = margin + index * summaryColumn;
    if (index > 0) {
      doc.setDrawColor(218);
      doc.setLineWidth(0.5);
      doc.line(left, y + 4, left, y + 37);
    }
    const x = left + summaryColumn / 2;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(21);
    doc.setTextColor(brandBlue);
    doc.text(String(value), x, y + 21, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(65);
    doc.text(label, x, y + 36, { align: "center" });
  });
  y += 56;

  drawTableHeader();

  if (rows.length === 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text("No guests in this report.", colNo, y + 16);
  }

  rows.forEach((employee, index) => {
    const isPresent = employee.status === "Present";
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    const nameLines: string[] = doc.splitTextToSize(
      employee.fullName,
      colStatus - colName - 10,
    );
    const rowHeight = Math.max(22, nameLines.length * 11 + 10);

    if (y + rowHeight > pageHeight - margin) {
      doc.addPage();
      y = margin;
      drawTableHeader();
    }

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(25);
    const baseline = y + 14;
    doc.text(String(index + 1), colNo, baseline);
    doc.text(nameLines, colName, baseline, { lineHeightFactor: 11 / 9 });
    doc.text(isPresent ? "Present" : "Absent", colStatus, baseline);
    doc.text(
      isPresent ? formatManilaTimestamp(employee.checkedInAt) : "—",
      colTime,
      baseline,
    );

    y += rowHeight;
    doc.setDrawColor(225);
    doc.setLineWidth(0.35);
    doc.line(margin, y, tableRight, y);
  });

  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(70);
    doc.text("Page " + page + " of " + pageCount, tableRight, pageHeight - 23, {
      align: "right",
    });
  }

  const stamp = finalizedAt.slice(0, 10) || "attendance";
  doc.save("pcppi-attendance-" + stamp + ".pdf");
}
