import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { decrypt } from "../../../../../lib/encryption";

const prisma = new PrismaClient();

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const license = await prisma.softwareLicense.findUnique({
      where: { id },
      select: { encryptedKey: true }
    });

    if (!license) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const decryptedKey = decrypt(license.encryptedKey);
    return NextResponse.json({ key: decryptedKey });
  } catch (error: any) {
    console.error("POST Reveal License error:", error);
    return NextResponse.json({ error: "Failed to reveal key" }, { status: 500 });
  }
}
