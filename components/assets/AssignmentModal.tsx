"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { Asset } from "@prisma/client";

interface AssignmentModalProps {
  asset: Asset;
  onClose: () => void;
  onSuccess: () => void;
}

export const AssignmentModal = ({ asset, onClose, onSuccess }: AssignmentModalProps) => {
  const [action, setAction] = useState("Assign");
  const [assignedTo, setAssignedTo] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const payload = {
        action,
        assignedTo: (action === "Assign" || action === "Transfer") ? assignedTo : null,
        previousAssignee: asset.assignedEmployee,
        notes,
      };

      const res = await fetch(`/api/assets/${asset.id}/assignments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to log assignment");
      }

      onSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.6)", animation: "fadeIn 0.2s ease-out" }}>
      <div style={{ background: "var(--bg-panel)", borderRadius: "12px", width: "100%", maxWidth: "500px", border: "1px solid var(--border-color)", overflow: "hidden", animation: "slideUp 0.3s ease-out" }}>
        
        <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 600 }}>Manage Assignment</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer" }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: "24px" }}>
          {error && <div style={{ color: "var(--danger-color)", padding: "12px", background: "rgba(239, 68, 68, 0.1)", borderRadius: "6px", marginBottom: "16px" }}>{error}</div>}
          
          <div style={{ marginBottom: "20px" }}>
            <label style={{ display: "block", marginBottom: "8px", fontWeight: 500, color: "var(--text-secondary)" }}>Target Asset</label>
            <div style={{ padding: "12px", background: "rgba(255,255,255,0.03)", borderRadius: "6px", border: "1px solid var(--border-color)" }}>
              <strong>{asset.name}</strong> ({asset.assetTag})
              {asset.assignedEmployee && <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "4px" }}>Currently assigned to: {asset.assignedEmployee}</div>}
            </div>
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label style={{ display: "block", marginBottom: "8px", fontWeight: 500 }}>Action *</label>
            <select 
              value={action} 
              onChange={e => setAction(e.target.value)} 
              required
              style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--border-color)", background: "rgba(0,0,0,0.2)", color: "#fff" }}
            >
              <option value="Assign">Assign to Employee</option>
              {asset.assignedEmployee && <option value="Transfer">Transfer to Another Employee</option>}
              {asset.assignedEmployee && <option value="Return">Return to Inventory</option>}
              {asset.assignedEmployee && <option value="Replace">Replace Asset</option>}
            </select>
          </div>

          {(action === "Assign" || action === "Transfer") && (
            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", marginBottom: "8px", fontWeight: 500 }}>Employee Name *</label>
              <input 
                type="text" 
                value={assignedTo} 
                onChange={e => setAssignedTo(e.target.value)} 
                required 
                placeholder="e.g. John Doe"
                style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--border-color)", background: "rgba(0,0,0,0.2)", color: "#fff" }}
              />
            </div>
          )}

          <div style={{ marginBottom: "20px" }}>
            <label style={{ display: "block", marginBottom: "8px", fontWeight: 500 }}>Notes</label>
            <textarea 
              value={notes} 
              onChange={e => setNotes(e.target.value)} 
              rows={3}
              placeholder="Any additional comments..."
              style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--border-color)", background: "rgba(0,0,0,0.2)", color: "#fff" }}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "32px" }}>
            <button type="button" onClick={onClose} className="btn btn-outline">Cancel</button>
            <button type="submit" disabled={loading} className="btn">
              {loading ? "Processing..." : "Confirm Action"}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
