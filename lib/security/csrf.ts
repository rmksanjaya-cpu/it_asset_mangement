import { NextRequest } from "next/server";
import crypto from "crypto";
import { env } from "../env";

export const CSRF_COOKIE_NAME = "itam_csrf";
export const CSRF_HEADER_NAME = "x-csrf-token";

/**
 * Generates a signed CSRF token pair [cookieValue, tokenValue].
 */
export function generateCsrfToken(): { cookieValue: string; tokenValue: string } {
  const salt = crypto.randomBytes(16).toString("hex");
  const hmac = crypto.createHmac("sha256", env.CSRF_SECRET);
  hmac.update(salt);
  const signature = hmac.digest("hex");
  
  const tokenValue = `${salt}.${signature}`;
  const cookieValue = salt;
  
  return { cookieValue, tokenValue };
}

/**
 * Validates a CSRF token against the secret and cookie.
 */
export function verifyCsrfToken(tokenValue?: string | null, cookieValue?: string | null): boolean {
  if (!tokenValue) return false;
  
  const parts = tokenValue.split(".");
  if (parts.length !== 2) return false;
  
  const [salt, signature] = parts;
  
  // If cookie value is present, salt must match cookie value
  if (cookieValue && salt !== cookieValue) {
    return false;
  }
  
  const hmac = crypto.createHmac("sha256", env.CSRF_SECRET);
  hmac.update(salt);
  const expectedSignature = hmac.digest("hex");
  
  try {
    return crypto.timingSafeEqual(
      Buffer.from(signature, "hex"),
      Buffer.from(expectedSignature, "hex")
    );
  } catch (e) {
    return false;
  }
}

/**
 * Inspects incoming request headers & cookies for CSRF validity on mutative actions.
 */
export function validateCsrf(req: NextRequest): { valid: boolean; reason?: string } {
  const method = req.method.toUpperCase();
  // Safe read-only HTTP methods do not modify server state
  if (["GET", "HEAD", "OPTIONS"].includes(method)) {
    return { valid: true };
  }

  const tokenHeader = req.headers.get(CSRF_HEADER_NAME);
  const cookieToken = req.cookies.get(CSRF_COOKIE_NAME)?.value;

  if (!tokenHeader) {
    return { valid: false, reason: `Missing ${CSRF_HEADER_NAME} request header` };
  }

  const isValid = verifyCsrfToken(tokenHeader, cookieToken);
  if (!isValid) {
    return { valid: false, reason: "Invalid or forged CSRF token" };
  }

  return { valid: true };
}
