import React from "react";
import Link from "next/link";
import { ShieldCheck, FileSpreadsheet, ShieldAlert, History } from "lucide-react";
import { AuditLogTable } from "../../components/audit/AuditLogTable";

export const dynamic = "force-dynamic";

export default function AuditLogsPage() {
  return (
    <div style={{ animation: "fadeIn 0.5s ease-out" }} className="space-y-6 pb-12">
      {/* Header section */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: "24px",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div>
          <h1
            style={{
              fontSize: "2rem",
              fontWeight: 700,
              margin: 0,
              display: "flex",
              alignItems: "center",
              gap: "14px",
              color: "#fff",
            }}
          >
            <ShieldCheck size={32} className="text-indigo-400" /> Enterprise Audit Trail & Logs
          </h1>
          <p style={{ color: "var(--text-secondary)", marginTop: "6px", fontSize: "0.95rem" }}>
            Comprehensive, immutable forensic event ledger capturing User, Timestamp, Module, Action, Delta Values, and IP Addresses.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/reports/audit-log"
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white rounded-xl shadow-lg font-medium text-sm transition-all hover:scale-[1.02]"
          >
            <FileSpreadsheet size={17} />
            <span>Generate Official Report</span>
          </Link>
        </div>
      </header>

      {/* Main Audit Log Table Component */}
      <AuditLogTable />
    </div>
  );
}
