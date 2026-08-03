"use client";

import React, { useState } from "react";
import {
  Package,
  Building,
  UserCheck,
  ShieldAlert,
  Wrench,
  Receipt,
  Building2,
  Key,
  Trash2,
  Clock,
  FileText,
  FileSpreadsheet,
  Search,
  Eye,
  Download,
  Filter,
  CheckCircle,
  BarChart3,
  Layers,
} from "lucide-react";
import { REPORT_DEFINITIONS, ReportType } from "../../lib/reports/reportDefinitions";
import { ReportPreviewModal } from "./ReportPreviewModal";
import { generatePdfReport } from "../../lib/reports/pdfGenerator";
import { generateExcelReport } from "../../lib/reports/excelGenerator";

export const ReportsHub = () => {
  const [activeCategory, setActiveCategory] = useState<"ALL" | "Inventory" | "Lifecycle" | "Financial & Ops">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPreviewType, setSelectedPreviewType] = useState<ReportType | null>(null);
  const [loadingExport, setLoadingExport] = useState<{ [key: string]: boolean }>({});

  const reportList = Object.values(REPORT_DEFINITIONS);

  const getReportIcon = (iconName: string) => {
    switch (iconName) {
      case "Package":
        return <Package size={22} color="var(--primary-color)" />;
      case "Building":
        return <Building size={22} color="#06B6D4" />;
      case "UserCheck":
        return <UserCheck size={22} color="#10B981" />;
      case "ShieldAlert":
        return <ShieldAlert size={22} color="#F59E0B" />;
      case "Wrench":
        return <Wrench size={22} color="#F97316" />;
      case "Receipt":
        return <Receipt size={22} color="#8B5CF6" />;
      case "Building2":
        return <Building2 size={22} color="#3B82F6" />;
      case "Key":
        return <Key size={22} color="#EC4899" />;
      case "Trash2":
        return <Trash2 size={22} color="#EF4444" />;
      case "Clock":
        return <Clock size={22} color="#64748B" />;
      default:
        return <FileText size={22} color="var(--primary-color)" />;
    }
  };

  const handleQuickDownload = async (type: ReportType, format: "pdf" | "excel") => {
    const key = `${type}_${format}`;
    try {
      setLoadingExport((prev) => ({ ...prev, [key]: true }));
      const def = REPORT_DEFINITIONS[type];
      const res = await fetch(`/api/reports/${type}`);
      if (res.ok) {
        const data = await res.json();
        if (format === "pdf") {
          generatePdfReport({
            title: def.title,
            category: def.category,
            description: def.description,
            summaryMetrics: data.summaryMetrics,
            columns: data.columns || def.columns,
            rows: data.rows || [],
            fileNamePrefix: type,
          });
        } else {
          generateExcelReport({
            title: def.title,
            category: def.category,
            description: def.description,
            summaryMetrics: data.summaryMetrics,
            columns: data.columns || def.columns,
            rows: data.rows || [],
            fileNamePrefix: type,
          });
        }
      }
    } catch (err) {
      console.error(`Quick ${format.toUpperCase()} export failed:`, err);
    } finally {
      setLoadingExport((prev) => ({ ...prev, [key]: false }));
    }
  };

  const filteredReports = reportList.filter((r) => {
    if (activeCategory !== "ALL" && r.category !== activeCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Top Banner & Search */}
      <div
        style={{
          background: "var(--bg-panel)",
          borderRadius: "14px",
          border: "1px solid var(--border-color)",
          padding: "24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 700, margin: 0 }}>Executive Document & Export Hub</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", margin: "4px 0 0" }}>
            Generate and export official audit-grade PDF reports and multi-tab Excel spreadsheets.
          </p>
        </div>

        {/* Search */}
        <div style={{ position: "relative", minWidth: "300px" }}>
          <Search
            size={16}
            style={{
              position: "absolute",
              left: "12px",
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--text-secondary)",
            }}
          />
          <input
            type="text"
            placeholder="Search report titles or descriptions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: "100%",
              padding: "9px 12px 9px 36px",
              borderRadius: "8px",
              border: "1px solid var(--border-color)",
              background: "rgba(255, 255, 255, 0.03)",
              color: "var(--text-primary)",
              fontSize: "0.85rem",
            }}
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        {[
          { id: "ALL", label: `All Reports (${reportList.length})` },
          { id: "Inventory", label: "Inventory & Assets (3)" },
          { id: "Lifecycle", label: "Compliance & Lifecycle (3)" },
          { id: "Financial & Ops", label: "Operations & Financials (4)" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveCategory(tab.id as any)}
            style={{
              padding: "8px 16px",
              borderRadius: "8px",
              fontSize: "0.85rem",
              fontWeight: 600,
              border: "1px solid",
              borderColor: activeCategory === tab.id ? "var(--primary-color)" : "var(--border-color)",
              background: activeCategory === tab.id ? "var(--primary-color)" : "var(--bg-panel)",
              color: activeCategory === tab.id ? "#FFFFFF" : "var(--text-secondary)",
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Reports Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))",
          gap: "20px",
        }}
      >
        {filteredReports.map((report) => {
          const isPdfLoading = loadingExport[`${report.id}_pdf`];
          const isExcelLoading = loadingExport[`${report.id}_excel`];

          return (
            <div
              key={report.id}
              style={{
                background: "var(--bg-panel)",
                borderRadius: "14px",
                border: "1px solid var(--border-color)",
                padding: "20px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "16px",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--primary-color)";
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--border-color)";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              {/* Card Top */}
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: "12px",
                  }}
                >
                  <div
                    style={{
                      width: "44px",
                      height: "44px",
                      borderRadius: "10px",
                      background: "rgba(255, 255, 255, 0.04)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {getReportIcon(report.iconName)}
                  </div>

                  <span
                    style={{
                      background: "rgba(255, 255, 255, 0.06)",
                      color: "var(--text-secondary)",
                      fontSize: "0.72rem",
                      fontWeight: 600,
                      padding: "3px 8px",
                      borderRadius: "6px",
                    }}
                  >
                    {report.category}
                  </span>
                </div>

                <h3 style={{ fontSize: "1.1rem", fontWeight: 700, margin: "0 0 6px" }}>{report.title}</h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.83rem", lineHeight: 1.5, margin: 0 }}>
                  {report.description}
                </p>
              </div>

              {/* Card Bottom Actions */}
              <div
                style={{
                  paddingTop: "14px",
                  borderTop: "1px solid var(--border-color)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "8px",
                  flexWrap: "wrap",
                }}
              >
                <button
                  type="button"
                  onClick={() => setSelectedPreviewType(report.id)}
                  className="btn btn-outline"
                  style={{
                    fontSize: "0.8rem",
                    padding: "7px 12px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    flex: 1,
                    justifyContent: "center",
                  }}
                >
                  <Eye size={14} /> Preview
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickDownload(report.id, "pdf")}
                  disabled={isPdfLoading}
                  className="btn btn-outline"
                  style={{
                    fontSize: "0.8rem",
                    padding: "7px 12px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    color: "#EF4444",
                    borderColor: "rgba(239, 68, 68, 0.3)",
                  }}
                  title="Download PDF"
                >
                  <FileText size={14} /> {isPdfLoading ? "PDF..." : "PDF"}
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickDownload(report.id, "excel")}
                  disabled={isExcelLoading}
                  className="btn btn-outline"
                  style={{
                    fontSize: "0.8rem",
                    padding: "7px 12px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    color: "#10B981",
                    borderColor: "rgba(16, 185, 129, 0.3)",
                  }}
                  title="Download Excel (.xlsx)"
                >
                  <FileSpreadsheet size={14} /> {isExcelLoading ? "XLSX..." : "Excel"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Preview Modal */}
      {selectedPreviewType && (
        <ReportPreviewModal
          reportType={selectedPreviewType}
          onClose={() => setSelectedPreviewType(null)}
        />
      )}
    </div>
  );
};
