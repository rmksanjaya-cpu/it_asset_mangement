import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function testAudit() {
  console.log("--- Testing Audit Log Verification ---");

  // Query audit logs
  const logs = await prisma.auditLog.findMany({
    orderBy: { date: "desc" },
    take: 10,
  });

  console.log(`Total Audit Logs found in DB: ${logs.length}`);
  for (const log of logs) {
    console.log(`[${log.date.toISOString()}] ${log.user} | ${log.module} | ${log.action} | ${log.entityName} | IP: ${log.ipAddress}`);
  }

  // Count by module
  const modules = await prisma.auditLog.groupBy({
    by: ["module"],
    _count: { module: true },
  });
  console.log("\nAudit Logs by Module:", modules);
}

testAudit()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
