import React from "react";
import { PrismaClient } from "@prisma/client";
import { CategoryDataGrid } from "../../components/categories/CategoryDataGrid";

const prisma = new PrismaClient();

export const metadata = {
  title: "Categories | IT Asset Management",
};

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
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
            Asset Categories
          </h1>
          <p style={{ color: "var(--text-secondary)" }}>Manage the classification groups for your IT assets.</p>
        </div>
      </header>

      <CategoryDataGrid categories={categories} />
    </div>
  );
}
