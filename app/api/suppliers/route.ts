import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const suppliers = await prisma.supplier.findMany({
      include: {
        _count: {
          select: { assets: true }
        }
      },
      orderBy: { name: "asc" }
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
    const { name, company, contactPerson, email, phone, website, address, warrantyContact, notes } = body;

    if (!name) {
      return NextResponse.json({ error: "Supplier Name is required" }, { status: 400 });
    }

    const supplier = await prisma.supplier.create({
      data: { name, company, contactPerson, email, phone, website, address, warrantyContact, notes }
    });

    return NextResponse.json(supplier, { status: 201 });
  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: "A supplier with this name already exists" }, { status: 400 });
    }
    console.error("POST Supplier error:", error);
    return NextResponse.json({ error: "Failed to create supplier" }, { status: 500 });
  }
}
