import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const USERS_TO_SEED = [
  {
    email: "admin@itam.local",
    name: "Enterprise Admin",
    role: "ADMIN",
    department: "IT Infrastructure",
  },
  {
    email: "manager@itam.local",
    name: "IT Operations Manager",
    role: "MANAGER",
    department: "IT Operations",
  },
  {
    email: "operator@itam.local",
    name: "Support Technician",
    role: "OPERATOR",
    department: "Technical Support",
  },
  {
    email: "auditor@itam.local",
    name: "Compliance Auditor",
    role: "AUDITOR",
    department: "Governance & Compliance",
  },
  {
    email: "viewer@itam.local",
    name: "Guest Viewer",
    role: "READONLY",
    department: "General Staff",
  },
];

async function seed() {
  console.log("🌱 Seeding Enterprise ITAM users...");
  const passwordHash = await bcrypt.hash("SecurePassword123!", 12);

  for (const user of USERS_TO_SEED) {
    const existing = await (prisma as any).user.findUnique({
      where: { email: user.email },
    });

    if (!existing) {
      await (prisma as any).user.create({
        data: {
          email: user.email,
          name: user.name,
          passwordHash,
          role: user.role,
          department: user.department,
          isActive: true,
          isDeleted: false,
        },
      });
      console.log(`✅ Created user: ${user.email} [${user.role}]`);
    } else {
      console.log(`ℹ️ User already exists: ${user.email}`);
    }
  }

  console.log("🎉 User seeding complete!");
}

seed()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
