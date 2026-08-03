import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/security/session";
import { hasPermission } from "@/lib/security/rbac";
import { extractClientIp, logAuditEvent } from "@/lib/audit";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const clientIp = extractClientIp(request);
  const session = await getSession();

  if (session && !hasPermission(session.role, "USERS_MANAGE")) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. You do not have permission to restore users." },
      { status: 403 }
    );
  }

  try {
    const user = await (prisma as any).user.findUnique({ where: { id } });
    if (!user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    const restored = await (prisma as any).user.update({
      where: { id },
      data: {
        isDeleted: false,
        deletedAt: null,
        isActive: true,
      },
    });

    await logAuditEvent({
      user: session ? `${session.name} (${session.role})` : "System",
      module: "Users",
      action: "RESTORE",
      entityId: id,
      entityName: user.email,
      details: `Restored soft-deleted user account '${user.name}'`,
      ipAddress: clientIp,
      previousValue: user,
      newValue: restored,
    });

    return NextResponse.json({ success: true, message: "User account restored successfully." });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Failed to restore user" }, { status: 500 });
  }
}
