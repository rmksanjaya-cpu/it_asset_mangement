"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Supplier } from "@prisma/client";
import { Save, X, Building2, Phone, Mail, Globe, MapPin, Shield } from "lucide-react";

interface SupplierFormProps {
  initialData?: Supplier;
}

export const SupplierForm = ({ initialData }: SupplierFormProps) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    company: initialData?.company || "",
    contactPerson: initialData?.contactPerson || "",
    email: initialData?.email || "",
    phone: initialData?.phone || "",
    website: initialData?.website || "",
    address: initialData?.address || "",
    warrantyContact: initialData?.warrantyContact || "",
    notes: initialData?.notes || "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const url = initialData ? `/api/suppliers/${initialData.id}` : "/api/suppliers";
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

      router.push("/suppliers");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ background: "var(--bg-panel)", padding: "32px", borderRadius: "12px", border: "1px solid var(--border-color)", maxWidth: "800px", margin: "0 auto", animation: "fadeIn 0.5s ease-out" }}>
      {error && (
        <div style={{ background: "rgba(239, 68, 68, 0.1)", color: "var(--danger-color)", padding: "16px", borderRadius: "8px", marginBottom: "24px", border: "1px solid rgba(239, 68, 68, 0.2)" }}>
          {error}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "24px" }}>
        
        {/* Basic Info */}
        <div style={{ gridColumn: "1 / -1" }}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid var(--border-color)", paddingBottom: "12px" }}>
            <Building2 size={18} color="var(--primary-color)" /> Basic Details
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
            <div className="form-group">
              <label>Supplier Name *</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="e.g. Dell Technologies" className="form-control" />
            </div>
            <div className="form-group">
              <label>Company / Legal Name</label>
              <input type="text" name="company" value={formData.company} onChange={handleChange} placeholder="e.g. Dell Inc." className="form-control" />
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div style={{ gridColumn: "1 / -1" }}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid var(--border-color)", paddingBottom: "12px", marginTop: "12px" }}>
            <Phone size={18} color="var(--primary-color)" /> Contact Information
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
            <div className="form-group">
              <label>Contact Person</label>
              <input type="text" name="contactPerson" value={formData.contactPerson} onChange={handleChange} placeholder="e.g. Jane Doe" className="form-control" />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <div style={{ position: "relative" }}>
                <Mail size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-secondary)" }} />
                <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="sales@supplier.com" className="form-control" style={{ paddingLeft: "36px" }} />
              </div>
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input type="text" name="phone" value={formData.phone} onChange={handleChange} placeholder="+1-800-555-0199" className="form-control" />
            </div>
            <div className="form-group">
              <label>Website</label>
              <div style={{ position: "relative" }}>
                <Globe size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-secondary)" }} />
                <input type="url" name="website" value={formData.website} onChange={handleChange} placeholder="https://www.supplier.com" className="form-control" style={{ paddingLeft: "36px" }} />
              </div>
            </div>
            <div className="form-group" style={{ gridColumn: "1 / -1" }}>
              <label>Physical Address</label>
              <div style={{ position: "relative" }}>
                <MapPin size={16} style={{ position: "absolute", left: "12px", top: "14px", color: "var(--text-secondary)" }} />
                <textarea name="address" value={formData.address} onChange={handleChange} rows={2} placeholder="123 Tech Lane, Silicon Valley, CA" className="form-control" style={{ paddingLeft: "36px" }} />
              </div>
            </div>
          </div>
        </div>

        {/* Other Info */}
        <div style={{ gridColumn: "1 / -1" }}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid var(--border-color)", paddingBottom: "12px", marginTop: "12px" }}>
            <Shield size={18} color="var(--primary-color)" /> Warranty & Notes
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "24px" }}>
            <div className="form-group">
              <label>Warranty Contact / Procedure</label>
              <textarea name="warrantyContact" value={formData.warrantyContact} onChange={handleChange} rows={2} placeholder="e.g. Contact support@dell.com with the Service Tag for RMAs." className="form-control" />
            </div>
            <div className="form-group">
              <label>General Notes</label>
              <textarea name="notes" value={formData.notes} onChange={handleChange} rows={3} placeholder="Any additional information about this supplier..." className="form-control" />
            </div>
          </div>
        </div>

      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: "16px", marginTop: "40px", paddingTop: "24px", borderTop: "1px solid var(--border-color)" }}>
        <button type="button" onClick={() => router.back()} className="btn btn-outline" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <X size={16} /> Cancel
        </button>
        <button type="submit" disabled={loading} className="btn" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Save size={16} /> {loading ? "Saving..." : initialData ? "Update Supplier" : "Create Supplier"}
        </button>
      </div>
    </form>
  );
};
