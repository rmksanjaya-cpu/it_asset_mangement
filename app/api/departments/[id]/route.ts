import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function PUT(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    const data = await req.json();

    const updatedDepartment = await prisma.department.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
      },
    });

    return NextResponse.json(updatedDepartment);
  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: "A department with this name already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    // Check if department has associated assets
    const department = await prisma.department.findUnique({
      where: { id },
      include: {
        _count: {
          select: { assets: true }
        }
      }
    });

    if (!department) {
      return NextResponse.json({ error: "Department not found" }, { status: 404 });
    }

    if (department._count.assets > 0) {
      return NextResponse.json({ 
        error: `Cannot delete department. It is currently assigned to ${department._count.assets} asset(s).` 
      }, { status: 400 });
    }

    await prisma.department.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
