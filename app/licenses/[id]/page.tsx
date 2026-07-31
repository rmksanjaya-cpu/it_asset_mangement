import React from "react";
import { PrismaClient } from "@prisma/client";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Edit, Calendar, DollarSign, Users, Building2, Server, Key } from "lucide-react";
import { LicenseKeyReveal } from "../../../components/licenses/LicenseKeyReveal";

const prisma = new PrismaClient();

export default async function LicenseDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const license = await prisma.softwareLicense.findUnique({
    where: { id },
    include: {
      supplier: true,
      assets: {
        include: { category: true, department: true }
      }
    }
  });

  if (!license) notFound();

  const isExpired = license.expiryDate ? new Date(license.expiryDate) < new Date() : false;
  const seatsUsed = license.assets.length;
  const isFullyUtilized = seatsUsed >= license.seats;

  return (
    <div style={{ animation: "fadeIn 0.5s ease-out", maxWidth: "1200px", margin: "0 auto" }}>
      <header style={{ marginBottom: "32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <Link href="/licenses" style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "var(--text-secondary)", marginBottom: "16px", textDecoration: "none" }}>
            <ArrowLeft size={16} /> Back to Licenses
          </Link>
          <h1 style={{ fontSize: "2rem", fontWeight: 700, margin: 0, display: "flex", alignItems: "center", gap: "16px" }}>
            {license.product}
            {isExpired && <span className="status-badge status-expired" style={{ fontSize: "1rem" }}>Expired</span>}
          </h1>
          <div style={{ color: "var(--text-secondary)", marginTop: "8px" }}>
            {license.version ? `Version ${license.version}` : "Cloud / SaaS"} • {license.licenseType}
          </div>
        </div>
        <div>
          <Link href={`/licenses/${license.id}/edit`} className="btn" style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
            <Edit size={16} /> Edit License
          </Link>
        </div>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "32px", alignItems: "start" }}>
        
        {/* Left Column: License Info */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          
          <div style={{ background: "var(--bg-panel)", padding: "24px", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 600, marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid var(--border-color)", paddingBottom: "12px" }}>
              <Key size={20} color="var(--primary-color)" /> License Details
            </h3>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "4px" }}>Product & Version</div>
                <div style={{ fontWeight: 500 }}>{license.product} {license.version || ""}</div>
              </div>
              <div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "4px" }}>License Type</div>
                <div style={{ fontWeight: 500 }}>{license.licenseType}</div>
              </div>
              
              <LicenseKeyReveal licenseId={license.id} />
            </div>
          </div>

          <div style={{ background: "var(--bg-panel)", padding: "24px", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 600, marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid var(--border-color)", paddingBottom: "12px" }}>
              <DollarSign size={20} color="var(--success-color)" /> Financials
            </h3>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}><Calendar size={14}/> Purchase Date</div>
                <div style={{ fontWeight: 500 }}>{new Date(license.purchaseDate).toLocaleDateString()}</div>
              </div>
              <div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}><Calendar size={14}/> Expiry Date</div>
                <div style={{ fontWeight: 500 }}>
                  {license.expiryDate ? new Date(license.expiryDate).toLocaleDateString() : "Perpetual"}
                </div>
              </div>
              <div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}><DollarSign size={14}/> Renewal Cost</div>
                <div style={{ fontWeight: 500 }}>
                  {license.renewalCost ? `LKR ${license.renewalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "N/A"}
                </div>
              </div>
              <div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}><Building2 size={14}/> Vendor</div>
                <div style={{ fontWeight: 500 }}>
                  {license.supplier ? (
                    <Link href={`/suppliers/${license.supplier.id}`} style={{ color: "var(--primary-color)", textDecoration: "none" }}>
                      {license.supplier.name}
                    </Link>
                  ) : "N/A"}
                </div>
              </div>
            </div>
          </div>
          
          {license.notes && (
            <div style={{ background: "var(--bg-panel)", padding: "24px", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
              <h3 style={{ fontSize: "1.2rem", fontWeight: 600, marginBottom: "16px" }}>Notes</h3>
              <div style={{ fontWeight: 500, fontStyle: "italic", padding: "12px", background: "rgba(0,0,0,0.2)", borderRadius: "6px" }}>{license.notes}</div>
            </div>
          )}

        </div>

        {/* Right Column: Seat Assignments */}
        <div style={{ background: "var(--bg-panel)", padding: "24px", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 600, margin: 0, display: "flex", alignItems: "center", gap: "8px" }}>
              <Users size={20} color="var(--primary-color)" /> Assigned Devices
            </h3>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", background: "rgba(0,0,0,0.2)", padding: "8px 16px", borderRadius: "8px" }}>
              <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>Seats Used:</span>
              <span style={{ fontSize: "1.1rem", fontWeight: 700, color: isFullyUtilized ? "var(--danger-color)" : "var(--success-color)" }}>
                {seatsUsed} / {license.seats}
              </span>
            </div>
          </div>
          
          {seatsUsed === 0 ? (
            <div style={{ textAlign: "center", padding: "40px", color: "var(--text-secondary)" }}>
              <Server size={32} style={{ opacity: 0.2, marginBottom: "12px" }} />
              <div>No devices are currently assigned to this license.</div>
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--border-color)", background: "rgba(255, 255, 255, 0.02)" }}>
                    <th style={{ padding: "12px", fontWeight: 500, color: "var(--text-secondary)" }}>Asset Tag</th>
                    <th style={{ padding: "12px", fontWeight: 500, color: "var(--text-secondary)" }}>Name</th>
                    <th style={{ padding: "12px", fontWeight: 500, color: "var(--text-secondary)" }}>Department</th>
                    <th style={{ padding: "12px", fontWeight: 500, color: "var(--text-secondary)" }}>Assignee</th>
                  </tr>
                </thead>
                <tbody>
                  {license.assets.map(asset => (
                    <tr key={asset.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                      <td style={{ padding: "12px", fontWeight: 500 }}>{asset.assetTag}</td>
                      <td style={{ padding: "12px" }}>
                        <Link href={`/assets/${asset.id}`} style={{ color: "var(--primary-color)", textDecoration: "none" }}>
                          {asset.name}
                        </Link>
                      </td>
                      <td style={{ padding: "12px" }}>{asset.department?.name || "-"}</td>
                      <td style={{ padding: "12px" }}>{asset.assignedEmployee || "-"}</td>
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
