import React, { Suspense } from "react";
import Link from "next/link";
import { FileSpreadsheet, ArrowLeft } from "lucide-react";
import { ReportsHub } from "../../components/reports/ReportsHub";

export const dynamic = "force-dynamic";

export default function ReportsPage() {
  return (
    <div style={{ animation: "fadeIn 0.5s ease-out", maxWidth: "1350px", margin: "0 auto" }}>
      <header
        style={{
          marginBottom: "32px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div>
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              color: "var(--text-secondary)",
              marginBottom: "12px",
              textDecoration: "none",
            }}
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
          <h1
            style={{
              fontSize: "2rem",
              fontWeight: 700,
              margin: 0,
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <FileSpreadsheet size={30} color="var(--primary-color)" /> Reports & Document Exports
          </h1>
          <p style={{ color: "var(--text-secondary)", marginTop: "6px", margin: 0 }}>
            Generate, preview, and download audit-ready PDF executive reports and Excel workbooks across all enterprise IT asset domains.
          </p>
        </div>
      </header>

      <Suspense fallback={<div style={{ padding: "40px", textAlign: "center", color: "var(--text-secondary)" }}>Loading reports center...</div>}>
        <ReportsHub />
      </Suspense>
    </div>
  );
}
