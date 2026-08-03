"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Trash2, 
  Search, 
  ExternalLink, 
  FileText, 
  DollarSign, 
  AlertTriangle, 
  HelpCircle, 
  ShieldAlert, 
  HeartHandshake, 
  Recycle, 
  CheckCircle2, 
  Calendar,
  Filter,
  RefreshCw,
  Tag,
  Paperclip,
  PlusCircle,
  Building
} from "lucide-react";

export interface DisposalRecord {
  id: string;
  assetId: string;
  disposalType: "Sold" | "Damaged" | "Lost" | "Stolen" | "Donated" | "Recycled" | string;
  disposalDate: string;
  disposalValue: number;
  disposalReason: string;
  approvedBy: string;
  documentUrl: string | null;
  documentName: string | null;
  notes: string | null;
  createdAt: string;
  asset: {
    id: string;
    name: string;
    assetTag: string;
    brand: string | null;
    model: string | null;
    serialNumber: string | null;
    status: string;
    purchaseCost: number;
    category?: { name: string } | null;
    department?: { name: string } | null;
  };
}

interface DisposalDataGridProps {
  assetId?: string;
  title?: string;
  hideHeaderActions?: boolean;
}

export const getDisposalTypeBadge = (type: string) => {
  switch (type) {
    case "Sold":
      return {
        bg: "rgba(16, 185, 129, 0.12)",
        color: "#10B981",
        border: "1px solid rgba(16, 185, 129, 0.3)",
        icon: <DollarSign size={13} />,
      };
    case "Damaged":
      return {
        bg: "rgba(245, 158, 11, 0.12)",
        color: "#F59E0B",
        border: "1px solid rgba(245, 158, 11, 0.3)",
        icon: <AlertTriangle size={13} />,
      };
    case "Lost":
      return {
        bg: "rgba(156, 163, 175, 0.15)",
        color: "#9CA3AF",
        border: "1px solid rgba(156, 163, 175, 0.3)",
        icon: <HelpCircle size={13} />,
      };
    case "Stolen":
      return {
        bg: "rgba(239, 68, 68, 0.15)",
        color: "#EF4444",
        border: "1px solid rgba(239, 68, 68, 0.3)",
        icon: <ShieldAlert size={13} />,
      };
    case "Donated":
      return {
        bg: "rgba(168, 85, 247, 0.15)",
        color: "#A855F7",
        border: "1px solid rgba(168, 85, 247, 0.3)",
        icon: <HeartHandshake size={13} />,
      };
    case "Recycled":
      return {
        bg: "rgba(6, 182, 212, 0.15)",
        color: "#06B6D4",
        border: "1px solid rgba(6, 182, 212, 0.3)",
        icon: <Recycle size={13} />,
      };
    default:
      return {
        bg: "rgba(255, 255, 255, 0.08)",
        color: "var(--text-secondary)",
        border: "1px solid var(--border-color)",
        icon: <Trash2 size={13} />,
      };
  }
};

export const DisposalDataGrid = ({ 
  assetId, 
  title, 
  hideHeaderActions = false 
}: DisposalDataGridProps) => {
  const [disposals, setDisposals] = useState<DisposalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");

  const fetchDisposals = async () => {
    setLoading(true);
    try {
      const url = assetId ? `/api/disposals?assetId=${assetId}` : "/api/disposals";
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to load disposal records");
      const data = await res.json();
      setDisposals(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDisposals();
  }, [assetId]);

  const filteredDisposals = disposals.filter((d) => {
    const matchSearch =
      (d.asset?.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (d.asset?.assetTag || "").toLowerCase().includes(search.toLowerCase()) ||
      (d.disposalType || "").toLowerCase().includes(search.toLowerCase()) ||
      (d.approvedBy || "").toLowerCase().includes(search.toLowerCase()) ||
      (d.disposalReason || "").toLowerCase().includes(search.toLowerCase()) ||
      (d.asset?.department?.name || "").toLowerCase().includes(search.toLowerCase());

    const matchType = typeFilter === "ALL" || d.disposalType === typeFilter;

    return matchSearch && matchType;
  });

  return (
    <div 
      style={{ 
        background: "var(--bg-panel)", 
        borderRadius: "12px", 
        border: "1px solid var(--border-color)", 
        overflow: "hidden", 
        animation: "fadeIn 0.4s ease-out" 
      }}
    >
      {/* Header bar */}
      <div 
        style={{ 
          padding: "20px 24px", 
          borderBottom: "1px solid var(--border-color)", 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "center", 
          flexWrap: "wrap", 
          gap: "16px" 
        }}
      >
        <h2 
          style={{ 
            margin: 0, 
            fontSize: "1.2rem", 
            fontWeight: 600, 
            display: "flex", 
            alignItems: "center", 
            gap: "10px" 
          }}
        >
          <Trash2 size={20} color="#EF4444" />
          {title || (assetId ? "Asset Disposal & Decommissioning Record" : "Asset Disposal & Decommissioning Logs")}
        </h2>

        {!hideHeaderActions && (
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
            {/* Search */}
            <div style={{ position: "relative" }}>
              <Search 
                size={16} 
                style={{ 
                  position: "absolute", 
                  left: "12px", 
                  top: "50%", 
                  transform: "translateY(-50%)", 
                  color: "var(--text-secondary)" 
                }} 
              />
              <input 
                type="text" 
                placeholder="Search disposals, tags, reasons..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ 
                  padding: "9px 16px 9px 36px", 
                  borderRadius: "6px", 
                  border: "1px solid var(--border-color)", 
                  background: "rgba(0,0,0,0.25)", 
                  color: "#fff", 
                  width: "240px",
                  fontSize: "0.9rem"
                }}
              />
            </div>

            {/* Type Filter */}
            <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
              <Filter size={15} style={{ position: "absolute", left: "10px", color: "var(--text-secondary)" }} />
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                style={{
                  padding: "9px 12px 9px 32px",
                  borderRadius: "6px",
                  border: "1px solid var(--border-color)",
                  background: "rgba(0,0,0,0.25)",
                  color: "var(--text-primary)",
                  fontSize: "0.9rem",
                  cursor: "pointer"
                }}
              >
                <option value="ALL">All Disposal Types</option>
                <option value="Sold">Sold</option>
                <option value="Damaged">Damaged</option>
                <option value="Lost">Lost</option>
                <option value="Stolen">Stolen</option>
                <option value="Donated">Donated</option>
                <option value="Recycled">Recycled</option>
              </select>
            </div>

            {/* Refresh Button */}
            <button
              onClick={fetchDisposals}
              className="btn btn-outline"
              style={{ padding: "9px 12px" }}
              title="Refresh Records"
              aria-label="Refresh Records"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            </button>

            {/* New Disposal Action */}
            <Link 
              href={assetId ? `/disposals/new?assetId=${assetId}` : "/disposals/new"} 
              className="btn btn-danger" 
              style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#DC2626" }}
            >
              <PlusCircle size={16} /> Decommission Asset
            </Link>
          </div>
        )}
      </div>

      {/* Table Content */}
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-color)", background: "rgba(255, 255, 255, 0.02)" }}>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)", minWidth: "120px" }}>Disposal Date</th>
              {!assetId && (
                <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)", minWidth: "180px" }}>Asset Details</th>
              )}
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)", minWidth: "130px" }}>Disposal Type</th>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)", minWidth: "120px" }}>Disposal Value</th>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)", minWidth: "200px" }}>Disposal Reason</th>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)", minWidth: "140px" }}>Approved By</th>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)", minWidth: "120px" }}>Evidence</th>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)", textAlign: "right", minWidth: "100px" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td 
                  colSpan={assetId ? 7 : 8} 
                  style={{ textAlign: "center", padding: "40px", color: "var(--text-secondary)" }}
                >
                  <RefreshCw size={24} style={{ animation: "spin 1s linear infinite", marginBottom: "8px", opacity: 0.5 }} />
                  <div>Loading disposal records...</div>
                </td>
              </tr>
            ) : filteredDisposals.length === 0 ? (
              <tr>
                <td 
                  colSpan={assetId ? 7 : 8} 
                  style={{ textAlign: "center", padding: "48px 24px", color: "var(--text-secondary)" }}
                >
                  <Trash2 size={36} style={{ opacity: 0.25, marginBottom: "12px" }} />
                  <div style={{ fontSize: "1.05rem", fontWeight: 500, marginBottom: "4px" }}>
                    No disposal records found
                  </div>
                  <p style={{ fontSize: "0.85rem", maxWidth: "400px", margin: "0 auto 16px auto" }}>
                    {search || typeFilter !== "ALL" 
                      ? "No records match your search filter criteria."
                      : "No assets have been decommissioned or disposed yet."}
                  </p>
                  <Link 
                    href={assetId ? `/disposals/new?assetId=${assetId}` : "/disposals/new"} 
                    className="btn"
                    style={{ fontSize: "0.85rem", padding: "8px 16px" }}
                  >
                    Decommission Asset
                  </Link>
                </td>
              </tr>
            ) : (
              filteredDisposals.map((d) => {
                const badge = getDisposalTypeBadge(d.disposalType);
                return (
                  <tr 
                    key={d.id} 
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.05)", transition: "background 0.15s ease" }}
                  >
                    {/* Disposal Date */}
                    <td style={{ padding: "16px", verticalAlign: "top" }}>
                      <div style={{ fontWeight: 600, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: "6px" }}>
                        <Calendar size={14} color="#EF4444" />
                        {new Date(d.disposalDate).toLocaleDateString(undefined, {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </div>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "4px" }}>
                        REF: {d.id.slice(-6).toUpperCase()}
                      </div>
                    </td>

                    {/* Asset Details */}
                    {!assetId && (
                      <td style={{ padding: "16px", verticalAlign: "top" }}>
                        <div style={{ fontWeight: 600 }}>
                          <Link 
                            href={`/assets/${d.assetId}`} 
                            style={{ 
                              color: "var(--primary-color)", 
                              textDecoration: "none", 
                              display: "inline-flex", 
                              alignItems: "center", 
                              gap: "6px" 
                            }}
                          >
                            {d.asset?.name || "Asset"} <ExternalLink size={12} />
                          </Link>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "4px" }}>
                          <span 
                            style={{ 
                              fontSize: "0.75rem", 
                              background: "rgba(255, 255, 255, 0.08)", 
                              padding: "2px 6px", 
                              borderRadius: "4px", 
                              fontFamily: "monospace",
                              color: "var(--text-primary)"
                            }}
                          >
                            <Tag size={10} style={{ display: "inline", marginRight: "3px" }} />
                            {d.asset?.assetTag}
                          </span>
                          {d.asset?.department && (
                            <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: "3px" }}>
                              <Building size={11} /> {d.asset.department.name}
                            </span>
                          )}
                        </div>
                      </td>
                    )}

                    {/* Disposal Type */}
                    <td style={{ padding: "16px", verticalAlign: "top" }}>
                      <div 
                        style={{ 
                          display: "inline-flex", 
                          alignItems: "center", 
                          gap: "6px", 
                          background: badge.bg, 
                          color: badge.color, 
                          border: badge.border, 
                          padding: "4px 10px", 
                          borderRadius: "6px", 
                          fontSize: "0.8rem", 
                          fontWeight: 600 
                        }}
                      >
                        {badge.icon}
                        {d.disposalType}
                      </div>
                    </td>

                    {/* Disposal Value */}
                    <td style={{ padding: "16px", verticalAlign: "top" }}>
                      <div style={{ fontWeight: 700, color: d.disposalValue > 0 ? "var(--success-color)" : "var(--text-secondary)" }}>
                        ${d.disposalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "2px" }}>
                        {d.disposalValue > 0 ? "Recovered" : "Write-Off"}
                      </div>
                    </td>

                    {/* Disposal Reason */}
                    <td style={{ padding: "16px", verticalAlign: "top", maxWidth: "240px" }}>
                      <div 
                        style={{ 
                          fontWeight: 500, 
                          color: "var(--text-primary)", 
                          whiteSpace: "nowrap", 
                          overflow: "hidden", 
                          textOverflow: "ellipsis" 
                        }} 
                        title={d.disposalReason}
                      >
                        {d.disposalReason}
                      </div>
                      {d.notes && (
                        <div 
                          style={{ 
                            fontSize: "0.8rem", 
                            color: "var(--text-secondary)", 
                            marginTop: "4px", 
                            whiteSpace: "nowrap", 
                            overflow: "hidden", 
                            textOverflow: "ellipsis" 
                          }} 
                          title={d.notes}
                        >
                          Note: {d.notes}
                        </div>
                      )}
                    </td>

                    {/* Approved By */}
                    <td style={{ padding: "16px", verticalAlign: "top" }}>
                      <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(16, 185, 129, 0.1)", color: "var(--success-color)", padding: "4px 8px", borderRadius: "6px", fontSize: "0.8rem", fontWeight: 600 }}>
                        <CheckCircle2 size={13} />
                        {d.approvedBy}
                      </div>
                    </td>

                    {/* Evidence Document */}
                    <td style={{ padding: "16px", verticalAlign: "top" }}>
                      {d.documentUrl ? (
                        <a 
                          href={d.documentUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          style={{ 
                            display: "inline-flex", 
                            alignItems: "center", 
                            gap: "5px", 
                            color: "var(--primary-color)", 
                            fontSize: "0.8rem",
                            textDecoration: "none",
                            background: "rgba(59, 130, 246, 0.1)",
                            padding: "4px 8px",
                            borderRadius: "4px"
                          }}
                          title={d.documentName || "View Evidence Document"}
                        >
                          <Paperclip size={12} /> {d.documentName ? (d.documentName.length > 14 ? d.documentName.slice(0, 14) + "..." : d.documentName) : "Attached"}
                        </a>
                      ) : (
                        <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)", opacity: 0.6 }}>
                          No document
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td style={{ padding: "16px", verticalAlign: "top", textAlign: "right" }}>
                      <Link 
                        href={`/disposals/${d.id}`} 
                        className="btn btn-outline" 
                        style={{ 
                          padding: "6px 10px", 
                          fontSize: "0.8rem", 
                          display: "inline-flex", 
                          alignItems: "center", 
                          gap: "6px" 
                        }}
                        title="View Official Decommissioning Certificate"
                      >
                        <FileText size={14} /> Certificate
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
