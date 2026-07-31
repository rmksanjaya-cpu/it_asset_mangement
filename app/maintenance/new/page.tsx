import React from "react";
import { MaintenanceForm } from "../../../components/maintenance/MaintenanceForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NewMaintenancePage() {
  return (
    <div style={{ animation: "fadeIn 0.5s ease-out" }}>
      <header style={{ marginBottom: "32px", textAlign: "center" }}>
        <Link href="/maintenance" style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "var(--text-secondary)", marginBottom: "16px", textDecoration: "none" }}>
          <ArrowLeft size={16} /> Back to Logs
        </Link>
        <h1 style={{ fontSize: "2rem", fontWeight: 700, margin: 0 }}>Log Maintenance</h1>
      </header>

      <MaintenanceForm />
    </div>
  );
}
