"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, Edit, Trash2, Search } from "lucide-react";
import { Department } from "@prisma/client";
import { useRouter } from "next/navigation";

type DepartmentWithCount = Department & { _count: { assets: number } };

export const DepartmentDataGrid = ({ departments }: { departments: DepartmentWithCount[] }) => {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = departments.filter(d => d.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this department?")) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/departments/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.refresh();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div style={{ background: "var(--bg-panel)", borderRadius: "12px", border: "1px solid var(--border-color)", overflow: "hidden" }}>
      <div style={{ padding: "20px", borderBottom: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
        <div style={{ position: "relative", flex: "1 1 300px", maxWidth: "400px" }}>
          <Search size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-secondary)" }} />
          <input
            type="text"
            placeholder="Search departments..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: "100%", padding: "10px 10px 10px 40px", borderRadius: "8px", border: "1px solid var(--border-color)", background: "rgba(0,0,0,0.2)", color: "var(--text-primary)" }}
          />
        </div>
        <Link href="/departments/new" className="btn" style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
          <Plus size={18} /> New Department
        </Link>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-color)", background: "rgba(255,255,255,0.02)" }}>
              <th style={{ padding: "16px 20px", fontWeight: 600, color: "var(--text-secondary)" }}>Department Name</th>
              <th style={{ padding: "16px 20px", fontWeight: 600, color: "var(--text-secondary)" }}>Description</th>
              <th style={{ padding: "16px 20px", fontWeight: 600, color: "var(--text-secondary)" }}>Associated Assets</th>
              <th style={{ padding: "16px 20px", fontWeight: 600, color: "var(--text-secondary)", textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ padding: "32px", textAlign: "center", color: "var(--text-secondary)" }}>
                  No departments found.
                </td>
              </tr>
            ) : (
              filtered.map(dept => (
                <tr key={dept.id} style={{ borderBottom: "1px solid var(--border-color)" }}>
                  <td style={{ padding: "16px 20px", fontWeight: 500 }}>{dept.name}</td>
                  <td style={{ padding: "16px 20px", color: "var(--text-secondary)" }}>{dept.description || "-"}</td>
                  <td style={{ padding: "16px 20px" }}>
                    <span style={{ background: "rgba(59, 130, 246, 0.1)", color: "#3B82F6", padding: "4px 10px", borderRadius: "12px", fontSize: "0.85rem", fontWeight: 600 }}>
                      {dept._count.assets} assets
                    </span>
                  </td>
                  <td style={{ padding: "16px 20px", textAlign: "right" }}>
                    <Link href={`/departments/${dept.id}/edit`} style={{ color: "var(--text-secondary)", marginRight: "16px" }}>
                      <Edit size={18} />
                    </Link>
                    <button 
                      onClick={() => handleDelete(dept.id)} 
                      disabled={deletingId === dept.id}
                      style={{ background: "none", border: "none", color: "var(--danger-color)", cursor: dept._count.assets > 0 ? "not-allowed" : "pointer", opacity: dept._count.assets > 0 ? 0.5 : 1 }}
                      title={dept._count.assets > 0 ? "Cannot delete department with assigned assets" : "Delete department"}
                    >
                      <Trash2 size={18} />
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
