"use client";

import { jsPDF } from "jspdf";
import { formatManilaTimestamp } from "@/lib/datetime";
import type { Employee } from "@/lib/sheets/types";

type ExportAttendancePdfOptions = {
  eventName: string;
  finalizedAt: string;
  employees: Employee[];
};

function sortByName(a: Employee, b: Employee) {
  return a.fullName.localeCompare(b.fullName);
}

export function downloadAttendancePdf({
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

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  let y = margin;

  function ensureSpace(lines = 1) {
    if (y + lines * 16 <= pageHeight - margin) return;
    doc.addPage();
    y = margin;
  }

  function writeTitle(text: string) {
    ensureSpace(2);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text(text, margin, y);
    y += 24;
  }

  function writeMeta(text: string) {
    ensureSpace(1);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(80);
    doc.text(text, margin, y);
    doc.setTextColor(0);
    y += 16;
  }

  function writeSection(title: string, rows: Employee[]) {
    y += 8;
    ensureSpace(2);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text(`${title} (${rows.length})`, margin, y);
    y += 18;

    if (rows.length === 0) {
      ensureSpace(1);
      doc.setFont("helvetica", "italic");
      doc.setFontSize(10);
      doc.text("None", margin, y);
      y += 16;
      return;
    }

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    rows.forEach((employee, index) => {
      ensureSpace(2);
      const line = `${index + 1}. ${employee.fullName}`;
      doc.text(line, margin, y);

      const detail =
        employee.status === "Present"
          ? formatManilaTimestamp(employee.checkedInAt)
          : "Absent";
      doc.setTextColor(90);
      doc.text(detail, pageWidth - margin, y, { align: "right" });
      doc.setTextColor(0);
      y += 15;
    });
  }

  writeTitle(eventName || "PCPPI Christmas Party Attendance");
  writeMeta(`Finalized: ${formatManilaTimestamp(finalizedAt)}`);
  writeMeta(`Total guests: ${employees.length}`);
  writeMeta(`Present: ${present.length} · Absent: ${absent.length}`);

  writeSection("Present", present);
  writeSection("Absent", absent);

  const stamp = finalizedAt.slice(0, 10) || "attendance";
  doc.save(`pcppi-attendance-${stamp}.pdf`);
}
