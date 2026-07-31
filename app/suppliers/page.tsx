import React from "react";
import { SupplierDataGrid } from "../../components/suppliers/SupplierDataGrid";
import { Building2 } from "lucide-react";

export default function SuppliersPage() {
  return (
    <div style={{ animation: "fadeIn 0.5s ease-out" }}>
      <header style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: 700, margin: 0, display: "flex", alignItems: "center", gap: "16px" }}>
          <Building2 size={32} color="var(--primary-color)" /> Suppliers
        </h1>
        <p style={{ color: "var(--text-secondary)", marginTop: "8px" }}>
          Manage your IT asset suppliers, contact information, and view associated purchases.
        </p>
      </header>

      <SupplierDataGrid />
    </div>
  );
}
