import React from "react";
import Link from "next/link";
import { prisma } from "../../lib/prisma";
import { TransferDataGrid } from "../../components/transfers/TransferDataGrid";
import { ArrowRightLeft, Building, UserCheck, Calendar, PlusCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function TransfersPage() {
  // Fetch high-level summary KPIs
  const totalTransfers = await prisma.assetTransfer.count();
  
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);
  
  const transfersThisMonth = await prisma.assetTransfer.count({
    where: {
      transferDate: {
        gte: startOfMonth,
      },
    },
  });

  const uniqueDepartments = await prisma.department.count();

  return (
    <div style={{ animation: "fadeIn 0.5s ease-out" }}>
      {/* Header section */}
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
            <ArrowRightLeft size={30} color="var(--primary-color)" /> Asset Transfers & Relocations
          </h1>
          <p style={{ color: "var(--text-secondary)", marginTop: "6px", fontSize: "0.95rem" }}>
            Track, audit, and generate official handover certificates for departmental & custodian relocations.
          </p>
        </div>

        <Link
          href="/transfers/new"
          className="btn"
          style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "10px 20px" }}
        >
          <PlusCircle size={18} /> Initiate New Transfer
        </Link>
      </header>

      {/* KPI Cards Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "20px",
          marginBottom: "32px",
        }}
      >
        {/* Metric 1 */}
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
              background: "rgba(59, 130, 246, 0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--primary-color)",
            }}
          >
            <ArrowRightLeft size={24} />
          </div>
          <div>
            <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              Total Transfers Logged
            </div>
            <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "var(--text-primary)" }}>
              {totalTransfers}
            </div>
          </div>
        </div>

        {/* Metric 2 */}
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
            <Calendar size={24} />
          </div>
          <div>
            <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              Transfers This Month
            </div>
            <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "var(--text-primary)" }}>
              {transfersThisMonth}
            </div>
          </div>
        </div>

        {/* Metric 3 */}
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
              color: "var(--warning-color)",
            }}
          >
            <Building size={24} />
          </div>
          <div>
            <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              Registered Departments
            </div>
            <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "var(--text-primary)" }}>
              {uniqueDepartments}
            </div>
          </div>
        </div>

        {/* Metric 4 */}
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
              background: "rgba(168, 85, 247, 0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#A855F7",
            }}
          >
            <UserCheck size={24} />
          </div>
          <div>
            <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              Audit Compliance
            </div>
            <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "var(--text-primary)" }}>
              100%
            </div>
          </div>
        </div>
      </div>

      {/* Main Transfers Data Grid */}
      <TransferDataGrid />
    </div>
  );
}
