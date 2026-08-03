import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { logAuditEvent } from "../../../lib/audit";
import { validatePayload, CategoryCreateSchema } from "@/lib/validations";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      where: { isDeleted: false },
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { assets: true },
        },
      },
    });
    return NextResponse.json(categories);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = validatePayload(CategoryCreateSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.firstError, errors: validation.errors },
        { status: 422 }
      );
    }

    const { name, description } = validation.data;

    const newCategory = await prisma.category.create({
      data: {
        name,
        description: description || null,
        isDeleted: false,
      },
    });

    await logAuditEvent({
      req,
      module: "Categories",
      action: "CREATE",
      entityId: newCategory.id,
      entityName: newCategory.name,
      details: `Created category ${newCategory.name}`,
      newValue: newCategory,
    });

    return NextResponse.json(newCategory, { status: 201 });
  } catch (error: any) {
    if (error.code === "P2002") {
      return NextResponse.json({ error: "A category with this name already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
