import React from "react";
import { PrismaClient } from "@prisma/client";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, History, Edit, MapPin, User, Package, Calendar, Clock, DollarSign, Tag, CheckCircle, PenTool, Shield } from "lucide-react";
import { AssetLabel } from "../../../components/assets/AssetLabel";
import { MaintenanceDataGrid } from "../../../components/maintenance/MaintenanceDataGrid";

const prisma = new PrismaClient();

export default async function AssetDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const asset = await prisma.asset.findUnique({
    where: { id },
    include: {
      category: true,
      department: true,
      supplier: true,
      assignments: {
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!asset) notFound();

  return (
    <div style={{ animation: "fadeIn 0.5s ease-out", maxWidth: "1200px", margin: "0 auto" }}>
      <header style={{ marginBottom: "32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <Link href="/assets" style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "var(--text-secondary)", marginBottom: "16px", textDecoration: "none" }}>
            <ArrowLeft size={16} /> Back to Assets
          </Link>
          <h1 style={{ fontSize: "2rem", fontWeight: 700, margin: 0, display: "flex", alignItems: "center", gap: "16px" }}>
            {asset.name}
            <span className={`status-badge status-${asset.status.toLowerCase().replace(" ", "-")}`} style={{ fontSize: "1rem" }}>
              {asset.status}
            </span>
          </h1>
          <div style={{ color: "var(--text-secondary)", marginTop: "8px" }}>
            {asset.assetTag} • {asset.category?.name || "Uncategorized"}
          </div>
        </div>
        <div>
          <Link href={`/assets/${asset.id}/edit`} className="btn" style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
            <Edit size={16} /> Edit Asset
          </Link>
        </div>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "32px", alignItems: "start" }}>
        
        {/* Left Column: Asset Info */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div style={{ background: "var(--bg-panel)", padding: "24px", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 600, marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid var(--border-color)", paddingBottom: "12px" }}>
              <Package size={20} color="var(--primary-color)" /> General Information
            </h3>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
              <div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}>
                  <Tag size={14} /> Brand & Model
                </div>
                <div style={{ fontWeight: 500 }}>{asset.brand || "N/A"} {asset.model || ""}</div>
              </div>
              <div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}>
                  <CheckCircle size={14} /> Serial Number
                </div>
                <div style={{ fontWeight: 500, fontFamily: "monospace" }}>{asset.serialNumber || "N/A"}</div>
              </div>
              <div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}>
                  <PenTool size={14} /> Condition
                </div>
                <div style={{ fontWeight: 500 }}>{asset.condition || "N/A"}</div>
              </div>
              <div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}>
                  <User size={14} /> Current Assignee
                </div>
                <div style={{ fontWeight: 500 }}>{asset.assignedEmployee || <span style={{ color: "var(--text-secondary)" }}>Unassigned</span>}</div>
              </div>
              <div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}>
                  <MapPin size={14} /> Office Location
                </div>
                <div style={{ fontWeight: 500 }}>{asset.officeLocation || "N/A"}</div>
              </div>
              <div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}>
                  <MapPin size={14} /> Department
                </div>
                <div style={{ fontWeight: 500 }}>{asset.department?.name || "N/A"}</div>
              </div>
            </div>
          </div>

          <div style={{ background: "var(--bg-panel)", padding: "24px", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 600, marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid var(--border-color)", paddingBottom: "12px" }}>
              <DollarSign size={20} color="var(--success-color)" /> Financials & Warranty
            </h3>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
              <div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}>
                  <Calendar size={14} /> Purchase Date
                </div>
                <div style={{ fontWeight: 500 }}>{new Date(asset.purchaseDate).toLocaleDateString()}</div>
              </div>
              <div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}>
                  <DollarSign size={14} /> Purchase Cost
                </div>
                <div style={{ fontWeight: 500 }}>LKR {asset.purchaseCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              </div>
              <div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}>
                  <Shield size={14} /> Warranty
                </div>
                <div style={{ fontWeight: 500 }}>
                  {asset.warrantyStart && asset.warrantyEnd ? (
                    `${new Date(asset.warrantyStart).toLocaleDateString()} - ${new Date(asset.warrantyEnd).toLocaleDateString()}`
                  ) : "N/A"}
                </div>
              </div>
              <div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}>
                  <User size={14} /> Supplier
                </div>
                <div style={{ fontWeight: 500 }}>
                  {asset.supplier ? (
                    <Link href={`/suppliers/${asset.supplier.id}`} style={{ color: "var(--primary-color)", textDecoration: "none" }}>
                      {asset.supplier.name}
                    </Link>
                  ) : "N/A"}
                </div>
              </div>
            </div>
          </div>
          
          {asset.description && (
            <div style={{ background: "var(--bg-panel)", padding: "24px", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
              <h3 style={{ fontSize: "1.2rem", fontWeight: 600, marginBottom: "16px" }}>Description</h3>
              <p style={{ color: "var(--text-secondary)", lineHeight: 1.6, margin: 0 }}>{asset.description}</p>
            </div>
          )}
        </div>

        {/* Right Column: Timeline & Labels */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* Asset Label Box */}
          <div style={{ background: "var(--bg-panel)", padding: "24px", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 600, marginBottom: "24px", display: "flex", alignItems: "center", gap: "8px" }}>
              <Tag size={20} color="var(--primary-color)" /> Print Label
            </h3>
            <AssetLabel asset={asset} />
          </div>

          <div style={{ background: "var(--bg-panel)", padding: "24px", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 600, marginBottom: "24px", display: "flex", alignItems: "center", gap: "8px" }}>
            <History size={20} color="var(--primary-color)" /> Assignment History
          </h3>
          
          {asset.assignments.length === 0 ? (
            <div style={{ textAlign: "center", padding: "32px", color: "var(--text-secondary)" }}>
              <Clock size={32} style={{ opacity: 0.2, marginBottom: "12px" }} />
              <div>No assignment history found.</div>
            </div>
          ) : (
            <div style={{ position: "relative", paddingLeft: "16px" }}>
              {/* Timeline track */}
              <div style={{ position: "absolute", top: 8, bottom: 8, left: 0, width: "2px", background: "var(--border-color)" }}></div>
              
              {asset.assignments.map((assignment, index) => {
                let iconColor = "var(--text-secondary)";
                if (assignment.action === "Assign") iconColor = "var(--success-color)";
                if (assignment.action === "Return") iconColor = "var(--warning-color)";
                if (assignment.action === "Transfer") iconColor = "var(--primary-color)";
                if (assignment.action === "Replace") iconColor = "var(--danger-color)";

                return (
                  <div key={assignment.id} style={{ position: "relative", marginBottom: index === asset.assignments.length - 1 ? 0 : "24px", paddingLeft: "16px" }}>
                    {/* Timeline dot */}
                    <div style={{ position: "absolute", left: "-21px", top: "4px", width: "12px", height: "12px", borderRadius: "50%", background: iconColor, border: "2px solid var(--bg-panel)", zIndex: 1 }}></div>
                    
                    <div style={{ background: "rgba(255,255,255,0.02)", padding: "12px 16px", borderRadius: "8px", border: "1px solid var(--border-color)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                        <div style={{ fontWeight: 600, color: iconColor }}>{assignment.action}</div>
                        <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                          {new Date(assignment.createdAt).toLocaleString()}
                        </div>
                      </div>
                      
                      <div style={{ fontSize: "0.9rem" }}>
                        {assignment.action === "Assign" && (
                          <span>Assigned to <strong style={{ color: "var(--text-primary)" }}>{assignment.assignedTo}</strong></span>
                        )}
                        {assignment.action === "Return" && (
                          <span>Returned to inventory.</span>
                        )}
                        {assignment.action === "Transfer" && (
                          <span>Transferred to <strong style={{ color: "var(--text-primary)" }}>{assignment.assignedTo}</strong></span>
                        )}
                        {assignment.action === "Replace" && (
                          <span>Asset was replaced.</span>
                        )}
                      </div>
                      
                      {assignment.notes && (
                        <div style={{ marginTop: "8px", fontSize: "0.85rem", color: "var(--text-secondary)", fontStyle: "italic", padding: "8px", background: "rgba(0,0,0,0.2)", borderRadius: "4px" }}>
                          "{assignment.notes}"
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        </div>

      </div>

      <div style={{ marginTop: "40px" }}>
        <MaintenanceDataGrid assetId={asset.id} />
      </div>

    </div>
  );
}
