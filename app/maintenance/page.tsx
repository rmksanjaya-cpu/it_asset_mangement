import React from "react";
import { MaintenanceDataGrid } from "../../components/maintenance/MaintenanceDataGrid";
import { Wrench } from "lucide-react";

export default function MaintenancePage() {
  return (
    <div style={{ animation: "fadeIn 0.5s ease-out" }}>
      <header style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: 700, margin: 0, display: "flex", alignItems: "center", gap: "16px" }}>
          <Wrench size={32} color="var(--primary-color)" /> Maintenance Logs
        </h1>
        <p style={{ color: "var(--text-secondary)", marginTop: "8px" }}>
          Global view of all maintenance, repairs, and upgrades performed on IT assets.
        </p>
      </header>

      <MaintenanceDataGrid />
    </div>
  );
}
