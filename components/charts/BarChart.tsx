"use client";

import React from "react";
import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Card } from "../ui/Card";

interface BarChartProps {
  title: string;
  data: Record<string, string | number>[];
  dataKey: string;
  categoryKey: string;
  layout?: "horizontal" | "vertical";
  color?: string;
  valueFormatter?: (value: number) => string;
}

export const BarChart = ({ 
  title, 
  data, 
  dataKey, 
  categoryKey, 
  layout = "horizontal", 
  color = "#3B82F6",
  valueFormatter = (val) => val.toString()
}: BarChartProps) => {
  return (
    <Card style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <h3 style={{ marginBottom: "16px", fontSize: "1rem", fontWeight: 600 }}>{title}</h3>
      <div style={{ flex: 1, minHeight: "250px" }}>
        <ResponsiveContainer width="100%" height="100%">
          <RechartsBarChart data={data} layout={layout} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={layout === "vertical"} horizontal={layout === "horizontal"} />
            
            {layout === "horizontal" ? (
              <>
                <XAxis dataKey={categoryKey} stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={valueFormatter} />
              </>
            ) : (
              <>
                <XAxis type="number" stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={valueFormatter} />
                <YAxis dataKey={categoryKey} type="category" stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} width={80} />
              </>
            )}

            <Tooltip 
              cursor={{ fill: "rgba(255,255,255,0.05)" }}
              contentStyle={{ background: "rgba(11, 15, 25, 0.9)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px" }}
              itemStyle={{ color: "#fff" }}
              formatter={(value) => [valueFormatter(value as number), title]}
            />
            <Bar dataKey={dataKey} fill={color} radius={4} />
          </RechartsBarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
