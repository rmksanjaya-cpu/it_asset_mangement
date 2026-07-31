"use client";

import React, { useState } from "react";
import { Eye, EyeOff, Lock, Unlock } from "lucide-react";

export const LicenseKeyReveal = ({ licenseId }: { licenseId: string }) => {
  const [key, setKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleReveal = async () => {
    if (key) {
      setKey(null);
      return;
    }

    setLoading(true);
    setError("");
    
    try {
      const res = await fetch(`/api/licenses/${licenseId}/reveal`, { method: "POST" });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || "Failed to reveal key");
      
      setKey(data.key);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginTop: "16px" }}>
      <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "8px", display: "flex", alignItems: "center", gap: "6px" }}>
        <Lock size={14} /> License Key (Encrypted at Rest)
      </div>
      
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <div style={{ 
          background: "rgba(0,0,0,0.2)", 
          padding: "12px 16px", 
          borderRadius: "8px", 
          border: "1px solid var(--border-color)", 
          fontFamily: "monospace", 
          fontSize: "1.1rem",
          letterSpacing: "2px",
          flex: 1,
          color: key ? "var(--success-color)" : "var(--text-secondary)"
        }}>
          {key || "••••••••-••••••••-••••••••"}
        </div>
        
        <button 
          onClick={handleReveal} 
          disabled={loading}
          className="btn btn-outline" 
          style={{ padding: "12px 16px", display: "flex", alignItems: "center", gap: "8px" }}
        >
          {loading ? "..." : key ? <><EyeOff size={16}/> Hide</> : <><Eye size={16}/> Reveal</>}
        </button>
      </div>
      
      {error && <div style={{ color: "var(--danger-color)", fontSize: "0.85rem", marginTop: "8px" }}>{error}</div>}
    </div>
  );
};
