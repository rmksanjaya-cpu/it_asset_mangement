import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { encrypt } from "../../../lib/encryption";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const licenses = await prisma.softwareLicense.findMany({
      include: {
        supplier: { select: { name: true } },
        _count: { select: { assets: true } }
      },
      orderBy: { product: "asc" }
    });

    // Strip encryptedKey from standard GET payload for security
    const sanitized = licenses.map(({ encryptedKey, ...rest }) => rest);

    return NextResponse.json(sanitized);
  } catch (error: any) {
    console.error("GET Licenses error:", error);
    return NextResponse.json({ error: "Failed to fetch licenses" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { product, version, licenseType, licenseKey, seats, purchaseDate, expiryDate, renewalCost, supplierId, notes } = body;

    if (!product || !licenseType || !licenseKey || !seats || !purchaseDate) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const encryptedKey = encrypt(licenseKey);

    const license = await prisma.softwareLicense.create({
      data: { 
        product, 
        version, 
        licenseType, 
        encryptedKey, 
        seats: parseInt(seats), 
        purchaseDate: new Date(purchaseDate), 
        expiryDate: expiryDate ? new Date(expiryDate) : null, 
        renewalCost: renewalCost ? parseFloat(renewalCost) : null, 
        supplierId: supplierId || null, 
        notes 
      }
    });

    const { encryptedKey: _, ...sanitized } = license;
    return NextResponse.json(sanitized, { status: 201 });
  } catch (error: any) {
    console.error("POST License error:", error);
    return NextResponse.json({ error: "Failed to create license" }, { status: 500 });
  }
}
