import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const disposal = await prisma.assetDisposal.findUnique({
      where: { id },
      include: {
        asset: {
          include: {
            category: true,
            department: true,
            supplier: true,
          },
        },
      },
    });

    if (!disposal) {
      return NextResponse.json({ error: "Disposal record not found" }, { status: 404 });
    }

    return NextResponse.json(disposal);
  } catch (error: any) {
    console.error("GET Disposal by ID error:", error);
    return NextResponse.json({ error: "Failed to fetch disposal record" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const disposal = await prisma.assetDisposal.findUnique({
      where: { id },
    });

    if (!disposal) {
      return NextResponse.json({ error: "Disposal record not found" }, { status: 404 });
    }

    await prisma.$transaction(async (tx) => {
      // 1. Delete disposal record
      await tx.assetDisposal.delete({
        where: { id },
      });

      // 2. Revert asset status back to Available
      await tx.asset.update({
        where: { id: disposal.assetId },
        data: {
          status: "Available",
        },
      });

      // 3. Log assignment timeline entry
      await tx.assignment.create({
        data: {
          assetId: disposal.assetId,
          action: "Reactivate",
          notes: `Disposal record deleted; asset reactivated to inventory pool.`,
        },
      });
    });

    return NextResponse.json({ message: "Disposal record deleted and asset restored." });
  } catch (error: any) {
    console.error("DELETE Disposal error:", error);
    return NextResponse.json({ error: "Failed to delete disposal record" }, { status: 500 });
  }
}
