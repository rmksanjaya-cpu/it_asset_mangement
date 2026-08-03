import * as XLSX from "xlsx";
import { ReportColumn, ReportSummaryMetric } from "./reportDefinitions";

interface GenerateExcelOptions {
  title: string;
  category: string;
  description?: string;
  summaryMetrics?: ReportSummaryMetric[];
  columns: ReportColumn[];
  rows: any[];
  fileNamePrefix?: string;
}

export function generateExcelReport(options: GenerateExcelOptions) {
  const {
    title,
    category,
    summaryMetrics = [],
    columns,
    rows,
    fileNamePrefix = "report",
  } = options;

  // 1. Create a new workbook
  const workbook = XLSX.utils.book_new();

  // 2. Prepare Data Sheet rows
  // Header metadata rows
  const metaRows = [
    ["FINANCE ITAM — ENTERPRISE ASSET MANAGEMENT"],
    [`REPORT: ${title.toUpperCase()}`],
    [`CATEGORY: ${category} | GENERATED: ${new Date().toLocaleString("en-US")}`],
    [], // empty row
  ];

  // Table header row
  const headerRow = columns.map((col) => col.label);

  // Table body rows
  const dataRows = rows.map((row) =>
    columns.map((col) => {
      const val = row[col.key];
      if (val === undefined || val === null) return "";
      return val;
    })
  );

  const combinedSheetData = [...metaRows, headerRow, ...dataRows];
  const dataWorksheet = XLSX.utils.aoa_to_sheet(combinedSheetData);

  // 3. Compute column widths based on headers and content
  const colWidths = columns.map((col, idx) => {
    let maxLength = col.label.length;
    rows.forEach((row) => {
      const val = row[col.key];
      if (val !== undefined && val !== null) {
        const strLen = String(val).length;
        if (strLen > maxLength) maxLength = strLen;
      }
    });
    return { wch: Math.max(col.width || 12, Math.min(maxLength + 4, 45)) };
  });

  dataWorksheet["!cols"] = colWidths;

  // Append data worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, dataWorksheet, "Report Data");

  // 4. Create KPI Summary Sheet (if metrics exist)
  if (summaryMetrics.length > 0) {
    const summaryData = [
      ["EXECUTIVE SUMMARY & KEY METRICS"],
      [`Report: ${title}`],
      [`Generated: ${new Date().toISOString()}`],
      [],
      ["Metric Name", "Value"],
      ...summaryMetrics.map((m) => [m.label, m.value]),
    ];

    const summaryWorksheet = XLSX.utils.aoa_to_sheet(summaryData);
    summaryWorksheet["!cols"] = [{ wch: 30 }, { wch: 25 }];
    XLSX.utils.book_append_sheet(workbook, summaryWorksheet, "Summary & KPIs");
  }

  // 5. Trigger download of .xlsx file
  const timestamp = new Date().toISOString().split("T")[0];
  const filename = `${fileNamePrefix}_${timestamp}.xlsx`;
  XLSX.writeFile(workbook, filename);
}
