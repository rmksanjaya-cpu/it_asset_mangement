"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DashboardIcon, AssetIcon, LogoIcon, MenuIcon } from "../ui/Icons";
import {
  Building2,
  ShieldAlert,
  Key,
  Wrench,
  ArrowRightLeft,
  Trash2,
  Bell,
  FileSpreadsheet,
  ShieldCheck,
  Users,
} from "lucide-react";
import { PermissionGuard } from "../auth/PermissionGuard";

export const Sidebar = () => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        className="mobile-menu-btn"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle Navigation Menu"
        aria-expanded={isOpen}
      >
        <MenuIcon />
      </button>

      <div
        className={`sidebar-overlay ${isOpen ? "open" : ""}`}
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      />

      <aside className={`sidebar ${isOpen ? "open" : ""}`} aria-label="Main Navigation">
        <div className="sidebar-logo">
          <LogoIcon style={{ color: "var(--accent-color)" }} />
          <span>Finance ITAM</span>
        </div>

        <nav className="sidebar-nav">
          <Link
            href="/"
            className={`nav-link ${pathname === "/" ? "active" : ""}`}
            aria-current={pathname === "/" ? "page" : undefined}
            onClick={() => setIsOpen(false)}
          >
            <DashboardIcon />
            Dashboard
          </Link>
          <Link
            href="/reports"
            className={`nav-link ${pathname.startsWith("/reports") ? "active" : ""}`}
            aria-current={pathname.startsWith("/reports") ? "page" : undefined}
            onClick={() => setIsOpen(false)}
          >
            <FileSpreadsheet size={20} />
            Reports & Exports
          </Link>
          <Link
            href="/audit-logs"
            className={`nav-link ${pathname.startsWith("/audit-logs") ? "active" : ""}`}
            aria-current={pathname.startsWith("/audit-logs") ? "page" : undefined}
            onClick={() => setIsOpen(false)}
          >
            <ShieldCheck size={20} />
            Audit Logs
          </Link>
          <Link
            href="/notifications"
            className={`nav-link ${pathname.startsWith("/notifications") ? "active" : ""}`}
            aria-current={pathname.startsWith("/notifications") ? "page" : undefined}
            onClick={() => setIsOpen(false)}
          >
            <Bell size={20} />
            Notifications
          </Link>
          <Link
            href="/assets"
            className={`nav-link ${pathname.startsWith("/assets") ? "active" : ""}`}
            aria-current={pathname.startsWith("/assets") ? "page" : undefined}
            onClick={() => setIsOpen(false)}
          >
            <AssetIcon />
            Asset Inventory
          </Link>
          <Link
            href="/transfers"
            className={`nav-link ${pathname.startsWith("/transfers") ? "active" : ""}`}
            aria-current={pathname.startsWith("/transfers") ? "page" : undefined}
            onClick={() => setIsOpen(false)}
          >
            <ArrowRightLeft size={20} />
            Asset Transfers
          </Link>
          <Link
            href="/disposals"
            className={`nav-link ${pathname.startsWith("/disposals") ? "active" : ""}`}
            aria-current={pathname.startsWith("/disposals") ? "page" : undefined}
            onClick={() => setIsOpen(false)}
          >
            <Trash2 size={20} />
            Asset Disposal
          </Link>
          <Link
            href="/suppliers"
            className={`nav-link ${pathname === "/suppliers" ? "active" : ""}`}
            aria-current={pathname === "/suppliers" ? "page" : undefined}
            onClick={() => setIsOpen(false)}
          >
            <Building2 size={20} />
            Suppliers
          </Link>
          <Link
            href="/warranties"
            className={`nav-link ${pathname === "/warranties" ? "active" : ""}`}
            aria-current={pathname === "/warranties" ? "page" : undefined}
            onClick={() => setIsOpen(false)}
          >
            <ShieldAlert size={20} />
            Warranty Tracking
          </Link>
          <Link
            href="/licenses"
            className={`nav-link ${pathname === "/licenses" ? "active" : ""}`}
            aria-current={pathname === "/licenses" ? "page" : undefined}
            onClick={() => setIsOpen(false)}
          >
            <Key size={20} />
            Software Licenses
          </Link>
          <Link
            href="/maintenance"
            className={`nav-link ${pathname === "/maintenance" ? "active" : ""}`}
            aria-current={pathname === "/maintenance" ? "page" : undefined}
            onClick={() => setIsOpen(false)}
          >
            <Wrench size={20} />
            Maintenance Logs
          </Link>

          <PermissionGuard permission="USERS_MANAGE">
            <Link
              href="/settings/users"
              className={`nav-link ${pathname.startsWith("/settings/users") ? "active" : ""}`}
              aria-current={pathname.startsWith("/settings/users") ? "page" : undefined}
              onClick={() => setIsOpen(false)}
            >
              <Users size={20} />
              User Access & Roles
            </Link>
          </PermissionGuard>
        </nav>
      </aside>
    </>
  );
};
