import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { checkRateLimit, RATE_LIMIT_TIERS } from "@/lib/security/rateLimiter";
import { validateUploadedFile } from "@/lib/security/fileValidation";
import { extractClientIp } from "@/lib/audit";

export async function POST(request: NextRequest) {
  const clientIp = extractClientIp(request);

  // Apply Rate Limiting on Uploads (15 uploads / min)
  const rateCheck = checkRateLimit(`upload_${clientIp}`, RATE_LIMIT_TIERS.UPLOAD);
  if (!rateCheck.success) {
    return NextResponse.json(
      {
        success: false,
        error: `Upload rate limit exceeded. Please wait ${rateCheck.retryAfterSeconds} seconds before trying again.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateCheck.retryAfterSeconds || 60) },
      }
    );
  }

  try {
    const data = await request.formData();
    const file: File | null = data.get("file") as unknown as File;

    if (!file) {
      return NextResponse.json({ success: false, error: "No file provided in form-data payload." }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Deep File Validation (MIME, Extension, Magic Bytes signature, Size limit)
    const validation = validateUploadedFile(file, buffer);
    if (!validation.valid || !validation.sanitizedFilename) {
      return NextResponse.json(
        {
          success: false,
          error: validation.error || "File security validation failed.",
        },
        { status: 400 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public/uploads");
    await mkdir(uploadDir, { recursive: true });

    const filePath = path.join(uploadDir, validation.sanitizedFilename);
    await writeFile(filePath, buffer);

    const fileUrl = `/uploads/${validation.sanitizedFilename}`;

    return NextResponse.json({
      success: true,
      url: fileUrl,
      filename: validation.sanitizedFilename,
      size: buffer.length,
      mime: validation.detectedMime,
    });
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { success: false, error: "File upload failed due to internal processing error." },
      { status: 500 }
    );
  }
}
