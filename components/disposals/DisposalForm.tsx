"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { 
  Trash2, 
  DollarSign, 
  AlertTriangle, 
  HelpCircle, 
  ShieldAlert, 
  HeartHandshake, 
  Recycle, 
  Save, 
  X, 
  UploadCloud, 
  FileText, 
  Check, 
  Info, 
  Calendar, 
  ShieldCheck, 
  Paperclip,
  Package,
  Building,
  User,
  AlertOctagon
} from "lucide-react";

interface AssetOption {
  id: string;
  name: string;
  assetTag: string;
  brand: string | null;
  model: string | null;
  serialNumber: string | null;
  status: string;
  purchaseCost: number;
  department?: { id: string; name: string };
  assignedEmployee: string | null;
  disposal?: any;
}

interface DisposalFormProps {
  initialAssetId?: string;
}

const DISPOSAL_TYPES = [
  {
    type: "Sold",
    label: "Sold / Liquidated",
    description: "Asset sold to employee, third-party buyer, or scrap vendor with financial recovery.",
    icon: DollarSign,
    color: "#10B981",
    reasons: ["Employee Buyback Program", "Secondary Market Liquidation", "Surplus Equipment Auction", "Scrap Metal Sale"]
  },
  {
    type: "Damaged",
    label: "Damaged / Broken",
    description: "Hardware failure or physical damage beyond economic repair.",
    icon: AlertTriangle,
    color: "#F59E0B",
    reasons: ["Liquid Spill / Board Failure", "Physical Drop Impact Damage", "Electrical Surge Damage", "End-of-Life Component Burnout"]
  },
  {
    type: "Lost",
    label: "Lost / Missing",
    description: "Unaccounted for during physical inventory audit or misplaced in transit.",
    icon: HelpCircle,
    color: "#9CA3AF",
    reasons: ["Unaccounted in Annual Audit", "Misplaced during Office Relocation", "Courier Transit Disappearance", "Unknown Location"]
  },
  {
    type: "Stolen",
    label: "Stolen / Theft",
    description: "Asset stolen from office premises or remote employee custody with police report.",
    icon: ShieldAlert,
    color: "#EF4444",
    reasons: ["Office Facility Burglary", "Vehicle Break-In Theft", "Public Transit Theft Incident", "Unauthorized Removal"]
  },
  {
    type: "Donated",
    label: "Donated",
    description: "Transferred without charge to educational institution, non-profit, or charity.",
    icon: HeartHandshake,
    color: "#A855F7",
    reasons: ["Donation to Local School / NGO", "Community IT Outreach Program", "Charitable Transfer", "Educational Grant"]
  },
  {
    type: "Recycled",
    label: "Recycled / E-Waste",
    description: "Environmentally certified e-waste destruction and material recycling.",
    icon: Recycle,
    color: "#06B6D4",
    reasons: ["Certified E-Waste Recycling Partner", "WEEE Environmental Disposal", "Zero-Landfill Green Initiative", "Secure Silicon Destruction"]
  },
];

export const DisposalForm = ({ initialAssetId }: DisposalFormProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedAssetId = initialAssetId || searchParams.get("assetId") || "";

  const [assets, setAssets] = useState<AssetOption[]>([]);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    assetId: preselectedAssetId,
    disposalType: "Recycled",
    disposalDate: new Date().toISOString().split("T")[0],
    disposalValue: "0.00",
    disposalReason: "",
    approvedBy: "",
    documentUrl: "",
    documentName: "",
    notes: "",
  });

  useEffect(() => {
    fetch("/api/assets")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          // Filter out already disposed assets, unless it matches the preselected one
          const availableAssets = data.filter(
            (a: AssetOption) => a.status !== "Disposed" || a.id === preselectedAssetId
          );
          setAssets(availableAssets);

          if (preselectedAssetId) {
            const matched = data.find((a: AssetOption) => a.id === preselectedAssetId);
            if (matched) {
              setFormData((prev) => ({
                ...prev,
                assetId: matched.id,
              }));
            }
          }
        }
      })
      .catch((err) => {
        console.error("Error loading assets:", err);
        setError("Failed to load asset inventory.");
      })
      .finally(() => setLoadingInitial(false));
  }, [preselectedAssetId]);

  const selectedAsset = useMemo(() => {
    return assets.find((a) => a.id === formData.assetId) || null;
  }, [assets, formData.assetId]);

  const currentTypeConfig = useMemo(() => {
    return DISPOSAL_TYPES.find((t) => t.type === formData.disposalType) || DISPOSAL_TYPES[0];
  }, [formData.disposalType]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleTypeSelect = (type: string) => {
    setFormData((prev) => ({
      ...prev,
      disposalType: type,
      // If switching to non-sold, suggest $0.00 if untouched
      disposalValue: type === "Sold" && prev.disposalValue === "0.00" ? "" : prev.disposalValue,
    }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingDoc(true);
    setError("");

    try {
      const uploadData = new FormData();
      uploadData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: uploadData,
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error || "File upload failed.");
      }

      setFormData((prev) => ({
        ...prev,
        documentUrl: result.url,
        documentName: file.name,
      }));
    } catch (err: any) {
      setError(err.message || "Failed to upload evidence document.");
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.assetId) {
      setError("Please select an asset to decommission.");
      return;
    }
    if (!formData.disposalType) {
      setError("Please select a disposal type.");
      return;
    }
    if (!formData.disposalReason.trim()) {
      setError("Please provide a reason for the disposal.");
      return;
    }
    if (!formData.approvedBy.trim()) {
      setError("Please enter the authorizing manager / officer name.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const payload = {
        assetId: formData.assetId,
        disposalType: formData.disposalType,
        disposalDate: formData.disposalDate,
        disposalValue: parseFloat(formData.disposalValue) || 0.0,
        disposalReason: formData.disposalReason.trim(),
        approvedBy: formData.approvedBy.trim(),
        documentUrl: formData.documentUrl.trim() || null,
        documentName: formData.documentName.trim() || null,
        notes: formData.notes.trim() || null,
      };

      const res = await fetch("/api/disposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to record asset disposal.");
      }

      router.push(`/disposals/${data.id}`);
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
        <div>Loading disposal configuration...</div>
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
        maxWidth: "880px",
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

      {/* SECTION 1: Asset Selection */}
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
          <Package size={20} color="#EF4444" /> 1. Select Asset for Decommissioning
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
            <option value="">-- Choose an IT Asset to Decommission --</option>
            {assets.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.assetTag}) — {a.department?.name || "No Dept"} • Status: {a.status} (${a.purchaseCost?.toLocaleString() || "0"})
              </option>
            ))}
          </select>
        </div>

        {/* Selected Asset Details Preview Box */}
        {selectedAsset && (
          <div
            style={{
              background: "rgba(239, 68, 68, 0.05)",
              border: "1px solid rgba(239, 68, 68, 0.2)",
              borderRadius: "10px",
              padding: "16px 20px",
              marginTop: "12px",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "16px",
            }}
          >
            <div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "4px" }}>
                Current Department
              </div>
              <div style={{ fontWeight: 600, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: "6px" }}>
                <Building size={14} color="var(--text-secondary)" />
                {selectedAsset.department?.name || "Unassigned"}
              </div>
            </div>
            <div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "4px" }}>
                Assigned Custodian
              </div>
              <div style={{ fontWeight: 600, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: "6px" }}>
                <User size={14} color="var(--text-secondary)" />
                {selectedAsset.assignedEmployee || <span style={{ color: "var(--text-secondary)", fontWeight: 400 }}>Unassigned</span>}
              </div>
            </div>
            <div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "4px" }}>
                Original Purchase Cost
              </div>
              <div style={{ fontWeight: 700, color: "var(--text-primary)" }}>
                ${selectedAsset.purchaseCost?.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "4px" }}>
                Serial & Model
              </div>
              <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                {selectedAsset.brand} {selectedAsset.model} • <span style={{ fontFamily: "monospace" }}>{selectedAsset.serialNumber || "N/A"}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SECTION 2: Disposal Method Selection */}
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
          <Trash2 size={20} color="#F59E0B" /> 2. Disposal Method & Classification
        </h3>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "12px",
            marginBottom: "20px",
          }}
        >
          {DISPOSAL_TYPES.map((dt) => {
            const Icon = dt.icon;
            const isSelected = formData.disposalType === dt.type;
            return (
              <button
                key={dt.type}
                type="button"
                onClick={() => handleTypeSelect(dt.type)}
                style={{
                  background: isSelected ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.2)",
                  border: isSelected ? `2px solid ${dt.color}` : "1px solid var(--border-color)",
                  borderRadius: "10px",
                  padding: "16px",
                  textAlign: "left",
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                  position: "relative",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <div
                      style={{
                        width: "28px",
                        height: "28px",
                        borderRadius: "6px",
                        background: `${dt.color}20`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: dt.color,
                      }}
                    >
                      <Icon size={16} />
                    </div>
                    <span style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: "0.95rem" }}>
                      {dt.label}
                    </span>
                  </div>
                  {isSelected && (
                    <div
                      style={{
                        background: dt.color,
                        color: "#fff",
                        borderRadius: "50%",
                        width: "18px",
                        height: "18px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Check size={12} />
                    </div>
                  )}
                </div>
                <p style={{ margin: 0, fontSize: "0.78rem", color: "var(--text-secondary)", lineHeight: 1.4 }}>
                  {dt.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Value and Date Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
          {/* Disposal Date */}
          <div style={formControlStyle}>
            <label style={{ fontWeight: 500, display: "flex", alignItems: "center", gap: "6px" }}>
              <Calendar size={15} color="var(--primary-color)" /> Disposal Execution Date *
            </label>
            <input
              type="date"
              name="disposalDate"
              value={formData.disposalDate}
              onChange={handleChange}
              required
              style={inputStyle}
            />
          </div>

          {/* Disposal Value */}
          <div style={formControlStyle}>
            <label style={{ fontWeight: 500, display: "flex", alignItems: "center", gap: "6px" }}>
              <DollarSign size={15} color="var(--success-color)" /> Disposal / Recovery Proceeds ($)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              name="disposalValue"
              value={formData.disposalValue}
              onChange={handleChange}
              placeholder="0.00"
              style={inputStyle}
            />
            <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
              {formData.disposalType === "Sold" 
                ? "Financial proceeds recovered from buyer." 
                : "Enter 0.00 for write-offs or non-financial disposals."}
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 3: Justification & Approvals */}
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
          <ShieldCheck size={20} color="var(--success-color)" /> 3. Reason, Approval & Evidence
        </h3>

        {/* Approved By */}
        <div style={formControlStyle}>
          <label style={{ fontWeight: 500, display: "flex", alignItems: "center", gap: "6px" }}>
            <ShieldCheck size={15} color="var(--success-color)" /> Approval Authorization Officer *
          </label>
          <input
            type="text"
            name="approvedBy"
            value={formData.approvedBy}
            onChange={handleChange}
            required
            placeholder="e.g. Eleanor Vance (IT Asset Director / CFO)"
            style={inputStyle}
          />
        </div>

        {/* Disposal Reason */}
        <div style={formControlStyle}>
          <label style={{ fontWeight: 500 }}>Disposal Reason / Circumstances *</label>
          <input
            type="text"
            name="disposalReason"
            value={formData.disposalReason}
            onChange={handleChange}
            required
            placeholder={`Detailed reason for ${formData.disposalType.toLowerCase()}...`}
            style={inputStyle}
          />
          {/* Quick Context Reason Chips */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "6px" }}>
            {currentTypeConfig.reasons.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, disposalReason: r }))}
                style={{
                  background: formData.disposalReason === r ? currentTypeConfig.color : "rgba(255,255,255,0.05)",
                  color: formData.disposalReason === r ? "#fff" : "var(--text-secondary)",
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

        {/* Evidence Document Upload */}
        <div style={formControlStyle}>
          <label style={{ fontWeight: 500, display: "flex", alignItems: "center", gap: "6px" }}>
            <Paperclip size={15} color="var(--primary-color)" /> Evidence Document (Certificate of Destruction, Bill of Sale, Police Report)
          </label>
          
          <div
            style={{
              border: "1px dashed var(--border-color)",
              borderRadius: "8px",
              padding: "16px",
              background: "rgba(0,0,0,0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            <div>
              {formData.documentUrl ? (
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <FileText size={20} color="var(--success-color)" />
                  <div>
                    <div style={{ fontWeight: 600, color: "var(--text-primary)", fontSize: "0.9rem" }}>
                      {formData.documentName || "Evidence Document Attached"}
                    </div>
                    <a
                      href={formData.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontSize: "0.75rem", color: "var(--primary-color)" }}
                    >
                      Preview uploaded file
                    </a>
                  </div>
                </div>
              ) : (
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>
                  {uploadingDoc ? "Uploading document to server..." : "Upload certificate of destruction, sales invoice, police report, or receipt (PDF, JPG, PNG)"}
                </div>
              )}
            </div>

            <div>
              <label
                className="btn btn-outline"
                style={{
                  cursor: uploadingDoc ? "not-allowed" : "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "0.85rem",
                  padding: "8px 14px",
                }}
              >
                <UploadCloud size={16} />
                {formData.documentUrl ? "Replace Document" : "Attach Document"}
                <input
                  type="file"
                  onChange={handleFileUpload}
                  accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                  disabled={uploadingDoc}
                  style={{ display: "none" }}
                />
              </label>
            </div>
          </div>
        </div>

        {/* Additional Notes */}
        <div style={formControlStyle}>
          <label style={{ fontWeight: 500 }}>Decommissioning Notes / Vendor Details (Optional)</label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={2}
            placeholder="Recycler certificate reference, buyer contact, police case #, or final data sanitization confirmation..."
            style={inputStyle}
          />
        </div>
      </div>

      {/* Warning Notice Card */}
      <div
        style={{
          background: "rgba(239, 68, 68, 0.08)",
          border: "1px solid rgba(239, 68, 68, 0.25)",
          borderRadius: "8px",
          padding: "14px 18px",
          marginBottom: "28px",
          display: "flex",
          alignItems: "center",
          gap: "12px",
        }}
      >
        <AlertOctagon size={20} color="#EF4444" style={{ flexShrink: 0 }} />
        <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
          <strong style={{ color: "#EF4444" }}>Decommissioning Action Notice:</strong> Executing this disposal will mark the asset permanently as <strong style={{ color: "var(--text-primary)" }}>Disposed</strong> and automatically release any active employee custody.
        </div>
      </div>

      {/* Form Action Buttons */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: "1px solid var(--border-color)",
          paddingTop: "20px",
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
          disabled={submitting || uploadingDoc}
          className="btn btn-danger"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "12px 28px",
            fontSize: "1rem",
            background: "#DC2626",
          }}
        >
          <Save size={18} />
          {submitting ? "Processing Decommissioning..." : "Authorize & Generate Disposal Certificate"}
        </button>
      </div>
    </form>
  );
};
