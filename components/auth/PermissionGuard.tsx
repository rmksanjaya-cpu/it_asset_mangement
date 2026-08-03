"use client";

import React from "react";
import { Permission } from "@/lib/security/rbac";
import { useAuth } from "./AuthProvider";

interface PermissionGuardProps {
  permission: Permission;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  hideIfDenied?: boolean;
}

export function PermissionGuard({
  permission,
  children,
  fallback = null,
  hideIfDenied = true,
}: PermissionGuardProps) {
  const { hasPermission } = useAuth();
  const allowed = hasPermission(permission);

  if (allowed) {
    return <>{children}</>;
  }

  if (hideIfDenied) {
    return <>{fallback}</>;
  }

  // Render disabled element with notice
  return (
    <div className="relative group inline-block cursor-not-allowed opacity-50">
      <div className="pointer-events-none">{children}</div>
      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block bg-slate-900 text-slate-200 text-xs px-2.5 py-1 rounded shadow-lg border border-slate-700 whitespace-nowrap z-50">
        Requires `{permission}` privilege
      </div>
    </div>
  );
}
