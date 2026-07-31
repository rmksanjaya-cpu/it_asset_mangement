"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Edit, Search, ExternalLink, Wrench, Settings } from "lucide-react";

interface MaintenanceRecord {
  id: string;
  type: string;
  serviceProvider: string;
  supplier: { name: string } | null;
  date: string;
  cost: number;
  description: string;
  asset: { name: string; assetTag: string };
  assetId: string;
}

export const MaintenanceDataGrid = ({ assetId }: { assetId?: string }) => {
  const [records, setRecords] = useState<MaintenanceRecord[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/maintenance")
      .then(res => res.json())
      .then(data => {
        if (assetId) {
          setRecords(data.filter((r: MaintenanceRecord) => r.assetId === assetId));
        } else {
          setRecords(data);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [assetId]);

  const filteredRecords = records.filter(r => 
    r.description.toLowerCase().includes(search.toLowerCase()) || 
    r.asset.name.toLowerCase().includes(search.toLowerCase()) ||
    r.asset.assetTag.toLowerCase().includes(search.toLowerCase()) ||
    r.type.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ background: "var(--bg-panel)", borderRadius: "12px", border: "1px solid var(--border-color)", overflow: "hidden", animation: "fadeIn 0.4s ease-out" }}>
      
      <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
        <h2 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px" }}>
          {assetId ? <Settings size={20} color="var(--primary-color)" /> : <Wrench size={20} color="var(--primary-color)" />}
          {assetId ? "Maintenance History" : "Global Maintenance Logs"}
        </h2>
        
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <div style={{ position: "relative" }}>
            <Search size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-secondary)" }} />
            <input 
              type="text" 
              placeholder="Search logs..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ padding: "10px 16px 10px 36px", borderRadius: "6px", border: "1px solid var(--border-color)", background: "rgba(0,0,0,0.2)", color: "#fff", width: "250px" }}
            />
          </div>
          {/* Note: In a real app, passing assetId here could pre-fill the "New Maintenance" form */}
          <Link href="/maintenance/new" className="btn" style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
            Log Maintenance
          </Link>
        </div>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-color)", background: "rgba(255, 255, 255, 0.02)" }}>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)" }}>Date</th>
              {!assetId && <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)" }}>Asset</th>}
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)" }}>Type & Provider</th>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)" }}>Description</th>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)" }}>Cost</th>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)", textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={assetId ? 5 : 6} style={{ textAlign: "center", padding: "32px", color: "var(--text-secondary)" }}>Loading records...</td></tr>
            ) : filteredRecords.length === 0 ? (
              <tr><td colSpan={assetId ? 5 : 6} style={{ textAlign: "center", padding: "32px", color: "var(--text-secondary)" }}>No maintenance records found.</td></tr>
            ) : (
              filteredRecords.map(record => (
                <tr key={record.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  <td style={{ padding: "16px", fontWeight: 500 }}>
                    {new Date(record.date).toLocaleDateString()}
                  </td>
                  
                  {!assetId && (
                    <td style={{ padding: "16px" }}>
                      <div style={{ fontWeight: 500, marginBottom: "4px" }}>
                        <Link href={`/assets/${record.assetId}`} style={{ color: "var(--primary-color)", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                          {record.asset.name} <ExternalLink size={12} />
                        </Link>
                      </div>
                      <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{record.asset.assetTag}</div>
                    </td>
                  )}
                  
                  <td style={{ padding: "16px" }}>
                    <div style={{ fontWeight: 500 }}>{record.type}</div>
                    <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                      {record.serviceProvider} {record.supplier ? `(${record.supplier.name})` : ""}
                    </div>
                  </td>
                  
                  <td style={{ padding: "16px", maxWidth: "300px" }}>
                    <div style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} title={record.description}>
                      {record.description}
                    </div>
                  </td>
                  
                  <td style={{ padding: "16px", fontWeight: 500 }}>
                    LKR {record.cost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  
                  <td style={{ padding: "16px", textAlign: "right" }}>
                    <Link href={`/maintenance/${record.id}/edit`} className="btn btn-outline" style={{ padding: "6px 10px" }} aria-label="Edit">
                      <Edit size={14} />
                    </Link>
                    {/* Intentionally missing Delete button to ensure permanence */}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
