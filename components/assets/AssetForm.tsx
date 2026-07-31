"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, X } from "lucide-react";
import { Asset, Category, Department, Supplier } from "@prisma/client";

export const AssetForm = ({ initialData }: { initialData?: Partial<Asset> }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // Basic states for file uploads
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [invoiceFile, setInvoiceFile] = useState<File | null>(null);
  const [warrantyFile, setWarrantyFile] = useState<File | null>(null);
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  React.useEffect(() => {
    fetch("/api/categories")
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(console.error);
      
    fetch("/api/departments")
      .then(res => res.json())
      .then(data => setDepartments(data))
      .catch(console.error);

    fetch("/api/suppliers")
      .then(res => res.json())
      .then(data => setSuppliers(data))
      .catch(console.error);
  }, []);

  const handleUpload = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    if (!res.ok) throw new Error("Upload failed");
    const data = await res.json();
    return data.url;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const formData = new FormData(e.currentTarget);
      const payload: Record<string, unknown> = Object.fromEntries(formData.entries());

      // Handle File Uploads first
      if (photoFile) payload.photoUrl = await handleUpload(photoFile);
      if (invoiceFile) payload.invoiceUrl = await handleUpload(invoiceFile);
      if (warrantyFile) payload.warrantyDocUrl = await handleUpload(warrantyFile);

      // Handle dates and numbers properly
      payload.purchaseCost = parseFloat(payload.purchaseCost as string);
      payload.purchaseDate = new Date(payload.purchaseDate as string).toISOString();
      if (payload.warrantyStart) payload.warrantyStart = new Date(payload.warrantyStart as string).toISOString();
      if (payload.warrantyEnd) payload.warrantyEnd = new Date(payload.warrantyEnd as string).toISOString();

      const method = initialData ? "PUT" : "POST";
      const url = initialData ? `/api/assets/${initialData.id}` : "/api/assets";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to save asset");
      }

      router.push("/assets");
      router.refresh();
    } catch (err: unknown) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const formControlStyle = {
    display: "flex",
    flexDirection: "column" as const,
    gap: "8px",
    marginBottom: "16px"
  };

  const inputStyle = {
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid var(--border-color)",
    background: "rgba(0,0,0,0.2)",
    color: "var(--text-primary)",
    fontFamily: "inherit"
  };

  return (
    <form onSubmit={handleSubmit} style={{ background: "var(--bg-panel)", padding: "32px", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
      {error && <div style={{ color: "var(--danger-color)", marginBottom: "16px", padding: "12px", background: "rgba(239, 68, 68, 0.1)", borderRadius: "6px" }}>{error}</div>}
      
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "24px" }}>
        
        {/* Basic Info */}
        <div>
          <h3 style={{ marginBottom: "16px", borderBottom: "1px solid var(--border-color)", paddingBottom: "8px" }}>Basic Info</h3>
          <div style={formControlStyle}>
            <label>Asset Tag *</label>
            <input name="assetTag" required defaultValue={initialData?.assetTag} style={inputStyle} />
          </div>
          <div style={formControlStyle}>
            <label>Asset Name *</label>
            <input name="name" required defaultValue={initialData?.name} style={inputStyle} />
          </div>
          <div style={formControlStyle}>
            <label>Category *</label>
            <select name="categoryId" required defaultValue={initialData?.categoryId || ""} style={inputStyle}>
              <option value="" disabled>Select a category...</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div style={formControlStyle}>
            <label>Brand</label>
            <input name="brand" defaultValue={initialData?.brand || ""} style={inputStyle} />
          </div>
          <div style={formControlStyle}>
            <label>Model</label>
            <input name="model" defaultValue={initialData?.model || ""} style={inputStyle} />
          </div>
          <div style={formControlStyle}>
            <label>Serial Number</label>
            <input name="serialNumber" defaultValue={initialData?.serialNumber || ""} style={inputStyle} />
          </div>
          <div style={formControlStyle}>
            <label>QR Code (String/URL)</label>
            <input name="qrCode" defaultValue={initialData?.qrCode || ""} style={inputStyle} />
          </div>
          <div style={formControlStyle}>
            <label>Barcode (String/URL)</label>
            <input name="barcode" defaultValue={initialData?.barcode || ""} style={inputStyle} />
          </div>
        </div>

        {/* Financial & Warranty */}
        <div>
          <h3 style={{ marginBottom: "16px", borderBottom: "1px solid var(--border-color)", paddingBottom: "8px" }}>Financials & Warranty</h3>
          <div style={formControlStyle}>
            <label>Purchase Date *</label>
            <input type="date" name="purchaseDate" required defaultValue={initialData?.purchaseDate ? new Date(initialData.purchaseDate).toISOString().split('T')[0] : ''} style={inputStyle} />
          </div>
          <div style={formControlStyle}>
            <label>Purchase Cost (LKR) *</label>
            <input type="number" step="0.01" name="purchaseCost" required defaultValue={initialData?.purchaseCost || ""} style={inputStyle} />
          </div>
          <div style={formControlStyle}>
            <label>Supplier</label>
            <select name="supplierId" defaultValue={initialData?.supplierId || ""} style={inputStyle}>
              <option value="">No Supplier / Unknown</option>
              {suppliers.map(sup => (
                <option key={sup.id} value={sup.id}>{sup.name}</option>
              ))}
            </select>
          </div>
          <div style={formControlStyle}>
            <label>Warranty Start</label>
            <input type="date" name="warrantyStart" defaultValue={initialData?.warrantyStart ? new Date(initialData.warrantyStart).toISOString().split('T')[0] : ''} style={inputStyle} />
          </div>
          <div style={formControlStyle}>
            <label>Warranty End</label>
            <input type="date" name="warrantyEnd" defaultValue={initialData?.warrantyEnd ? new Date(initialData.warrantyEnd).toISOString().split('T')[0] : ''} style={inputStyle} />
          </div>
        </div>

        {/* Status & Assignment */}
        <div>
          <h3 style={{ marginBottom: "16px", borderBottom: "1px solid var(--border-color)", paddingBottom: "8px" }}>Status & Assignment</h3>
          <div style={formControlStyle}>
            <label>Status *</label>
            <select name="status" required defaultValue={initialData?.status || "Available"} style={inputStyle}>
              <option value="Available">Available</option>
              <option value="Assigned">Assigned</option>
              <option value="Under Maintenance">Under Maintenance</option>
              <option value="Retired">Retired</option>
            </select>
          </div>
          <div style={formControlStyle}>
            <label>Condition</label>
            <select name="condition" defaultValue={initialData?.condition || "New"} style={inputStyle}>
              <option value="New">New</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
              <option value="Poor">Poor</option>
            </select>
          </div>
          <div style={formControlStyle}>
            <label>Department *</label>
            <select name="departmentId" required defaultValue={initialData?.departmentId || ""} style={inputStyle}>
              <option value="" disabled>Select a department...</option>
              {departments.map(dept => (
                <option key={dept.id} value={dept.id}>{dept.name}</option>
              ))}
            </select>
          </div>
          <div style={formControlStyle}>
            <label>Office Location</label>
            <input name="officeLocation" defaultValue={initialData?.officeLocation || ""} style={inputStyle} />
          </div>
          <div style={formControlStyle}>
            <label>Assigned Employee</label>
            <input name="assignedEmployee" defaultValue={initialData?.assignedEmployee || ""} style={inputStyle} />
          </div>
        </div>
      </div>

      <div style={{ marginTop: "32px", borderTop: "1px solid var(--border-color)", paddingTop: "32px" }}>
        <h3 style={{ marginBottom: "16px" }}>Description & Files</h3>
        <div style={formControlStyle}>
          <label>Description</label>
          <textarea name="description" rows={4} defaultValue={initialData?.description || ""} style={inputStyle} />
        </div>
        
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "24px", marginTop: "24px" }}>
          <div>
            <label style={{ display: "block", marginBottom: "8px" }}>Asset Photo</label>
            <input type="file" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} style={{ display: "none" }} id="photo-upload" accept="image/*" />
            <label htmlFor="photo-upload" className="btn btn-outline" style={{ display: "inline-flex", width: "100%", justifyContent: "center" }}>
              <Upload size={16} style={{ marginRight: "8px" }} /> {photoFile ? photoFile.name : (initialData?.photoUrl ? "Replace Photo" : "Upload Photo")}
            </label>
            {photoFile && <button type="button" onClick={() => setPhotoFile(null)} style={{ background: "transparent", border: "none", color: "var(--danger-color)", marginTop: "8px", cursor: "pointer", display: "flex", alignItems: "center" }}><X size={14} /> Clear</button>}
          </div>

          <div>
            <label style={{ display: "block", marginBottom: "8px" }}>Invoice Document</label>
            <input type="file" onChange={(e) => setInvoiceFile(e.target.files?.[0] || null)} style={{ display: "none" }} id="invoice-upload" />
            <label htmlFor="invoice-upload" className="btn btn-outline" style={{ display: "inline-flex", width: "100%", justifyContent: "center" }}>
              <Upload size={16} style={{ marginRight: "8px" }} /> {invoiceFile ? invoiceFile.name : (initialData?.invoiceUrl ? "Replace Invoice" : "Upload Invoice")}
            </label>
            {invoiceFile && <button type="button" onClick={() => setInvoiceFile(null)} style={{ background: "transparent", border: "none", color: "var(--danger-color)", marginTop: "8px", cursor: "pointer", display: "flex", alignItems: "center" }}><X size={14} /> Clear</button>}
          </div>

          <div>
            <label style={{ display: "block", marginBottom: "8px" }}>Warranty Document</label>
            <input type="file" onChange={(e) => setWarrantyFile(e.target.files?.[0] || null)} style={{ display: "none" }} id="warranty-upload" />
            <label htmlFor="warranty-upload" className="btn btn-outline" style={{ display: "inline-flex", width: "100%", justifyContent: "center" }}>
              <Upload size={16} style={{ marginRight: "8px" }} /> {warrantyFile ? warrantyFile.name : (initialData?.warrantyDocUrl ? "Replace Doc" : "Upload Doc")}
            </label>
            {warrantyFile && <button type="button" onClick={() => setWarrantyFile(null)} style={{ background: "transparent", border: "none", color: "var(--danger-color)", marginTop: "8px", cursor: "pointer", display: "flex", alignItems: "center" }}><X size={14} /> Clear</button>}
          </div>
        </div>
      </div>

      <div style={{ marginTop: "32px", display: "flex", gap: "16px", justifyContent: "flex-end" }}>
        <button type="button" className="btn btn-outline" onClick={() => router.back()}>Cancel</button>
        <button type="submit" className="btn" disabled={loading}>
          {loading ? "Saving..." : "Save Asset"}
        </button>
      </div>
    </form>
  );
};
