"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Department } from "@prisma/client";

export const DepartmentForm = ({ initialData }: { initialData?: Department }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const formData = new FormData(e.currentTarget);
      const payload = Object.fromEntries(formData.entries());

      const method = initialData ? "PUT" : "POST";
      const url = initialData ? `/api/departments/${initialData.id}` : "/api/departments";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to save department");
      }

      router.push("/departments");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formControlStyle = {
    display: "flex",
    flexDirection: "column" as const,
    gap: "8px",
    marginBottom: "24px"
  };

  const inputStyle = {
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid var(--border-color)",
    background: "rgba(0,0,0,0.2)",
    color: "var(--text-primary)",
    fontFamily: "inherit",
    fontSize: "1rem"
  };

  return (
    <form onSubmit={handleSubmit} style={{ background: "var(--bg-panel)", padding: "32px", borderRadius: "12px", border: "1px solid var(--border-color)", maxWidth: "600px" }}>
      {error && (
        <div style={{ color: "var(--danger-color)", marginBottom: "24px", padding: "16px", background: "rgba(239, 68, 68, 0.1)", borderRadius: "8px", border: "1px solid rgba(239, 68, 68, 0.2)" }}>
          {error}
        </div>
      )}
      
      <div style={formControlStyle}>
        <label style={{ fontWeight: 500 }}>Department Name *</label>
        <input 
          name="name" 
          required 
          defaultValue={initialData?.name} 
          style={inputStyle} 
          placeholder="e.g., Finance" 
        />
      </div>

      <div style={formControlStyle}>
        <label style={{ fontWeight: 500 }}>Description</label>
        <textarea 
          name="description" 
          rows={4} 
          defaultValue={initialData?.description || ""} 
          style={inputStyle} 
          placeholder="Brief description of this department..."
        />
      </div>

      <div style={{ marginTop: "32px", display: "flex", gap: "16px", justifyContent: "flex-end" }}>
        <button type="button" className="btn btn-outline" onClick={() => router.back()}>Cancel</button>
        <button type="submit" className="btn" disabled={loading}>
          {loading ? "Saving..." : "Save Department"}
        </button>
      </div>
    </form>
  );
};
