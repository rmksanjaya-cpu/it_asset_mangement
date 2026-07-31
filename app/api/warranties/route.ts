import { NextResponse } from "next/server";
import { PrismaClient, Asset } from "@prisma/client";

const prisma = new PrismaClient();

export type WarrantyStatus = "ACTIVE" | "EXPIRING_30" | "EXPIRING_60" | "EXPIRED" | "NO_WARRANTY";

export type AssetWithWarrantyStatus = Asset & {
  warrantyStatus: WarrantyStatus;
  daysRemaining: number | null;
  supplierName: string | null;
};

export async function GET() {
  try {
    const assets = await prisma.asset.findMany({
      where: {
        isArchived: false,
      },
      include: {
        supplier: true,
      },
      orderBy: {
        warrantyEnd: "asc",
      },
    });

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const processedAssets: AssetWithWarrantyStatus[] = assets.map((asset) => {
      let status: WarrantyStatus = "NO_WARRANTY";
      let daysRemaining: number | null = null;

      if (asset.warrantyEnd) {
        const warrantyDate = new Date(asset.warrantyEnd);
        const timeDiff = warrantyDate.getTime() - today.getTime();
        daysRemaining = Math.ceil(timeDiff / (1000 * 3600 * 24));

        if (daysRemaining < 0) {
          status = "EXPIRED";
        } else if (daysRemaining <= 30) {
          status = "EXPIRING_30";
        } else if (daysRemaining <= 60) {
          status = "EXPIRING_60";
        } else {
          status = "ACTIVE";
        }
      }

      // We strip out the full supplier object to keep payload small, just keep name
      const { supplier, ...rest } = asset as any;
      
      return {
        ...rest,
        supplierName: supplier?.name || null,
        warrantyStatus: status,
        daysRemaining,
      };
    });

    return NextResponse.json(processedAssets);
  } catch (error: any) {
    console.error("GET Warranties error:", error);
    return NextResponse.json({ error: "Failed to fetch warranty data" }, { status: 500 });
  }
}
