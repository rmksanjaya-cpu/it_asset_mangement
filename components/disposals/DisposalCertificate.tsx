"use client";

import React from "react";
import Link from "next/link";
import { 
  ArrowLeft, 
  Printer, 
  Trash2, 
  DollarSign, 
  AlertTriangle, 
  HelpCircle, 
  ShieldAlert, 
  HeartHandshake, 
  Recycle, 
  Building, 
  User, 
  Calendar, 
  ShieldCheck, 
  FileText, 
  Tag, 
  Package, 
  ExternalLink,
  CheckCircle2,
  Paperclip,
  Download
} from "lucide-react";
import { DisposalRecord, getDisposalTypeBadge } from "./DisposalDataGrid";

interface DisposalCertificateProps {
  disposal: DisposalRecord;
}

export const DisposalCertificate = ({ disposal }: DisposalCertificateProps) => {
  const handlePrint = () => {
    window.print();
  };

  const badge = getDisposalTypeBadge(disposal.disposalType);

  const formattedDate = new Date(disposal.disposalDate).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const formattedTimestamp = new Date(disposal.createdAt).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const netBookValueImpact = (disposal.asset?.purchaseCost || 0) - (disposal.disposalValue || 0);

  return (
    <div style={{ maxWidth: "880px", margin: "0 auto", animation: "fadeIn 0.4s ease-out" }}>
      {/* Top Action Bar */}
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
          href="/disposals" 
          style={{ 
            display: "inline-flex", 
            alignItems: "center", 
            gap: "8px", 
            color: "var(--text-secondary)", 
            textDecoration: "none",
            fontSize: "0.95rem"
          }}
        >
          <ArrowLeft size={16} /> Back to Disposals
        </Link>

        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <Link 
            href={`/assets/${disposal.assetId}`} 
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
            <Printer size={16} /> Print Certificate
          </button>
        </div>
      </div>

      {/* Official Certificate Card */}
      <div 
        id="disposal-certificate-card"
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
        {/* Accent Bar */}
        <div 
          style={{ 
            position: "absolute", 
            top: 0, 
            left: "24px", 
            right: "24px", 
            height: "4px", 
            background: "linear-gradient(90deg, #EF4444, #F59E0B, #10B981)",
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
                  background: "#DC2626", 
                  color: "#fff", 
                  width: "32px", 
                  height: "32px", 
                  borderRadius: "8px", 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "center" 
                }}
              >
                <Trash2 size={18} />
              </div>
              <span style={{ fontSize: "1.1rem", fontWeight: 700, letterSpacing: "0.5px" }}>Finance ITAM</span>
            </div>
            <h1 style={{ fontSize: "1.6rem", fontWeight: 700, margin: "4px 0" }}>
              Certificate of Asset Decommissioning & Disposal
            </h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", margin: 0 }}>
              Official audit receipt for fixed asset write-off, sale, recycling, or retirement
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
                Certificate Serial
              </div>
              <div style={{ fontSize: "1.1rem", fontWeight: 700, fontFamily: "monospace", color: "#EF4444" }}>
                DSP-{disposal.id.slice(-8).toUpperCase()}
              </div>
            </div>
            <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "8px" }}>
              Disposal Date: <strong>{formattedDate}</strong>
            </div>
          </div>
        </div>

        {/* Classification & Financial Summary Box */}
        <div 
          style={{ 
            background: "rgba(0, 0, 0, 0.25)", 
            border: "1px solid var(--border-color)", 
            borderRadius: "12px", 
            padding: "20px 24px", 
            marginBottom: "32px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "20px",
            alignItems: "center"
          }}
        >
          <div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", textTransform: "uppercase", marginBottom: "6px" }}>
              Disposal Classification
            </div>
            <div 
              style={{ 
                display: "inline-flex", 
                alignItems: "center", 
                gap: "6px", 
                background: badge.bg, 
                color: badge.color, 
                border: badge.border, 
                padding: "6px 12px", 
                borderRadius: "6px", 
                fontSize: "0.95rem", 
                fontWeight: 700 
              }}
            >
              {badge.icon}
              {disposal.disposalType}
            </div>
          </div>

          <div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", textTransform: "uppercase", marginBottom: "4px" }}>
              Original Acquisition Cost
            </div>
            <div style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--text-primary)" }}>
              ${(disposal.asset?.purchaseCost || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
          </div>

          <div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", textTransform: "uppercase", marginBottom: "4px" }}>
              Disposal Recovery Proceeds
            </div>
            <div style={{ fontSize: "1.15rem", fontWeight: 700, color: disposal.disposalValue > 0 ? "var(--success-color)" : "var(--text-secondary)" }}>
              ${disposal.disposalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
          </div>

          <div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", textTransform: "uppercase", marginBottom: "4px" }}>
              Net Financial Impact
            </div>
            <div style={{ fontSize: "1.15rem", fontWeight: 700, color: netBookValueImpact > 0 ? "#EF4444" : "var(--success-color)" }}>
              -${netBookValueImpact.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        {/* Asset Specifications Grid */}
        <div style={{ marginBottom: "32px" }}>
          <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "16px" }}>
            Decommissioned Asset Details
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
              <div style={{ fontWeight: 600 }}>{disposal.asset?.name || "N/A"}</div>
            </div>
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "4px" }}>Asset Tag ID</div>
              <div style={{ fontWeight: 700, fontFamily: "monospace", color: "var(--primary-color)" }}>
                {disposal.asset?.assetTag || "N/A"}
              </div>
            </div>
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "4px" }}>Brand & Model</div>
              <div style={{ fontWeight: 500 }}>
                {disposal.asset?.brand || ""} {disposal.asset?.model || "N/A"}
              </div>
            </div>
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "4px" }}>Serial Number</div>
              <div style={{ fontWeight: 500, fontFamily: "monospace" }}>
                {disposal.asset?.serialNumber || "N/A"}
              </div>
            </div>
          </div>
        </div>

        {/* Circumstances & Evidence Details */}
        <div 
          style={{ 
            display: "grid", 
            gridTemplateColumns: "2fr 1fr", 
            gap: "24px", 
            marginBottom: "36px",
            background: "rgba(255, 255, 255, 0.02)", 
            padding: "20px", 
            borderRadius: "10px", 
            border: "1px solid var(--border-color)" 
          }}
        >
          <div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", textTransform: "uppercase", marginBottom: "6px" }}>
              Disposal Reason & Circumstances
            </div>
            <div style={{ fontWeight: 600, fontSize: "1rem", color: "var(--text-primary)" }}>
              {disposal.disposalReason}
            </div>
            {disposal.notes && (
              <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "8px", fontStyle: "italic" }}>
                "{disposal.notes}"
              </div>
            )}

            {/* Evidence Document Section */}
            {disposal.documentUrl && (
              <div style={{ marginTop: "16px", paddingTop: "12px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", textTransform: "uppercase", marginBottom: "4px" }}>
                  Attached Evidence Document
                </div>
                <a
                  href={disposal.documentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="no-print"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    color: "var(--primary-color)",
                    fontSize: "0.85rem",
                    textDecoration: "none",
                    fontWeight: 500,
                  }}
                >
                  <Paperclip size={14} /> {disposal.documentName || "View Evidence Document"}
                </a>
                <span className="print-only" style={{ fontSize: "0.85rem", color: "#333", display: "none" }}>
                  Evidence Attached: {disposal.documentName || "Digital Document on File"}
                </span>
              </div>
            )}
          </div>

          <div style={{ borderLeft: "1px solid var(--border-color)", paddingLeft: "24px" }}>
            <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", textTransform: "uppercase", marginBottom: "6px" }}>
              Authorized By
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 700, color: "var(--success-color)" }}>
              <CheckCircle2 size={16} />
              {disposal.approvedBy}
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "6px" }}>
              Audit Registered: {formattedTimestamp}
            </div>
          </div>
        </div>

        {/* Physical Sign-Off Boxes */}
        <div>
          <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "16px" }}>
            Decommissioning Compliance & Authorizations
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "20px" }}>
            {/* Box 1: IT Asset Controller */}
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
                1. IT Asset / Sanitization Officer
              </div>
              <div style={{ borderBottom: "1px solid var(--border-color)", margin: "32px 0 8px 0" }}></div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", display: "flex", justifyContent: "space-between" }}>
                <span>Signature: ___________</span>
                <span>Date: ______</span>
              </div>
            </div>

            {/* Box 2: Finance Controller */}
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
                2. Fixed Asset / Finance Officer
              </div>
              <div style={{ borderBottom: "1px solid var(--border-color)", margin: "32px 0 8px 0" }}></div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", display: "flex", justifyContent: "space-between" }}>
                <span>Signature: ___________</span>
                <span>Date: ______</span>
              </div>
            </div>

            {/* Box 3: Approver */}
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
                3. Authorizing Approver
              </div>
              <div style={{ borderBottom: "1px solid var(--border-color)", margin: "32px 0 8px 0" }}></div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", display: "flex", justifyContent: "space-between" }}>
                <span>Name: {disposal.approvedBy}</span>
                <span>Date: {formattedDate}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div style={{ textAlign: "center", marginTop: "36px", paddingTop: "20px", borderTop: "1px solid var(--border-color)", fontSize: "0.75rem", color: "var(--text-secondary)" }}>
          This document certifies that the hardware above has been decommissioned, data-sanitized, and removed from active fixed asset register in compliance with ITAM & audit standards.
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
          .print-only {
            display: block !important;
          }
          .main-content {
            margin-left: 0 !important;
            padding: 0 !important;
          }
          .page-content {
            padding: 0 !important;
          }
          #disposal-certificate-card {
            background: #fff !important;
            color: #000 !important;
            border: 1px solid #ddd !important;
            box-shadow: none !important;
            padding: 20px !important;
          }
          #disposal-certificate-card * {
            color: #111 !important;
          }
        }
      `}</style>
    </div>
  );
};
