"use client";

import React from "react";
import { UserManager } from "@/components/users/UserManager";
import { PermissionGuard } from "@/components/auth/PermissionGuard";

export default function UsersSettingsPage() {
  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            User Accounts & RBAC Privileges
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage system operators, assign hierarchical roles, and administer security access controls.
          </p>
        </div>
      </div>

      <PermissionGuard
        permission="USERS_MANAGE"
        hideIfDenied={false}
        fallback={
          <div className="p-8 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-center">
            <h3 className="text-lg font-semibold">Access Restricted</h3>
            <p className="text-sm text-slate-400 mt-1">
              You must have administrative privileges (`USERS_MANAGE`) to view and modify system accounts.
            </p>
          </div>
        }
      >
        <UserManager />
      </PermissionGuard>
    </div>
  );
}
