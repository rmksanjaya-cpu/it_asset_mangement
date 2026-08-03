import crypto from "crypto";
import path from "path";
import { env } from "../env";

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  sanitizedFilename?: string;
  detectedMime?: string;
}

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/csv",
  "text/plain",
]);

const ALLOWED_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".pdf",
  ".xlsx",
  ".csv",
  ".txt",
]);

/**
 * Checks magic byte signatures for binary formats to prevent extension spoofing.
 */
function verifyMagicBytes(buffer: Buffer, mime: string, ext: string): boolean {
  if (buffer.length < 4) return false;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return [".jpg", ".jpeg"].includes(ext) || mime.startsWith("image/jpeg");
  }

  // PNG: 89 50 4E 47 (0x89 'P' 'N' 'G')
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return ext === ".png" || mime === "image/png";
  }

  // WebP: 'RIFF' .... 'WEBP'
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return ext === ".webp" || mime === "image/webp";
  }

  // PDF: %PDF- (0x25 0x50 0x44 0x46)
  if (buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46) {
    return ext === ".pdf" || mime === "application/pdf";
  }

  // XLSX / Zip: PK\x03\x04 (0x50 0x4B 0x03 0x04)
  if (buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04) {
    return ext === ".xlsx" || mime.includes("spreadsheetml");
  }

  // Plaintext / CSV
  if (ext === ".csv" || ext === ".txt" || mime === "text/csv" || mime === "text/plain") {
    // Ensure no binary null bytes (prevents embedded executable files)
    const preview = buffer.subarray(0, Math.min(buffer.length, 1024));
    return !preview.includes(0x00);
  }

  return false;
}

/**
 * Validates file size, extension, MIME type, and magic bytes.
 */
export function validateUploadedFile(
  file: File,
  buffer: Buffer
): FileValidationResult {
  const maxBytes = env.MAX_UPLOAD_SIZE_MB * 1024 * 1024;
  if (file.size > maxBytes || buffer.length > maxBytes) {
    return {
      valid: false,
      error: `File size exceeds the allowed limit of ${env.MAX_UPLOAD_SIZE_MB}MB.`,
    };
  }

  const rawExt = path.extname(file.name).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(rawExt)) {
    return {
      valid: false,
      error: `File extension '${rawExt}' is not permitted. Allowed: ${Array.from(ALLOWED_EXTENSIONS).join(", ")}`,
    };
  }

  const mime = file.type || "application/octet-stream";
  if (!ALLOWED_MIME_TYPES.has(mime) && !rawExt) {
    return {
      valid: false,
      error: `MIME type '${mime}' is not permitted.`,
    };
  }

  // Validate magic bytes
  const isSignatureValid = verifyMagicBytes(buffer, mime, rawExt);
  if (!isSignatureValid) {
    return {
      valid: false,
      error: "File signature verification failed. The file contents do not match its extension.",
    };
  }

  // Generate safe sanitized filename preventing directory traversal
  const safeBase = path
    .basename(file.name, rawExt)
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 50);
  const randomSuffix = crypto.randomBytes(8).toString("hex");
  const sanitizedFilename = `${Date.now()}_${randomSuffix}_${safeBase}${rawExt}`;

  return {
    valid: true,
    sanitizedFilename,
    detectedMime: mime,
  };
}
