import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/security/password";
import { getSession } from "@/lib/security/session";
import { hasPermission } from "@/lib/security/rbac";
import { extractClientIp, logAuditEvent } from "@/lib/audit";
import { validatePayload, UserUpdateSchema } from "@/lib/validations";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const user = await (prisma as any).user.findUnique({
      where: { id },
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
    });

    if (!user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, user });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Failed to fetch user" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const clientIp = extractClientIp(request);
  const session = await getSession();

  // Allow self-update of basic profile, or admin USERS_MANAGE
  const isSelf = session?.userId === id;
  if (!isSelf && session && !hasPermission(session.role, "USERS_MANAGE")) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. You do not have permission to edit this user." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const validation = validatePayload(UserUpdateSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.firstError, errors: validation.errors },
        { status: 422 }
      );
    }

    const existingUser = await (prisma as any).user.findUnique({ where: { id } });
    if (!existingUser) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    const { email, name, role, department, isActive, password } = validation.data;
    const updateData: any = {};

    if (email !== undefined) updateData.email = email;
    if (name !== undefined) updateData.name = name;
    if (department !== undefined) updateData.department = department;
    if (isActive !== undefined) updateData.isActive = isActive;
    
    // Only admins can change roles
    if (role !== undefined && (!session || hasPermission(session.role, "USERS_MANAGE"))) {
      updateData.role = role;
    }

    // Re-hash password if provided
    if (password && password.length >= 8) {
      updateData.passwordHash = await hashPassword(password);
    }

    const updatedUser = await (prisma as any).user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        department: true,
        isActive: true,
        updatedAt: true,
      },
    });

    // Audit logging
    await logAuditEvent({
      user: session ? `${session.name} (${session.role})` : "System",
      module: "Users",
      action: "UPDATE",
      entityId: id,
      entityName: updatedUser.email,
      details: `Updated user profile '${updatedUser.name}' (${updatedUser.role})`,
      ipAddress: clientIp,
      previousValue: {
        email: existingUser.email,
        name: existingUser.name,
        role: existingUser.role,
        department: existingUser.department,
        isActive: existingUser.isActive,
      },
      newValue: updatedUser,
    });

    return NextResponse.json({ success: true, user: updatedUser });
  } catch (error: any) {
    console.error("Update user error:", error);
    return NextResponse.json({ success: false, error: "Failed to update user" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const clientIp = extractClientIp(request);
  const session = await getSession();

  if (session && !hasPermission(session.role, "USERS_MANAGE")) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. You do not have permission to delete users." },
      { status: 403 }
    );
  }

  // Prevent deleting oneself
  if (session?.userId === id) {
    return NextResponse.json(
      { success: false, error: "You cannot delete your own active administrator account." },
      { status: 400 }
    );
  }

  try {
    const existingUser = await (prisma as any).user.findUnique({ where: { id } });
    if (!existingUser) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    // Soft Delete
    const softDeleted = await (prisma as any).user.update({
      where: { id },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
        isActive: false,
      },
    });

    await logAuditEvent({
      user: session ? `${session.name} (${session.role})` : "System",
      module: "Users",
      action: "DELETE",
      entityId: id,
      entityName: existingUser.email,
      details: `Soft-deleted user account '${existingUser.name}' (${existingUser.email})`,
      ipAddress: clientIp,
      previousValue: existingUser,
      newValue: softDeleted,
    });

    return NextResponse.json({ success: true, message: "User soft-deleted successfully." });
  } catch (error: any) {
    console.error("Delete user error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete user" }, { status: 500 });
  }
}
