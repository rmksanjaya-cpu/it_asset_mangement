import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { encrypt } from "../../../../lib/encryption";
import { logAuditEvent } from "../../../../lib/audit";
import { validatePayload, LicenseUpdateSchema } from "@/lib/validations";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const license = await prisma.softwareLicense.findUnique({
      where: { id },
      include: {
        supplier: true,
        assets: {
          where: { isDeleted: false },
          include: { category: true, department: true },
        },
      },
    });

    if (!license || license.isDeleted) {
      return NextResponse.json({ error: "License not found" }, { status: 404 });
    }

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

    const previousLicense = await prisma.softwareLicense.findUnique({ where: { id } });
    if (!previousLicense || previousLicense.isDeleted) {
      return NextResponse.json({ error: "License not found" }, { status: 404 });
    }

    const validation = validatePayload(LicenseUpdateSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.firstError, errors: validation.errors },
        { status: 422 }
      );
    }

    const data: any = { ...validation.data };

    // Update key only if explicitly supplied
    const licenseKey = body.licenseKey || body.key;
    if (licenseKey && licenseKey !== "••••••••••••••••") {
      data.encryptedKey = encrypt(licenseKey);
    }

    const license = await prisma.softwareLicense.update({
      where: { id },
      data,
    });

    const { encryptedKey: _p, ...prevSanitized } = previousLicense;
    const { encryptedKey: _, ...sanitized } = license;

    await logAuditEvent({
      req: request,
      module: "Licenses",
      action: "UPDATE",
      entityId: license.id,
      entityName: `${license.product} ${license.version || ""}`.trim(),
      details: `Updated software license ${license.product}`,
      previousValue: prevSanitized,
      newValue: sanitized,
    });

    return NextResponse.json(sanitized);
  } catch (error: any) {
    console.error("PUT License error:", error);
    return NextResponse.json({ error: "Failed to update license" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;

    const previousLicense = await prisma.softwareLicense.findUnique({
      where: { id },
      include: { assets: { where: { isDeleted: false } } },
    });

    if (!previousLicense || previousLicense.isDeleted) {
      return NextResponse.json({ error: "License not found" }, { status: 404 });
    }

    if (previousLicense.assets.length > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete license while it is assigned to ${previousLicense.assets.length} active asset(s).`,
        },
        { status: 400 }
      );
    }

    // Soft delete
    const softDeleted = await prisma.softwareLicense.update({
      where: { id },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
      },
    });

    const { encryptedKey: _, ...sanitizedPrev } = previousLicense;

    await logAuditEvent({
      req: request,
      module: "Licenses",
      action: "DELETE",
      entityId: id,
      entityName: previousLicense.product,
      details: `Soft-deleted license ${previousLicense.product}`,
      previousValue: sanitizedPrev,
      newValue: null,
    });

    return NextResponse.json({ success: true, message: "License soft-deleted successfully." });
  } catch (error: any) {
    console.error("DELETE License error:", error);
    return NextResponse.json({ error: "Failed to delete license" }, { status: 500 });
  }
}
