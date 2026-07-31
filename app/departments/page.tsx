import React from "react";
import { PrismaClient } from "@prisma/client";
import { DepartmentDataGrid } from "../../components/departments/DepartmentDataGrid";

const prisma = new PrismaClient();

export const metadata = {
  title: "Departments | IT Asset Management",
};

export default async function DepartmentsPage() {
  const departments = await prisma.department.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { assets: true },
      },
    },
  });

  return (
    <div style={{ animation: "fadeIn 0.5s ease-out" }}>
      <header style={{ marginBottom: "32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ fontSize: "2rem", fontWeight: 700, marginBottom: "8px", background: "linear-gradient(90deg, #fff, #94A3B8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Departments
          </h1>
          <p style={{ color: "var(--text-secondary)" }}>Manage organizational departments.</p>
        </div>
      </header>

      <DepartmentDataGrid departments={departments} />
    </div>
  );
}
