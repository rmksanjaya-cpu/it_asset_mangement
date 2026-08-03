import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { logAuditEvent } from "../../../lib/audit";
import { validatePayload, SupplierCreateSchema } from "@/lib/validations";

export async function GET() {
  try {
    const suppliers = await prisma.supplier.findMany({
      where: { isDeleted: false },
      include: {
        _count: {
          select: { assets: true },
        },
      },
      orderBy: { name: "asc" },
    });
    return NextResponse.json(suppliers);
  } catch (error: any) {
    console.error("GET Suppliers error:", error);
    return NextResponse.json({ error: "Failed to fetch suppliers" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = validatePayload(SupplierCreateSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.firstError, errors: validation.errors },
        { status: 422 }
      );
    }

    const { name, company, contactPerson, email, phone, website, address, warrantyContact, notes } =
      validation.data;

    const supplier = await prisma.supplier.create({
      data: {
        name,
        company,
        contactPerson,
        email: email || null,
        phone,
        website,
        address,
        warrantyContact,
        notes,
        isDeleted: false,
      },
    });

    await logAuditEvent({
      req: request,
      module: "Suppliers",
      action: "CREATE",
      entityId: supplier.id,
      entityName: supplier.name,
      details: `Created new supplier ${supplier.name} (${supplier.company || "Direct Vendor"})`,
      newValue: supplier,
    });

    return NextResponse.json(supplier, { status: 201 });
  } catch (error: any) {
    if (error.code === "P2002") {
      return NextResponse.json({ error: "A supplier with this name already exists" }, { status: 400 });
    }
    console.error("POST Supplier error:", error);
    return NextResponse.json({ error: "Failed to create supplier" }, { status: 500 });
  }
}
