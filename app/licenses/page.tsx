import React from "react";
import { LicenseDataGrid } from "../../components/licenses/LicenseDataGrid";
import { Key } from "lucide-react";

export default function LicensesPage() {
  return (
    <div style={{ animation: "fadeIn 0.5s ease-out" }}>
      <header style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: 700, margin: 0, display: "flex", alignItems: "center", gap: "16px" }}>
          <Key size={32} color="var(--primary-color)" /> Software Licenses
        </h1>
        <p style={{ color: "var(--text-secondary)", marginTop: "8px" }}>
          Manage your enterprise software licenses, track seat utilization, and monitor renewals.
        </p>
      </header>

      <LicenseDataGrid />
    </div>
  );
}
