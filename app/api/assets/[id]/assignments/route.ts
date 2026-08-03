import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../../lib/prisma";
import { logAuditEvent, AuditAction } from "../../../../../lib/audit";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const assignments = await prisma.assignment.findMany({
      where: { assetId: id },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(assignments);
  } catch (error: any) {
    console.error("GET Assignments error:", error);
    return NextResponse.json({ error: "Failed to fetch assignments" }, { status: 500 });
  }
}

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const { action, assignedTo, previousAssignee, notes } = body;

    if (!action) {
      return NextResponse.json({ error: "Action is required" }, { status: 400 });
    }

    const previousAsset = await prisma.asset.findUnique({ where: { id } });
    if (!previousAsset) {
      return NextResponse.json({ error: "Asset not found" }, { status: 404 });
    }

    // Use a transaction to ensure both the assignment log and the asset status are updated together
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create the assignment log
      const assignment = await tx.assignment.create({
        data: {
          assetId: id,
          action,
          assignedTo,
          previousAssignee,
          notes,
        },
      });

      // 2. Update the parent asset
      let newStatus = "Available";
      let newAssignee = null;

      if (action === "Assign" || action === "Transfer") {
        newStatus = "Assigned";
        newAssignee = assignedTo;
      } else if (action === "Replace") {
        newStatus = "Available"; 
      } else if (action === "Return") {
        newStatus = "Available";
      }

      const asset = await tx.asset.update({
        where: { id },
        data: {
          status: newStatus,
          assignedEmployee: newAssignee,
        },
      });

      // 3. Create system notification
      if (action === "Assign") {
        await tx.appNotification.create({
          data: {
            type: "ASSET_ASSIGNED",
            title: `Asset Assigned: ${asset.name}`,
            message: `${asset.name} (${asset.assetTag}) was assigned to ${assignedTo || "Employee"}.`,
            severity: "info",
            link: `/assets/${asset.id}`,
            entityType: "Assignment",
            entityId: assignment.id,
            dedupeKey: `ASSIGN_${assignment.id}`,
          },
        });
      } else if (action === "Return") {
        await tx.appNotification.create({
          data: {
            type: "ASSET_RETURNED",
            title: `Asset Returned: ${asset.name}`,
            message: `${asset.name} (${asset.assetTag}) was returned to inventory pool.`,
            severity: "info",
            link: `/assets/${asset.id}`,
            entityType: "Assignment",
            entityId: assignment.id,
            dedupeKey: `RETURN_${assignment.id}`,
          },
        });
      }

      return { assignment, asset };
    });

    const auditAction: AuditAction =
      action === "Assign"
        ? "ASSIGN"
        : action === "Return"
        ? "RETURN"
        : action === "Transfer"
        ? "TRANSFER"
        : "UPDATE";

    await logAuditEvent({
      req: request,
      module: "Assignments",
      action: auditAction,
      entityId: result.assignment.id,
      entityName: `${result.asset.name} (${result.asset.assetTag})`,
      details: `${action} custody for ${result.asset.name}: assigned to ${assignedTo || "None"} (prev: ${previousAssignee || "None"})`,
      previousValue: previousAsset,
      newValue: result.asset,
    });

    return NextResponse.json(result.assignment, { status: 201 });
  } catch (error: any) {
    console.error("POST Assignment error:", error);
    return NextResponse.json({ error: "Failed to create assignment" }, { status: 500 });
  }
}

