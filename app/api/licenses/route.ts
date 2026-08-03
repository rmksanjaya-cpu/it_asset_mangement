import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { encrypt } from "../../../lib/encryption";
import { logAuditEvent } from "../../../lib/audit";
import { validatePayload, LicenseCreateSchema } from "@/lib/validations";

export async function GET() {
  try {
    const licenses = await prisma.softwareLicense.findMany({
      where: { isDeleted: false },
      include: {
        supplier: { select: { name: true } },
        _count: { select: { assets: true } },
      },
      orderBy: { product: "asc" },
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
    const validation = validatePayload(LicenseCreateSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.firstError, errors: validation.errors },
        { status: 422 }
      );
    }

    const {
      product,
      version,
      licenseType,
      key,
      encryptedKey: rawEncKey,
      seats,
      purchaseDate,
      expiryDate,
      renewalCost,
      supplierId,
      notes,
    } = validation.data;

    const keyToEncrypt = key || body.licenseKey || "LICENSE-KEY-DEFAULT";
    const encryptedKey = rawEncKey || encrypt(keyToEncrypt);

    const license = await prisma.softwareLicense.create({
      data: {
        product,
        version: version || null,
        licenseType,
        encryptedKey,
        seats,
        purchaseDate,
        expiryDate: expiryDate || null,
        renewalCost: renewalCost || null,
        supplierId: supplierId || null,
        notes: notes || null,
        isDeleted: false,
      },
    });

    const { encryptedKey: _, ...sanitized } = license;

    await logAuditEvent({
      req: request,
      module: "Licenses",
      action: "CREATE",
      entityId: license.id,
      entityName: `${license.product} ${license.version || ""}`.trim(),
      details: `Created software license ${license.product} (${license.seats} seats, Type: ${license.licenseType})`,
      newValue: sanitized,
    });

    return NextResponse.json(sanitized, { status: 201 });
  } catch (error: any) {
    console.error("POST License error:", error);
    return NextResponse.json({ error: "Failed to create license" }, { status: 500 });
  }
}
