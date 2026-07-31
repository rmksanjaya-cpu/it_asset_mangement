import React from "react";
import { DepartmentForm } from "../../../../components/departments/DepartmentForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PrismaClient } from "@prisma/client";
import { notFound } from "next/navigation";

const prisma = new PrismaClient();

export const metadata = {
  title: "Edit Department | IT Asset Management",
};

export default async function EditDepartmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const department = await prisma.department.findUnique({
    where: { id },
  });

  if (!department) {
    notFound();
  }

  return (
    <div style={{ animation: "fadeIn 0.5s ease-out", maxWidth: "800px", margin: "0 auto" }}>
      <header style={{ marginBottom: "32px" }}>
        <Link href="/departments" style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "var(--text-secondary)", marginBottom: "16px", textDecoration: "none" }}>
          <ArrowLeft size={16} /> Back to Departments
        </Link>
        <h1 style={{ fontSize: "2rem", fontWeight: 700, background: "linear-gradient(90deg, #fff, #94A3B8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          Edit Department
        </h1>
      </header>

      <DepartmentForm initialData={department} />
    </div>
  );
}
