import { NextRequest } from "next/server";
import { prisma } from "./prisma";

export type AuditModule =
  | "Assets"
  | "Transfers"
  | "Disposals"
  | "Licenses"
  | "Maintenance"
  | "Suppliers"
  | "Departments"
  | "Categories"
  | "Assignments"
  | "System";

export type AuditAction =
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "ASSIGN"
  | "RETURN"
  | "TRANSFER"
  | "DISPOSE"
  | "ARCHIVE"
  | "RESTORE";

export interface LogAuditOptions {
  req?: NextRequest | Request | null;
  user?: string;
  module: AuditModule;
  action: AuditAction;
  previousValue?: any;
  newValue?: any;
  ipAddress?: string;
  entityId?: string | null;
  entityName?: string | null;
  details?: string | null;
}

/**
 * Extracts the real client IP address from standard proxy/CDN headers.
 */
export function extractClientIp(req?: NextRequest | Request | null): string {
  if (!req) return "127.0.0.1";

  try {
    const headers = req.headers;
    const xForwardedFor = headers.get("x-forwarded-for");
    if (xForwardedFor) {
      const ips = xForwardedFor.split(",").map((ip) => ip.trim());
      if (ips.length > 0 && ips[0]) return ips[0];
    }

    const xRealIp = headers.get("x-real-ip");
    if (xRealIp) return xRealIp.trim();

    const cfConnectingIp = headers.get("cf-connecting-ip");
    if (cfConnectingIp) return cfConnectingIp.trim();

    const trueClientIp = headers.get("true-client-ip");
    if (trueClientIp) return trueClientIp.trim();
  } catch (err) {
    // ignore
  }

  return "127.0.0.1";
}

/**
 * Strips out sensitive fields before writing state snapshots to the audit log.
 */
export function sanitizeAuditData(data: any): any {
  if (!data) return data;
  if (typeof data !== "object") return data;

  if (Array.isArray(data)) {
    return data.map(sanitizeAuditData);
  }

  const sanitized: Record<string, any> = {};
  const sensitiveKeys = ["encryptedKey", "password", "secret", "token", "authHeader"];

  for (const [key, value] of Object.entries(data)) {
    if (sensitiveKeys.includes(key)) {
      sanitized[key] = "********";
    } else if (value instanceof Date) {
      sanitized[key] = value.toISOString();
    } else if (typeof value === "object" && value !== null) {
      sanitized[key] = sanitizeAuditData(value);
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
}

/**
 * Logs an immutable audit event to the database.
 */
export async function logAuditEvent(options: LogAuditOptions) {
  try {
    const {
      req,
      user = "System Admin",
      module,
      action,
      previousValue,
      newValue,
      ipAddress,
      entityId,
      entityName,
      details,
    } = options;

    const finalIp = ipAddress || extractClientIp(req);

    const prevJson = previousValue !== undefined && previousValue !== null
      ? typeof previousValue === "string"
        ? previousValue
        : JSON.stringify(sanitizeAuditData(previousValue))
      : null;

    const newJson = newValue !== undefined && newValue !== null
      ? typeof newValue === "string"
        ? newValue
        : JSON.stringify(sanitizeAuditData(newValue))
      : null;

    return await prisma.auditLog.create({
      data: {
        user,
        date: new Date(),
        module,
        action,
        previousValue: prevJson,
        newValue: newJson,
        ipAddress: finalIp,
        entityId: entityId || null,
        entityName: entityName || null,
        details: details || null,
      },
    });
  } catch (error) {
    console.error("Failed to record audit event:", error);
    return null;
  }
}
