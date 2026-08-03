import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { logAuditEvent } from "../../../lib/audit";
import { validatePayload, DepartmentCreateSchema } from "@/lib/validations";

export async function GET() {
  try {
    const departments = await prisma.department.findMany({
      where: { isDeleted: false },
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { assets: true },
        },
      },
    });
    return NextResponse.json(departments);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = validatePayload(DepartmentCreateSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.firstError, errors: validation.errors },
        { status: 422 }
      );
    }

    const { name, description } = validation.data;

    const newDepartment = await prisma.department.create({
      data: {
        name,
        description: description || null,
        isDeleted: false,
      },
    });

    await logAuditEvent({
      req,
      module: "Departments",
      action: "CREATE",
      entityId: newDepartment.id,
      entityName: newDepartment.name,
      details: `Created department ${newDepartment.name}`,
      newValue: newDepartment,
    });

    return NextResponse.json(newDepartment, { status: 201 });
  } catch (error: any) {
    if (error.code === "P2002") {
      return NextResponse.json({ error: "A department with this name already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
