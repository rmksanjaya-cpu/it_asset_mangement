import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const log = await prisma.auditLog.findUnique({
      where: { id },
    });

    if (!log) {
      return NextResponse.json({ error: "Audit log entry not found" }, { status: 404 });
    }

    return NextResponse.json(log);
  } catch (error: any) {
    console.error("GET Audit Log by ID error:", error);
    return NextResponse.json({ error: "Failed to fetch audit log entry" }, { status: 500 });
  }
}
