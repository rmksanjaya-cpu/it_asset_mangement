"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { 
  ArrowRightLeft, 
  ArrowRight, 
  Save, 
  X, 
  Building, 
  User, 
  Calendar, 
  ShieldCheck, 
  HelpCircle, 
  Info,
  Check,
  Package
} from "lucide-react";

interface AssetOption {
  id: string;
  name: string;
  assetTag: string;
  brand: string | null;
  model: string | null;
  serialNumber: string | null;
  status: string;
  departmentId: string;
  department?: { id: string; name: string };
  assignedEmployee: string | null;
  officeLocation: string | null;
}

interface DepartmentOption {
  id: string;
  name: string;
  description: string | null;
}

interface TransferFormProps {
  initialAssetId?: string;
}

const COMMON_REASONS = [
  "Department Reorganization",
  "Employee Relocation / Promotion",
  "Project Reassignment",
  "Equipment Swap / Upgrade",
  "Branch / Site Transfer",
  "Temporary Department Loan",
  "Inventory Reallocation"
];

export const TransferForm = ({ initialAssetId }: TransferFormProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedAssetId = initialAssetId || searchParams.get("assetId") || "";

  const [assets, setAssets] = useState<AssetOption[]>([]);
  const [departments, setDepartments] = useState<DepartmentOption[]>([]);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    assetId: preselectedAssetId,
    toDepartmentId: "",
    toEmployee: "",
    transferDate: new Date().toISOString().split("T")[0],
    reason: "",
    approvedBy: "",
    notes: "",
  });

  // Load available assets and departments
  useEffect(() => {
    Promise.all([
      fetch("/api/assets").then((r) => r.json()),
      fetch("/api/departments").then((r) => r.json()),
    ])
      .then(([assetsData, deptsData]) => {
        setAssets(Array.isArray(assetsData) ? assetsData : []);
        setDepartments(Array.isArray(deptsData) ? deptsData : []);

        if (preselectedAssetId && Array.isArray(assetsData)) {
          const matched = assetsData.find((a: AssetOption) => a.id === preselectedAssetId);
          if (matched) {
            setFormData((prev) => ({
              ...prev,
              assetId: matched.id,
            }));
          }
        }
      })
      .catch((err) => {
        console.error("Error loading form data:", err);
        setError("Failed to load initial assets and departments.");
      })
      .finally(() => setLoadingInitial(false));
  }, [preselectedAssetId]);

  // Selected asset metadata
  const selectedAsset = useMemo(() => {
    return assets.find((a) => a.id === formData.assetId) || null;
  }, [assets, formData.assetId]);

  // Selected destination department metadata
  const selectedToDept = useMemo(() => {
    return departments.find((d) => d.id === formData.toDepartmentId) || null;
  }, [departments, formData.toDepartmentId]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleQuickReason = (reasonText: string) => {
    setFormData((prev) => ({ ...prev, reason: reasonText }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.assetId) {
      setError("Please select an asset to transfer.");
      return;
    }
    if (!formData.toDepartmentId) {
      setError("Please select a destination department.");
      return;
    }
    if (!formData.reason.trim()) {
      setError("Please provide a reason for the transfer.");
      return;
    }
    if (!formData.approvedBy.trim()) {
      setError("Please specify the authorizing manager or approver name.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const payload = {
        assetId: formData.assetId,
        fromDepartmentId: selectedAsset?.departmentId || null,
        toDepartmentId: formData.toDepartmentId,
        fromEmployee: selectedAsset?.assignedEmployee || null,
        toEmployee: formData.toEmployee.trim() || null,
        transferDate: formData.transferDate,
        reason: formData.reason.trim(),
        approvedBy: formData.approvedBy.trim(),
        notes: formData.notes.trim() || null,
      };

      const res = await fetch("/api/transfers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to record asset transfer.");
      }

      // Redirect to the generated Transfer Slip / Handover page
      router.push(`/transfers/${data.id}`);
      router.refresh();
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
      setSubmitting(false);
    }
  };

  const formControlStyle = {
    display: "flex",
    flexDirection: "column" as const,
    gap: "8px",
    marginBottom: "20px",
  };

  const inputStyle = {
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid var(--border-color)",
    background: "rgba(0,0,0,0.3)",
    color: "var(--text-primary)",
    fontFamily: "inherit",
    fontSize: "0.95rem",
    outline: "none",
  };

  if (loadingInitial) {
    return (
      <div style={{ textAlign: "center", padding: "60px 0", color: "var(--text-secondary)" }}>
        <div style={{ marginBottom: "12px" }}>Loading transfer configuration...</div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        background: "var(--bg-panel)",
        padding: "32px",
        borderRadius: "14px",
        border: "1px solid var(--border-color)",
        maxWidth: "850px",
        margin: "0 auto",
        animation: "fadeIn 0.4s ease-out",
        boxShadow: "0 20px 40px rgba(0,0,0,0.3)",
      }}
    >
      {error && (
        <div
          style={{
            background: "rgba(239, 68, 68, 0.12)",
            color: "var(--danger-color)",
            padding: "16px 20px",
            borderRadius: "8px",
            marginBottom: "28px",
            border: "1px solid rgba(239, 68, 68, 0.25)",
            fontSize: "0.95rem",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <Info size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* SECTION 1: Target Asset Selection */}
      <div style={{ marginBottom: "28px" }}>
        <h3
          style={{
            fontSize: "1.15rem",
            fontWeight: 600,
            marginBottom: "16px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            borderBottom: "1px solid var(--border-color)",
            paddingBottom: "12px",
          }}
        >
          <Package size={20} color="var(--primary-color)" /> 1. Select Asset for Relocation
        </h3>

        <div style={formControlStyle}>
          <label style={{ fontWeight: 500 }}>Target Asset *</label>
          <select
            name="assetId"
            value={formData.assetId}
            onChange={handleChange}
            required
            style={inputStyle}
          >
            <option value="">-- Choose an IT Asset to Transfer --</option>
            {assets.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.assetTag}) — {a.department?.name || "No Dept"} {a.assignedEmployee ? `[${a.assignedEmployee}]` : "[Unassigned]"}
              </option>
            ))}
          </select>
        </div>

        {/* Selected Asset Origin Preview Box */}
        {selectedAsset && (
          <div
            style={{
              background: "rgba(59, 130, 246, 0.05)",
              border: "1px solid rgba(59, 130, 246, 0.2)",
              borderRadius: "10px",
              padding: "16px 20px",
              marginTop: "12px",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "16px",
            }}
          >
            <div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "4px" }}>
                Current Department (Origin)
              </div>
              <div style={{ fontWeight: 600, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: "6px" }}>
                <Building size={15} color="var(--primary-color)" />
                {selectedAsset.department?.name || "Not Assigned"}
              </div>
            </div>
            <div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "4px" }}>
                Current Custodian / Assignee
              </div>
              <div style={{ fontWeight: 600, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: "6px" }}>
                <User size={15} color="var(--primary-color)" />
                {selectedAsset.assignedEmployee || <span style={{ color: "var(--text-secondary)", fontWeight: 400 }}>Unassigned (In Dept Pool)</span>}
              </div>
            </div>
            <div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "4px" }}>
                Hardware Info & Status
              </div>
              <div style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                {selectedAsset.brand ? `${selectedAsset.brand} ` : ""}{selectedAsset.model || ""} • <span style={{ color: "var(--success-color)", fontWeight: 500 }}>{selectedAsset.status}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SECTION 2: Destination & Custody */}
      <div style={{ marginBottom: "28px" }}>
        <h3
          style={{
            fontSize: "1.15rem",
            fontWeight: 600,
            marginBottom: "16px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            borderBottom: "1px solid var(--border-color)",
            paddingBottom: "12px",
          }}
        >
          <ArrowRightLeft size={20} color="var(--success-color)" /> 2. Destination & Custody Assignment
        </h3>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
          {/* Destination Department */}
          <div style={formControlStyle}>
            <label style={{ fontWeight: 500, display: "flex", alignItems: "center", gap: "6px" }}>
              <Building size={15} color="var(--success-color)" /> Destination Department *
            </label>
            <select
              name="toDepartmentId"
              value={formData.toDepartmentId}
              onChange={handleChange}
              required
              style={inputStyle}
            >
              <option value="">-- Select Receiving Department --</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} {selectedAsset?.departmentId === d.id ? "(Current Dept)" : ""}
                </option>
              ))}
            </select>
            <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
              The department that will take financial & operational custody.
            </span>
          </div>

          {/* Destination Employee */}
          <div style={formControlStyle}>
            <label style={{ fontWeight: 500, display: "flex", alignItems: "center", gap: "6px" }}>
              <User size={15} color="var(--success-color)" /> Receiving Employee / Custodian
            </label>
            <input
              type="text"
              name="toEmployee"
              value={formData.toEmployee}
              onChange={handleChange}
              placeholder="e.g. John Doe (or leave blank for Dept pool)"
              style={inputStyle}
            />
            <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
              Leave blank if asset is being transferred to the department pool.
            </span>
          </div>
        </div>

        {/* Live Route Summary Pill */}
        {selectedAsset && selectedToDept && (
          <div
            style={{
              background: "rgba(16, 185, 129, 0.08)",
              border: "1px solid rgba(16, 185, 129, 0.25)",
              borderRadius: "8px",
              padding: "12px 18px",
              marginTop: "4px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "12px",
              fontSize: "0.9rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <span style={{ fontWeight: 600, color: "var(--text-secondary)" }}>Route:</span>
              <span style={{ color: "var(--text-primary)" }}>
                {selectedAsset.department?.name || "Unassigned"} {selectedAsset.assignedEmployee ? `(${selectedAsset.assignedEmployee})` : ""}
              </span>
              <ArrowRight size={16} color="var(--success-color)" />
              <span style={{ fontWeight: 600, color: "var(--success-color)" }}>
                {selectedToDept.name} {formData.toEmployee ? `(${formData.toEmployee})` : "(Unassigned)"}
              </span>
            </div>
            <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: "4px" }}>
              <Check size={14} color="var(--success-color)" /> Ready to relocate
            </div>
          </div>
        )}
      </div>

      {/* SECTION 3: Authorization & Justification */}
      <div style={{ marginBottom: "28px" }}>
        <h3
          style={{
            fontSize: "1.15rem",
            fontWeight: 600,
            marginBottom: "16px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            borderBottom: "1px solid var(--border-color)",
            paddingBottom: "12px",
          }}
        >
          <ShieldCheck size={20} color="var(--warning-color)" /> 3. Authorization & Transfer Reason
        </h3>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
          {/* Transfer Date */}
          <div style={formControlStyle}>
            <label style={{ fontWeight: 500, display: "flex", alignItems: "center", gap: "6px" }}>
              <Calendar size={15} color="var(--primary-color)" /> Transfer Date *
            </label>
            <input
              type="date"
              name="transferDate"
              value={formData.transferDate}
              onChange={handleChange}
              required
              style={inputStyle}
            />
          </div>

          {/* Approved By */}
          <div style={formControlStyle}>
            <label style={{ fontWeight: 500, display: "flex", alignItems: "center", gap: "6px" }}>
              <ShieldCheck size={15} color="var(--success-color)" /> Approved By *
            </label>
            <input
              type="text"
              name="approvedBy"
              value={formData.approvedBy}
              onChange={handleChange}
              required
              placeholder="e.g. Robert Smith (IT Operations Lead)"
              style={inputStyle}
            />
            <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
              Name of the authorizing manager or IT administrator.
            </span>
          </div>
        </div>

        {/* Reason Field */}
        <div style={formControlStyle}>
          <label style={{ fontWeight: 500 }}>Transfer Reason / Justification *</label>
          <input
            type="text"
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            required
            placeholder="e.g. Department Reorganization, Employee Relocation..."
            style={inputStyle}
          />
          {/* Quick reason suggestions */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "6px" }}>
            {COMMON_REASONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleQuickReason(r)}
                style={{
                  background: formData.reason === r ? "var(--primary-color)" : "rgba(255,255,255,0.05)",
                  color: formData.reason === r ? "#fff" : "var(--text-secondary)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "6px",
                  padding: "4px 10px",
                  fontSize: "0.75rem",
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Additional Notes */}
        <div style={formControlStyle}>
          <label style={{ fontWeight: 500 }}>Handover Notes / Physical Condition (Optional)</label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={3}
            placeholder="Any additional details regarding handover state, power adapters, peripherals, or specific department instructions..."
            style={inputStyle}
          />
        </div>
      </div>

      {/* Form Action Buttons */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: "32px",
          paddingTop: "20px",
          borderTop: "1px solid var(--border-color)",
        }}
      >
        <button
          type="button"
          onClick={() => router.back()}
          className="btn btn-outline"
          style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
        >
          <X size={16} /> Cancel
        </button>

        <button
          type="submit"
          disabled={submitting}
          className="btn"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "12px 28px",
            fontSize: "1rem",
          }}
        >
          <Save size={18} />
          {submitting ? "Processing Relocation..." : "Complete & Generate Transfer Slip"}
        </button>
      </div>
    </form>
  );
};
