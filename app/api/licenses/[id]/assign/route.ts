import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const { assetId, action } = await request.json();

    if (!assetId || !['assign', 'unassign'].includes(action)) {
      return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
    }

    const license = await prisma.softwareLicense.findUnique({
      where: { id },
      include: { _count: { select: { assets: true } } }
    });

    if (!license) return NextResponse.json({ error: "License not found" }, { status: 404 });

    if (action === 'assign' && license._count.assets >= license.seats) {
      return NextResponse.json({ error: "No seats available on this license" }, { status: 400 });
    }

    await prisma.softwareLicense.update({
      where: { id },
      data: {
        assets: {
          [action === 'assign' ? 'connect' : 'disconnect']: { id: assetId }
        }
      }
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("POST Assign License error:", error);
    return NextResponse.json({ error: "Failed to manage assignment" }, { status: 500 });
  }
}
