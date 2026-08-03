import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { logAuditEvent } from "../../../../lib/audit";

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

    const previousRecord = await prisma.maintenanceRecord.findUnique({
      where: { id },
      include: { asset: true }
    });

    if (!previousRecord) {
      return NextResponse.json({ error: "Record not found" }, { status: 404 });
    }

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
      },
      include: { asset: true }
    });

    await logAuditEvent({
      req: request,
      module: "Maintenance",
      action: "UPDATE",
      entityId: record.id,
      entityName: record.asset ? `${record.asset.name} (${record.asset.assetTag})` : record.id,
      details: `Updated maintenance record for ${record.asset ? record.asset.name : "asset"}`,
      previousValue: previousRecord,
      newValue: record,
    });

    return NextResponse.json(record);
  } catch (error: any) {
    console.error("PUT Maintenance Record error:", error);
    return NextResponse.json({ error: "Failed to update record" }, { status: 500 });
  }
}

