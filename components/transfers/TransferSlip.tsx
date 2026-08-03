"use client";

import React from "react";
import Link from "next/link";
import { 
  ArrowLeft, 
  Printer, 
  ArrowRightLeft, 
  ArrowRight, 
  Building, 
  User, 
  Calendar, 
  ShieldCheck, 
  FileText, 
  Tag, 
  Package, 
  ExternalLink,
  CheckCircle2
} from "lucide-react";
import { TransferRecord } from "./TransferDataGrid";

interface TransferSlipProps {
  transfer: TransferRecord;
}

export const TransferSlip = ({ transfer }: TransferSlipProps) => {
  const handlePrint = () => {
    window.print();
  };

  const formattedDate = new Date(transfer.transferDate).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const formattedTimestamp = new Date(transfer.createdAt).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div style={{ maxWidth: "880px", margin: "0 auto", animation: "fadeIn 0.4s ease-out" }}>
      {/* Top Action Bar (Hidden when printing) */}
      <div 
        className="no-print"
        style={{ 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "center", 
          marginBottom: "24px",
          flexWrap: "wrap",
          gap: "12px"
        }}
      >
        <Link 
          href="/transfers" 
          style={{ 
            display: "inline-flex", 
            alignItems: "center", 
            gap: "8px", 
            color: "var(--text-secondary)", 
            textDecoration: "none",
            fontSize: "0.95rem"
          }}
        >
          <ArrowLeft size={16} /> Back to Transfers
        </Link>

        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <Link 
            href={`/assets/${transfer.assetId}`} 
            className="btn btn-outline" 
            style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "0.9rem" }}
          >
            <ExternalLink size={15} /> View Asset
          </Link>

          <button 
            onClick={handlePrint} 
            className="btn" 
            style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "0.9rem" }}
          >
            <Printer size={16} /> Print Handover Slip
          </button>
        </div>
      </div>

      {/* Official Certificate Card */}
      <div 
        id="transfer-slip-card"
        style={{ 
          background: "var(--bg-panel)", 
          border: "1px solid var(--border-color)", 
          borderRadius: "16px", 
          padding: "40px",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.35)",
          color: "var(--text-primary)",
          position: "relative"
        }}
      >
        {/* Decorative Top Accent Bar */}
        <div 
          style={{ 
            position: "absolute", 
            top: 0, 
            left: "24px", 
            right: "24px", 
            height: "4px", 
            background: "linear-gradient(90deg, var(--primary-color), var(--success-color))",
            borderRadius: "4px 4px 0 0" 
          }} 
        />

        {/* Certificate Header */}
        <div 
          style={{ 
            display: "flex", 
            justifyContent: "space-between", 
            alignItems: "flex-start", 
            borderBottom: "2px solid var(--border-color)", 
            paddingBottom: "24px", 
            marginBottom: "32px",
            flexWrap: "wrap",
            gap: "16px"
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
              <div 
                style={{ 
                  background: "var(--primary-color)", 
                  color: "#fff", 
                  width: "32px", 
                  height: "32px", 
                  borderRadius: "8px", 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "center" 
                }}
              >
                <ArrowRightLeft size={18} />
              </div>
              <span style={{ fontSize: "1.1rem", fontWeight: 700, letterSpacing: "0.5px" }}>Finance ITAM</span>
            </div>
            <h1 style={{ fontSize: "1.6rem", fontWeight: 700, margin: "4px 0" }}>
              Asset Transfer Handover Certificate
            </h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", margin: 0 }}>
              Official custody relocation & departmental transfer receipt
            </p>
          </div>

          <div style={{ textAlign: "right" }}>
            <div 
              style={{ 
                background: "rgba(255, 255, 255, 0.05)", 
                border: "1px solid var(--border-color)", 
                padding: "8px 16px", 
                borderRadius: "8px",
                display: "inline-block"
              }}
            >
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                Transfer Slip Ref
              </div>
              <div style={{ fontSize: "1.1rem", fontWeight: 700, fontFamily: "monospace", color: "var(--primary-color)" }}>
                TRF-{transfer.id.slice(-8).toUpperCase()}
              </div>
            </div>
            <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "8px" }}>
              Issue Date: <strong>{formattedDate}</strong>
            </div>
          </div>
        </div>

        {/* Transfer Route Visual Card */}
        <div 
          style={{ 
            background: "rgba(0, 0, 0, 0.25)", 
            border: "1px solid var(--border-color)", 
            borderRadius: "12px", 
            padding: "24px", 
            marginBottom: "32px" 
          }}
        >
          <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "16px" }}>
            Relocation & Custody Transition
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: "24px", alignItems: "center" }}>
            {/* Origin */}
            <div style={{ background: "rgba(255, 255, 255, 0.02)", padding: "16px", borderRadius: "8px", border: "1px solid var(--border-color)" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", textTransform: "uppercase", marginBottom: "6px" }}>
                Origin (Relinquished From)
              </div>
              <div style={{ fontWeight: 700, fontSize: "1.05rem", color: "var(--text-primary)", display: "flex", alignItems: "center", gap: "8px" }}>
                <Building size={16} color="var(--primary-color)" />
                {transfer.fromDepartment?.name || "Unassigned Dept"}
              </div>
              <div style={{ fontSize: "0.9rem", color: "var(--text-secondary)", marginTop: "6px", display: "flex", alignItems: "center", gap: "6px" }}>
                <User size={14} />
                {transfer.fromEmployee ? transfer.fromEmployee : "Department Pool (Unassigned)"}
              </div>
            </div>

            {/* Transition Arrow */}
            <div 
              style={{ 
                width: "42px", 
                height: "42px", 
                borderRadius: "50%", 
                background: "rgba(59, 130, 246, 0.15)", 
                display: "flex", 
                alignItems: "center", 
                justifyContent: "center",
                color: "var(--primary-color)"
              }}
            >
              <ArrowRight size={22} />
            </div>

            {/* Destination */}
            <div style={{ background: "rgba(16, 185, 129, 0.05)", padding: "16px", borderRadius: "8px", border: "1px solid rgba(16, 185, 129, 0.25)" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--success-color)", textTransform: "uppercase", marginBottom: "6px", fontWeight: 600 }}>
                Destination (Transferred To)
              </div>
              <div style={{ fontWeight: 700, fontSize: "1.05rem", color: "var(--success-color)", display: "flex", alignItems: "center", gap: "8px" }}>
                <Building size={16} />
                {transfer.toDepartment?.name}
              </div>
              <div style={{ fontSize: "0.9rem", color: "var(--text-primary)", marginTop: "6px", display: "flex", alignItems: "center", gap: "6px", fontWeight: 500 }}>
                <User size={14} />
                {transfer.toEmployee ? transfer.toEmployee : "Department Pool (Unassigned)"}
              </div>
            </div>
          </div>
        </div>

        {/* Asset Details Specification Grid */}
        <div style={{ marginBottom: "32px" }}>
          <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "16px" }}>
            Asset Specifications
          </div>

          <div 
            style={{ 
              display: "grid", 
              gridTemplateColumns: "repeat(4, 1fr)", 
              gap: "16px", 
              background: "rgba(255, 255, 255, 0.02)", 
              padding: "20px", 
              borderRadius: "10px", 
              border: "1px solid var(--border-color)" 
            }}
          >
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "4px" }}>Asset Name</div>
              <div style={{ fontWeight: 600 }}>{transfer.asset?.name || "N/A"}</div>
            </div>
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "4px" }}>Asset Tag ID</div>
              <div style={{ fontWeight: 700, fontFamily: "monospace", color: "var(--primary-color)" }}>
                {transfer.asset?.assetTag || "N/A"}
              </div>
            </div>
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "4px" }}>Brand & Model</div>
              <div style={{ fontWeight: 500 }}>
                {transfer.asset?.brand || ""} {transfer.asset?.model || "N/A"}
              </div>
            </div>
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "4px" }}>Serial Number</div>
              <div style={{ fontWeight: 500, fontFamily: "monospace" }}>
                {transfer.asset?.serialNumber || "N/A"}
              </div>
            </div>
          </div>
        </div>

        {/* Reason & Authorization */}
        <div 
          style={{ 
            display: "grid", 
            gridTemplateColumns: "2fr 1fr", 
            gap: "24px", 
            marginBottom: "40px",
            background: "rgba(255, 255, 255, 0.02)", 
            padding: "20px", 
            borderRadius: "10px", 
            border: "1px solid var(--border-color)" 
          }}
        >
          <div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", textTransform: "uppercase", marginBottom: "6px" }}>
              Transfer Justification & Reason
            </div>
            <div style={{ fontWeight: 600, fontSize: "1rem", color: "var(--text-primary)" }}>
              {transfer.reason}
            </div>
            {transfer.notes && (
              <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "8px", fontStyle: "italic" }}>
                "{transfer.notes}"
              </div>
            )}
          </div>

          <div style={{ borderLeft: "1px solid var(--border-color)", paddingLeft: "24px" }}>
            <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", textTransform: "uppercase", marginBottom: "6px" }}>
              Authorized By
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 700, color: "var(--success-color)" }}>
              <CheckCircle2 size={16} />
              {transfer.approvedBy}
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "4px" }}>
              Audit Logged: {formattedTimestamp}
            </div>
          </div>
        </div>

        {/* Physical Handover Sign-Off Boxes */}
        <div>
          <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "16px" }}>
            Physical Custody Verification & Signatures
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "20px" }}>
            {/* Box 1: Relinquished */}
            <div 
              style={{ 
                border: "1px dashed var(--border-color)", 
                borderRadius: "8px", 
                padding: "16px", 
                minHeight: "120px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between"
              }}
            >
              <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)" }}>
                1. Relinquished By (Origin Custodian)
              </div>
              <div style={{ borderBottom: "1px solid var(--border-color)", margin: "32px 0 8px 0" }}></div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", display: "flex", justifyContent: "space-between" }}>
                <span>Name: {transfer.fromEmployee || "____________"}</span>
                <span>Date: ______</span>
              </div>
            </div>

            {/* Box 2: Received */}
            <div 
              style={{ 
                border: "1px dashed var(--border-color)", 
                borderRadius: "8px", 
                padding: "16px", 
                minHeight: "120px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between"
              }}
            >
              <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)" }}>
                2. Received By (New Custodian)
              </div>
              <div style={{ borderBottom: "1px solid var(--border-color)", margin: "32px 0 8px 0" }}></div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", display: "flex", justifyContent: "space-between" }}>
                <span>Name: {transfer.toEmployee || "____________"}</span>
                <span>Date: ______</span>
              </div>
            </div>

            {/* Box 3: IT Authorized */}
            <div 
              style={{ 
                border: "1px dashed var(--border-color)", 
                borderRadius: "8px", 
                padding: "16px", 
                minHeight: "120px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between"
              }}
            >
              <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)" }}>
                3. Authorizing Officer / IT Head
              </div>
              <div style={{ borderBottom: "1px solid var(--border-color)", margin: "32px 0 8px 0" }}></div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", display: "flex", justifyContent: "space-between" }}>
                <span>Name: {transfer.approvedBy}</span>
                <span>Date: {formattedDate}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div style={{ textAlign: "center", marginTop: "36px", paddingTop: "20px", borderTop: "1px solid var(--border-color)", fontSize: "0.75rem", color: "var(--text-secondary)" }}>
          This document serves as the permanent physical and digital audit record of asset transfer under Finance ITAM compliance guidelines.
        </div>
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body {
            background: #fff !important;
            color: #000 !important;
          }
          .sidebar, .top-header, .no-print, .mobile-menu-btn {
            display: none !important;
          }
          .main-content {
            margin-left: 0 !important;
            padding: 0 !important;
          }
          .page-content {
            padding: 0 !important;
          }
          #transfer-slip-card {
            background: #fff !important;
            color: #000 !important;
            border: 1px solid #ddd !important;
            box-shadow: none !important;
            padding: 20px !important;
          }
          #transfer-slip-card * {
            color: #111 !important;
          }
        }
      `}</style>
    </div>
  );
};
