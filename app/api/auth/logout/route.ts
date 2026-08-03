import { NextRequest, NextResponse } from "next/server";
import { getSession, clearSessionCookie } from "@/lib/security/session";
import { extractClientIp, logAuditEvent } from "@/lib/audit";

export async function POST(request: NextRequest) {
  const clientIp = extractClientIp(request);
  const session = await getSession();

  if (session) {
    await logAuditEvent({
      user: `${session.name} (${session.role})`,
      module: "Security",
      action: "LOGOUT",
      entityId: session.userId,
      entityName: session.email,
      details: `User logged out session terminated from IP ${clientIp}`,
      ipAddress: clientIp,
    });
  }

  await clearSessionCookie();

  return NextResponse.json({ success: true, message: "Logged out successfully" });
}
