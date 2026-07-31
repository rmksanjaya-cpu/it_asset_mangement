import React from "react";
import { SupplierForm } from "../../../components/suppliers/SupplierForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NewSupplierPage() {
  return (
    <div style={{ animation: "fadeIn 0.5s ease-out" }}>
      <header style={{ marginBottom: "32px", textAlign: "center" }}>
        <Link href="/suppliers" style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "var(--text-secondary)", marginBottom: "16px", textDecoration: "none" }}>
          <ArrowLeft size={16} /> Back to Suppliers
        </Link>
        <h1 style={{ fontSize: "2rem", fontWeight: 700, margin: 0 }}>Register New Supplier</h1>
      </header>

      <SupplierForm />
    </div>
  );
}
