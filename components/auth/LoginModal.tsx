"use client";

import React, { useState } from "react";
import { useAuth } from "./AuthProvider";
import { UserRole } from "@/lib/security/rbac";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DEMO_ACCOUNTS: Array<{
  role: UserRole;
  label: string;
  email: string;
  desc: string;
  badgeColor: string;
}> = [
  {
    role: "ADMIN",
    label: "Enterprise Admin",
    email: "admin@itam.local",
    desc: "Full unrestricted access across all modules & settings",
    badgeColor: "bg-purple-500/20 text-purple-300 border-purple-500/40",
  },
  {
    role: "MANAGER",
    label: "IT Operations Manager",
    email: "manager@itam.local",
    desc: "Manage assets, transfers, disposals, suppliers & licenses",
    badgeColor: "bg-blue-500/20 text-blue-300 border-blue-500/40",
  },
  {
    role: "OPERATOR",
    label: "Support Technician",
    email: "operator@itam.local",
    desc: "Asset updates, transfers, maintenance & reports",
    badgeColor: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
  },
  {
    role: "AUDITOR",
    label: "Compliance Auditor",
    email: "auditor@itam.local",
    desc: "Read-only access, full audit trail & report export",
    badgeColor: "bg-amber-500/20 text-amber-300 border-amber-500/40",
  },
  {
    role: "READONLY",
    label: "Guest Viewer",
    email: "viewer@itam.local",
    desc: "Basic asset browsing and read-only reports",
    badgeColor: "bg-slate-500/20 text-slate-300 border-slate-500/40",
  },
];

export function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const { user, login, logout, isLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const result = await login(email, password);
    setIsSubmitting(false);

    if (result.success) {
      onClose();
    } else {
      setError(result.error || "Authentication failed.");
    }
  };

  const handleQuickSwitch = async (demo: typeof DEMO_ACCOUNTS[0]) => {
    setError(null);
    setIsSubmitting(true);

    // Call seed/login API or direct user creation
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: demo.email,
          name: demo.label,
          password: "SecurePassword123!",
          role: demo.role,
          department: "IT Operations",
        }),
      });
      // Even if user exists (400), we proceed to login
    } catch (_) {}

    const result = await login(demo.email, "SecurePassword123!");
    setIsSubmitting(false);

    if (result.success) {
      onClose();
    } else {
      setError(result.error || "Quick switch failed.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-slate-900 to-slate-800/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold">
              🛡️
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">ITAM Access & Authentication</h3>
              <p className="text-xs text-slate-400">Enterprise Role-Based Access Control</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-slate-800"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Current Session Overview */}
          {user && (
            <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Active Session</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm font-medium text-white">{user.name}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    {user.role}
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-mono mt-0.5">{user.email}</p>
              </div>
              <button
                onClick={async () => {
                  await logout();
                  onClose();
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:bg-rose-500/30 transition-all"
              >
                Sign Out
              </button>
            </div>
          )}

          {/* Quick Role Switcher */}
          <div>
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-2.5">
              Quick Role Switch (Demo Mode)
            </label>
            <div className="grid grid-cols-1 gap-2">
              {DEMO_ACCOUNTS.map((demo) => (
                <button
                  key={demo.role}
                  onClick={() => handleQuickSwitch(demo)}
                  disabled={isSubmitting}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all hover:scale-[1.01] ${
                    user?.role === demo.role
                      ? "bg-indigo-950/40 border-indigo-500/50 ring-1 ring-indigo-500/40"
                      : "bg-slate-800/40 border-slate-800 hover:bg-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`px-2.5 py-1 rounded-md text-xs font-bold font-mono border ${demo.badgeColor}`}>
                      {demo.role}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-200">{demo.label}</p>
                      <p className="text-xs text-slate-400">{demo.desc}</p>
                    </div>
                  </div>
                  {user?.role === demo.role && (
                    <span className="text-xs font-medium text-indigo-400 px-2 py-0.5 rounded bg-indigo-500/10">
                      Active
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-800"></div>
            <span className="flex-shrink mx-4 text-xs text-slate-500 uppercase tracking-wider">or sign in with credentials</span>
            <div className="flex-grow border-t border-slate-800"></div>
          </div>

          {/* Manual Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@enterprise.com"
                className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-500"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-500"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Authenticating...</span>
                </>
              ) : (
                <span>Sign In Securely</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
