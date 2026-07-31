"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, Edit, Trash2, Search } from "lucide-react";
import { Category } from "@prisma/client";
import { useRouter } from "next/navigation";

type CategoryWithCount = Category & { _count: { assets: number } };

export const CategoryDataGrid = ({ categories }: { categories: CategoryWithCount[] }) => {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = categories.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this category?")) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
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
            placeholder="Search categories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: "100%", padding: "10px 10px 10px 40px", borderRadius: "8px", border: "1px solid var(--border-color)", background: "rgba(0,0,0,0.2)", color: "var(--text-primary)" }}
          />
        </div>
        <Link href="/categories/new" className="btn" style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
          <Plus size={18} /> New Category
        </Link>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-color)", background: "rgba(255,255,255,0.02)" }}>
              <th style={{ padding: "16px 20px", fontWeight: 600, color: "var(--text-secondary)" }}>Category Name</th>
              <th style={{ padding: "16px 20px", fontWeight: 600, color: "var(--text-secondary)" }}>Description</th>
              <th style={{ padding: "16px 20px", fontWeight: 600, color: "var(--text-secondary)" }}>Associated Assets</th>
              <th style={{ padding: "16px 20px", fontWeight: 600, color: "var(--text-secondary)", textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ padding: "32px", textAlign: "center", color: "var(--text-secondary)" }}>
                  No categories found.
                </td>
              </tr>
            ) : (
              filtered.map(category => (
                <tr key={category.id} style={{ borderBottom: "1px solid var(--border-color)" }}>
                  <td style={{ padding: "16px 20px", fontWeight: 500 }}>{category.name}</td>
                  <td style={{ padding: "16px 20px", color: "var(--text-secondary)" }}>{category.description || "-"}</td>
                  <td style={{ padding: "16px 20px" }}>
                    <span style={{ background: "rgba(59, 130, 246, 0.1)", color: "#3B82F6", padding: "4px 10px", borderRadius: "12px", fontSize: "0.85rem", fontWeight: 600 }}>
                      {category._count.assets} assets
                    </span>
                  </td>
                  <td style={{ padding: "16px 20px", textAlign: "right" }}>
                    <Link href={`/categories/${category.id}/edit`} style={{ color: "var(--text-secondary)", marginRight: "16px" }}>
                      <Edit size={18} />
                    </Link>
                    <button 
                      onClick={() => handleDelete(category.id)} 
                      disabled={deletingId === category.id}
                      style={{ background: "none", border: "none", color: "var(--danger-color)", cursor: category._count.assets > 0 ? "not-allowed" : "pointer", opacity: category._count.assets > 0 ? 0.5 : 1 }}
                      title={category._count.assets > 0 ? "Cannot delete category with assigned assets" : "Delete category"}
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
