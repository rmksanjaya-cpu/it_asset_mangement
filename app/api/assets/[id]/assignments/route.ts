import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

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
        // Typically replace means retiring this one and assigning a new one, 
        // but for this asset's scope, we'll mark it as Returned/Available or Retired depending on logic.
        // Let's assume it becomes Available or needs Maintenance.
        newStatus = "Available"; 
      } else if (action === "Return") {
        newStatus = "Available";
      }

      await tx.asset.update({
        where: { id },
        data: {
          status: newStatus,
          assignedEmployee: newAssignee,
        },
      });

      return assignment;
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error("POST Assignment error:", error);
    return NextResponse.json({ error: "Failed to create assignment" }, { status: 500 });
  }
}
