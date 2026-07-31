"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Save, X, Key, Calendar, DollarSign, Users, Building2 } from "lucide-react";

interface LicenseFormProps {
  initialData?: any;
}

export const LicenseForm = ({ initialData }: LicenseFormProps) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [suppliers, setSuppliers] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/suppliers")
      .then(res => res.json())
      .then(data => setSuppliers(data))
      .catch(console.error);
  }, []);

  const [formData, setFormData] = useState({
    product: initialData?.product || "",
    version: initialData?.version || "",
    licenseType: initialData?.licenseType || "Subscription",
    licenseKey: initialData?.encryptedKey ? "••••••••••••••••" : "",
    seats: initialData?.seats || 1,
    purchaseDate: initialData?.purchaseDate ? new Date(initialData.purchaseDate).toISOString().split('T')[0] : "",
    expiryDate: initialData?.expiryDate ? new Date(initialData.expiryDate).toISOString().split('T')[0] : "",
    renewalCost: initialData?.renewalCost || "",
    supplierId: initialData?.supplierId || "",
    notes: initialData?.notes || "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const url = initialData ? `/api/licenses/${initialData.id}` : "/api/licenses";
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

      router.push("/licenses");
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
        
        {/* Basic Info */}
        <div style={{ gridColumn: "1 / -1" }}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid var(--border-color)", paddingBottom: "12px" }}>
            <Key size={18} color="var(--primary-color)" /> Software Details
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
            <div style={formControlStyle}>
              <label>Product Name *</label>
              <input type="text" name="product" value={formData.product} onChange={handleChange} required placeholder="e.g. Microsoft 365 E5" style={inputStyle} />
            </div>
            <div style={formControlStyle}>
              <label>Version</label>
              <input type="text" name="version" value={formData.version} onChange={handleChange} placeholder="e.g. Cloud, 2024" style={inputStyle} />
            </div>
            <div style={formControlStyle}>
              <label>License Type *</label>
              <select name="licenseType" value={formData.licenseType} onChange={handleChange} required style={inputStyle}>
                <option value="Subscription">Subscription</option>
                <option value="Perpetual">Perpetual (One-time)</option>
                <option value="Volume">Volume License</option>
                <option value="OEM">OEM</option>
                <option value="Open Source">Open Source / Free</option>
              </select>
            </div>
            <div style={formControlStyle}>
              <label>License Key *</label>
              <input type="text" name="licenseKey" value={formData.licenseKey} onChange={handleChange} required placeholder="XXXX-XXXX-XXXX-XXXX" style={inputStyle} />
              {initialData && <small style={{ color: "var(--warning-color)" }}>Entering a new key will overwrite the encrypted key.</small>}
            </div>
            <div style={formControlStyle}>
              <label style={{ display: "flex", alignItems: "center", gap: "6px" }}><Users size={14}/> Number of Seats *</label>
              <input type="number" name="seats" value={formData.seats} onChange={handleChange} required min={1} style={inputStyle} />
            </div>
          </div>
        </div>

        {/* Financial & Vendor */}
        <div style={{ gridColumn: "1 / -1" }}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid var(--border-color)", paddingBottom: "12px", marginTop: "12px" }}>
            <Calendar size={18} color="var(--success-color)" /> Financials & Vendor
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
            <div style={formControlStyle}>
              <label>Purchase Date *</label>
              <input type="date" name="purchaseDate" value={formData.purchaseDate} onChange={handleChange} required style={inputStyle} />
            </div>
            <div style={formControlStyle}>
              <label>Expiry Date</label>
              <input type="date" name="expiryDate" value={formData.expiryDate} onChange={handleChange} style={inputStyle} />
            </div>
            <div style={formControlStyle}>
              <label style={{ display: "flex", alignItems: "center", gap: "6px" }}><DollarSign size={14}/> Renewal Cost</label>
              <input type="number" step="0.01" name="renewalCost" value={formData.renewalCost} onChange={handleChange} placeholder="0.00" style={inputStyle} />
            </div>
            <div style={formControlStyle}>
              <label style={{ display: "flex", alignItems: "center", gap: "6px" }}><Building2 size={14}/> Supplier / Vendor</label>
              <select name="supplierId" value={formData.supplierId} onChange={handleChange} style={inputStyle}>
                <option value="">Select a supplier...</option>
                {suppliers.map(sup => (
                  <option key={sup.id} value={sup.id}>{sup.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div style={{ gridColumn: "1 / -1" }}>
          <div style={formControlStyle}>
            <label>General Notes</label>
            <textarea name="notes" value={formData.notes} onChange={handleChange} rows={3} placeholder="Any additional information about this license..." style={inputStyle} />
          </div>
        </div>

      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: "16px", marginTop: "40px", paddingTop: "24px", borderTop: "1px solid var(--border-color)" }}>
        <button type="button" onClick={() => router.back()} className="btn btn-outline" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <X size={16} /> Cancel
        </button>
        <button type="submit" disabled={loading} className="btn" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Save size={16} /> {loading ? "Saving..." : initialData ? "Update License" : "Create License"}
        </button>
      </div>
    </form>
  );
};
