"use client";

import React, { useMemo } from "react";
import { Card } from "../ui/Card";
import { Asset } from "@prisma/client";

const ListPlaceholder = ({ text }: { text: string }) => (
  <div style={{ padding: "24px", textAlign: "center", color: "var(--text-secondary)", fontSize: "0.9rem", background: "rgba(255,255,255,0.02)", borderRadius: "8px" }}>
    {text}
  </div>
);

export const ActivityPanels = ({ assets }: { assets: Asset[] }) => {
  const { warranties, maintenance, assignments } = useMemo(() => {
    const currentDate = new Date();
    const upcomingThreshold = new Date();
    upcomingThreshold.setDate(currentDate.getDate() + 30);

    const _warranties: Asset[] = [];
    const _maintenance: Asset[] = [];
    const _assignments: Asset[] = [];

    assets.forEach(asset => {
      // Warranty/License Expiry
      const expiryStr = asset.warrantyEnd;
      if (expiryStr) {
        const expiry = new Date(expiryStr);
        if (expiry <= upcomingThreshold && expiry >= currentDate) {
          _warranties.push(asset);
        }
      }

      // Pending Maintenance
      if (asset.status === "Under Maintenance") {
        _maintenance.push(asset);
      }

      // Recent Assignments
      if (asset.assignedEmployee && asset.status === "Assigned") {
        _assignments.push(asset);
      }
    });

    return {
      warranties: _warranties,
      maintenance: _maintenance,
      assignments: _assignments
    };
  }, [assets]);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "24px", marginBottom: "32px" }}>
      
      <Card>
        <h3 style={{ marginBottom: "16px", fontSize: "1.1rem", fontWeight: 600 }}>Upcoming Expiries</h3>
        {warranties.length === 0 ? <ListPlaceholder text="No expiring warranties." /> : (
          <ul style={{ display: "flex", flexDirection: "column", gap: "12px", listStyle: "none", padding: 0 }}>
            {warranties.map(asset => (
              <li key={asset.id} style={{ display: "flex", justifyContent: "space-between", padding: "12px", background: "rgba(255, 255, 255, 0.03)", borderRadius: "8px", flexWrap: "wrap", gap: "8px" }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{asset.name}</div>
                  <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>{asset.id} • {(asset as any).category?.name || "Unknown"}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontWeight: 600, color: "var(--danger-color)" }}>Expiring</div>
                  <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>{asset.warrantyEnd ? new Date(asset.warrantyEnd).toLocaleDateString() : "N/A"}</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h3 style={{ marginBottom: "16px", fontSize: "1.1rem", fontWeight: 600 }}>Pending Maintenance</h3>
        {maintenance.length === 0 ? <ListPlaceholder text="No pending maintenance." /> : (
          <ul style={{ display: "flex", flexDirection: "column", gap: "12px", listStyle: "none", padding: 0 }}>
            {maintenance.map(asset => (
              <li key={asset.id} style={{ display: "flex", justifyContent: "space-between", padding: "12px", background: "rgba(255, 255, 255, 0.03)", borderRadius: "8px", flexWrap: "wrap", gap: "8px" }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{asset.name}</div>
                  <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>{asset.id}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontWeight: 600, color: "var(--warning-color)" }}>Action Required</div>
                  <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>{(asset as any).department?.name || "Unknown"} Dept</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h3 style={{ marginBottom: "16px", fontSize: "1.1rem", fontWeight: 600 }}>Recent Assignments</h3>
        {assignments.length === 0 ? <ListPlaceholder text="No recent assignments." /> : (
          <ul style={{ display: "flex", flexDirection: "column", gap: "12px", listStyle: "none", padding: 0 }}>
            {assignments.map(asset => (
              <li key={asset.id} style={{ display: "flex", justifyContent: "space-between", padding: "12px", background: "rgba(255, 255, 255, 0.03)", borderRadius: "8px", flexWrap: "wrap", gap: "8px" }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{asset.name}</div>
                  <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>Assigned to: {asset.assignedEmployee}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontWeight: 600, color: "var(--success-color)" }}>Active</div>
                  <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>{asset.updatedAt ? new Date(asset.updatedAt).toLocaleDateString() : ""}</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

    </div>
  );
};
