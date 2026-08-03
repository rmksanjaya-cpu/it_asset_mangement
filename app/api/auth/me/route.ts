import { NextResponse } from "next/server";
import { getSession } from "@/lib/security/session";
import { getPermissionsForRole } from "@/lib/security/rbac";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({
      authenticated: false,
      user: null,
      permissions: getPermissionsForRole("READONLY"),
    });
  }

  // Fetch latest active state from database
  const dbUser = await (prisma as any).user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      department: true,
      avatar: true,
      isActive: true,
      isDeleted: true,
    },
  });

  if (!dbUser || dbUser.isDeleted || !dbUser.isActive) {
    return NextResponse.json({
      authenticated: false,
      user: null,
      permissions: getPermissionsForRole("READONLY"),
    });
  }

  const permissions = getPermissionsForRole(dbUser.role);

  return NextResponse.json({
    authenticated: true,
    user: dbUser,
    permissions,
  });
}
