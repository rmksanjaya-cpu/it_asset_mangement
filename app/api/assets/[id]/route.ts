import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { logAuditEvent } from "../../../../lib/audit";
import { validatePayload, AssetUpdateSchema } from "@/lib/validations";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const asset = await prisma.asset.findUnique({
      where: { id },
      include: {
        category: true,
        department: true,
        supplier: true,
        assignments: { orderBy: { createdAt: "desc" } },
        licenses: true,
        maintenanceRecords: { orderBy: { date: "desc" } },
        transfers: { orderBy: { transferDate: "desc" } },
        disposal: true,
      },
    });

    if (!asset || asset.isDeleted) {
      return NextResponse.json({ error: "Asset not found or has been removed." }, { status: 404 });
    }

    return NextResponse.json(asset);
  } catch (error) {
    console.error("GET Asset error:", error);
    return NextResponse.json({ error: "Failed to fetch asset" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const previousAsset = await prisma.asset.findUnique({ where: { id } });
    if (!previousAsset || previousAsset.isDeleted) {
      return NextResponse.json({ error: "Asset not found" }, { status: 404 });
    }

    const validation = validatePayload(AssetUpdateSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.firstError, errors: validation.errors },
        { status: 422 }
      );
    }

    const updatedAsset = await prisma.asset.update({
      where: { id },
      data: {
        ...validation.data,
        assetTag: body.assetTag || previousAsset.assetTag,
        qrCode: body.qrCode || previousAsset.qrCode,
        barcode: body.barcode || previousAsset.barcode,
      },
    });

    await logAuditEvent({
      req: request,
      module: "Assets",
      action: "UPDATE",
      entityId: updatedAsset.id,
      entityName: `${updatedAsset.name} (${updatedAsset.assetTag})`,
      details: `Updated asset details for ${updatedAsset.name}`,
      previousValue: previousAsset,
      newValue: updatedAsset,
    });

    return NextResponse.json(updatedAsset);
  } catch (error) {
    console.error("PUT Asset error:", error);
    return NextResponse.json({ error: "Failed to update asset" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const previousAsset = await prisma.asset.findUnique({ where: { id } });
    if (!previousAsset || previousAsset.isDeleted) {
      return NextResponse.json({ error: "Asset not found" }, { status: 404 });
    }

    // Soft delete: marks record as deleted without dropping historical relational links
    const softDeleted = await prisma.asset.update({
      where: { id },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
      },
    });

    await logAuditEvent({
      req: request,
      module: "Assets",
      action: "DELETE",
      entityId: id,
      entityName: `${previousAsset.name} (${previousAsset.assetTag})`,
      details: `Soft-deleted asset ${previousAsset.name} [${previousAsset.assetTag}]`,
      previousValue: previousAsset,
      newValue: softDeleted,
    });

    return NextResponse.json({ success: true, message: "Asset soft-deleted successfully." });
  } catch (error) {
    console.error("DELETE Asset error:", error);
    return NextResponse.json({ error: "Failed to delete asset" }, { status: 500 });
  }
}
