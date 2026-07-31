"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Search, ExternalLink, ShieldCheck, ShieldAlert, AlertTriangle, XCircle, Clock } from "lucide-react";

export type WarrantyStatus = "ACTIVE" | "EXPIRING_30" | "EXPIRING_60" | "EXPIRED" | "NO_WARRANTY";

export interface AssetWithWarranty {
  id: string;
  assetTag: string;
  name: string;
  warrantyStart: string | null;
  warrantyEnd: string | null;
  warrantyStatus: WarrantyStatus;
  daysRemaining: number | null;
  supplierName: string | null;
}

export const WarrantyDataGrid = () => {
  const [assets, setAssets] = useState<AssetWithWarranty[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<WarrantyStatus | "ALL">("ALL");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/warranties")
      .then(res => res.json())
      .then(data => {
        // filter out NO_WARRANTY if they don't even have a warranty set
        const onlyWarrantied = data.filter((a: AssetWithWarranty) => a.warrantyStatus !== "NO_WARRANTY");
        setAssets(onlyWarrantied);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    return {
      total: assets.length,
      active: assets.filter(a => a.warrantyStatus === "ACTIVE").length,
      expiring30: assets.filter(a => a.warrantyStatus === "EXPIRING_30").length,
      expiring60: assets.filter(a => a.warrantyStatus === "EXPIRING_60").length,
      expired: assets.filter(a => a.warrantyStatus === "EXPIRED").length,
    };
  }, [assets]);

  const filteredAssets = assets.filter(a => {
    const matchesSearch = a.name.toLowerCase().includes(search.toLowerCase()) || 
                          a.assetTag.toLowerCase().includes(search.toLowerCase()) ||
                          (a.supplierName && a.supplierName.toLowerCase().includes(search.toLowerCase()));
    
    const matchesFilter = filter === "ALL" || a.warrantyStatus === filter;

    return matchesSearch && matchesFilter;
  });

  const getStatusConfig = (status: WarrantyStatus) => {
    switch (status) {
      case "ACTIVE":
        return { label: "Active", icon: <ShieldCheck size={14} />, color: "var(--success-color)", bg: "rgba(16, 185, 129, 0.1)" };
      case "EXPIRING_60":
        return { label: "Expiring < 60 Days", icon: <Clock size={14} />, color: "var(--warning-color)", bg: "rgba(245, 158, 11, 0.1)" };
      case "EXPIRING_30":
        return { label: "Expiring < 30 Days", icon: <AlertTriangle size={14} />, color: "var(--danger-color)", bg: "rgba(239, 68, 68, 0.1)" };
      case "EXPIRED":
        return { label: "Expired", icon: <XCircle size={14} />, color: "var(--text-secondary)", bg: "rgba(255, 255, 255, 0.05)" };
      default:
        return { label: "Unknown", icon: null, color: "var(--text-secondary)", bg: "transparent" };
    }
  };

  return (
    <div style={{ animation: "fadeIn 0.5s ease-out" }}>
      
      {/* KPI Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "24px", marginBottom: "32px" }}>
        <div 
          onClick={() => setFilter("ALL")}
          style={{ background: filter === "ALL" ? "rgba(255,255,255,0.05)" : "var(--bg-panel)", padding: "20px", borderRadius: "12px", border: `1px solid ${filter === "ALL" ? "var(--primary-color)" : "var(--border-color)"}`, cursor: "pointer", transition: "all 0.2s" }}
        >
          <div style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "8px" }}>Tracked Warranties</div>
          <div style={{ fontSize: "2rem", fontWeight: 700 }}>{stats.total}</div>
        </div>
        
        <div 
          onClick={() => setFilter("ACTIVE")}
          style={{ background: filter === "ACTIVE" ? "rgba(16, 185, 129, 0.05)" : "var(--bg-panel)", padding: "20px", borderRadius: "12px", border: `1px solid ${filter === "ACTIVE" ? "var(--success-color)" : "var(--border-color)"}`, cursor: "pointer", transition: "all 0.2s" }}
        >
          <div style={{ color: "var(--success-color)", fontSize: "0.9rem", marginBottom: "8px", display: "flex", alignItems: "center", gap: "6px" }}><ShieldCheck size={16}/> Active</div>
          <div style={{ fontSize: "2rem", fontWeight: 700 }}>{stats.active}</div>
        </div>

        <div 
          onClick={() => setFilter("EXPIRING_60")}
          style={{ background: filter === "EXPIRING_60" ? "rgba(245, 158, 11, 0.05)" : "var(--bg-panel)", padding: "20px", borderRadius: "12px", border: `1px solid ${filter === "EXPIRING_60" ? "var(--warning-color)" : "var(--border-color)"}`, cursor: "pointer", transition: "all 0.2s" }}
        >
          <div style={{ color: "var(--warning-color)", fontSize: "0.9rem", marginBottom: "8px", display: "flex", alignItems: "center", gap: "6px" }}><Clock size={16}/> &lt; 60 Days</div>
          <div style={{ fontSize: "2rem", fontWeight: 700 }}>{stats.expiring60}</div>
        </div>

        <div 
          onClick={() => setFilter("EXPIRING_30")}
          style={{ background: filter === "EXPIRING_30" ? "rgba(239, 68, 68, 0.05)" : "var(--bg-panel)", padding: "20px", borderRadius: "12px", border: `1px solid ${filter === "EXPIRING_30" ? "var(--danger-color)" : "var(--border-color)"}`, cursor: "pointer", transition: "all 0.2s" }}
        >
          <div style={{ color: "var(--danger-color)", fontSize: "0.9rem", marginBottom: "8px", display: "flex", alignItems: "center", gap: "6px" }}><ShieldAlert size={16}/> &lt; 30 Days</div>
          <div style={{ fontSize: "2rem", fontWeight: 700 }}>{stats.expiring30}</div>
        </div>

        <div 
          onClick={() => setFilter("EXPIRED")}
          style={{ background: filter === "EXPIRED" ? "rgba(255,255,255,0.08)" : "var(--bg-panel)", padding: "20px", borderRadius: "12px", border: `1px solid ${filter === "EXPIRED" ? "var(--text-secondary)" : "var(--border-color)"}`, cursor: "pointer", transition: "all 0.2s" }}
        >
          <div style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "8px", display: "flex", alignItems: "center", gap: "6px" }}><XCircle size={16}/> Expired</div>
          <div style={{ fontSize: "2rem", fontWeight: 700 }}>{stats.expired}</div>
        </div>
      </div>

      {/* Data Grid */}
      <div style={{ background: "var(--bg-panel)", borderRadius: "12px", border: "1px solid var(--border-color)", overflow: "hidden" }}>
        
        <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
          <h2 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 600 }}>
            {filter === "ALL" ? "All Warranties" : getStatusConfig(filter as WarrantyStatus).label}
          </h2>
          
          <div style={{ position: "relative" }}>
            <Search size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-secondary)" }} />
            <input 
              type="text" 
              placeholder="Search assets..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ padding: "10px 16px 10px 36px", borderRadius: "6px", border: "1px solid var(--border-color)", background: "rgba(0,0,0,0.2)", color: "#fff", width: "250px" }}
            />
          </div>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border-color)", background: "rgba(255, 255, 255, 0.02)" }}>
                <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)" }}>Asset</th>
                <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)" }}>Supplier</th>
                <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)" }}>Warranty Period</th>
                <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)" }}>Time Remaining</th>
                <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} style={{ textAlign: "center", padding: "32px", color: "var(--text-secondary)" }}>Loading warranty data...</td></tr>
              ) : filteredAssets.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: "center", padding: "32px", color: "var(--text-secondary)" }}>No assets match the current filter.</td></tr>
              ) : (
                filteredAssets.map(asset => {
                  const config = getStatusConfig(asset.warrantyStatus);
                  
                  return (
                    <tr key={asset.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                      <td style={{ padding: "16px" }}>
                        <div style={{ fontWeight: 500, marginBottom: "4px" }}>
                          <Link href={`/assets/${asset.id}`} style={{ color: "var(--primary-color)", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                            {asset.name} <ExternalLink size={12} />
                          </Link>
                        </div>
                        <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{asset.assetTag}</div>
                      </td>
                      <td style={{ padding: "16px" }}>{asset.supplierName || "-"}</td>
                      <td style={{ padding: "16px", fontSize: "0.9rem" }}>
                        {asset.warrantyStart && asset.warrantyEnd ? (
                          <>
                            <div>Start: {new Date(asset.warrantyStart).toLocaleDateString()}</div>
                            <div style={{ color: "var(--text-secondary)" }}>End: {new Date(asset.warrantyEnd).toLocaleDateString()}</div>
                          </>
                        ) : "-"}
                      </td>
                      <td style={{ padding: "16px" }}>
                        {asset.daysRemaining !== null ? (
                          asset.daysRemaining < 0 ? (
                            <span style={{ color: "var(--text-secondary)" }}>Expired {Math.abs(asset.daysRemaining)} days ago</span>
                          ) : (
                            <span style={{ fontWeight: asset.daysRemaining <= 60 ? 600 : 400, color: asset.daysRemaining <= 30 ? "var(--danger-color)" : (asset.daysRemaining <= 60 ? "var(--warning-color)" : "inherit") }}>
                              {asset.daysRemaining} days left
                            </span>
                          )
                        ) : "-"}
                      </td>
                      <td style={{ padding: "16px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: config.bg, color: config.color, padding: "4px 10px", borderRadius: "12px", fontSize: "0.85rem", fontWeight: 500 }}>
                          {config.icon} {config.label}
                        </span>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
