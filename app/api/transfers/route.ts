import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { logAuditEvent } from "../../../lib/audit";
import { validatePayload, TransferCreateSchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const assetId = searchParams.get("assetId");
    const departmentId = searchParams.get("departmentId");

    const where: any = {};
    if (assetId) where.assetId = assetId;
    if (departmentId) {
      where.OR = [
        { fromDepartmentId: departmentId },
        { toDepartmentId: departmentId },
      ];
    }

    const transfers = await prisma.assetTransfer.findMany({
      where,
      include: {
        asset: {
          select: {
            id: true,
            name: true,
            assetTag: true,
            brand: true,
            model: true,
            serialNumber: true,
            status: true,
            officeLocation: true,
          },
        },
        fromDepartment: true,
        toDepartment: true,
      },
      orderBy: {
        transferDate: "desc",
      },
    });

    return NextResponse.json(transfers);
  } catch (error: any) {
    console.error("GET Transfers error:", error);
    return NextResponse.json({ error: "Failed to fetch transfers" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = validatePayload(TransferCreateSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.firstError, errors: validation.errors },
        { status: 422 }
      );
    }

    const {
      assetId,
      fromDepartmentId,
      toDepartmentId,
      fromEmployee,
      toEmployee,
      transferDate,
      reason,
      approvedBy,
      notes,
    } = validation.data;

    // Verify asset exists and is not soft deleted
    const currentAsset = await prisma.asset.findUnique({
      where: { id: assetId },
      include: { department: true },
    });

    if (!currentAsset || currentAsset.isDeleted) {
      return NextResponse.json({ error: "Asset not found or is inactive." }, { status: 404 });
    }

    // Verify destination department exists
    const destinationDept = await prisma.department.findUnique({
      where: { id: toDepartmentId },
    });

    if (!destinationDept || destinationDept.isDeleted) {
      return NextResponse.json({ error: "Destination department not found." }, { status: 404 });
    }

    const actualFromDeptId = fromDepartmentId || currentAsset.departmentId;
    const actualFromEmployee = fromEmployee !== undefined ? fromEmployee : currentAsset.assignedEmployee;

    // Atomic transaction for transfer log, asset update, and timeline assignment
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create the transfer record
      const transfer = await tx.assetTransfer.create({
        data: {
          assetId,
          fromDepartmentId: actualFromDeptId,
          toDepartmentId,
          fromEmployee: actualFromEmployee || null,
          toEmployee: toEmployee ? toEmployee.trim() : null,
          transferDate: transferDate ? new Date(transferDate) : new Date(),
          reason: reason.trim(),
          approvedBy: approvedBy.trim(),
          notes: notes ? notes.trim() : null,
        },
        include: {
          asset: true,
          fromDepartment: true,
          toDepartment: true,
        },
      });

      // 2. Determine new status for the asset
      let newStatus = currentAsset.status;
      if (
        currentAsset.status !== "In Maintenance" &&
        currentAsset.status !== "Retired" &&
        currentAsset.status !== "Disposed"
      ) {
        newStatus = toEmployee && toEmployee.trim().length > 0 ? "Assigned" : "Available";
      }

      // 3. Update the asset's department and employee assignment
      const updatedAsset = await tx.asset.update({
        where: { id: assetId },
        data: {
          departmentId: toDepartmentId,
          assignedEmployee: toEmployee ? toEmployee.trim() : null,
          status: newStatus,
        },
      });

      // 4. Create an Assignment history log entry
      await tx.assignment.create({
        data: {
          assetId,
          action: "Transfer",
          assignedTo: toEmployee ? toEmployee.trim() : `Dept: ${destinationDept.name}`,
          previousAssignee: actualFromEmployee || (currentAsset.department?.name ? `Dept: ${currentAsset.department.name}` : null),
          notes: `Transferred to ${destinationDept.name}. Reason: ${reason.trim()} (Approved by: ${approvedBy.trim()})`,
        },
      });

      return { transfer, updatedAsset };
    });

    // 5. Audit Logging
    await logAuditEvent({
      req: request,
      module: "Transfers",
      action: "TRANSFER",
      entityId: result.transfer.id,
      entityName: `${currentAsset.name} (${currentAsset.assetTag})`,
      details: `Transferred asset ${currentAsset.name} to ${destinationDept.name} (${toEmployee || "Unassigned"}). Approved by ${approvedBy}`,
      previousValue: {
        departmentId: currentAsset.departmentId,
        departmentName: currentAsset.department?.name,
        assignedEmployee: currentAsset.assignedEmployee,
        status: currentAsset.status,
      },
      newValue: {
        transferId: result.transfer.id,
        toDepartmentId: destinationDept.id,
        toDepartmentName: destinationDept.name,
        toEmployee: toEmployee || null,
        status: result.updatedAsset.status,
        approvedBy,
      },
    });

    return NextResponse.json(result.transfer, { status: 201 });
  } catch (error: any) {
    console.error("POST Transfer error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to execute asset transfer." },
      { status: 500 }
    );
  }
}
