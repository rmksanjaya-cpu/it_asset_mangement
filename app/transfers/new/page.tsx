import React, { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRightLeft } from "lucide-react";
import { TransferForm } from "../../../components/transfers/TransferForm";

export default function NewTransferPage() {
  return (
    <div style={{ animation: "fadeIn 0.5s ease-out", maxWidth: "900px", margin: "0 auto" }}>
      <header style={{ marginBottom: "28px" }}>
        <Link
          href="/transfers"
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
          <ArrowLeft size={16} /> Back to Transfers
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
          <ArrowRightLeft size={28} color="var(--primary-color)" /> Initiate Asset Transfer
        </h1>
        <p style={{ color: "var(--text-secondary)", marginTop: "6px", fontSize: "0.95rem" }}>
          Reassign departmental custody, custodian assignment, and generate a compliance handover slip.
        </p>
      </header>

      <Suspense fallback={<div style={{ textAlign: "center", padding: "40px" }}>Loading form...</div>}>
        <TransferForm />
      </Suspense>
    </div>
  );
}
