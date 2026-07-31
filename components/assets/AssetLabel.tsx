"use client";

import React, { useRef } from "react";
import { Asset } from "@prisma/client";
import { QRCodeSVG } from "qrcode.react";
import Barcode from "react-barcode";
import html2canvas from "html2canvas";
import { Printer, Download } from "lucide-react";
import { useEffect, useState } from "react";

export const AssetLabel = ({ asset }: { asset: Asset }) => {
  const labelRef = useRef<HTMLDivElement>(null);
  const [appUrl, setAppUrl] = useState("");

  useEffect(() => {
    setAppUrl(window.location.origin);
  }, []);
  
  // URL to redirect when scanning the QR code
  const assetUrl = `${appUrl}/assets/${asset.id}`;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = async () => {
    if (!labelRef.current) return;
    try {
      const canvas = await html2canvas(labelRef.current, { scale: 3 });
      const dataUrl = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `asset-label-${asset.assetTag}.png`;
      a.click();
    } catch (err) {
      console.error("Failed to generate label image:", err);
    }
  };

  return (
    <div className="asset-label-container" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Action Buttons (Hidden on print) */}
      <div className="no-print" style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
        <button onClick={handlePrint} className="btn btn-outline" style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
          <Printer size={16} /> Print Label
        </button>
        <button onClick={handleDownload} className="btn btn-outline" style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
          <Download size={16} /> Download PNG
        </button>
      </div>

      {/* The Printable Label */}
      <div 
        ref={labelRef} 
        className="printable-label"
        style={{ 
          background: "#ffffff", 
          color: "#000000",
          width: "350px", 
          border: "2px solid #000", 
          borderRadius: "8px", 
          padding: "16px",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          margin: "0 auto"
        }}
      >
        <div style={{ textAlign: "center", borderBottom: "2px solid #000", paddingBottom: "8px" }}>
          <h4 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "1px" }}>Company IT Dept</h4>
          <div style={{ fontSize: "0.85rem", color: "#555", marginTop: "2px" }}>Property of IT Asset Management</div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px" }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "4px" }}>{asset.name}</div>
            <div style={{ fontSize: "0.85rem", color: "#333", marginBottom: "2px" }}>SN: {asset.serialNumber || "N/A"}</div>
            <div style={{ fontSize: "0.85rem", color: "#333" }}>ID: {asset.id.slice(-6).toUpperCase()}</div>
          </div>
          <div style={{ flexShrink: 0 }}>
            <QRCodeSVG 
              value={assetUrl} 
              size={80} 
              level="M" 
              includeMargin={false} 
            />
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: "8px" }}>
          <Barcode 
            value={asset.assetTag} 
            width={2} 
            height={40} 
            fontSize={14} 
            margin={0} 
            displayValue={true} 
            background="#ffffff"
            lineColor="#000000"
          />
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * {
            visibility: hidden;
          }
          .printable-label, .printable-label * {
            visibility: visible;
          }
          .printable-label {
            position: absolute;
            left: 0;
            top: 0;
            margin: 0 !important;
            border: none !important;
          }
        }
      `}} />
    </div>
  );
};
