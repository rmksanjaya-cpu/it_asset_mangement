import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const supplier = await prisma.supplier.findUnique({
      where: { id },
      include: {
        assets: {
          include: {
            category: true,
            department: true,
          }
        }
      }
    });

    if (!supplier) {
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
    const { name, company, contactPerson, email, phone, website, address, warrantyContact, notes } = body;

    if (!name) {
      return NextResponse.json({ error: "Supplier Name is required" }, { status: 400 });
    }

    const supplier = await prisma.supplier.update({
      where: { id },
      data: { name, company, contactPerson, email, phone, website, address, warrantyContact, notes }
    });

    return NextResponse.json(supplier);
  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: "A supplier with this name already exists" }, { status: 400 });
    }
    console.error("PUT Supplier error:", error);
    return NextResponse.json({ error: "Failed to update supplier" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;

    // Check if there are associated assets
    const count = await prisma.asset.count({ where: { supplierId: id } });
    if (count > 0) {
      return NextResponse.json(
        { error: `Cannot delete supplier. ${count} assets are currently associated with it.` },
        { status: 400 }
      );
    }

    await prisma.supplier.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("DELETE Supplier error:", error);
    return NextResponse.json({ error: "Failed to delete supplier" }, { status: 500 });
  }
}
