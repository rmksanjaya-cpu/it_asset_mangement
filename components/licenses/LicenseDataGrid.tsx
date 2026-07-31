"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Edit, Plus, Trash2, Search, ExternalLink, Key } from "lucide-react";

interface SoftwareLicense {
  id: string;
  product: string;
  version: string | null;
  licenseType: string;
  seats: number;
  purchaseDate: string;
  expiryDate: string | null;
  renewalCost: number | null;
  supplier: { name: string } | null;
  _count: { assets: number };
}

export const LicenseDataGrid = () => {
  const [licenses, setLicenses] = useState<SoftwareLicense[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchLicenses = async () => {
    try {
      const res = await fetch("/api/licenses");
      const data = await res.json();
      setLicenses(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLicenses();
  }, []);

  const handleDelete = async (id: string, count: number) => {
    if (count > 0) {
      alert(`Cannot delete this license because it is assigned to ${count} assets. Unassign them first.`);
      return;
    }
    
    if (confirm("Are you sure you want to delete this software license?")) {
      try {
        const res = await fetch(`/api/licenses/${id}`, { method: "DELETE" });
        if (res.ok) fetchLicenses();
        else alert("Failed to delete license.");
      } catch (err) {
        console.error(err);
      }
    }
  };

  const filteredLicenses = licenses.filter(l => 
    l.product.toLowerCase().includes(search.toLowerCase()) || 
    (l.supplier?.name && l.supplier.name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ background: "var(--bg-panel)", borderRadius: "12px", border: "1px solid var(--border-color)", overflow: "hidden", animation: "fadeIn 0.4s ease-out" }}>
      
      <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
        <h2 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 600 }}>License Inventory</h2>
        
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <div style={{ position: "relative" }}>
            <Search size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-secondary)" }} />
            <input 
              type="text" 
              placeholder="Search software..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ padding: "10px 16px 10px 36px", borderRadius: "6px", border: "1px solid var(--border-color)", background: "rgba(0,0,0,0.2)", color: "#fff", width: "250px" }}
            />
          </div>
          <Link href="/licenses/new" className="btn" style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
            <Plus size={16} /> Add License
          </Link>
        </div>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-color)", background: "rgba(255, 255, 255, 0.02)" }}>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)" }}>Product</th>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)" }}>Type</th>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)" }}>Vendor</th>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)" }}>Seats Used</th>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)" }}>Expiry</th>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)", textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ textAlign: "center", padding: "32px", color: "var(--text-secondary)" }}>Loading licenses...</td></tr>
            ) : filteredLicenses.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: "center", padding: "32px", color: "var(--text-secondary)" }}>No licenses found.</td></tr>
            ) : (
              filteredLicenses.map(license => {
                const isExpired = license.expiryDate ? new Date(license.expiryDate) < new Date() : false;
                const isFullyUtilized = license._count.assets >= license.seats;

                return (
                  <tr key={license.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                    <td style={{ padding: "16px" }}>
                      <div style={{ fontWeight: 500, marginBottom: "4px" }}>
                        <Link href={`/licenses/${license.id}`} style={{ color: "var(--primary-color)", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                          {license.product} <ExternalLink size={12} />
                        </Link>
                      </div>
                      <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{license.version || "N/A"}</div>
                    </td>
                    <td style={{ padding: "16px" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", background: "rgba(255,255,255,0.05)", padding: "4px 8px", borderRadius: "12px", fontSize: "0.85rem" }}>
                        <Key size={12} /> {license.licenseType}
                      </span>
                    </td>
                    <td style={{ padding: "16px" }}>{license.supplier?.name || "-"}</td>
                    <td style={{ padding: "16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <div style={{ width: "60px", background: "rgba(0,0,0,0.3)", height: "6px", borderRadius: "3px", overflow: "hidden" }}>
                          <div style={{ width: `${Math.min(100, (license._count.assets / license.seats) * 100)}%`, background: isFullyUtilized ? "var(--danger-color)" : "var(--primary-color)", height: "100%" }}></div>
                        </div>
                        <span style={{ fontSize: "0.85rem", fontWeight: isFullyUtilized ? 600 : 400, color: isFullyUtilized ? "var(--danger-color)" : "inherit" }}>
                          {license._count.assets} / {license.seats}
                        </span>
                      </div>
                    </td>
                    <td style={{ padding: "16px" }}>
                      {license.expiryDate ? (
                        <span style={{ color: isExpired ? "var(--danger-color)" : "inherit" }}>
                          {new Date(license.expiryDate).toLocaleDateString()}
                          {isExpired && " (Expired)"}
                        </span>
                      ) : (
                        <span style={{ color: "var(--text-secondary)" }}>Perpetual</span>
                      )}
                    </td>
                    <td style={{ padding: "16px", textAlign: "right", display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                      <Link href={`/licenses/${license.id}/edit`} className="btn btn-outline" style={{ padding: "6px 10px" }} aria-label="Edit">
                        <Edit size={14} />
                      </Link>
                      <button 
                        onClick={() => handleDelete(license.id, license._count.assets)}
                        className="btn btn-outline" 
                        style={{ padding: "6px 10px", borderColor: "var(--danger-color)", color: "var(--danger-color)" }}
                        aria-label="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
