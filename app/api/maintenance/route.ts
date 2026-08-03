import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { logAuditEvent } from "../../../lib/audit";

export async function GET() {
  try {
    const records = await prisma.maintenanceRecord.findMany({
      include: {
        asset: { select: { name: true, assetTag: true } },
        supplier: { select: { name: true } }
      },
      orderBy: { date: "desc" }
    });
    return NextResponse.json(records);
  } catch (error: any) {
    console.error("GET Maintenance error:", error);
    return NextResponse.json({ error: "Failed to fetch maintenance records" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { assetId, type, serviceProvider, supplierId, date, cost, description, spareParts, nextMaintenanceDate, technician, attachmentUrl } = body;

    if (!assetId || !type || !serviceProvider || !date || !cost || !description) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const targetAsset = await prisma.asset.findUnique({ where: { id: assetId } });

    const record = await prisma.maintenanceRecord.create({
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

    await logAuditEvent({
      req: request,
      module: "Maintenance",
      action: "CREATE",
      entityId: record.id,
      entityName: targetAsset ? `${targetAsset.name} (${targetAsset.assetTag})` : record.id,
      details: `Created ${type} maintenance record for ${targetAsset ? targetAsset.name : "asset"} (Cost: $${parseFloat(cost).toLocaleString()})`,
      newValue: record,
    });

    return NextResponse.json(record, { status: 201 });
  } catch (error: any) {
    console.error("POST Maintenance error:", error);
    return NextResponse.json({ error: "Failed to create maintenance record" }, { status: 500 });
  }
}

