import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { REPORT_DEFINITIONS, ReportType, ReportSummaryMetric } from "../../../../lib/reports/reportDefinitions";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ type: string }> }
) {
  try {
    const { type } = await context.params;
    const reportType = type as ReportType;

    const reportDef = REPORT_DEFINITIONS[reportType];
    if (!reportDef) {
      return NextResponse.json({ error: `Invalid report type: ${type}` }, { status: 400 });
    }

    const { searchParams } = new URL(request.url);
    const startDateParam = searchParams.get("startDate");
    const endDateParam = searchParams.get("endDate");
    const departmentId = searchParams.get("departmentId");
    const supplierId = searchParams.get("supplierId");

    let rows: any[] = [];
    let summaryMetrics: ReportSummaryMetric[] = [];

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    switch (reportType) {
      case "asset-register": {
        const where: any = { isArchived: false };
        if (departmentId) where.departmentId = departmentId;
        if (supplierId) where.supplierId = supplierId;

        const assets = await prisma.asset.findMany({
          where,
          include: { category: true, department: true, supplier: true },
          orderBy: { assetTag: "asc" },
        });

        const totalValue = assets.reduce((sum, a) => sum + (a.purchaseCost || 0), 0);
        const assignedCount = assets.filter((a) => a.status === "Assigned").length;
        const availableCount = assets.filter((a) => a.status === "Available").length;

        summaryMetrics = [
          { label: "Total Assets", value: assets.length },
          { label: "Total Asset Value", value: `$${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
          { label: "Assigned Assets", value: assignedCount },
          { label: "In Stock / Available", value: availableCount },
        ];

        rows = assets.map((a) => ({
          id: a.id,
          assetTag: a.assetTag,
          name: a.name,
          category: a.category?.name || "Uncategorized",
          brandModel: `${a.brand || ""}${a.brand && a.model ? " " : ""}${a.model || ""}`.trim() || "-",
          serialNumber: a.serialNumber || "-",
          department: a.department?.name || "-",
          assignedEmployee: a.assignedEmployee || "Unassigned",
          status: a.status,
          condition: a.condition || "-",
          purchaseCost: a.purchaseCost || 0,
        }));
        break;
      }

      case "department-assets": {
        const where: any = { isArchived: false };
        if (departmentId) where.departmentId = departmentId;

        const assets = await prisma.asset.findMany({
          where,
          include: { department: true, category: true },
          orderBy: [{ department: { name: "asc" } }, { assetTag: "asc" }],
        });

        const totalValue = assets.reduce((sum, a) => sum + (a.purchaseCost || 0), 0);
        const departmentsSet = new Set(assets.map((a) => a.department?.name || "Unassigned"));

        summaryMetrics = [
          { label: "Total Allocated Assets", value: assets.length },
          { label: "Departments Represented", value: departmentsSet.size },
          { label: "Total Book Value", value: `$${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
        ];

        rows = assets.map((a) => ({
          id: a.id,
          department: a.department?.name || "Unassigned",
          assetTag: a.assetTag,
          name: a.name,
          category: a.category?.name || "-",
          assignedEmployee: a.assignedEmployee || "-",
          location: a.officeLocation || "-",
          status: a.status,
          purchaseCost: a.purchaseCost || 0,
        }));
        break;
      }

      case "employee-assets": {
        const where: any = { isArchived: false, assignedEmployee: { not: null } };
        if (departmentId) where.departmentId = departmentId;

        const assets = await prisma.asset.findMany({
          where,
          include: { department: true, category: true },
          orderBy: [{ assignedEmployee: "asc" }, { assetTag: "asc" }],
        });

        const totalValue = assets.reduce((sum, a) => sum + (a.purchaseCost || 0), 0);
        const employeesSet = new Set(assets.map((a) => a.assignedEmployee));

        summaryMetrics = [
          { label: "Assigned Assets", value: assets.length },
          { label: "Active Custodians", value: employeesSet.size },
          { label: "Total Custody Value", value: `$${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
        ];

        rows = assets.map((a) => ({
          id: a.id,
          assignedEmployee: a.assignedEmployee || "-",
          department: a.department?.name || "-",
          assetTag: a.assetTag,
          name: a.name,
          brandModel: `${a.brand || ""} ${a.model || ""}`.trim() || "-",
          serialNumber: a.serialNumber || "-",
          condition: a.condition || "Good",
          purchaseCost: a.purchaseCost || 0,
        }));
        break;
      }

      case "warranty-report": {
        const where: any = { isArchived: false, warrantyEnd: { not: null } };
        if (supplierId) where.supplierId = supplierId;

        const assets = await prisma.asset.findMany({
          where,
          include: { supplier: true },
          orderBy: { warrantyEnd: "asc" },
        });

        let activeCount = 0;
        let expiringSoonCount = 0;
        let expiredCount = 0;
        let totalValue = 0;

        rows = assets.map((a) => {
          totalValue += a.purchaseCost || 0;
          const wEnd = new Date(a.warrantyEnd!);
          const diffDays = Math.ceil((wEnd.getTime() - today.getTime()) / (1000 * 3600 * 24));
          let warrantyStatus = "Active";

          if (diffDays < 0) {
            warrantyStatus = "Expired";
            expiredCount++;
          } else if (diffDays <= 30) {
            warrantyStatus = "Expiring Soon (30d)";
            expiringSoonCount++;
          } else {
            activeCount++;
          }

          return {
            id: a.id,
            assetTag: a.assetTag,
            name: a.name,
            supplier: a.supplier?.name || "Direct / OEM",
            warrantyStart: a.warrantyStart ? new Date(a.warrantyStart).toISOString().split("T")[0] : "-",
            warrantyEnd: a.warrantyEnd ? new Date(a.warrantyEnd).toISOString().split("T")[0] : "-",
            warrantyStatus,
            daysRemaining: diffDays,
            purchaseCost: a.purchaseCost || 0,
          };
        });

        summaryMetrics = [
          { label: "Total Warranties Tracked", value: assets.length },
          { label: "Active Coverage", value: activeCount },
          { label: "Expiring (30 Days)", value: expiringSoonCount },
          { label: "Expired", value: expiredCount },
          { label: "Warranted Asset Value", value: `$${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
        ];
        break;
      }

      case "maintenance-report": {
        const where: any = {};
        if (startDateParam || endDateParam) {
          where.date = {};
          if (startDateParam) where.date.gte = new Date(startDateParam);
          if (endDateParam) where.date.lte = new Date(endDateParam);
        }
        if (supplierId) where.supplierId = supplierId;

        const records = await prisma.maintenanceRecord.findMany({
          where,
          include: { asset: true, supplier: true },
          orderBy: { date: "desc" },
        });

        const totalCost = records.reduce((sum, r) => sum + (r.cost || 0), 0);
        const upcomingCount = records.filter(
          (r) => r.nextMaintenanceDate && new Date(r.nextMaintenanceDate) >= today
        ).length;

        summaryMetrics = [
          { label: "Total Service Events", value: records.length },
          { label: "Total Maintenance Spend", value: `$${totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
          { label: "Upcoming Scheduled", value: upcomingCount },
        ];

        rows = records.map((r) => ({
          id: r.id,
          date: new Date(r.date).toISOString().split("T")[0],
          assetTag: r.asset?.assetTag || "-",
          assetName: r.asset?.name || "-",
          type: r.type,
          serviceProvider: r.supplier?.name || r.serviceProvider || "-",
          technician: r.technician || "-",
          cost: r.cost || 0,
          nextDate: r.nextMaintenanceDate ? new Date(r.nextMaintenanceDate).toISOString().split("T")[0] : "-",
          description: r.description || "-",
        }));
        break;
      }

      case "purchase-report": {
        const where: any = { isArchived: false };
        if (startDateParam || endDateParam) {
          where.purchaseDate = {};
          if (startDateParam) where.purchaseDate.gte = new Date(startDateParam);
          if (endDateParam) where.purchaseDate.lte = new Date(endDateParam);
        }
        if (departmentId) where.departmentId = departmentId;
        if (supplierId) where.supplierId = supplierId;

        const assets = await prisma.asset.findMany({
          where,
          include: { category: true, supplier: true, department: true },
          orderBy: { purchaseDate: "desc" },
        });

        const totalSpend = assets.reduce((sum, a) => sum + (a.purchaseCost || 0), 0);
        const avgCost = assets.length > 0 ? totalSpend / assets.length : 0;

        summaryMetrics = [
          { label: "Purchased Assets", value: assets.length },
          { label: "Total CapEx Spend", value: `$${totalSpend.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
          { label: "Average Unit Cost", value: `$${avgCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
        ];

        rows = assets.map((a) => ({
          id: a.id,
          purchaseDate: a.purchaseDate ? new Date(a.purchaseDate).toISOString().split("T")[0] : "-",
          assetTag: a.assetTag,
          name: a.name,
          category: a.category?.name || "-",
          supplier: a.supplier?.name || "-",
          department: a.department?.name || "-",
          purchaseCost: a.purchaseCost || 0,
          status: a.status,
        }));
        break;
      }

      case "supplier-report": {
        const suppliers = await prisma.supplier.findMany({
          include: {
            assets: { where: { isArchived: false } },
            maintenanceRecords: true,
          },
          orderBy: { name: "asc" },
        });

        let totalAssetsSupplied = 0;
        let totalSpend = 0;
        let totalServices = 0;

        rows = suppliers.map((s) => {
          const supplierSpend = s.assets.reduce((sum, a) => sum + (a.purchaseCost || 0), 0);
          totalAssetsSupplied += s.assets.length;
          totalSpend += supplierSpend;
          totalServices += s.maintenanceRecords.length;

          return {
            id: s.id,
            name: s.name,
            contactPerson: s.contactPerson || "-",
            email: s.email || "-",
            phone: s.phone || "-",
            assetCount: s.assets.length,
            totalProcurement: supplierSpend,
            maintenanceCount: s.maintenanceRecords.length,
          };
        });

        summaryMetrics = [
          { label: "Registered Suppliers", value: suppliers.length },
          { label: "Total Assets Supplied", value: totalAssetsSupplied },
          { label: "Total Procurement Spend", value: `$${totalSpend.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
          { label: "Total Maintenance Services", value: totalServices },
        ];
        break;
      }

      case "software-license-report": {
        const licenses = await prisma.softwareLicense.findMany({
          include: { supplier: true, assets: true },
          orderBy: { product: "asc" },
        });

        let totalSeats = 0;
        let totalAllocated = 0;
        let totalCost = 0;

        rows = licenses.map((l) => {
          const allocated = l.assets ? l.assets.length : 0;
          totalSeats += l.seats;
          totalAllocated += allocated;
          totalCost += l.renewalCost || 0;

          return {
            id: l.id,
            product: l.product,
            version: l.version || "-",
            licenseType: l.licenseType,
            totalSeats: l.seats,
            allocatedSeats: allocated,
            availableSeats: Math.max(0, l.seats - allocated),
            cost: l.renewalCost || 0,
            expiryDate: l.expiryDate ? new Date(l.expiryDate).toISOString().split("T")[0] : "Perpetual",
            supplier: l.supplier?.name || "-",
          };
        });

        summaryMetrics = [
          { label: "Software Products", value: licenses.length },
          { label: "Total Seats", value: totalSeats },
          { label: "Assigned Seats", value: totalAllocated },
          { label: "Annual License Cost", value: `$${totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
        ];
        break;
      }

      case "disposal-report": {
        const where: any = {};
        if (startDateParam || endDateParam) {
          where.disposalDate = {};
          if (startDateParam) where.disposalDate.gte = new Date(startDateParam);
          if (endDateParam) where.disposalDate.lte = new Date(endDateParam);
        }

        const disposals = await prisma.assetDisposal.findMany({
          where,
          include: { asset: { include: { category: true } } },
          orderBy: { disposalDate: "desc" },
        });

        const totalRecovered = disposals.reduce((sum, d) => sum + (d.disposalValue || 0), 0);
        const soldCount = disposals.filter((d) => d.disposalType === "Sold").length;
        const scrappedCount = disposals.filter((d) => ["Damaged", "Lost", "Stolen", "Recycled"].includes(d.disposalType)).length;

        summaryMetrics = [
          { label: "Decommissioned Assets", value: disposals.length },
          { label: "Total Value Recovered", value: `$${totalRecovered.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
          { label: "Sold Units", value: soldCount },
          { label: "Scrapped / Written Off", value: scrappedCount },
        ];

        rows = disposals.map((d) => ({
          id: d.id,
          disposalDate: new Date(d.disposalDate).toISOString().split("T")[0],
          assetTag: d.asset?.assetTag || "-",
          name: d.asset?.name || "-",
          category: d.asset?.category?.name || "-",
          disposalType: d.disposalType,
          disposalValue: d.disposalValue || 0,
          approvedBy: d.approvedBy || "-",
          reason: d.disposalReason || "-",
        }));
        break;
      }

      case "audit-log": {
        const where: any = {};
        if (startDateParam || endDateParam) {
          where.date = {};
          if (startDateParam) where.date.gte = new Date(startDateParam);
          if (endDateParam) {
            const end = new Date(endDateParam);
            end.setHours(23, 59, 59, 999);
            where.date.lte = end;
          }
        }

        const logs = await prisma.auditLog.findMany({
          where,
          orderBy: { date: "desc" },
          take: 500,
        });

        const distinctUsers = new Set(logs.map((l) => l.user)).size;
        const creates = logs.filter((l) => l.action === "CREATE").length;
        const updates = logs.filter((l) => l.action === "UPDATE").length;
        const criticals = logs.filter((l) => ["DELETE", "DISPOSE", "ARCHIVE"].includes(l.action)).length;

        summaryMetrics = [
          { label: "Total Audit Events", value: logs.length },
          { label: "Active Users", value: distinctUsers },
          { label: "Creations & Updates", value: creates + updates },
          { label: "Deletions / Disposals", value: criticals },
        ];

        rows = logs.map((l) => ({
          id: l.id,
          timestamp: new Date(l.date).toLocaleString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
          user: l.user,
          module: l.module,
          action: l.action,
          entityName: l.entityName || l.entityId || "-",
          ipAddress: l.ipAddress || "-",
          details: l.details || "-",
        }));
        break;
      }
    }

    return NextResponse.json({
      type: reportType,
      title: reportDef.title,
      description: reportDef.description,
      category: reportDef.category,
      generatedAt: new Date().toISOString(),
      summaryMetrics,
      columns: reportDef.columns,
      rows,
      count: rows.length,
    });
  } catch (error: any) {
    console.error("GET /api/reports/[type] error:", error);
    return NextResponse.json({ error: "Failed to generate report data" }, { status: 500 });
  }
}
