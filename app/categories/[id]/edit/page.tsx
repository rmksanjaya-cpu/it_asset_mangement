import React from "react";
import { CategoryForm } from "../../../../components/categories/CategoryForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PrismaClient } from "@prisma/client";
import { notFound } from "next/navigation";

const prisma = new PrismaClient();

export const metadata = {
  title: "Edit Category | IT Asset Management",
};

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const category = await prisma.category.findUnique({
    where: { id },
  });

  if (!category) {
    notFound();
  }

  return (
    <div style={{ animation: "fadeIn 0.5s ease-out", maxWidth: "800px", margin: "0 auto" }}>
      <header style={{ marginBottom: "32px" }}>
        <Link href="/categories" style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "var(--text-secondary)", marginBottom: "16px", textDecoration: "none" }}>
          <ArrowLeft size={16} /> Back to Categories
        </Link>
        <h1 style={{ fontSize: "2rem", fontWeight: 700, background: "linear-gradient(90deg, #fff, #94A3B8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          Edit Category
        </h1>
      </header>

      <CategoryForm initialData={category} />
    </div>
  );
}
