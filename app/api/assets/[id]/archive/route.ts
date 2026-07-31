import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../../lib/prisma";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;

    const archivedAsset = await prisma.asset.update({
      where: { id },
      data: { isArchived: true },
    });

    return NextResponse.json(archivedAsset);
  } catch (error) {
    console.error("PATCH Archive Asset error:", error);
    return NextResponse.json({ error: "Failed to archive asset" }, { status: 500 });
  }
}
