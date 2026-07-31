import React from "react";
import { WarrantyDataGrid } from "../../components/warranties/WarrantyDataGrid";
import { ShieldAlert } from "lucide-react";

export default function WarrantiesPage() {
  return (
    <div style={{ animation: "fadeIn 0.5s ease-out" }}>
      <header style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: 700, margin: 0, display: "flex", alignItems: "center", gap: "16px" }}>
          <ShieldAlert size={32} color="var(--primary-color)" /> Warranty Tracking
        </h1>
        <p style={{ color: "var(--text-secondary)", marginTop: "8px" }}>
          Monitor asset warranty lifecycles, view active coverages, and get alerted to upcoming expirations.
        </p>
      </header>

      <WarrantyDataGrid />
    </div>
  );
}
