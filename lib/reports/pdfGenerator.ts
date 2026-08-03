import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { ReportColumn, ReportSummaryMetric } from "./reportDefinitions";

interface GeneratePdfOptions {
  title: string;
  category: string;
  description?: string;
  summaryMetrics?: ReportSummaryMetric[];
  columns: ReportColumn[];
  rows: any[];
  fileNamePrefix?: string;
}

export function generatePdfReport(options: GeneratePdfOptions) {
  const {
    title,
    category,
    summaryMetrics = [],
    columns,
    rows,
    fileNamePrefix = "report",
  } = options;

  // Create PDF document (Landscape for better table layout)
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // 1. Corporate Header Banner
  doc.setFillColor(15, 23, 42); // Slate 900
  doc.rect(0, 0, pageWidth, 26, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("FINANCE ITAM — ENTERPRISE ASSET MANAGEMENT", 14, 11);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(148, 163, 184); // Slate 400
  doc.text(`Official Executive Report • ${category.toUpperCase()} DIVISION`, 14, 18);

  const genDateStr = new Date().toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  doc.text(`Generated: ${genDateStr}`, pageWidth - 14, 18, { align: "right" });

  // 2. Report Title Section
  let currentY = 36;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text(title, 14, currentY);

  currentY += 6;
  if (options.description) {
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139);
    doc.text(options.description, 14, currentY, { maxWidth: pageWidth - 28 });
    currentY += 8;
  }

  // 3. KPI Summary Metrics Row (if any)
  if (summaryMetrics.length > 0) {
    const cardWidth = Math.min(60, (pageWidth - 28 - (summaryMetrics.length - 1) * 6) / summaryMetrics.length);
    const cardHeight = 16;

    summaryMetrics.forEach((metric, index) => {
      const cardX = 14 + index * (cardWidth + 6);

      // Card background
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(cardX, currentY, cardWidth, cardHeight, 2, 2, "FD");

      // Metric Label
      doc.setFontSize(7.5);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(100, 116, 139);
      doc.text(metric.label.toUpperCase(), cardX + 4, currentY + 5.5);

      // Metric Value
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(30, 41, 59);
      const valStr = String(metric.value);
      doc.text(valStr, cardX + 4, currentY + 12);
    });

    currentY += cardHeight + 8;
  }

  // 4. Prepare Table Data
  const tableHeaders = columns.map((c) => c.label);
  const tableRows = rows.map((row) =>
    columns.map((c) => {
      const val = row[c.key];
      if (val === undefined || val === null) return "-";
      if (c.type === "currency" && typeof val === "number") {
        return `$${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      }
      return String(val);
    })
  );

  // Column styles mapping
  const columnStyles: { [key: number]: any } = {};
  columns.forEach((c, idx) => {
    columnStyles[idx] = {
      halign: c.align || (c.type === "currency" || c.type === "number" ? "right" : "left"),
    };
  });

  // 5. Draw autoTable
  autoTable(doc, {
    startY: currentY,
    head: [tableHeaders],
    body: tableRows,
    theme: "striped",
    headStyles: {
      fillColor: [37, 99, 235], // Royal Blue
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 8.5,
      halign: "left",
      cellPadding: 3,
    },
    bodyStyles: {
      fontSize: 8,
      cellPadding: 2.5,
      textColor: [30, 41, 59],
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: columnStyles,
    margin: { left: 14, right: 14, bottom: 18 },
    didDrawPage: (data) => {
      // Footer
      const pageCount = (doc as any).internal.getNumberOfPages();
      const currentPage = (data as any).pageNumber || 1;

      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(148, 163, 184);

      // Left footer
      doc.text("Confidential • Finance IT Asset Management System", 14, pageHeight - 8);

      // Right footer
      doc.text(`Page ${currentPage} of ${pageCount}`, pageWidth - 14, pageHeight - 8, {
        align: "right",
      });
    },
  });

  // 6. Save PDF to User
  const timestamp = new Date().toISOString().split("T")[0];
  const finalFilename = `${fileNamePrefix}_${timestamp}.pdf`;
  doc.save(finalFilename);
}
