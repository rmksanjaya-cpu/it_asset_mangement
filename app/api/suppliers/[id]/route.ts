import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { logAuditEvent } from "../../../../lib/audit";
import { validatePayload, SupplierUpdateSchema } from "@/lib/validations";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const supplier = await prisma.supplier.findUnique({
      where: { id },
      include: {
        assets: {
          where: { isDeleted: false },
          include: {
            category: true,
            department: true,
          },
        },
      },
    });

    if (!supplier || supplier.isDeleted) {
      return NextResponse.json({ error: "Supplier not found" }, { status: 404 });
    }

    return NextResponse.json(supplier);
  } catch (error: any) {
    console.error("GET Supplier error:", error);
    return NextResponse.json({ error: "Failed to fetch supplier" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const previousSupplier = await prisma.supplier.findUnique({ where: { id } });
    if (!previousSupplier || previousSupplier.isDeleted) {
      return NextResponse.json({ error: "Supplier not found" }, { status: 404 });
    }

    const validation = validatePayload(SupplierUpdateSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.firstError, errors: validation.errors },
        { status: 422 }
      );
    }

    const supplier = await prisma.supplier.update({
      where: { id },
      data: validation.data,
    });

    await logAuditEvent({
      req: request,
      module: "Suppliers",
      action: "UPDATE",
      entityId: supplier.id,
      entityName: supplier.name,
      details: `Updated supplier details for ${supplier.name}`,
      previousValue: previousSupplier,
      newValue: supplier,
    });

    return NextResponse.json(supplier);
  } catch (error: any) {
    if (error.code === "P2002") {
      return NextResponse.json({ error: "A supplier with this name already exists" }, { status: 400 });
    }
    console.error("PUT Supplier error:", error);
    return NextResponse.json({ error: "Failed to update supplier" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;

    const previousSupplier = await prisma.supplier.findUnique({ where: { id } });
    if (!previousSupplier || previousSupplier.isDeleted) {
      return NextResponse.json({ error: "Supplier not found" }, { status: 404 });
    }

    // Check if there are active associated assets
    const count = await prisma.asset.count({ where: { supplierId: id, isDeleted: false } });
    if (count > 0) {
      return NextResponse.json(
        { error: `Cannot delete supplier. ${count} active assets are currently associated with it.` },
        { status: 400 }
      );
    }

    // Soft delete
    const softDeleted = await prisma.supplier.update({
      where: { id },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
      },
    });

    await logAuditEvent({
      req: request,
      module: "Suppliers",
      action: "DELETE",
      entityId: id,
      entityName: previousSupplier.name,
      details: `Soft-deleted supplier ${previousSupplier.name}`,
      previousValue: previousSupplier,
      newValue: softDeleted,
    });

    return NextResponse.json({ success: true, message: "Supplier soft-deleted successfully." });
  } catch (error) {
    console.error("DELETE Supplier error:", error);
    return NextResponse.json({ error: "Failed to delete supplier" }, { status: 500 });
  }
}
