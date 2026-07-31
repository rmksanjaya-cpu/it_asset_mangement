"use client";

import React, { useMemo } from "react";
import { DonutChart } from "../charts/DonutChart";
import { BarChart } from "../charts/BarChart";
import { AreaChart } from "../charts/AreaChart";
import { Asset } from "@prisma/client";

export const ChartsGrid = ({ assets }: { assets: Asset[] }) => {
  const chartData = useMemo(() => {
    // 1. Assets by Category (Count)
    const categoryCount: Record<string, number> = {};
    // 2. Assets by Department (Count)
    const deptCount: Record<string, number> = {};
    // 3. Asset Status Distribution (Count)
    const statusCount: Record<string, number> = {};
    // 4. Monthly Maintenance Costs (Mock aggregated)
    // Assuming the maintenanceCostsMonthly array aligns with Jan-Jun for this demo
    const monthlyCosts = [0, 0, 0, 0, 0, 0];
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

    assets.forEach(asset => {
      const catName = (asset as any).category?.name || "Unknown";
      categoryCount[catName] = (categoryCount[catName] || 0) + 1;
      const deptName = (asset as any).department?.name || "Unknown";
      deptCount[deptName] = (deptCount[deptName] || 0) + 1;
      statusCount[asset.status] = (statusCount[asset.status] || 0) + 1;

      // Mock maintenance costs based on purchaseCost for visualization purposes
      const seed = asset.purchaseCost * 0.001;
      for (let i = 0; i < 6; i++) {
        monthlyCosts[i] += seed * (1 + (i % 3) * 0.5);
      }
    });

    const categoryData = Object.entries(categoryCount).map(([name, value]) => ({ name, value }));
    const deptData = Object.entries(deptCount).map(([name, value]) => ({ name, value }));
    const statusData = Object.entries(statusCount).map(([name, value]) => ({ name, value }));
    const maintenanceData = monthNames.map((name, i) => ({ month: name, cost: monthlyCosts[i] }));
    
    // 5. Purchase Trends (Mock aggregated by Year)
    const purchaseTrends = [
      { year: "2021", amount: 8500 },
      { year: "2022", amount: 45000 },
      { year: "2023", amount: 3500 },
      { year: "2024", amount: 12000 },
      { year: "2025", amount: 15000 },
      { year: "2026", amount: 54200 },
    ];

    return { categoryData, deptData, statusData, maintenanceData, purchaseTrends };
  }, [assets]);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "24px", marginBottom: "32px" }}>
      
      {/* Top Row: Purchase Trends & Maintenance Costs */}
      <div style={{ gridColumn: "1 / -1", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "24px" }}>
        <div style={{ height: "350px" }}>
          <AreaChart 
            title="Purchase Trends (CapEx)" 
            data={chartData.purchaseTrends} 
            dataKey="amount" 
            categoryKey="year" 
            color="#3B82F6" 
            valueFormatter={(val) => `LKR ${(val / 1000).toFixed(1)}k`}
          />
        </div>
        <div style={{ height: "350px" }}>
          <BarChart 
            title="Monthly Maintenance Costs" 
            data={chartData.maintenanceData} 
            dataKey="cost" 
            categoryKey="month" 
            layout="vertical"
            color="#F59E0B"
            valueFormatter={(val) => `LKR ${val}`}
          />
        </div>
      </div>

      {/* Bottom Row: Distribution Pies & Bars */}
      <div style={{ height: "300px" }}>
        <DonutChart title="Assets by Category" data={chartData.categoryData} />
      </div>
      <div style={{ height: "300px" }}>
        <BarChart 
          title="Assets by Department" 
          data={chartData.deptData} 
          dataKey="value" 
          categoryKey="name" 
          layout="horizontal"
          color="#10B981"
        />
      </div>
      <div style={{ height: "300px" }}>
        <DonutChart 
          title="Asset Status Distribution" 
          data={chartData.statusData} 
          colors={["#10B981", "#3B82F6", "#8B5CF6", "#64748B", "#F59E0B"]}
        />
      </div>

    </div>
  );
};
