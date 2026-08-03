import { prisma } from "./prisma";

export type NotificationType =
  | "WARRANTY_EXPIRY"
  | "LICENSE_EXPIRY"
  | "MAINTENANCE_DUE"
  | "ASSET_ASSIGNED"
  | "ASSET_RETURNED"
  | "ASSET_TRANSFERRED"
  | "ASSET_DISPOSED";

export type NotificationSeverity = "info" | "warning" | "danger" | "success";

interface CreateNotificationInput {
  type: NotificationType;
  title: string;
  message: string;
  severity: NotificationSeverity;
  link?: string | null;
  entityType?: string | null;
  entityId?: string | null;
  dedupeKey?: string | null;
}

export async function createNotification(data: CreateNotificationInput) {
  try {
    if (data.dedupeKey) {
      const existing = await prisma.appNotification.findUnique({
        where: { dedupeKey: data.dedupeKey },
      });
      if (existing) {
        return existing;
      }
    }

    return await prisma.appNotification.create({
      data: {
        type: data.type,
        title: data.title,
        message: data.message,
        severity: data.severity,
        link: data.link || null,
        entityType: data.entityType || null,
        entityId: data.entityId || null,
        dedupeKey: data.dedupeKey || null,
      },
    });
  } catch (error) {
    console.error("Error creating notification:", error);
    return null;
  }
}

/**
 * Scans assets, licenses, maintenance records, and assignments to synchronize
 * time-sensitive alert notifications (Warranties, Licenses, Maintenance schedules, Custody).
 */
export async function syncSystemNotifications() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  try {
    // 1. Check Hardware Warranties
    const assetsWithWarranty = await prisma.asset.findMany({
      where: {
        isArchived: false,
        warrantyEnd: { not: null },
      },
      select: {
        id: true,
        name: true,
        assetTag: true,
        warrantyEnd: true,
      },
    });

    for (const asset of assetsWithWarranty) {
      if (!asset.warrantyEnd) continue;
      const wDate = new Date(asset.warrantyEnd);
      const diffDays = Math.ceil((wDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
      const formattedDate = wDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

      if (diffDays < 0) {
        await createNotification({
          type: "WARRANTY_EXPIRY",
          title: `Warranty Expired: ${asset.name}`,
          message: `Hardware warranty for ${asset.name} (${asset.assetTag}) expired on ${formattedDate}.`,
          severity: "danger",
          link: `/assets/${asset.id}`,
          entityType: "Asset",
          entityId: asset.id,
          dedupeKey: `WARRANTY_EXPIRED_${asset.id}_${wDate.getFullYear()}_${wDate.getMonth()}`,
        });
      } else if (diffDays <= 30) {
        await createNotification({
          type: "WARRANTY_EXPIRY",
          title: `Warranty Expiring Soon: ${asset.name}`,
          message: `Hardware warranty for ${asset.name} (${asset.assetTag}) expires in ${diffDays} day${diffDays === 1 ? "" : "s"} on ${formattedDate}.`,
          severity: "warning",
          link: `/assets/${asset.id}`,
          entityType: "Asset",
          entityId: asset.id,
          dedupeKey: `WARRANTY_EXPIRING_${asset.id}_${wDate.getFullYear()}_${wDate.getMonth()}`,
        });
      }
    }

    // 2. Check Software Licenses Expiry
    const licenses = await prisma.softwareLicense.findMany({
      where: {
        expiryDate: { not: null },
      },
      select: {
        id: true,
        product: true,
        version: true,
        expiryDate: true,
      },
    });

    for (const lic of licenses) {
      if (!lic.expiryDate) continue;
      const expDate = new Date(lic.expiryDate);
      const diffDays = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
      const formattedDate = expDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
      const licLabel = `${lic.product}${lic.version ? ` (${lic.version})` : ""}`;

      if (diffDays < 0) {
        await createNotification({
          type: "LICENSE_EXPIRY",
          title: `License Expired: ${licLabel}`,
          message: `Software license for ${licLabel} expired on ${formattedDate}. Renewal required.`,
          severity: "danger",
          link: `/licenses/${lic.id}`,
          entityType: "SoftwareLicense",
          entityId: lic.id,
          dedupeKey: `LICENSE_EXPIRED_${lic.id}_${expDate.getFullYear()}_${expDate.getMonth()}`,
        });
      } else if (diffDays <= 30) {
        await createNotification({
          type: "LICENSE_EXPIRY",
          title: `License Expiring Soon: ${licLabel}`,
          message: `Software license for ${licLabel} expires in ${diffDays} day${diffDays === 1 ? "" : "s"} on ${formattedDate}.`,
          severity: "warning",
          link: `/licenses/${lic.id}`,
          entityType: "SoftwareLicense",
          entityId: lic.id,
          dedupeKey: `LICENSE_EXPIRING_${lic.id}_${expDate.getFullYear()}_${expDate.getMonth()}`,
        });
      }
    }

    // 3. Check Scheduled Maintenance Due Dates
    const upcomingMaintenance = await prisma.maintenanceRecord.findMany({
      where: {
        nextMaintenanceDate: { not: null },
      },
      include: {
        asset: {
          select: { id: true, name: true, assetTag: true },
        },
      },
    });

    for (const rec of upcomingMaintenance) {
      if (!rec.nextMaintenanceDate || !rec.asset) continue;
      const mDate = new Date(rec.nextMaintenanceDate);
      const diffDays = Math.ceil((mDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
      const formattedDate = mDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

      if (diffDays < 0) {
        await createNotification({
          type: "MAINTENANCE_DUE",
          title: `Maintenance Overdue: ${rec.asset.name}`,
          message: `Scheduled maintenance for ${rec.asset.name} (${rec.asset.assetTag}) was due on ${formattedDate}.`,
          severity: "danger",
          link: `/maintenance`,
          entityType: "MaintenanceRecord",
          entityId: rec.id,
          dedupeKey: `MAINT_OVERDUE_${rec.id}_${mDate.toISOString().split("T")[0]}`,
        });
      } else if (diffDays <= 14) {
        await createNotification({
          type: "MAINTENANCE_DUE",
          title: `Maintenance Due Soon: ${rec.asset.name}`,
          message: `Scheduled maintenance for ${rec.asset.name} (${rec.asset.assetTag}) is due in ${diffDays} day${diffDays === 1 ? "" : "s"} on ${formattedDate}.`,
          severity: "warning",
          link: `/maintenance`,
          entityType: "MaintenanceRecord",
          entityId: rec.id,
          dedupeKey: `MAINT_DUE_${rec.id}_${mDate.toISOString().split("T")[0]}`,
        });
      }
    }

    // 4. Seed initial notifications for recent assignment/return activities if missing
    const recentAssignments = await prisma.assignment.findMany({
      take: 20,
      orderBy: { createdAt: "desc" },
      include: {
        asset: {
          select: { id: true, name: true, assetTag: true },
        },
      },
    });

    for (const asgn of recentAssignments) {
      if (!asgn.asset) continue;
      if (asgn.action === "Assign") {
        await createNotification({
          type: "ASSET_ASSIGNED",
          title: `Asset Assigned: ${asgn.asset.name}`,
          message: `${asgn.asset.name} (${asgn.asset.assetTag}) was assigned to ${asgn.assignedTo || "Employee"}.`,
          severity: "info",
          link: `/assets/${asgn.asset.id}`,
          entityType: "Assignment",
          entityId: asgn.id,
          dedupeKey: `ASSIGN_${asgn.id}`,
        });
      } else if (asgn.action === "Return") {
        await createNotification({
          type: "ASSET_RETURNED",
          title: `Asset Returned: ${asgn.asset.name}`,
          message: `${asgn.asset.name} (${asgn.asset.assetTag}) was returned to inventory pool.`,
          severity: "info",
          link: `/assets/${asgn.asset.id}`,
          entityType: "Assignment",
          entityId: asgn.id,
          dedupeKey: `RETURN_${asgn.id}`,
        });
      }
    }
  } catch (err) {
    console.error("Failed to synchronize system notifications:", err);
  }
}
