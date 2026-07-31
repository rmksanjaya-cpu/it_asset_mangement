import React from "react";
import { PrismaClient } from "@prisma/client";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Edit, Building2, Phone, Mail, Globe, MapPin, Shield, Package } from "lucide-react";

const prisma = new PrismaClient();

export default async function SupplierDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const supplier = await prisma.supplier.findUnique({
    where: { id },
    include: {
      assets: {
        include: { category: true, department: true }
      }
    }
  });

  if (!supplier) notFound();

  return (
    <div style={{ animation: "fadeIn 0.5s ease-out", maxWidth: "1200px", margin: "0 auto" }}>
      <header style={{ marginBottom: "32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <Link href="/suppliers" style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "var(--text-secondary)", marginBottom: "16px", textDecoration: "none" }}>
            <ArrowLeft size={16} /> Back to Suppliers
          </Link>
          <h1 style={{ fontSize: "2rem", fontWeight: 700, margin: 0, display: "flex", alignItems: "center", gap: "16px" }}>
            {supplier.name}
          </h1>
          <div style={{ color: "var(--text-secondary)", marginTop: "8px" }}>
            {supplier.company || "Supplier"}
          </div>
        </div>
        <div>
          <Link href={`/suppliers/${supplier.id}/edit`} className="btn" style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
            <Edit size={16} /> Edit Supplier
          </Link>
        </div>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "32px", alignItems: "start" }}>
        
        {/* Left Column: Supplier Info */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          
          <div style={{ background: "var(--bg-panel)", padding: "24px", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 600, marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid var(--border-color)", paddingBottom: "12px" }}>
              <Phone size={20} color="var(--primary-color)" /> Contact Info
            </h3>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "4px" }}>Contact Person</div>
                <div style={{ fontWeight: 500 }}>{supplier.contactPerson || "N/A"}</div>
              </div>
              <div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "4px" }}>Email</div>
                <div style={{ fontWeight: 500 }}>
                  {supplier.email ? <a href={`mailto:${supplier.email}`} style={{ color: "var(--text-primary)" }}>{supplier.email}</a> : "N/A"}
                </div>
              </div>
              <div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "4px" }}>Phone</div>
                <div style={{ fontWeight: 500 }}>{supplier.phone || "N/A"}</div>
              </div>
              <div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "4px" }}>Website</div>
                <div style={{ fontWeight: 500 }}>
                  {supplier.website ? <a href={supplier.website} target="_blank" rel="noopener noreferrer" style={{ color: "var(--text-primary)" }}>{supplier.website}</a> : "N/A"}
                </div>
              </div>
            </div>
          </div>

          <div style={{ background: "var(--bg-panel)", padding: "24px", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 600, marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid var(--border-color)", paddingBottom: "12px" }}>
              <Building2 size={20} color="var(--primary-color)" /> Details
            </h3>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "4px" }}>Address</div>
                <div style={{ fontWeight: 500 }}>{supplier.address || "N/A"}</div>
              </div>
              <div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}><Shield size={14}/> Warranty Contact</div>
                <div style={{ fontWeight: 500 }}>{supplier.warrantyContact || "N/A"}</div>
              </div>
              {supplier.notes && (
                <div>
                  <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "4px" }}>Notes</div>
                  <div style={{ fontWeight: 500, fontStyle: "italic", padding: "8px", background: "rgba(0,0,0,0.2)", borderRadius: "6px" }}>{supplier.notes}</div>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Right Column: Assets Purchased */}
        <div style={{ background: "var(--bg-panel)", padding: "24px", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
          <h3 style={{ fontSize: "1.2rem", fontWeight: 600, marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px" }}>
            <Package size={20} color="var(--success-color)" /> Purchased Assets ({supplier.assets.length})
          </h3>
          
          {supplier.assets.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px", color: "var(--text-secondary)" }}>
              No assets have been purchased from this supplier yet.
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--border-color)", background: "rgba(255, 255, 255, 0.02)" }}>
                    <th style={{ padding: "12px", fontWeight: 500, color: "var(--text-secondary)" }}>Asset Tag</th>
                    <th style={{ padding: "12px", fontWeight: 500, color: "var(--text-secondary)" }}>Name</th>
                    <th style={{ padding: "12px", fontWeight: 500, color: "var(--text-secondary)" }}>Category</th>
                    <th style={{ padding: "12px", fontWeight: 500, color: "var(--text-secondary)" }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {supplier.assets.map(asset => (
                    <tr key={asset.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                      <td style={{ padding: "12px", fontWeight: 500 }}>{asset.assetTag}</td>
                      <td style={{ padding: "12px" }}>
                        <Link href={`/assets/${asset.id}`} style={{ color: "var(--primary-color)", textDecoration: "none" }}>
                          {asset.name}
                        </Link>
                      </td>
                      <td style={{ padding: "12px" }}>{asset.category?.name || "-"}</td>
                      <td style={{ padding: "12px" }}>
                        <span className={`status-badge status-${asset.status.toLowerCase().replace(" ", "-")}`}>
                          {asset.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
