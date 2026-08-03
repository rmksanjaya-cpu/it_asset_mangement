import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding sample audit log records...");

  const existingLogsCount = await prisma.auditLog.count();
  if (existingLogsCount > 10) {
    console.log(`Already have ${existingLogsCount} audit logs. Skipping seeding.`);
    return;
  }

  const assets = await prisma.asset.findMany({ take: 10 });
  const transfers = await prisma.assetTransfer.findMany({ take: 5, include: { asset: true, fromDepartment: true, toDepartment: true } });
  const disposals = await prisma.assetDisposal.findMany({ take: 5, include: { asset: true } });

  const sampleEvents = [
    {
      user: "Sarah Jenkins (IT Director)",
      module: "Security",
      action: "UPDATE",
      entityId: "sec-policy-01",
      entityName: "Enterprise Password & Encryption Policy",
      details: "Updated RSA/AES key rotation intervals to 90 days across ITAM infrastructure",
      ipAddress: "192.168.1.104",
      previousValue: JSON.stringify({ keyRotationDays: 180, tlsVersion: "1.2" }),
      newValue: JSON.stringify({ keyRotationDays: 90, tlsVersion: "1.3", mfaEnforced: true }),
      date: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    },
    {
      user: "Michael Scott (Operations Admin)",
      module: "Departments",
      action: "CREATE",
      entityId: "dept-sc-01",
      entityName: "Scranton Regional Branch",
      details: "Created new branch office department and assigned cost-center code",
      ipAddress: "10.0.4.12",
      previousValue: null,
      newValue: JSON.stringify({ name: "Scranton Regional Branch", costCenter: "CC-9042", floor: "2nd Floor Suite 400" }),
      date: new Date(Date.now() - 1000 * 60 * 60 * 14), // 14 hours ago
    },
  ];

  for (const a of assets) {
    sampleEvents.push({
      user: "System Onboarding / Admin",
      module: "Assets",
      action: "CREATE",
      entityId: a.id,
      entityName: `${a.name} (${a.assetTag})`,
      details: `Provisioned asset ${a.name} (${a.brand} ${a.model || ""}) into inventory`,
      ipAddress: "192.168.1.45",
      previousValue: null,
      newValue: JSON.stringify({
        assetTag: a.assetTag,
        name: a.name,
        category: a.categoryId || "Hardware",
        status: a.status,
        purchaseCost: a.purchaseCost,
        serialNumber: a.serialNumber,
      }),
      date: a.purchaseDate ? new Date(a.purchaseDate) : new Date(Date.now() - 1000 * 60 * 60 * 48),
    });
  }

  for (const t of transfers) {
    sampleEvents.push({
      user: t.approvedBy || "Department Head",
      module: "Transfers",
      action: "TRANSFER",
      entityId: t.id,
      entityName: `${t.asset?.name || "Asset"} (${t.asset?.assetTag || ""})`,
      details: `Transferred asset from ${t.fromDepartment?.name || "Previous Dept"} to ${t.toDepartment?.name || "Destination Dept"} (Reason: ${t.reason})`,
      ipAddress: "10.0.12.88",
      previousValue: JSON.stringify({ department: t.fromDepartment?.name, custodian: t.fromEmployee }),
      newValue: JSON.stringify({ department: t.toDepartment?.name, custodian: t.toEmployee, transferDate: t.transferDate }),
      date: new Date(t.transferDate),
    });
  }

  for (const d of disposals) {
    sampleEvents.push({
      user: d.approvedBy || "Compliance Officer",
      module: "Disposals",
      action: "DISPOSE",
      entityId: d.id,
      entityName: `${d.asset?.name || "Asset"} (${d.asset?.assetTag || ""})`,
      details: `Decommissioned asset via ${d.disposalType} (Proceeds: $${d.disposalValue || 0}, Reason: ${d.disposalReason})`,
      ipAddress: "172.16.0.5",
      previousValue: JSON.stringify({ status: "Active", assignedEmployee: null }),
      newValue: JSON.stringify({ status: "Disposed", disposalType: d.disposalType, value: d.disposalValue, approvedBy: d.approvedBy }),
      date: new Date(d.disposalDate),
    });
  }

  for (const evt of sampleEvents) {
    await prisma.auditLog.create({
      data: evt,
    });
  }

  console.log(`Successfully seeded ${sampleEvents.length} audit log entries.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
