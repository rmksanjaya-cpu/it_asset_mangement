import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { logAuditEvent } from "../../../lib/audit";
import { validatePayload, DisposalCreateSchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const disposalType = searchParams.get("disposalType");
    const assetId = searchParams.get("assetId");

    const where: any = {};
    if (disposalType && disposalType !== "ALL") {
      where.disposalType = disposalType;
    }
    if (assetId) {
      where.assetId = assetId;
    }

    const disposals = await prisma.assetDisposal.findMany({
      where,
      include: {
        asset: {
          include: {
            category: true,
            department: true,
          },
        },
      },
      orderBy: {
        disposalDate: "desc",
      },
    });

    return NextResponse.json(disposals);
  } catch (error: any) {
    console.error("GET Disposals error:", error);
    return NextResponse.json({ error: "Failed to fetch disposal records" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = validatePayload(DisposalCreateSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.firstError, errors: validation.errors },
        { status: 422 }
      );
    }

    const {
      assetId,
      disposalType,
      disposalDate,
      disposalValue,
      disposalReason,
      approvedBy,
      documentUrl,
      documentName,
      notes,
    } = validation.data;

    // Check asset exists and is not already disposed
    const asset = await prisma.asset.findUnique({
      where: { id: assetId },
      include: { disposal: true, category: true, department: true },
    });

    if (!asset || asset.isDeleted) {
      return NextResponse.json({ error: "Asset not found or inactive." }, { status: 404 });
    }

    if (asset.disposal || asset.status === "Disposed") {
      return NextResponse.json(
        { error: "This asset has already been marked as Disposed/Decommissioned." },
        { status: 400 }
      );
    }

    // Execute atomic transaction for disposal record, asset status update, and custody release
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create disposal record
      const disposal = await tx.assetDisposal.create({
        data: {
          assetId,
          disposalType,
          disposalDate: disposalDate ? new Date(disposalDate) : new Date(),
          disposalValue: Number(disposalValue) || 0.0,
          disposalReason: disposalReason.trim(),
          approvedBy: approvedBy.trim(),
          documentUrl: documentUrl || null,
          documentName: documentName || null,
          notes: notes ? notes.trim() : null,
        },
      });

      // 2. Update asset status to Disposed, archive flag, and clear active assignee
      const updatedAsset = await tx.asset.update({
        where: { id: assetId },
        data: {
          status: "Disposed",
          isArchived: true,
          assignedEmployee: null,
        },
      });

      // 3. Log an assignment history release
      await tx.assignment.create({
        data: {
          assetId,
          action: "Return",
          assignedTo: null,
          previousAssignee: asset.assignedEmployee || "Organization",
          notes: `Asset decommissioned & disposed (${disposalType}). Reason: ${disposalReason.trim()}`,
        },
      });

      return { disposal, updatedAsset };
    });

    // 4. Audit Log
    await logAuditEvent({
      req: request,
      module: "Disposals",
      action: "DISPOSE",
      entityId: result.disposal.id,
      entityName: `${asset.name} (${asset.assetTag})`,
      details: `Disposed asset ${asset.name} via ${disposalType} for $${Number(disposalValue || 0).toFixed(2)}. Approved by ${approvedBy}`,
      previousValue: {
        status: asset.status,
        assignedEmployee: asset.assignedEmployee,
        isArchived: asset.isArchived,
      },
      newValue: {
        disposalId: result.disposal.id,
        disposalType,
        disposalValue: Number(disposalValue || 0),
        disposalReason,
        approvedBy,
        documentUrl: documentUrl || null,
        status: "Disposed",
      },
    });

    return NextResponse.json(result.disposal, { status: 201 });
  } catch (error: any) {
    console.error("POST Disposal error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to record asset disposal." },
      { status: 500 }
    );
  }
}
