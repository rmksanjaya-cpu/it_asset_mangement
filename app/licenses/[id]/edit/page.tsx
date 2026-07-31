import React from "react";
import { PrismaClient } from "@prisma/client";
import { notFound } from "next/navigation";
import { LicenseForm } from "../../../../components/licenses/LicenseForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const prisma = new PrismaClient();

export default async function EditLicensePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const license = await prisma.softwareLicense.findUnique({
    where: { id }
  });

  if (!license) notFound();

  return (
    <div style={{ animation: "fadeIn 0.5s ease-out" }}>
      <header style={{ marginBottom: "32px", textAlign: "center" }}>
        <Link href="/licenses" style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "var(--text-secondary)", marginBottom: "16px", textDecoration: "none" }}>
          <ArrowLeft size={16} /> Back to Licenses
        </Link>
        <h1 style={{ fontSize: "2rem", fontWeight: 700, margin: 0 }}>Edit Software License</h1>
      </header>

      <LicenseForm initialData={license} />
    </div>
  );
}
