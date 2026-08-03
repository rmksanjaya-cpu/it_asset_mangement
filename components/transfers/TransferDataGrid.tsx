"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  ArrowRightLeft, 
  Search, 
  ExternalLink, 
  FileText, 
  ArrowRight, 
  User, 
  Building, 
  CheckCircle2, 
  Calendar,
  Filter,
  RefreshCw,
  Tag
} from "lucide-react";

export interface TransferRecord {
  id: string;
  assetId: string;
  fromDepartmentId: string | null;
  toDepartmentId: string;
  fromEmployee: string | null;
  toEmployee: string | null;
  transferDate: string;
  reason: string;
  approvedBy: string;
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
    officeLocation: string | null;
  };
  fromDepartment: {
    id: string;
    name: string;
  } | null;
  toDepartment: {
    id: string;
    name: string;
  };
}

interface TransferDataGridProps {
  assetId?: string;
  title?: string;
  hideHeaderActions?: boolean;
}

export const TransferDataGrid = ({ 
  assetId, 
  title, 
  hideHeaderActions = false 
}: TransferDataGridProps) => {
  const [transfers, setTransfers] = useState<TransferRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([]);

  const fetchTransfers = async () => {
    setLoading(true);
    try {
      const url = assetId ? `/api/transfers?assetId=${assetId}` : "/api/transfers";
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to load transfers");
      const data = await res.json();
      setTransfers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransfers();
    // Fetch departments for filtering if not on asset-specific view
    if (!assetId) {
      fetch("/api/departments")
        .then(res => res.json())
        .then(data => setDepartments(data))
        .catch(console.error);
    }
  }, [assetId]);

  const filteredTransfers = transfers.filter((t) => {
    const matchSearch =
      (t.asset?.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (t.asset?.assetTag || "").toLowerCase().includes(search.toLowerCase()) ||
      (t.fromDepartment?.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (t.toDepartment?.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (t.fromEmployee || "").toLowerCase().includes(search.toLowerCase()) ||
      (t.toEmployee || "").toLowerCase().includes(search.toLowerCase()) ||
      (t.approvedBy || "").toLowerCase().includes(search.toLowerCase()) ||
      (t.reason || "").toLowerCase().includes(search.toLowerCase());

    const matchDept =
      departmentFilter === "ALL" ||
      t.fromDepartmentId === departmentFilter ||
      t.toDepartmentId === departmentFilter;

    return matchSearch && matchDept;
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
          <ArrowRightLeft size={20} color="var(--primary-color)" />
          {title || (assetId ? "Asset Relocation & Transfer History" : "Departmental Asset Transfers")}
        </h2>

        {!hideHeaderActions && (
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
            {/* Search Input */}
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
                placeholder="Search transfers, tags, staff..." 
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

            {/* Department Filter */}
            {!assetId && departments.length > 0 && (
              <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                <Filter size={15} style={{ position: "absolute", left: "10px", color: "var(--text-secondary)" }} />
                <select
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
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
                  <option value="ALL">All Departments</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Refresh */}
            <button
              onClick={fetchTransfers}
              className="btn btn-outline"
              style={{ padding: "9px 12px" }}
              title="Refresh Transfers"
              aria-label="Refresh Transfers"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            </button>

            {/* New Transfer Button */}
            <Link 
              href={assetId ? `/transfers/new?assetId=${assetId}` : "/transfers/new"} 
              className="btn" 
              style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
            >
              <ArrowRightLeft size={16} /> Initiate Transfer
            </Link>
          </div>
        )}
      </div>

      {/* Table Content */}
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-color)", background: "rgba(255, 255, 255, 0.02)" }}>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)", minWidth: "120px" }}>Transfer Date</th>
              {!assetId && (
                <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)", minWidth: "180px" }}>Asset Details</th>
              )}
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)", minWidth: "220px" }}>From (Origin)</th>
              <th style={{ width: "32px", padding: "16px 0", textAlign: "center" }}></th>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)", minWidth: "220px" }}>To (Destination)</th>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)", minWidth: "180px" }}>Reason & Justification</th>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)", minWidth: "140px" }}>Approved By</th>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)", textAlign: "right", minWidth: "110px" }}>Actions</th>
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
                  <div>Loading asset transfer records...</div>
                </td>
              </tr>
            ) : filteredTransfers.length === 0 ? (
              <tr>
                <td 
                  colSpan={assetId ? 7 : 8} 
                  style={{ textAlign: "center", padding: "48px 24px", color: "var(--text-secondary)" }}
                >
                  <ArrowRightLeft size={36} style={{ opacity: 0.25, marginBottom: "12px" }} />
                  <div style={{ fontSize: "1.05rem", fontWeight: 500, marginBottom: "4px" }}>
                    No asset transfers found
                  </div>
                  <p style={{ fontSize: "0.85rem", maxWidth: "400px", margin: "0 auto 16px auto" }}>
                    {search || departmentFilter !== "ALL" 
                      ? "No records match your search criteria. Try adjusting filters."
                      : "No departmental or custodian relocations have been recorded yet."}
                  </p>
                  <Link 
                    href={assetId ? `/transfers/new?assetId=${assetId}` : "/transfers/new"} 
                    className="btn"
                    style={{ fontSize: "0.85rem", padding: "8px 16px" }}
                  >
                    Initiate Transfer
                  </Link>
                </td>
              </tr>
            ) : (
              filteredTransfers.map((t) => (
                <tr 
                  key={t.id} 
                  style={{ borderBottom: "1px solid rgba(255,255,255,0.05)", transition: "background 0.15s ease" }}
                >
                  {/* Transfer Date */}
                  <td style={{ padding: "16px", verticalAlign: "top" }}>
                    <div style={{ fontWeight: 600, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: "6px" }}>
                      <Calendar size={14} color="var(--primary-color)" />
                      {new Date(t.transferDate).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "4px" }}>
                      ID: {t.id.slice(-6).toUpperCase()}
                    </div>
                  </td>

                  {/* Asset Column (if not scoped to single asset) */}
                  {!assetId && (
                    <td style={{ padding: "16px", verticalAlign: "top" }}>
                      <div style={{ fontWeight: 600 }}>
                        <Link 
                          href={`/assets/${t.assetId}`} 
                          style={{ 
                            color: "var(--primary-color)", 
                            textDecoration: "none", 
                            display: "inline-flex", 
                            alignItems: "center", 
                            gap: "6px" 
                          }}
                        >
                          {t.asset?.name || "Asset"} <ExternalLink size={12} />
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
                          {t.asset?.assetTag}
                        </span>
                        {t.asset?.brand && (
                          <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                            {t.asset.brand}
                          </span>
                        )}
                      </div>
                    </td>
                  )}

                  {/* Origin */}
                  <td style={{ padding: "16px", verticalAlign: "top" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 600, color: "var(--text-primary)" }}>
                      <Building size={14} color="var(--text-secondary)" />
                      {t.fromDepartment?.name || <span style={{ color: "var(--text-secondary)", fontStyle: "italic" }}>Unassigned Dept</span>}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "4px" }}>
                      <User size={13} />
                      {t.fromEmployee ? (
                        <span>{t.fromEmployee}</span>
                      ) : (
                        <span style={{ fontStyle: "italic", opacity: 0.7 }}>Unassigned Employee</span>
                      )}
                    </div>
                  </td>

                  {/* Transfer Route Arrow */}
                  <td style={{ padding: "16px 0", verticalAlign: "middle", textAlign: "center" }}>
                    <div 
                      style={{ 
                        display: "inline-flex", 
                        alignItems: "center", 
                        justifyContent: "center", 
                        width: "26px", 
                        height: "26px", 
                        borderRadius: "50%", 
                        background: "rgba(59, 130, 246, 0.12)", 
                        color: "var(--primary-color)" 
                      }}
                    >
                      <ArrowRight size={14} />
                    </div>
                  </td>

                  {/* Destination */}
                  <td style={{ padding: "16px", verticalAlign: "top" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 600, color: "var(--success-color)" }}>
                      <Building size={14} />
                      {t.toDepartment?.name}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "4px" }}>
                      <User size={13} />
                      {t.toEmployee ? (
                        <span style={{ color: "var(--text-primary)", fontWeight: 500 }}>{t.toEmployee}</span>
                      ) : (
                        <span style={{ fontStyle: "italic", opacity: 0.7 }}>Department Pool (Unassigned)</span>
                      )}
                    </div>
                  </td>

                  {/* Reason & Justification */}
                  <td style={{ padding: "16px", verticalAlign: "top", maxWidth: "260px" }}>
                    <div 
                      style={{ 
                        fontWeight: 500, 
                        color: "var(--text-primary)", 
                        whiteSpace: "nowrap", 
                        overflow: "hidden", 
                        textOverflow: "ellipsis" 
                      }} 
                      title={t.reason}
                    >
                      {t.reason}
                    </div>
                    {t.notes && (
                      <div 
                        style={{ 
                          fontSize: "0.8rem", 
                          color: "var(--text-secondary)", 
                          marginTop: "4px", 
                          whiteSpace: "nowrap", 
                          overflow: "hidden", 
                          textOverflow: "ellipsis" 
                        }} 
                        title={t.notes}
                      >
                        Note: {t.notes}
                      </div>
                    )}
                  </td>

                  {/* Approved By */}
                  <td style={{ padding: "16px", verticalAlign: "top" }}>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(16, 185, 129, 0.1)", color: "var(--success-color)", padding: "4px 8px", borderRadius: "6px", fontSize: "0.8rem", fontWeight: 600 }}>
                      <CheckCircle2 size={13} />
                      {t.approvedBy}
                    </div>
                  </td>

                  {/* Actions */}
                  <td style={{ padding: "16px", verticalAlign: "top", textAlign: "right" }}>
                    <Link 
                      href={`/transfers/${t.id}`} 
                      className="btn btn-outline" 
                      style={{ 
                        padding: "6px 10px", 
                        fontSize: "0.8rem", 
                        display: "inline-flex", 
                        alignItems: "center", 
                        gap: "6px" 
                      }}
                      title="View Official Transfer Certificate / Slip"
                    >
                      <FileText size={14} /> Slip
                    </Link>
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
