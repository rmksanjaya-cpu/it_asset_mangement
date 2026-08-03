import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const transfer = await prisma.assetTransfer.findUnique({
      where: { id },
      include: {
        asset: {
          include: {
            category: true,
            supplier: true
          }
        },
        fromDepartment: true,
        toDepartment: true,
      },
    });

    if (!transfer) {
      return NextResponse.json({ error: "Transfer record not found" }, { status: 404 });
    }

    return NextResponse.json(transfer);
  } catch (error: any) {
    console.error("GET Transfer by ID error:", error);
    return NextResponse.json({ error: "Failed to fetch transfer record" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    await prisma.assetTransfer.delete({
      where: { id }
    });

    return NextResponse.json({ message: "Transfer record deleted" });
  } catch (error: any) {
    console.error("DELETE Transfer error:", error);
    return NextResponse.json({ error: "Failed to delete transfer record" }, { status: 500 });
  }
}
