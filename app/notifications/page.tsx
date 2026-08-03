import React, { Suspense } from "react";
import Link from "next/link";
import { Bell, ArrowLeft } from "lucide-react";
import { NotificationCenter } from "../../components/notifications/NotificationCenter";

export const dynamic = "force-dynamic";

export default function NotificationsPage() {
  return (
    <div style={{ animation: "fadeIn 0.5s ease-out", maxWidth: "1300px", margin: "0 auto" }}>
      <header
        style={{
          marginBottom: "32px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div>
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              color: "var(--text-secondary)",
              marginBottom: "12px",
              textDecoration: "none",
            }}
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
          <h1
            style={{
              fontSize: "2rem",
              fontWeight: 700,
              margin: 0,
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <Bell size={28} color="var(--primary-color)" /> In-App Notification Centre
          </h1>
          <p style={{ color: "var(--text-secondary)", marginTop: "6px", margin: 0 }}>
            Monitor and manage enterprise alerts for warranty expirations, license renewals, upcoming maintenance, and asset custody transfers.
          </p>
        </div>
      </header>

      <Suspense fallback={<div style={{ padding: "40px", textAlign: "center", color: "var(--text-secondary)" }}>Loading notification centre...</div>}>
        <NotificationCenter />
      </Suspense>
    </div>
  );
}
