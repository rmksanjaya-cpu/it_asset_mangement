import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { Prisma } from "@prisma/client";
import { logAuditEvent, AuditAction, AuditModule } from "../../../lib/audit";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.max(1, Math.min(100, parseInt(searchParams.get("limit") || "20")));
    const search = searchParams.get("search")?.trim() || "";
    const module = searchParams.get("module")?.trim() || "";
    const action = searchParams.get("action")?.trim() || "";
    const user = searchParams.get("user")?.trim() || "";
    const startDate = searchParams.get("startDate")?.trim() || "";
    const endDate = searchParams.get("endDate")?.trim() || "";
    const entityId = searchParams.get("entityId")?.trim() || "";

    const skip = (page - 1) * limit;

    const where: Prisma.AuditLogWhereInput = {};

    if (search) {
      where.OR = [
        { details: { contains: search } },
        { entityName: { contains: search } },
        { user: { contains: search } },
        { ipAddress: { contains: search } },
        { entityId: { contains: search } },
      ];
    }

    if (module && module !== "ALL") {
      where.module = module;
    }

    if (action && action !== "ALL") {
      where.action = action;
    }

    if (user && user !== "ALL") {
      where.user = user;
    }

    if (entityId) {
      where.entityId = entityId;
    }

    if (startDate || endDate) {
      where.date = {};
      if (startDate) {
        where.date.gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.date.lte = end;
      }
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [logs, total, todayCount, criticalCount, usersGroup] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { date: "desc" },
      }),
      prisma.auditLog.count({ where }),
      prisma.auditLog.count({
        where: {
          date: { gte: todayStart },
        },
      }),
      prisma.auditLog.count({
        where: {
          action: { in: ["DELETE", "DISPOSE", "ARCHIVE"] },
        },
      }),
      prisma.auditLog.groupBy({
        by: ["user"],
        _count: { user: true },
      }),
    ]);

    return NextResponse.json({
      data: logs,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      stats: {
        totalEvents: total,
        todayCount,
        criticalCount,
        distinctUsers: usersGroup.length,
        usersList: usersGroup.map((u) => u.user),
      },
    });
  } catch (error: any) {
    console.error("GET Audit Logs error:", error);
    return NextResponse.json({ error: "Failed to fetch audit logs" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { user, module, action, previousValue, newValue, entityId, entityName, details, ipAddress } = body;

    if (!module || !action) {
      return NextResponse.json({ error: "Module and action are required" }, { status: 400 });
    }

    const log = await logAuditEvent({
      req: request,
      user,
      module: module as AuditModule,
      action: action as AuditAction,
      previousValue,
      newValue,
      entityId,
      entityName,
      details,
      ipAddress,
    });

    return NextResponse.json(log, { status: 201 });
  } catch (error: any) {
    console.error("POST Audit Log error:", error);
    return NextResponse.json({ error: "Failed to create audit log entry" }, { status: 500 });
  }
}
