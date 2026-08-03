import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAuditEvent } from "@/lib/audit";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const asset = await prisma.asset.findUnique({ where: { id } });

    if (!asset) {
      return NextResponse.json({ success: false, error: "Asset not found" }, { status: 404 });
    }

    const restoredAsset = await prisma.asset.update({
      where: { id },
      data: {
        isDeleted: false,
        deletedAt: null,
      },
    });

    await logAuditEvent({
      req: request,
      module: "Assets",
      action: "RESTORE",
      entityId: id,
      entityName: `${restoredAsset.name} (${restoredAsset.assetTag})`,
      details: `Restored soft-deleted asset ${restoredAsset.name}`,
      previousValue: asset,
      newValue: restoredAsset,
    });

    return NextResponse.json({ success: true, message: "Asset restored successfully.", asset: restoredAsset });
  } catch (error: any) {
    console.error("Restore Asset error:", error);
    return NextResponse.json({ success: false, error: "Failed to restore asset" }, { status: 500 });
  }
}
