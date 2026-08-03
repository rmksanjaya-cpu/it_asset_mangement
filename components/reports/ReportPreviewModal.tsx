"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  FileText,
  FileSpreadsheet,
  Calendar,
  Filter,
  RefreshCw,
  Search,
  Download,
  CheckCircle,
  AlertTriangle,
  Layers,
} from "lucide-react";
import { REPORT_DEFINITIONS, ReportType, ReportColumn, ReportSummaryMetric } from "../../lib/reports/reportDefinitions";
import { generatePdfReport } from "../../lib/reports/pdfGenerator";
import { generateExcelReport } from "../../lib/reports/excelGenerator";

interface ReportPreviewModalProps {
  reportType: ReportType;
  onClose: () => void;
}

export const ReportPreviewModal: React.FC<ReportPreviewModalProps> = ({ reportType, onClose }) => {
  const def = REPORT_DEFINITIONS[reportType];

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [supplierId, setSupplierId] = useState("");

  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([]);
  const [suppliers, setSuppliers] = useState<{ id: string; name: string }[]>([]);

  const [loading, setLoading] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportingExcel, setExportingExcel] = useState(false);

  const [reportData, setReportData] = useState<{
    summaryMetrics: ReportSummaryMetric[];
    columns: ReportColumn[];
    rows: any[];
  }>({
    summaryMetrics: [],
    columns: def.columns,
    rows: [],
  });

  const [tableSearch, setTableSearch] = useState("");

  // Fetch filter options (departments, suppliers)
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const [deptRes, supRes] = await Promise.all([
          fetch("/api/departments"),
          fetch("/api/suppliers"),
        ]);
        if (deptRes.ok) {
          const dData = await deptRes.json();
          setDepartments(dData);
        }
        if (supRes.ok) {
          const sData = await supRes.json();
          setSuppliers(sData);
        }
      } catch (err) {
        console.error("Failed to load filter options:", err);
      }
    };
    fetchOptions();
  }, []);

  const loadReportData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (startDate) params.append("startDate", startDate);
      if (endDate) params.append("endDate", endDate);
      if (departmentId) params.append("departmentId", departmentId);
      if (supplierId) params.append("supplierId", supplierId);

      const url = `/api/reports/${reportType}?${params.toString()}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setReportData({
          summaryMetrics: data.summaryMetrics || [],
          columns: data.columns || def.columns,
          rows: data.rows || [],
        });
      }
    } catch (err) {
      console.error("Failed to load report data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReportData();
  }, [reportType, startDate, endDate, departmentId, supplierId]);

  const handleDownloadPdf = async () => {
    try {
      setExportingPdf(true);
      generatePdfReport({
        title: def.title,
        category: def.category,
        description: def.description,
        summaryMetrics: reportData.summaryMetrics,
        columns: reportData.columns,
        rows: reportData.rows,
        fileNamePrefix: reportType,
      });
    } catch (err) {
      console.error("PDF generation failed:", err);
    } finally {
      setExportingPdf(false);
    }
  };

  const handleDownloadExcel = async () => {
    try {
      setExportingExcel(true);
      generateExcelReport({
        title: def.title,
        category: def.category,
        description: def.description,
        summaryMetrics: reportData.summaryMetrics,
        columns: reportData.columns,
        rows: reportData.rows,
        fileNamePrefix: reportType,
      });
    } catch (err) {
      console.error("Excel generation failed:", err);
    } finally {
      setExportingExcel(false);
    }
  };

  const filteredRows = reportData.rows.filter((row) => {
    if (!tableSearch.trim()) return true;
    const query = tableSearch.toLowerCase();
    return Object.values(row).some((val) =>
      String(val).toLowerCase().includes(query)
    );
  });

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.75)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 2000,
        padding: "20px",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "var(--bg-panel)",
          borderRadius: "16px",
          border: "1px solid var(--border-color)",
          width: "100%",
          maxWidth: "1150px",
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
          animation: "fadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: "20px 24px",
            borderBottom: "1px solid var(--border-color)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            background: "rgba(255, 255, 255, 0.02)",
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <h2 style={{ margin: 0, fontSize: "1.3rem", fontWeight: 700 }}>{def.title}</h2>
              <span
                style={{
                  background: "rgba(59, 130, 246, 0.15)",
                  color: "var(--primary-color)",
                  fontSize: "0.75rem",
                  padding: "2px 8px",
                  borderRadius: "6px",
                  fontWeight: 600,
                }}
              >
                {def.category}
              </span>
            </div>
            <p style={{ margin: "4px 0 0", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
              {def.description}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: "transparent",
              border: "1px solid var(--border-color)",
              borderRadius: "8px",
              width: "36px",
              height: "36px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: "var(--text-secondary)",
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Filters Bar */}
        <div
          style={{
            padding: "14px 24px",
            background: "rgba(0, 0, 0, 0.2)",
            borderBottom: "1px solid var(--border-color)",
            display: "flex",
            gap: "12px",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          {def.supportsDateFilter && (
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Calendar size={15} color="var(--text-secondary)" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                placeholder="Start Date"
                style={{
                  padding: "6px 10px",
                  borderRadius: "6px",
                  border: "1px solid var(--border-color)",
                  background: "var(--bg-panel)",
                  color: "var(--text-primary)",
                  fontSize: "0.8rem",
                }}
              />
              <span style={{ color: "var(--text-secondary)", fontSize: "0.8rem" }}>to</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                placeholder="End Date"
                style={{
                  padding: "6px 10px",
                  borderRadius: "6px",
                  border: "1px solid var(--border-color)",
                  background: "var(--bg-panel)",
                  color: "var(--text-primary)",
                  fontSize: "0.8rem",
                }}
              />
            </div>
          )}

          {def.supportsDepartmentFilter && (
            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              style={{
                padding: "6px 10px",
                borderRadius: "6px",
                border: "1px solid var(--border-color)",
                background: "var(--bg-panel)",
                color: "var(--text-primary)",
                fontSize: "0.8rem",
              }}
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          )}

          {def.supportsSupplierFilter && (
            <select
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
              style={{
                padding: "6px 10px",
                borderRadius: "6px",
                border: "1px solid var(--border-color)",
                background: "var(--bg-panel)",
                color: "var(--text-primary)",
                fontSize: "0.8rem",
              }}
            >
              <option value="">All Suppliers</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          )}

          <div style={{ marginLeft: "auto", position: "relative", minWidth: "220px" }}>
            <Search
              size={14}
              style={{
                position: "absolute",
                left: "10px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--text-secondary)",
              }}
            />
            <input
              type="text"
              placeholder="Search table rows..."
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              style={{
                width: "100%",
                padding: "6px 10px 6px 30px",
                borderRadius: "6px",
                border: "1px solid var(--border-color)",
                background: "var(--bg-panel)",
                color: "var(--text-primary)",
                fontSize: "0.8rem",
              }}
            />
          </div>

          <button
            type="button"
            onClick={loadReportData}
            disabled={loading}
            style={{
              padding: "6px 10px",
              borderRadius: "6px",
              border: "1px solid var(--border-color)",
              background: "transparent",
              color: "var(--text-primary)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "4px",
              fontSize: "0.8rem",
            }}
            title="Refresh Data"
          >
            <RefreshCw size={13} className={loading ? "spin" : ""} />
          </button>
        </div>

        {/* Body Content */}
        <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px" }}>
          {/* KPI Metrics */}
          {reportData.summaryMetrics.length > 0 && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(auto-fit, minmax(160px, 1fr))`,
                gap: "12px",
                marginBottom: "20px",
              }}
            >
              {reportData.summaryMetrics.map((metric, idx) => (
                <div
                  key={idx}
                  style={{
                    background: "rgba(255, 255, 255, 0.02)",
                    border: "1px solid var(--border-color)",
                    borderRadius: "10px",
                    padding: "12px 16px",
                  }}
                >
                  <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", fontWeight: 600 }}>
                    {metric.label.toUpperCase()}
                  </div>
                  <div style={{ fontSize: "1.3rem", fontWeight: 700, marginTop: "4px", color: "var(--text-primary)" }}>
                    {metric.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Table Preview */}
          <div
            style={{
              border: "1px solid var(--border-color)",
              borderRadius: "10px",
              overflow: "hidden",
              background: "rgba(0, 0, 0, 0.1)",
            }}
          >
            <div style={{ maxHeight: "360px", overflow: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem" }}>
                <thead>
                  <tr style={{ background: "rgba(255, 255, 255, 0.05)", borderBottom: "1px solid var(--border-color)" }}>
                    {reportData.columns.map((col) => (
                      <th
                        key={col.key}
                        style={{
                          padding: "10px 14px",
                          textAlign: col.align || (col.type === "currency" ? "right" : "left"),
                          fontWeight: 600,
                          color: "var(--text-secondary)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={reportData.columns.length}
                        style={{ textAlign: "center", padding: "40px", color: "var(--text-secondary)" }}
                      >
                        {loading ? "Fetching report records..." : "No records found matching current criteria."}
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map((row, rIdx) => (
                      <tr
                        key={row.id || rIdx}
                        style={{
                          borderBottom: "1px solid rgba(255, 255, 255, 0.03)",
                          background: rIdx % 2 === 0 ? "transparent" : "rgba(255, 255, 255, 0.01)",
                        }}
                      >
                        {reportData.columns.map((col) => {
                          const val = row[col.key];
                          return (
                            <td
                              key={col.key}
                              style={{
                                padding: "10px 14px",
                                textAlign: col.align || (col.type === "currency" ? "right" : "left"),
                                whiteSpace: "nowrap",
                              }}
                            >
                              {col.type === "currency" && typeof val === "number"
                                ? `$${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                                : col.type === "badge"
                                ? (
                                  <span
                                    style={{
                                      padding: "2px 8px",
                                      borderRadius: "4px",
                                      fontSize: "0.72rem",
                                      fontWeight: 600,
                                      background:
                                        val === "Available" || val === "Active" || val === "Sold"
                                          ? "rgba(16, 185, 129, 0.15)"
                                          : val === "Assigned" || val === "Assign"
                                          ? "rgba(59, 130, 246, 0.15)"
                                          : "rgba(239, 68, 68, 0.15)",
                                      color:
                                        val === "Available" || val === "Active" || val === "Sold"
                                          ? "#10B981"
                                          : val === "Assigned" || val === "Assign"
                                          ? "#3B82F6"
                                          : "#EF4444",
                                    }}
                                  >
                                    {val || "-"}
                                  </span>
                                )
                                : val !== undefined && val !== null
                                ? String(val)
                                : "-"}
                            </td>
                          );
                        })}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div
          style={{
            padding: "16px 24px",
            borderTop: "1px solid var(--border-color)",
            background: "rgba(255, 255, 255, 0.02)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
            Showing <strong>{filteredRows.length}</strong> of <strong>{reportData.rows.length}</strong> total records
          </div>

          <div style={{ display: "flex", gap: "12px" }}>
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={exportingPdf || reportData.rows.length === 0}
              className="btn btn-outline"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "0.85rem",
                color: "#EF4444",
                borderColor: "rgba(239, 68, 68, 0.4)",
              }}
            >
              <FileText size={15} /> {exportingPdf ? "Generating PDF..." : "Download PDF"}
            </button>

            <button
              type="button"
              onClick={handleDownloadExcel}
              disabled={exportingExcel || reportData.rows.length === 0}
              className="btn btn-outline"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "0.85rem",
                color: "#10B981",
                borderColor: "rgba(16, 185, 129, 0.4)",
              }}
            >
              <FileSpreadsheet size={15} /> {exportingExcel ? "Generating Excel..." : "Download Excel"}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="btn btn-outline"
              style={{ fontSize: "0.85rem" }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
