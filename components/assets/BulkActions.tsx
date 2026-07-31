"use client";

import React, { useRef, useState } from "react";
import { Download, Upload, Loader2 } from "lucide-react";
import Papa from "papaparse";

export const BulkActions = ({ onRefresh }: { onRefresh: () => void }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      // Fetch all assets (limit 1000 for safety, or iterate if needed)
      const res = await fetch("/api/assets?limit=1000");
      const data = await res.json();
      
      const csv = Papa.unparse(data.data);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `assets_export_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Export failed", err);
      alert("Failed to export assets.");
    } finally {
      setExporting(false);
    }
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          const res = await fetch("/api/assets", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(results.data),
          });
          
          if (!res.ok) throw new Error("Import failed");
          
          const resultData = await res.json();
          alert(`Successfully imported ${resultData.count} assets.`);
          onRefresh();
        } catch (err) {
          console.error("Import failed", err);
          alert("Failed to import assets. Check the CSV format.");
        } finally {
          setImporting(false);
          if (fileInputRef.current) fileInputRef.current.value = "";
        }
      },
      error: (error) => {
        console.error("CSV Parse Error", error);
        alert("Failed to parse CSV file.");
        setImporting(false);
      }
    });
  };

  return (
    <div style={{ display: "flex", gap: "8px" }}>
      <input 
        type="file" 
        accept=".csv" 
        style={{ display: "none" }} 
        ref={fileInputRef} 
        onChange={handleImport}
      />
      
      <button 
        className="btn btn-outline" 
        onClick={() => fileInputRef.current?.click()} 
        disabled={importing || exporting}
      >
        {importing ? <Loader2 size={16} className="spin" style={{ marginRight: "8px" }} /> : <Upload size={16} style={{ marginRight: "8px" }} />}
        Import CSV
      </button>

      <button 
        className="btn btn-outline" 
        onClick={handleExport} 
        disabled={importing || exporting}
      >
        {exporting ? <Loader2 size={16} className="spin" style={{ marginRight: "8px" }} /> : <Download size={16} style={{ marginRight: "8px" }} />}
        Export CSV
      </button>
    </div>
  );
};
