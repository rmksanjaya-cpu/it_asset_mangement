import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { encrypt } from "../../../../lib/encryption";

const prisma = new PrismaClient();

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const license = await prisma.softwareLicense.findUnique({
      where: { id },
      include: {
        supplier: true,
        assets: {
          include: { category: true, department: true }
        }
      }
    });

    if (!license) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const { encryptedKey, ...sanitized } = license;
    return NextResponse.json(sanitized);
  } catch (error: any) {
    console.error("GET License error:", error);
    return NextResponse.json({ error: "Failed to fetch license" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const { product, version, licenseType, licenseKey, seats, purchaseDate, expiryDate, renewalCost, supplierId, notes } = body;

    const data: any = {
      product, version, licenseType, seats: parseInt(seats),
      purchaseDate: new Date(purchaseDate),
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      renewalCost: renewalCost ? parseFloat(renewalCost) : null,
      supplierId: supplierId || null,
      notes
    };

    // Only update key if it was provided (it might be masked in UI and omitted)
    if (licenseKey && licenseKey !== "••••••••••••••••") {
      data.encryptedKey = encrypt(licenseKey);
    }

    const license = await prisma.softwareLicense.update({
      where: { id },
      data
    });

    const { encryptedKey: _, ...sanitized } = license;
    return NextResponse.json(sanitized);
  } catch (error: any) {
    console.error("PUT License error:", error);
    return NextResponse.json({ error: "Failed to update license" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    await prisma.softwareLicense.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("DELETE License error:", error);
    return NextResponse.json({ error: "Failed to delete license" }, { status: 500 });
  }
}
