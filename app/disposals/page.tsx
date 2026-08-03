import React from "react";
import Link from "next/link";
import { prisma } from "../../lib/prisma";
import { DisposalDataGrid } from "../../components/disposals/DisposalDataGrid";
import { 
  Trash2, 
  DollarSign, 
  Recycle, 
  ShieldAlert, 
  PlusCircle, 
  Archive,
  TrendingUp,
  AlertTriangle
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DisposalsPage() {
  // Aggregate high-level disposal metrics
  const totalDisposals = await prisma.assetDisposal.count();

  const salesAgg = await prisma.assetDisposal.aggregate({
    _sum: {
      disposalValue: true,
    },
    where: {
      disposalType: "Sold",
    },
  });
  const totalRecoveredValue = salesAgg._sum.disposalValue || 0;

  const recycledCount = await prisma.assetDisposal.count({
    where: {
      disposalType: "Recycled",
    },
  });

  const lossTheftCount = await prisma.assetDisposal.count({
    where: {
      disposalType: {
        in: ["Lost", "Stolen"],
      },
    },
  });

  return (
    <div style={{ animation: "fadeIn 0.5s ease-out" }}>
      {/* Page Header */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: "28px",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div>
          <h1
            style={{
              fontSize: "2rem",
              fontWeight: 700,
              margin: 0,
              display: "flex",
              alignItems: "center",
              gap: "14px",
            }}
          >
            <Trash2 size={30} color="#EF4444" /> Asset Disposal & Decommissioning
          </h1>
          <p style={{ color: "var(--text-secondary)", marginTop: "6px", fontSize: "0.95rem" }}>
            Track fixed asset write-offs, sales liquidations, theft reports, and certified e-waste destruction.
          </p>
        </div>

        <Link
          href="/disposals/new"
          className="btn btn-danger"
          style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "10px 20px", background: "#DC2626" }}
        >
          <PlusCircle size={18} /> Decommission Asset
        </Link>
      </header>

      {/* KPI Metrics Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "20px",
          marginBottom: "32px",
        }}
      >
        {/* Metric 1: Total Disposals */}
        <div
          style={{
            background: "var(--bg-panel)",
            border: "1px solid var(--border-color)",
            borderRadius: "12px",
            padding: "20px 24px",
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "10px",
              background: "rgba(239, 68, 68, 0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#EF4444",
            }}
          >
            <Archive size={24} />
          </div>
          <div>
            <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              Total Decommissioned
            </div>
            <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "var(--text-primary)" }}>
              {totalDisposals}
            </div>
          </div>
        </div>

        {/* Metric 2: Value Recovered */}
        <div
          style={{
            background: "var(--bg-panel)",
            border: "1px solid var(--border-color)",
            borderRadius: "12px",
            padding: "20px 24px",
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "10px",
              background: "rgba(16, 185, 129, 0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--success-color)",
            }}
          >
            <DollarSign size={24} />
          </div>
          <div>
            <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              Salvage / Sales Recovery
            </div>
            <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "var(--success-color)" }}>
              ${totalRecoveredValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        {/* Metric 3: Recycled */}
        <div
          style={{
            background: "var(--bg-panel)",
            border: "1px solid var(--border-color)",
            borderRadius: "12px",
            padding: "20px 24px",
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "10px",
              background: "rgba(6, 182, 212, 0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#06B6D4",
            }}
          >
            <Recycle size={24} />
          </div>
          <div>
            <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              Certified E-Waste
            </div>
            <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "var(--text-primary)" }}>
              {recycledCount}
            </div>
          </div>
        </div>

        {/* Metric 4: Loss & Theft */}
        <div
          style={{
            background: "var(--bg-panel)",
            border: "1px solid var(--border-color)",
            borderRadius: "12px",
            padding: "20px 24px",
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "10px",
              background: "rgba(245, 158, 11, 0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#F59E0B",
            }}
          >
            <ShieldAlert size={24} />
          </div>
          <div>
            <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              Loss & Theft Incidents
            </div>
            <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "var(--text-primary)" }}>
              {lossTheftCount}
            </div>
          </div>
        </div>
      </div>

      {/* Main Data Grid */}
      <DisposalDataGrid />
    </div>
  );
}
