import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { syncSystemNotifications } from "../../../lib/notifications";

export async function GET(request: NextRequest) {
  try {
    // Run automated synchronization on fetch
    await syncSystemNotifications();

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const unreadOnly = searchParams.get("unreadOnly") === "true";
    const limit = parseInt(searchParams.get("limit") || "100", 10);

    const where: any = {};

    if (unreadOnly) {
      where.isRead = false;
    }

    if (type && type !== "ALL") {
      if (type === "EXPIRIES") {
        where.type = { in: ["WARRANTY_EXPIRY", "LICENSE_EXPIRY"] };
      } else if (type === "CUSTODY") {
        where.type = { in: ["ASSET_ASSIGNED", "ASSET_RETURNED", "ASSET_TRANSFERRED", "ASSET_DISPOSED"] };
      } else {
        where.type = type;
      }
    }

    const notifications = await prisma.appNotification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    const unreadCount = await prisma.appNotification.count({
      where: { isRead: false },
    });

    const totalCount = await prisma.appNotification.count();

    // Category counts for tab badges
    const warrantyCount = await prisma.appNotification.count({
      where: { type: "WARRANTY_EXPIRY", isRead: false },
    });

    const licenseCount = await prisma.appNotification.count({
      where: { type: "LICENSE_EXPIRY", isRead: false },
    });

    const maintenanceCount = await prisma.appNotification.count({
      where: { type: "MAINTENANCE_DUE", isRead: false },
    });

    const custodyCount = await prisma.appNotification.count({
      where: {
        type: { in: ["ASSET_ASSIGNED", "ASSET_RETURNED", "ASSET_TRANSFERRED", "ASSET_DISPOSED"] },
        isRead: false,
      },
    });

    return NextResponse.json({
      notifications,
      unreadCount,
      totalCount,
      categoryCounts: {
        warranties: warrantyCount,
        licenses: licenseCount,
        maintenance: maintenanceCount,
        custody: custodyCount,
      },
    });
  } catch (error: any) {
    console.error("GET /api/notifications error:", error);
    return NextResponse.json({ error: "Failed to fetch notifications" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, markAllRead, isRead = true } = body;

    if (markAllRead) {
      await prisma.appNotification.updateMany({
        where: { isRead: false },
        data: { isRead: true },
      });
      return NextResponse.json({ success: true, message: "All notifications marked as read" });
    }

    if (!id) {
      return NextResponse.json({ error: "Notification ID is required" }, { status: 400 });
    }

    const updated = await prisma.appNotification.update({
      where: { id },
      data: { isRead },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    console.error("PATCH /api/notifications error:", error);
    return NextResponse.json({ error: "Failed to update notification" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const clearRead = searchParams.get("clearRead") === "true";

    if (clearRead) {
      const deleted = await prisma.appNotification.deleteMany({
        where: { isRead: true },
      });
      return NextResponse.json({ success: true, count: deleted.count });
    }

    if (!id) {
      return NextResponse.json({ error: "Notification ID is required" }, { status: 400 });
    }

    await prisma.appNotification.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Notification deleted" });
  } catch (error: any) {
    console.error("DELETE /api/notifications error:", error);
    return NextResponse.json({ error: "Failed to delete notification" }, { status: 500 });
  }
}
