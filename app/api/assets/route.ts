import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { Prisma } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";
    const categoryId = searchParams.get("categoryId") || "";
    const status = searchParams.get("status") || "";
    const departmentId = searchParams.get("departmentId") || "";

    const skip = (page - 1) * limit;

    const where: Prisma.AssetWhereInput = {
      isArchived: false,
    };

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { assetTag: { contains: search } },
        { id: { contains: search } },
      ];
    }
    if (categoryId) where.categoryId = categoryId;
    if (status) where.status = status;
    if (departmentId) where.departmentId = departmentId;

    const [assets, total] = await Promise.all([
      prisma.asset.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { category: true, department: true },
      }),
      prisma.asset.count({ where }),
    ]);

    return NextResponse.json({
      data: assets,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("GET Assets error:", error);
    return NextResponse.json({ error: "Failed to fetch assets" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Check if bulk import
    if (Array.isArray(body)) {
      // Bulk import uses createMany
      const result = await prisma.asset.createMany({
        data: body.map(item => ({
          ...item,
          purchaseDate: new Date(item.purchaseDate),
          warrantyStart: item.warrantyStart ? new Date(item.warrantyStart) : null,
          warrantyEnd: item.warrantyEnd ? new Date(item.warrantyEnd) : null,
          purchaseCost: parseFloat(item.purchaseCost),
        })),
      });
      return NextResponse.json({ success: true, count: result.count }, { status: 201 });
    }

    // Single create
    const {
      assetTag, qrCode, barcode, name, categoryId, brand, model, serialNumber,
      purchaseDate, purchaseCost, supplier, warrantyStart, warrantyEnd,
      departmentId, officeLocation, assignedEmployee, status, condition, description,
      photoUrl, invoiceUrl, warrantyDocUrl
    } = body;

    const newAsset = await prisma.asset.create({
      data: {
        assetTag, qrCode, barcode, name, categoryId, brand, model, serialNumber,
        purchaseDate: new Date(purchaseDate),
        purchaseCost: parseFloat(purchaseCost),
        supplier,
        warrantyStart: warrantyStart ? new Date(warrantyStart) : null,
        warrantyEnd: warrantyEnd ? new Date(warrantyEnd) : null,
        departmentId, officeLocation, assignedEmployee, status, condition, description,
        photoUrl, invoiceUrl, warrantyDocUrl
      },
    });

    return NextResponse.json(newAsset, { status: 201 });
  } catch (error) {
    console.error("POST Asset error:", error);
    return NextResponse.json({ error: "Failed to create asset(s)" }, { status: 500 });
  }
}
