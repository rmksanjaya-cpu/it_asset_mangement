import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';

const prisma = new PrismaClient();

const ENCRYPTION_KEY = '12345678901234567890123456789012';
function encrypt(text: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
}

async function main() {
  const getRelativeDate = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString();
  };

  const categories = [
    "Laptop",
    "Desktop",
    "Server",
    "Printer",
    "Switch",
    "Firewall",
    "Router",
    "CCTV",
    "UPS",
    "Monitor",
    "Mobile Device",
    "Software License",
    "Other"
  ];

  const categoryMap: Record<string, string> = {};

  for (const catName of categories) {
    const createdCat = await prisma.category.upsert({
      where: { name: catName },
      update: {},
      create: { name: catName }
    });
    categoryMap[catName] = createdCat.id;
  }

  const departments = [
    "IT",
    "Finance",
    "HR",
    "Operations",
    "Marketing",
    "Administration"
  ];

  const departmentMap: Record<string, string> = {};

  for (const deptName of departments) {
    const createdDept = await prisma.department.upsert({
      where: { name: deptName },
      update: {},
      create: { name: deptName }
    });
    departmentMap[deptName] = createdDept.id;
  }

  const suppliers = [
    { name: "Dell Technologies", contactPerson: "John Dell", email: "sales@dell.com", phone: "+1-800-555-0199" },
    { name: "Apple Inc.", contactPerson: "Tim Cook", email: "enterprise@apple.com", phone: "+1-800-555-0299" },
    { name: "Cisco Systems", contactPerson: "Chuck Robbins", email: "sales@cisco.com", phone: "+1-800-555-0399" },
    { name: "Salesforce", contactPerson: "Marc Benioff", email: "billing@salesforce.com", phone: "+1-800-555-0499" },
    { name: "Lenovo", contactPerson: "Yang Yuanqing", email: "sales@lenovo.com", phone: "+1-800-555-0599" }
  ];

  const supplierMap: Record<string, string> = {};

  for (const sup of suppliers) {
    const createdSup = await prisma.supplier.upsert({
      where: { name: sup.name },
      update: {},
      create: sup
    });
    supplierMap[sup.name] = createdSup.id;
  }

  const mockAssets = [
    {
      assetTag: "AST-2023-001",
      name: "MacBook Pro M3 Max",
      categoryId: categoryMap["Laptop"],
      departmentId: departmentMap["Engineering"] || departmentMap["Operations"],
      supplierId: supplierMap["Apple Inc."],
      purchaseDate: new Date("2023-11-15").toISOString(),
      purchaseCost: 3500,
      status: "Assigned",
      assignedEmployee: "Alice Smith",
      warrantyEnd: getRelativeDate(45),
    },
    {
      assetTag: "AST-2024-042",
      name: "Dell PowerEdge R750",
      categoryId: categoryMap["Server"],
      departmentId: departmentMap["IT"],
      supplierId: supplierMap["Dell Technologies"],
      purchaseDate: new Date("2024-02-10").toISOString(),
      purchaseCost: 12000,
      status: "Active",
      warrantyEnd: getRelativeDate(400),
    },
    {
      assetTag: "AST-2022-118",
      name: "Salesforce Enterprise License",
      categoryId: categoryMap["Software License"],
      departmentId: departmentMap["Operations"] || departmentMap["Administration"],
      supplierId: supplierMap["Salesforce"],
      purchaseDate: new Date("2022-06-01").toISOString(),
      purchaseCost: 45000,
      status: "Active",
      warrantyEnd: getRelativeDate(15),
    },
    {
      assetTag: "AST-2021-089",
      name: "Cisco Catalyst 9300",
      categoryId: categoryMap["Switch"],
      departmentId: departmentMap["IT"],
      supplierId: supplierMap["Cisco Systems"],
      purchaseDate: new Date("2021-09-20").toISOString(),
      purchaseCost: 8500,
      status: "Retired",
    },
    {
      assetTag: "AST-2026-002",
      name: "ThinkPad X1 Carbon",
      categoryId: categoryMap["Laptop"],
      departmentId: departmentMap["Operations"],
      supplierId: supplierMap["Lenovo"],
      purchaseDate: new Date("2026-01-05").toISOString(),
      purchaseCost: 2100,
      status: "Under Maintenance",
      assignedEmployee: "Bob Jones",
      warrantyEnd: getRelativeDate(700),
    },
  ];

  for (const asset of mockAssets) {
    const createdAsset = await prisma.asset.upsert({
      where: { assetTag: asset.assetTag },
      update: {},
      create: asset,
    });
    
    // Create an assignment history entry if there's an assigned employee
    if (createdAsset.assignedEmployee && createdAsset.status === "Assigned") {
      const existingAssignment = await prisma.assignment.findFirst({
        where: { assetId: createdAsset.id }
      });
      if (!existingAssignment) {
        await prisma.assignment.create({
          data: {
            assetId: createdAsset.id,
            action: "Assign",
            assignedTo: createdAsset.assignedEmployee,
            notes: "Initial assignment during system import",
            createdAt: new Date()
          }
        });
      }
    }
  }

  // Create Software Licenses
  const mockLicenses = [
    {
      product: "Microsoft 365 E5",
      version: "Cloud",
      licenseType: "Subscription",
      encryptedKey: encrypt("M365-XXXX-XXXX-XXXX"),
      seats: 50,
      purchaseDate: new Date("2023-01-01").toISOString(),
      expiryDate: getRelativeDate(200),
      renewalCost: 15000,
      supplierId: supplierMap["Microsoft"] || supplierMap["Dell Technologies"],
    },
    {
      product: "Adobe Creative Cloud",
      version: "2024",
      licenseType: "Subscription",
      encryptedKey: encrypt("ADOBE-9876-5432-1098"),
      seats: 10,
      purchaseDate: new Date("2024-01-15").toISOString(),
      expiryDate: getRelativeDate(45),
      renewalCost: 6000,
      supplierId: supplierMap["Apple Inc."],
    },
    {
      product: "Symantec Endpoint Protection",
      version: "14.3",
      licenseType: "Perpetual",
      encryptedKey: encrypt("SYM-1111-2222-3333"),
      seats: 100,
      purchaseDate: new Date("2021-05-20").toISOString(),
      expiryDate: null, // Perpetual
      supplierId: supplierMap["Cisco Systems"],
    }
  ];

  const createdLicenses = [];
  for (const lic of mockLicenses) {
    const created = await prisma.softwareLicense.create({
      data: lic
    });
    createdLicenses.push(created);
  }

  // Assign some licenses to assets
  const allAssets = await prisma.asset.findMany();
  if (allAssets.length > 0 && createdLicenses.length > 0) {
    // Assign M365 to first 2 assets
    await prisma.softwareLicense.update({
      where: { id: createdLicenses[0].id },
      data: {
        assets: {
          connect: [
            { id: allAssets[0].id },
            { id: allAssets[1]?.id || allAssets[0].id }
          ]
        }
      }
    });
    
    // Assign Adobe to asset 0
    await prisma.softwareLicense.update({
      where: { id: createdLicenses[1].id },
      data: {
        assets: {
          connect: [
            { id: allAssets[0].id }
          ]
        }
      }
    });
  }

  // Create Maintenance Records
  if (allAssets.length > 0) {
    const laptopAsset = allAssets.find(a => a.name.includes("MacBook")) || allAssets[0];
    const serverAsset = allAssets.find(a => a.name.includes("PowerEdge")) || allAssets[1] || allAssets[0];

    const mockMaintenance = [
      {
        assetId: laptopAsset.id,
        type: "Repair",
        serviceProvider: "External",
        supplierId: supplierMap["Apple Inc."],
        date: getRelativeDate(-120),
        cost: 35000,
        description: "Replaced faulty butterfly keyboard and trackpad under extended repair program.",
        spareParts: "Top Case with Keyboard, Trackpad",
        nextMaintenanceDate: null,
        technician: "Apple Genius Bar",
      },
      {
        assetId: serverAsset.id,
        type: "Upgrade",
        serviceProvider: "Internal",
        supplierId: null,
        date: getRelativeDate(-30),
        cost: 85000,
        description: "Installed additional 128GB ECC RAM and replaced failing RAID controller battery.",
        spareParts: "128GB DDR4 ECC RAM, RAID Battery BBU",
        nextMaintenanceDate: getRelativeDate(335), // Next year
        technician: "Kasun Rathnayaka",
      },
      {
        assetId: serverAsset.id,
        type: "Routine",
        serviceProvider: "External",
        supplierId: supplierMap["Dell Technologies"],
        date: getRelativeDate(-395), // Last year
        cost: 20000,
        description: "Annual server dust cleaning and thermal paste re-application.",
        spareParts: "Thermal Paste",
        nextMaintenanceDate: getRelativeDate(-30),
        technician: "Dell ProSupport",
      }
    ];

    for (const record of mockMaintenance) {
      await prisma.maintenanceRecord.create({
        data: record
      });
    }
  }

  console.log('Seeding complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
