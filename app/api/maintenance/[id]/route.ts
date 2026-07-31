import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const record = await prisma.maintenanceRecord.findUnique({
      where: { id },
      include: {
        asset: true,
        supplier: true
      }
    });

    if (!record) return NextResponse.json({ error: "Not found" }, { status: 404 });

    return NextResponse.json(record);
  } catch (error: any) {
    console.error("GET Maintenance Record error:", error);
    return NextResponse.json({ error: "Failed to fetch record" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const { assetId, type, serviceProvider, supplierId, date, cost, description, spareParts, nextMaintenanceDate, technician, attachmentUrl } = body;

    const record = await prisma.maintenanceRecord.update({
      where: { id },
      data: {
        assetId,
        type,
        serviceProvider,
        supplierId: supplierId || null,
        date: new Date(date),
        cost: parseFloat(cost),
        description,
        spareParts,
        nextMaintenanceDate: nextMaintenanceDate ? new Date(nextMaintenanceDate) : null,
        technician,
        attachmentUrl
      }
    });

    return NextResponse.json(record);
  } catch (error: any) {
    console.error("PUT Maintenance Record error:", error);
    return NextResponse.json({ error: "Failed to update record" }, { status: 500 });
  }
}

// OMITTED DELETE purposely as maintenance history must remain permanent.
