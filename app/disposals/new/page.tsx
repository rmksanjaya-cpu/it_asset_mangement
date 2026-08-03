import React, { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, Trash2 } from "lucide-react";
import { DisposalForm } from "../../../components/disposals/DisposalForm";

export default function NewDisposalPage() {
  return (
    <div style={{ animation: "fadeIn 0.5s ease-out", maxWidth: "920px", margin: "0 auto" }}>
      <header style={{ marginBottom: "28px" }}>
        <Link
          href="/disposals"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            color: "var(--text-secondary)",
            marginBottom: "16px",
            textDecoration: "none",
            fontSize: "0.95rem",
          }}
        >
          <ArrowLeft size={16} /> Back to Disposals
        </Link>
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
          <Trash2 size={28} color="#EF4444" /> Decommission & Dispose Asset
        </h1>
        <p style={{ color: "var(--text-secondary)", marginTop: "6px", fontSize: "0.95rem" }}>
          Record formal write-offs, sales liquidations, theft incidents, or eco-friendly e-waste destruction with official sign-off.
        </p>
      </header>

      <Suspense fallback={<div style={{ textAlign: "center", padding: "40px" }}>Loading decommissioning form...</div>}>
        <DisposalForm />
      </Suspense>
    </div>
  );
}
