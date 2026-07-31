"use client";

import { useMemo } from "react";
import { calculateStraightLineDepreciation, formatCurrency } from "../../lib/financeCalculations";
import { Card } from "../ui/Card";
import { Asset } from "@prisma/client";

export default function ExtendedKPIs({ assets }: { assets: Asset[] }) {
  const metrics = useMemo(() => {
    let totalCapEx = 0;
    let netBookValue = 0;
    const totalAssets = assets.length;
    let activeAssets = 0;
    let assignedAssets = 0;
    let availableAssets = 0;
    let underMaintenance = 0;
    let warrantyExpiringSoon = 0;
    let softwareExpiringSoon = 0;

    const currentDate = new Date();
    
    // threshold for "expiring soon" = 30 days
    const upcomingThreshold = new Date();
    upcomingThreshold.setDate(currentDate.getDate() + 30);

    assets.forEach((asset) => {
      totalCapEx += asset.purchaseCost;
      
      const { currentValue } = calculateStraightLineDepreciation(asset, currentDate);
      netBookValue += currentValue;
      
      if (asset.status === "Active") activeAssets++;
      if (asset.status === "Assigned") {
        activeAssets++;
        assignedAssets++;
      }
      if (asset.status === "Available") availableAssets++;
      if (asset.status === "Under Maintenance") underMaintenance++;
      
      if (asset.warrantyEnd) {
        const expiry = new Date(asset.warrantyEnd);
        if (expiry <= upcomingThreshold && expiry >= currentDate) {
          warrantyExpiringSoon++;
          if ((asset as any).category?.name === "Software License") softwareExpiringSoon++;
        }
      }
    });

    return {
      totalCapEx,
      netBookValue,
      totalAssets,
      activeAssets,
      assignedAssets,
      availableAssets,
      underMaintenance,
      warrantyExpiringSoon,
      softwareExpiringSoon
    };
  }, [assets]);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "16px", marginBottom: "32px" }}>
      <Card className="metric-card" style={{ padding: "16px" }}>
        <span className="metric-title">Total Asset Value (NBV)</span>
        <span className="metric-value">{formatCurrency(metrics.netBookValue)}</span>
      </Card>
      <Card className="metric-card" style={{ padding: "16px" }}>
        <span className="metric-title">Total Assets</span>
        <span className="metric-value">{metrics.totalAssets}</span>
      </Card>
      <Card className="metric-card" style={{ padding: "16px" }}>
        <span className="metric-title">Active Assets</span>
        <span className="metric-value">{metrics.activeAssets}</span>
      </Card>
      <Card className="metric-card" style={{ padding: "16px" }}>
        <span className="metric-title">Available Assets</span>
        <span className="metric-value" style={{ color: "var(--success-color)" }}>{metrics.availableAssets}</span>
      </Card>
      <Card className="metric-card" style={{ padding: "16px" }}>
        <span className="metric-title">Assigned Assets</span>
        <span className="metric-value">{metrics.assignedAssets}</span>
      </Card>
      <Card className="metric-card" style={{ padding: "16px" }}>
        <span className="metric-title">Under Maintenance</span>
        <span className="metric-value" style={{ color: "var(--warning-color)" }}>{metrics.underMaintenance}</span>
      </Card>
      <Card className="metric-card" style={{ padding: "16px" }}>
        <span className="metric-title">Warranty Expiring Soon</span>
        <span className="metric-value" style={{ color: "var(--danger-color)" }}>{metrics.warrantyExpiringSoon}</span>
      </Card>
      <Card className="metric-card" style={{ padding: "16px" }}>
        <span className="metric-title">Licenses Expiring Soon</span>
        <span className="metric-value" style={{ color: "var(--danger-color)" }}>{metrics.softwareExpiringSoon}</span>
      </Card>
    </div>
  );
}
