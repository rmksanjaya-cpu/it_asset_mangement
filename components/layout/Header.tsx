"use client";

import React, { useState } from "react";
import { NotificationBell } from "../notifications/NotificationBell";
import { useAuth } from "../auth/AuthProvider";
import { LoginModal } from "../auth/LoginModal";
import { ShieldCheck, UserCheck } from "lucide-react";

export const Header = () => {
  const { user } = useAuth();
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  const getInitials = (name?: string) => {
    if (!name) return "AD";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  const getRoleColor = (role?: string) => {
    switch (role) {
      case "ADMIN":
        return "border-purple-500/50 text-purple-300 bg-purple-500/10";
      case "MANAGER":
        return "border-blue-500/50 text-blue-300 bg-blue-500/10";
      case "OPERATOR":
        return "border-emerald-500/50 text-emerald-300 bg-emerald-500/10";
      case "AUDITOR":
        return "border-amber-500/50 text-amber-300 bg-amber-500/10";
      default:
        return "border-slate-500/50 text-slate-300 bg-slate-500/10";
    }
  };

  return (
    <>
      <header className="top-header">
        <div className="header-title">
          <h2>Enterprise Asset & Governance</h2>
        </div>
        <div className="header-actions">
          <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-slate-400 font-medium">Security Guard: Active</span>
            </div>

            <NotificationBell />

            {/* Profile / Role Switcher trigger */}
            <button
              onClick={() => setIsLoginOpen(true)}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800/80 transition-all cursor-pointer shadow-sm group"
              aria-label="User Profile & Role Switcher"
              title="Click to Switch Role or Sign In"
            >
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center font-bold text-white text-xs shadow-inner">
                {getInitials(user?.name)}
              </div>
              <div className="hidden md:flex flex-col text-left">
                <span className="text-xs font-semibold text-slate-200 group-hover:text-white leading-tight">
                  {user?.name || "Administrator"}
                </span>
                <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded border ${getRoleColor(user?.role)} w-fit leading-tight mt-0.5`}>
                  {user?.role || "ADMIN"}
                </span>
              </div>
            </button>
          </div>
        </div>
      </header>

      <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />
    </>
  );
};
