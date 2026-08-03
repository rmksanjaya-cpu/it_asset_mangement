export type UserRole = "ADMIN" | "MANAGER" | "OPERATOR" | "AUDITOR" | "READONLY";

export type Permission =
  | "ASSETS_READ"
  | "ASSETS_WRITE"
  | "ASSETS_DELETE"
  | "ASSETS_TRANSFER"
  | "ASSETS_DISPOSE"
  | "LICENSES_MANAGE"
  | "MAINTENANCE_MANAGE"
  | "SUPPLIERS_MANAGE"
  | "DEPARTMENTS_MANAGE"
  | "REPORTS_EXPORT"
  | "AUDIT_VIEW"
  | "USERS_MANAGE"
  | "SECURITY_ADMIN";

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  ADMIN: [
    "ASSETS_READ",
    "ASSETS_WRITE",
    "ASSETS_DELETE",
    "ASSETS_TRANSFER",
    "ASSETS_DISPOSE",
    "LICENSES_MANAGE",
    "MAINTENANCE_MANAGE",
    "SUPPLIERS_MANAGE",
    "DEPARTMENTS_MANAGE",
    "REPORTS_EXPORT",
    "AUDIT_VIEW",
    "USERS_MANAGE",
    "SECURITY_ADMIN",
  ],
  MANAGER: [
    "ASSETS_READ",
    "ASSETS_WRITE",
    "ASSETS_DELETE",
    "ASSETS_TRANSFER",
    "ASSETS_DISPOSE",
    "LICENSES_MANAGE",
    "MAINTENANCE_MANAGE",
    "SUPPLIERS_MANAGE",
    "DEPARTMENTS_MANAGE",
    "REPORTS_EXPORT",
    "AUDIT_VIEW",
  ],
  OPERATOR: [
    "ASSETS_READ",
    "ASSETS_WRITE",
    "ASSETS_TRANSFER",
    "MAINTENANCE_MANAGE",
    "REPORTS_EXPORT",
  ],
  AUDITOR: [
    "ASSETS_READ",
    "REPORTS_EXPORT",
    "AUDIT_VIEW",
  ],
  READONLY: [
    "ASSETS_READ",
    "REPORTS_EXPORT",
  ],
};

/**
 * Verifies if a given role possesses the required permission.
 */
export function hasPermission(role: string, permission: Permission): boolean {
  const normalizedRole = role.toUpperCase() as UserRole;
  const permissions = ROLE_PERMISSIONS[normalizedRole] || ROLE_PERMISSIONS.READONLY;
  return permissions.includes(permission);
}

/**
 * Returns all active permissions granted to a role.
 */
export function getPermissionsForRole(role: string): Permission[] {
  const normalizedRole = role.toUpperCase() as UserRole;
  return ROLE_PERMISSIONS[normalizedRole] || ROLE_PERMISSIONS.READONLY;
}
