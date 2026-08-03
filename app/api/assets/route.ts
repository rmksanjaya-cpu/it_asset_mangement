import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { Prisma } from "@prisma/client";
import { logAuditEvent } from "../../../lib/audit";
import { validatePayload, AssetCreateSchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";
    const categoryId = searchParams.get("categoryId") || "";
    const status = searchParams.get("status") || "";
    const departmentId = searchParams.get("departmentId") || "";
    const includeDeleted = searchParams.get("includeDeleted") === "true";

    const skip = (page - 1) * limit;

    const where: Prisma.AssetWhereInput = {
      isArchived: false,
      isDeleted: includeDeleted ? undefined : false,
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
        orderBy: { createdAt: "desc" },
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
      const result = await prisma.asset.createMany({
        data: body.map((item) => ({
          ...item,
          purchaseDate: new Date(item.purchaseDate),
          warrantyStart: item.warrantyStart ? new Date(item.warrantyStart) : null,
          warrantyEnd: item.warrantyEnd ? new Date(item.warrantyEnd) : null,
          purchaseCost: parseFloat(item.purchaseCost),
          isDeleted: false,
        })),
      });

      await logAuditEvent({
        req: request,
        module: "Assets",
        action: "CREATE",
        details: `Bulk imported ${result.count} assets`,
        newValue: { count: result.count, sample: body.slice(0, 3) },
      });

      return NextResponse.json({ success: true, count: result.count }, { status: 201 });
    }

    // Input validation with Zod
    const validation = validatePayload(AssetCreateSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.firstError, errors: validation.errors },
        { status: 422 }
      );
    }

    const {
      name,
      categoryId,
      brand,
      model,
      serialNumber,
      purchaseDate,
      purchaseCost,
      supplierId,
      warrantyStart,
      warrantyEnd,
      departmentId,
      officeLocation,
      assignedEmployee,
      status,
      condition,
      description,
      photoUrl,
      invoiceUrl,
      warrantyDocUrl,
    } = validation.data;

    // Generate unique asset tag if not provided
    const assetTag = body.assetTag || `AST-${Date.now().toString().slice(-6)}`;
    const qrCode = body.qrCode || `QR-${assetTag}`;
    const barcode = body.barcode || `BC-${assetTag}`;

    const newAsset = await prisma.asset.create({
      data: {
        assetTag,
        qrCode,
        barcode,
        name,
        categoryId,
        brand,
        model,
        serialNumber,
        purchaseDate,
        purchaseCost,
        supplierId: supplierId || null,
        warrantyStart,
        warrantyEnd,
        departmentId,
        officeLocation,
        assignedEmployee,
        status: status || "In Use",
        condition,
        description,
        photoUrl,
        invoiceUrl,
        warrantyDocUrl,
        isDeleted: false,
      },
    });

    await logAuditEvent({
      req: request,
      module: "Assets",
      action: "CREATE",
      entityId: newAsset.id,
      entityName: `${newAsset.name} (${newAsset.assetTag})`,
      details: `Created new asset record for ${newAsset.name}`,
      newValue: newAsset,
    });

    return NextResponse.json(newAsset, { status: 201 });
  } catch (error: any) {
    console.error("POST Asset error:", error);
    return NextResponse.json({ error: error.message || "Failed to create asset" }, { status: 500 });
  }
}
