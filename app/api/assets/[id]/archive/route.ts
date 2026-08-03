import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../../lib/prisma";
import { logAuditEvent } from "../../../../../lib/audit";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;

    const previousAsset = await prisma.asset.findUnique({ where: { id } });

    const archivedAsset = await prisma.asset.update({
      where: { id },
      data: { isArchived: true },
    });

    await logAuditEvent({
      req: request,
      module: "Assets",
      action: "ARCHIVE",
      entityId: archivedAsset.id,
      entityName: `${archivedAsset.name} (${archivedAsset.assetTag})`,
      details: `Archived asset ${archivedAsset.name} [${archivedAsset.assetTag}]`,
      previousValue: previousAsset,
      newValue: archivedAsset,
    });

    return NextResponse.json(archivedAsset);
  } catch (error) {
    console.error("PATCH Archive Asset error:", error);
    return NextResponse.json({ error: "Failed to archive asset" }, { status: 500 });
  }
}

