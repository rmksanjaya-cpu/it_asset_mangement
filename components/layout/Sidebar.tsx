"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DashboardIcon, AssetIcon, LogoIcon, MenuIcon } from "../ui/Icons";
import { Building2, ShieldAlert, Key, Wrench } from "lucide-react";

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

      <div className={`sidebar-overlay ${isOpen ? "open" : ""}`} onClick={() => setIsOpen(false)} aria-hidden="true" />
      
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
            href="/assets" 
            className={`nav-link ${pathname === "/assets" ? "active" : ""}`}
            aria-current={pathname === "/assets" ? "page" : undefined}
            onClick={() => setIsOpen(false)}
          >
            <AssetIcon />
            Asset Inventory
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
        </nav>
      </aside>
    </>
  );
};
