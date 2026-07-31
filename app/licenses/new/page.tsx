import React from "react";
import { LicenseForm } from "../../../components/licenses/LicenseForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NewLicensePage() {
  return (
    <div style={{ animation: "fadeIn 0.5s ease-out" }}>
      <header style={{ marginBottom: "32px", textAlign: "center" }}>
        <Link href="/licenses" style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "var(--text-secondary)", marginBottom: "16px", textDecoration: "none" }}>
          <ArrowLeft size={16} /> Back to Licenses
        </Link>
        <h1 style={{ fontSize: "2rem", fontWeight: 700, margin: 0 }}>Register New License</h1>
      </header>

      <LicenseForm />
    </div>
  );
}
