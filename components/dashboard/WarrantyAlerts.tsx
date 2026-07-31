"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Clock, X, ChevronRight } from "lucide-react";
import { AssetWithWarranty } from "../warranties/WarrantyDataGrid";

export const WarrantyAlerts = () => {
  const [alerts, setAlerts] = useState<AssetWithWarranty[]>([]);
  const [loading, setLoading] = useState(true);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    fetch("/api/warranties")
      .then(res => res.json())
      .then(data => {
        // Filter for warranties expiring in 30 days or less (including expired)
        const expiringSoon = data.filter((a: AssetWithWarranty) => 
          a.warrantyStatus === "EXPIRING_30" || 
          a.warrantyStatus === "EXPIRED"
        );
        setAlerts(expiringSoon);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading || dismissed || alerts.length === 0) return null;

  const expiredCount = alerts.filter(a => a.warrantyStatus === "EXPIRED").length;
  const expiring30Count = alerts.filter(a => a.warrantyStatus === "EXPIRING_30").length;

  return (
    <div style={{ 
      background: "rgba(239, 68, 68, 0.1)", 
      border: "1px solid var(--danger-color)", 
      borderRadius: "12px", 
      padding: "20px 24px", 
      marginBottom: "32px",
      display: "flex",
      alignItems: "flex-start",
      gap: "16px",
      position: "relative",
      animation: "fadeIn 0.5s ease-out"
    }}>
      <div style={{ color: "var(--danger-color)", marginTop: "2px" }}>
        {expiredCount > 0 ? <AlertTriangle size={24} /> : <Clock size={24} />}
      </div>
      
      <div style={{ flex: 1 }}>
        <h3 style={{ margin: "0 0 8px 0", fontSize: "1.1rem", color: "var(--text-primary)", fontWeight: 600 }}>
          Action Required: Warranty Alerts
        </h3>
        <p style={{ margin: "0 0 16px 0", color: "var(--text-secondary)", lineHeight: 1.5 }}>
          You have <strong>{alerts.length}</strong> {alerts.length === 1 ? "asset" : "assets"} that require attention. 
          {expiredCount > 0 && ` ${expiredCount} warranties have recently expired.`}
          {expiring30Count > 0 && ` ${expiring30Count} warranties will expire within 30 days.`}
        </p>
        
        <Link href="/warranties" className="btn" style={{ background: "var(--danger-color)", color: "#fff", display: "inline-flex", alignItems: "center", gap: "6px", padding: "8px 16px" }}>
          Review Warranties <ChevronRight size={16} />
        </Link>
      </div>

      <button 
        onClick={() => setDismissed(true)} 
        style={{ background: "transparent", border: "none", color: "var(--text-secondary)", cursor: "pointer", padding: "4px" }}
        aria-label="Dismiss Alert"
      >
        <X size={20} />
      </button>
    </div>
  );
};
