import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const asset = await prisma.asset.findUnique({
      where: { id },
    });
    if (!asset) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(asset);
  } catch (error) {
    console.error("GET Asset error:", error);
    return NextResponse.json({ error: "Failed to fetch asset" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const {
      assetTag, qrCode, barcode, name, categoryId, brand, model, serialNumber,
      purchaseDate, purchaseCost, supplier, warrantyStart, warrantyEnd,
      departmentId, officeLocation, assignedEmployee, status, condition, description,
      photoUrl, invoiceUrl, warrantyDocUrl
    } = body;

    const updatedAsset = await prisma.asset.update({
      where: { id },
      data: {
        assetTag, qrCode, barcode, name, categoryId, brand, model, serialNumber,
        purchaseDate: purchaseDate ? new Date(purchaseDate) : undefined,
        purchaseCost: purchaseCost ? parseFloat(purchaseCost) : undefined,
        supplier,
        warrantyStart: warrantyStart ? new Date(warrantyStart) : null,
        warrantyEnd: warrantyEnd ? new Date(warrantyEnd) : null,
        departmentId, officeLocation, assignedEmployee, status, condition, description,
        photoUrl, invoiceUrl, warrantyDocUrl
      },
    });

    return NextResponse.json(updatedAsset);
  } catch (error) {
    console.error("PUT Asset error:", error);
    return NextResponse.json({ error: "Failed to update asset" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    // Hard delete for testing, but typically we want soft delete via PATCH
    await prisma.asset.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE Asset error:", error);
    return NextResponse.json({ error: "Failed to delete asset" }, { status: 500 });
  }
}
