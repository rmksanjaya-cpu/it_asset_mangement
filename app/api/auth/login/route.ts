import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { comparePassword } from "@/lib/security/password";
import { createSessionToken, setSessionCookie } from "@/lib/security/session";
import { checkRateLimit, RATE_LIMIT_TIERS } from "@/lib/security/rateLimiter";
import { extractClientIp, logAuditEvent } from "@/lib/audit";
import { validatePayload, LoginSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  const clientIp = extractClientIp(request);
  
  // Rate limiting for brute-force protection
  const rateCheck = checkRateLimit(`login_${clientIp}`, RATE_LIMIT_TIERS.AUTH);
  if (!rateCheck.success) {
    return NextResponse.json(
      {
        success: false,
        error: `Too many login attempts. Please retry in ${rateCheck.retryAfterSeconds} seconds.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateCheck.retryAfterSeconds || 60) },
      }
    );
  }

  try {
    const body = await request.json();
    const validation = validatePayload(LoginSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.firstError, errors: validation.errors },
        { status: 422 }
      );
    }

    const { email, password } = validation.data;

    const user = await (prisma as any).user.findUnique({
      where: { email },
    });

    if (!user || user.isDeleted || !user.isActive) {
      return NextResponse.json(
        { success: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const isValidPassword = await comparePassword(password, user.passwordHash);
    if (!isValidPassword) {
      return NextResponse.json(
        { success: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    // Update last login timestamp
    await (prisma as any).user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Create signed session token
    const token = await createSessionToken({
      userId: user.id,
      email: user.id ? user.email : email,
      name: user.name,
      role: user.role,
      department: user.department,
    });

    await setSessionCookie(token);

    // Audit log
    await logAuditEvent({
      user: `${user.name} (${user.role})`,
      module: "Security",
      action: "LOGIN",
      entityId: user.id,
      entityName: user.email,
      details: `Successful authenticated login session established from IP ${clientIp}`,
      ipAddress: clientIp,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        department: user.department,
        avatar: user.avatar,
      },
    });
  } catch (error: any) {
    console.error("Login error:", error);
    return NextResponse.json(
      { success: false, error: "Authentication service encountered an unexpected error." },
      { status: 500 }
    );
  }
}
