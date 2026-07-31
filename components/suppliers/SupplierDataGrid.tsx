"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Edit, Plus, Trash2, Search, ExternalLink } from "lucide-react";
import { Supplier } from "@prisma/client";

type SupplierWithCount = Supplier & { _count: { assets: number } };

export const SupplierDataGrid = () => {
  const [suppliers, setSuppliers] = useState<SupplierWithCount[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchSuppliers = async () => {
    try {
      const res = await fetch("/api/suppliers");
      const data = await res.json();
      setSuppliers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleDelete = async (id: string, count: number) => {
    if (count > 0) {
      alert(`Cannot delete this supplier because it is associated with ${count} assets.`);
      return;
    }
    
    if (confirm("Are you sure you want to delete this supplier?")) {
      try {
        const res = await fetch(`/api/suppliers/${id}`, { method: "DELETE" });
        if (res.ok) fetchSuppliers();
        else alert("Failed to delete supplier.");
      } catch (err) {
        console.error(err);
      }
    }
  };

  const filteredSuppliers = suppliers.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    (s.contactPerson && s.contactPerson.toLowerCase().includes(search.toLowerCase())) ||
    (s.email && s.email.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ background: "var(--bg-panel)", borderRadius: "12px", border: "1px solid var(--border-color)", overflow: "hidden", animation: "fadeIn 0.4s ease-out" }}>
      
      <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
        <h2 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 600 }}>Supplier Directory</h2>
        
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <div style={{ position: "relative" }}>
            <Search size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-secondary)" }} />
            <input 
              type="text" 
              placeholder="Search suppliers..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ padding: "10px 16px 10px 36px", borderRadius: "6px", border: "1px solid var(--border-color)", background: "rgba(0,0,0,0.2)", color: "#fff", width: "250px" }}
            />
          </div>
          <Link href="/suppliers/new" className="btn" style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
            <Plus size={16} /> Add Supplier
          </Link>
        </div>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-color)", background: "rgba(255, 255, 255, 0.02)" }}>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)" }}>Supplier Name</th>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)" }}>Contact Person</th>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)" }}>Email</th>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)" }}>Phone</th>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)" }}>Assets Purchased</th>
              <th style={{ padding: "16px", fontWeight: 500, color: "var(--text-secondary)", textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ textAlign: "center", padding: "32px", color: "var(--text-secondary)" }}>Loading suppliers...</td></tr>
            ) : filteredSuppliers.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: "center", padding: "32px", color: "var(--text-secondary)" }}>No suppliers found.</td></tr>
            ) : (
              filteredSuppliers.map(supplier => (
                <tr key={supplier.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  <td style={{ padding: "16px", fontWeight: 500 }}>
                    <Link href={`/suppliers/${supplier.id}`} style={{ color: "var(--primary-color)", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                      {supplier.name} <ExternalLink size={12} />
                    </Link>
                  </td>
                  <td style={{ padding: "16px" }}>{supplier.contactPerson || "-"}</td>
                  <td style={{ padding: "16px" }}>
                    {supplier.email ? <a href={`mailto:${supplier.email}`} style={{ color: "var(--text-primary)" }}>{supplier.email}</a> : "-"}
                  </td>
                  <td style={{ padding: "16px" }}>{supplier.phone || "-"}</td>
                  <td style={{ padding: "16px" }}>
                    <span style={{ background: "rgba(255,255,255,0.1)", padding: "4px 8px", borderRadius: "12px", fontSize: "0.85rem" }}>
                      {supplier._count.assets} items
                    </span>
                  </td>
                  <td style={{ padding: "16px", textAlign: "right", display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                    <Link href={`/suppliers/${supplier.id}/edit`} className="btn btn-outline" style={{ padding: "6px 10px" }} aria-label="Edit">
                      <Edit size={14} />
                    </Link>
                    <button 
                      onClick={() => handleDelete(supplier.id, supplier._count.assets)}
                      className="btn btn-outline" 
                      style={{ padding: "6px 10px", borderColor: "var(--danger-color)", color: "var(--danger-color)" }}
                      aria-label="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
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
