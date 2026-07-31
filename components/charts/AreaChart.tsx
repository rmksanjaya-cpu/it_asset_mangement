"use client";

import React from "react";
import { AreaChart as RechartsAreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Card } from "../ui/Card";

interface AreaChartProps {
  title: string;
  data: Record<string, string | number>[];
  dataKey: string;
  categoryKey: string;
  color?: string;
  valueFormatter?: (value: number) => string;
}

export const AreaChart = ({ 
  title, 
  data, 
  dataKey, 
  categoryKey, 
  color = "#10B981",
  valueFormatter = (val) => val.toString()
}: AreaChartProps) => {
  return (
    <Card style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <h3 style={{ marginBottom: "16px", fontSize: "1rem", fontWeight: 600 }}>{title}</h3>
      <div style={{ flex: 1, minHeight: "250px" }}>
        <ResponsiveContainer width="100%" height="100%">
          <RechartsAreaChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id={`color-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={color} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
            <XAxis dataKey={categoryKey} stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={valueFormatter} />
            <Tooltip 
              contentStyle={{ background: "rgba(11, 15, 25, 0.9)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px" }}
              itemStyle={{ color: "#fff" }}
              formatter={(value) => [valueFormatter(value as number), title]}
            />
            <Area type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} fillOpacity={1} fill={`url(#color-${dataKey})`} />
          </RechartsAreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
