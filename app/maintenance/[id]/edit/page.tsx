import React from "react";
import { PrismaClient } from "@prisma/client";
import { notFound } from "next/navigation";
import { MaintenanceForm } from "../../../../components/maintenance/MaintenanceForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const prisma = new PrismaClient();

export default async function EditMaintenancePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const record = await prisma.maintenanceRecord.findUnique({
    where: { id }
  });

  if (!record) notFound();

  return (
    <div style={{ animation: "fadeIn 0.5s ease-out" }}>
      <header style={{ marginBottom: "32px", textAlign: "center" }}>
        <Link href="/maintenance" style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "var(--text-secondary)", marginBottom: "16px", textDecoration: "none" }}>
          <ArrowLeft size={16} /> Back to Logs
        </Link>
        <h1 style={{ fontSize: "2rem", fontWeight: 700, margin: 0 }}>Edit Maintenance Log</h1>
      </header>

      <MaintenanceForm initialData={record} />
    </div>
  );
}
