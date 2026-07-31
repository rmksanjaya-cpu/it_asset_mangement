"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Edit, Archive, Plus } from "lucide-react";
import { Asset, Category, Department } from "@prisma/client";
import { BulkActions } from "./BulkActions";
import { AssignmentModal } from "./AssignmentModal";

type AssetWithRelations = Asset & { category?: Category, department?: Department };

export const AssetDataGrid = () => {
  const [assets, setAssets] = useState<AssetWithRelations[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [categories, setCategories] = useState<Category[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  
  const [selectedAssetForAssignment, setSelectedAssetForAssignment] = useState<AssetWithRelations | null>(null);
  
  // Filters
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [department, setDepartment] = useState("");
  
  const [loading, setLoading] = useState(true);

  const fetchAssets = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: meta.page.toString(),
        limit: meta.limit.toString(),
        search, categoryId: category, status, departmentId: department
      });
      const res = await fetch(`/api/assets?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setAssets(data.data);
      setMeta(data.meta);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [meta.page, meta.limit, search, category, status, department]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchAssets();
  }, [fetchAssets]);

  useEffect(() => {
    fetch("/api/categories")
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(console.error);

    fetch("/api/departments")
      .then(res => res.json())
      .then(data => setDepartments(data))
      .catch(console.error);
  }, []);

  const handleArchive = async (id: string) => {
    if (!confirm("Are you sure you want to archive this asset?")) return;
    try {
      await fetch(`/api/assets/${id}/archive`, { method: "PATCH" });
      fetchAssets();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setMeta(m => ({ ...m, page: 1 }));
  };

  return (
    <div>
      {/* Toolbar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px", flexWrap: "wrap", gap: "16px" }}>
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <input 
            type="text" 
            placeholder="Search assets..." 
            value={search} 
            onChange={handleSearchChange}
            style={{ padding: "8px 12px", borderRadius: "6px", border: "1px solid var(--border-color)", background: "rgba(0,0,0,0.2)", color: "#fff" }}
          />
          <select value={category} onChange={e => { setCategory(e.target.value); setMeta(m => ({ ...m, page: 1 })); }} style={{ padding: "8px", borderRadius: "6px", background: "rgba(0,0,0,0.2)", color: "#fff", border: "1px solid var(--border-color)" }}>
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
          <select value={status} onChange={e => { setStatus(e.target.value); setMeta(m => ({ ...m, page: 1 })); }} style={{ padding: "8px", borderRadius: "6px", background: "rgba(0,0,0,0.2)", color: "#fff", border: "1px solid var(--border-color)" }}>
            <option value="">All Statuses</option>
            <option value="Available">Available</option>
            <option value="Assigned">Assigned</option>
            <option value="Under Maintenance">Under Maintenance</option>
            <option value="Retired">Retired</option>
          </select>
          <select value={department} onChange={e => { setDepartment(e.target.value); setMeta(m => ({ ...m, page: 1 })); }} style={{ padding: "8px", borderRadius: "6px", background: "rgba(0,0,0,0.2)", color: "#fff", border: "1px solid var(--border-color)" }}>
            <option value="">All Departments</option>
            {departments.map(dept => (
              <option key={dept.id} value={dept.id}>{dept.name}</option>
            ))}
          </select>
        </div>
        
        <div style={{ display: "flex", gap: "12px" }}>
          <BulkActions onRefresh={fetchAssets} />
          <Link href="/assets/new" className="btn">
            <Plus size={16} style={{ marginRight: "8px", display: "inline" }} />
            New Asset
          </Link>
        </div>
      </div>

      {/* Data Grid */}
      <div style={{ overflowX: "auto", background: "var(--bg-panel)", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-color)" }}>
              <th style={{ padding: "16px" }}>Asset Tag</th>
              <th style={{ padding: "16px" }}>Name</th>
              <th style={{ padding: "16px" }}>Category</th>
              <th style={{ padding: "16px" }}>Department</th>
              <th style={{ padding: "16px" }}>Status</th>
              <th style={{ padding: "16px" }}>Assigned To</th>
              <th style={{ padding: "16px", textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ padding: "24px", textAlign: "center" }}>Loading...</td></tr>
            ) : assets.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: "24px", textAlign: "center" }}>No assets found.</td></tr>
            ) : (
              assets.map(asset => (
                <tr key={asset.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  <td style={{ padding: "16px", fontWeight: 600 }}>{asset.assetTag}</td>
                  <td style={{ padding: "16px" }}>
                    <Link href={`/assets/${asset.id}`} style={{ color: "var(--primary-color)", textDecoration: "none", fontWeight: 500 }}>
                      {asset.name}
                    </Link>
                  </td>
                  <td style={{ padding: "16px" }}>{asset.category?.name || "-"}</td>
                  <td style={{ padding: "16px" }}>{asset.department?.name || "-"}</td>
                  <td style={{ padding: "16px" }}>
                    <span className={`status-badge status-${asset.status.toLowerCase().replace(" ", "-")}`}>
                      {asset.status}
                    </span>
                  </td>
                  <td style={{ padding: "16px" }}>{asset.assignedEmployee || "-"}</td>
                  <td style={{ padding: "16px", textAlign: "right", display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                    <button onClick={() => setSelectedAssetForAssignment(asset)} className="btn btn-outline" style={{ padding: "6px 10px", borderColor: "var(--primary-color)", color: "var(--primary-color)" }} aria-label="Assign">
                      Manage
                    </button>
                    <Link href={`/assets/${asset.id}/edit`} className="btn btn-outline" style={{ padding: "6px 10px" }} aria-label="Edit">
                      <Edit size={14} />
                    </Link>
                    <button onClick={() => handleArchive(asset.id)} className="btn btn-outline" style={{ padding: "6px 10px", borderColor: "var(--danger-color)", color: "var(--danger-color)" }} aria-label="Archive">
                      <Archive size={14} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "24px" }}>
        <div style={{ color: "var(--text-secondary)" }}>
          Showing {assets.length} of {meta.total} assets
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button 
            className="btn btn-outline" 
            disabled={meta.page <= 1} 
            onClick={() => setMeta(m => ({ ...m, page: m.page - 1 }))}
          >
            Previous
          </button>
          <div style={{ padding: "8px 16px", background: "rgba(255,255,255,0.05)", borderRadius: "6px" }}>
            {meta.page} / {meta.totalPages || 1}
          </div>
          <button 
            className="btn btn-outline" 
            disabled={meta.page >= meta.totalPages} 
            onClick={() => setMeta(m => ({ ...m, page: m.page + 1 }))}
          >
            Next
          </button>
        </div>
      </div>

      {selectedAssetForAssignment && (
        <AssignmentModal 
          asset={selectedAssetForAssignment}
          onClose={() => setSelectedAssetForAssignment(null)}
          onSuccess={() => {
            setSelectedAssetForAssignment(null);
            fetchAssets();
          }}
        />
      )}
    </div>
  );
};
