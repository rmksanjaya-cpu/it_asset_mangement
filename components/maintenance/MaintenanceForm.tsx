"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Save, X, Wrench, Calendar, DollarSign, PenTool, Link as LinkIcon, Building2 } from "lucide-react";

interface MaintenanceFormProps {
  initialData?: any;
}

export const MaintenanceForm = ({ initialData }: MaintenanceFormProps) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [assets, setAssets] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);

  useEffect(() => {
    // Only fetch if we are creating a new record where the user needs to pick an asset,
    // OR just fetch both anyway to keep it simple.
    Promise.all([
      fetch("/api/assets").then(res => res.json()),
      fetch("/api/suppliers").then(res => res.json())
    ]).then(([assetsData, suppliersData]) => {
      setAssets(assetsData);
      setSuppliers(suppliersData);
    }).catch(console.error);
  }, []);

  const [formData, setFormData] = useState({
    assetId: initialData?.assetId || "",
    type: initialData?.type || "Routine",
    serviceProvider: initialData?.serviceProvider || "Internal",
    supplierId: initialData?.supplierId || "",
    date: initialData?.date ? new Date(initialData.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    cost: initialData?.cost || 0,
    description: initialData?.description || "",
    spareParts: initialData?.spareParts || "",
    nextMaintenanceDate: initialData?.nextMaintenanceDate ? new Date(initialData.nextMaintenanceDate).toISOString().split('T')[0] : "",
    technician: initialData?.technician || "",
    attachmentUrl: initialData?.attachmentUrl || "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const url = initialData ? `/api/maintenance/${initialData.id}` : "/api/maintenance";
      const method = initialData ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Something went wrong");
      }

      router.back();
      router.refresh();
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const formControlStyle = { display: "flex", flexDirection: "column" as const, gap: "8px", marginBottom: "16px" };
  const inputStyle = { padding: "10px", borderRadius: "6px", border: "1px solid var(--border-color)", background: "rgba(0,0,0,0.2)", color: "var(--text-primary)", fontFamily: "inherit" };

  return (
    <form onSubmit={handleSubmit} style={{ background: "var(--bg-panel)", padding: "32px", borderRadius: "12px", border: "1px solid var(--border-color)", maxWidth: "800px", margin: "0 auto", animation: "fadeIn 0.5s ease-out" }}>
      {error && <div style={{ background: "rgba(239, 68, 68, 0.1)", color: "var(--danger-color)", padding: "16px", borderRadius: "8px", marginBottom: "24px", border: "1px solid rgba(239, 68, 68, 0.2)" }}>{error}</div>}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "24px" }}>
        
        {/* Core Details */}
        <div style={{ gridColumn: "1 / -1" }}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid var(--border-color)", paddingBottom: "12px" }}>
            <Wrench size={18} color="var(--primary-color)" /> Maintenance Details
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
            <div style={formControlStyle}>
              <label>Asset *</label>
              <select name="assetId" value={formData.assetId} onChange={handleChange} required style={inputStyle}>
                <option value="">Select an asset...</option>
                {assets.map(a => (
                  <option key={a.id} value={a.id}>{a.name} ({a.assetTag})</option>
                ))}
              </select>
            </div>
            <div style={formControlStyle}>
              <label>Maintenance Type *</label>
              <select name="type" value={formData.type} onChange={handleChange} required style={inputStyle}>
                <option value="Routine">Routine Maintenance</option>
                <option value="Repair">Repair / Fix</option>
                <option value="Upgrade">Hardware Upgrade</option>
                <option value="Inspection">Inspection / Audit</option>
              </select>
            </div>
            <div style={formControlStyle}>
              <label>Date *</label>
              <input type="date" name="date" value={formData.date} onChange={handleChange} required style={inputStyle} />
            </div>
            <div style={formControlStyle}>
              <label style={{ display: "flex", alignItems: "center", gap: "6px" }}><DollarSign size={14}/> Total Cost (LKR) *</label>
              <input type="number" step="0.01" name="cost" value={formData.cost} onChange={handleChange} required style={inputStyle} />
            </div>
          </div>
          
          <div style={formControlStyle}>
            <label>Description of Work *</label>
            <textarea name="description" value={formData.description} onChange={handleChange} required rows={3} placeholder="What was done?..." style={inputStyle} />
          </div>
          <div style={formControlStyle}>
            <label>Spare Parts Used</label>
            <input type="text" name="spareParts" value={formData.spareParts} onChange={handleChange} placeholder="e.g. RAM module, replacement battery..." style={inputStyle} />
          </div>
        </div>

        {/* Provider & Follow-up */}
        <div style={{ gridColumn: "1 / -1" }}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid var(--border-color)", paddingBottom: "12px", marginTop: "12px" }}>
            <Building2 size={18} color="var(--success-color)" /> Provider & Follow-up
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
            <div style={formControlStyle}>
              <label>Service Provider *</label>
              <select name="serviceProvider" value={formData.serviceProvider} onChange={handleChange} required style={inputStyle}>
                <option value="Internal">Internal IT Team</option>
                <option value="External">External Vendor / Supplier</option>
              </select>
            </div>
            
            {formData.serviceProvider === "External" ? (
              <div style={formControlStyle}>
                <label>External Vendor *</label>
                <select name="supplierId" value={formData.supplierId} onChange={handleChange} required style={inputStyle}>
                  <option value="">Select a vendor...</option>
                  {suppliers.map(sup => (
                    <option key={sup.id} value={sup.id}>{sup.name}</option>
                  ))}
                </select>
              </div>
            ) : (
              <div style={formControlStyle}>
                <label>Technician Name</label>
                <input type="text" name="technician" value={formData.technician} onChange={handleChange} placeholder="Internal staff name..." style={inputStyle} />
              </div>
            )}
            
            <div style={formControlStyle}>
              <label style={{ display: "flex", alignItems: "center", gap: "6px" }}><Calendar size={14}/> Next Scheduled Maintenance</label>
              <input type="date" name="nextMaintenanceDate" value={formData.nextMaintenanceDate} onChange={handleChange} style={inputStyle} />
            </div>
            <div style={formControlStyle}>
              <label style={{ display: "flex", alignItems: "center", gap: "6px" }}><LinkIcon size={14}/> Attachment URL</label>
              <input type="url" name="attachmentUrl" value={formData.attachmentUrl} onChange={handleChange} placeholder="Link to receipt or report..." style={inputStyle} />
            </div>
          </div>
        </div>

      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "40px", paddingTop: "24px", borderTop: "1px solid var(--border-color)" }}>
        <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: "6px" }}>
          <PenTool size={14} /> Maintenance logs are permanent once created.
        </div>
        <div style={{ display: "flex", gap: "16px" }}>
          <button type="button" onClick={() => router.back()} className="btn btn-outline" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <X size={16} /> Cancel
          </button>
          <button type="submit" disabled={loading} className="btn" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Save size={16} /> {loading ? "Saving..." : initialData ? "Update Log" : "Save Log"}
          </button>
        </div>
      </div>
    </form>
  );
};
