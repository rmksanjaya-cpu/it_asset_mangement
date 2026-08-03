import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/security/password";
import { getSession } from "@/lib/security/session";
import { hasPermission } from "@/lib/security/rbac";
import { extractClientIp, logAuditEvent } from "@/lib/audit";
import { validatePayload, UserCreateSchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") || "";
  const role = searchParams.get("role") || "";
  const includeDeleted = searchParams.get("includeDeleted") === "true";

  try {
    const where: any = {};
    if (!includeDeleted) {
      where.isDeleted = false;
    }
    if (role) {
      where.role = role;
    }
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { department: { contains: search } },
      ];
    }

    const users = await (prisma as any).user.findMany({
      where,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        department: true,
        avatar: true,
        isActive: true,
        isDeleted: true,
        deletedAt: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, users });
  } catch (error: any) {
    console.error("Fetch users error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch users." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const clientIp = extractClientIp(request);
  const session = await getSession();

  // Permission Check: USERS_MANAGE (Allow initial setup if no session)
  if (session && !hasPermission(session.role, "USERS_MANAGE")) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. You do not have permission to manage users." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const validation = validatePayload(UserCreateSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.firstError, errors: validation.errors },
        { status: 422 }
      );
    }

    const { email, name, password, role, department } = validation.data;

    // Check if email already exists
    const existing = await (prisma as any).user.findUnique({
      where: { email },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: "A user with this email address already exists." },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(password);

    const user = await (prisma as any).user.create({
      data: {
        email,
        name,
        passwordHash,
        role,
        department: department || null,
        isActive: true,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        department: true,
        isActive: true,
        createdAt: true,
      },
    });

    // Audit logging
    await logAuditEvent({
      user: session ? `${session.name} (${session.role})` : "System Initializer",
      module: "Users",
      action: "CREATE",
      entityId: user.id,
      entityName: user.email,
      details: `Created new user account '${user.name}' with role '${user.role}'`,
      ipAddress: clientIp,
      newValue: user,
    });

    return NextResponse.json({ success: true, user }, { status: 201 });
  } catch (error: any) {
    console.error("Create user error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create user." },
      { status: 500 }
    );
  }
}
