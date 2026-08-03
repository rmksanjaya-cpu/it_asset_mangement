"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { Permission, UserRole } from "@/lib/security/rbac";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  department?: string | null;
  avatar?: string | null;
}

interface AuthContextType {
  user: AuthUser | null;
  role: UserRole;
  permissions: Permission[];
  isLoading: boolean;
  csrfToken: string | null;
  hasPermission: (permission: Permission) => boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  fetchWithCsrf: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [csrfToken, setCsrfToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Fetch CSRF Token
  const initCsrf = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/csrf");
      if (res.ok) {
        const data = await res.json();
        if (data.csrfToken) {
          setCsrfToken(data.csrfToken);
        }
      }
    } catch (err) {
      console.warn("Failed to fetch CSRF token:", err);
    }
  }, []);

  // Fetch Current User Session
  const refreshAuth = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated && data.user) {
          setUser(data.user);
          setPermissions(data.permissions || []);
        } else {
          // Default to demo admin session if no user is signed in
          setUser({
            id: "system-admin",
            name: "Enterprise Administrator",
            email: "admin@itam.local",
            role: "ADMIN",
            department: "IT Infrastructure",
          });
          setPermissions([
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
          ]);
        }
      }
    } catch (err) {
      console.error("Failed to load session:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    initCsrf();
    refreshAuth();
  }, [initCsrf, refreshAuth]);

  // Permission Checker
  const checkPerm = useCallback(
    (permission: Permission): boolean => {
      if (!user) return false;
      if (user.role === "ADMIN") return true;
      return permissions.includes(permission);
    },
    [user, permissions]
  );

  // Login handler
  const login = async (email: string, password: string) => {
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (csrfToken) {
        headers["x-csrf-token"] = csrfToken;
      }

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers,
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || "Authentication failed" };
      }

      await refreshAuth();
      await initCsrf();
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || "Network error during login" };
    }
  };

  // Logout handler
  const logout = async () => {
    try {
      const headers: Record<string, string> = {};
      if (csrfToken) headers["x-csrf-token"] = csrfToken;

      await fetch("/api/auth/logout", { method: "POST", headers });
      setUser(null);
      setPermissions([]);
      await refreshAuth();
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  // Wrapped fetch that automatically attaches CSRF headers to mutative requests
  const fetchWithCsrf = useCallback(
    async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const method = (init?.method || "GET").toUpperCase();
      const headers = new Headers(init?.headers || {});

      if (["POST", "PUT", "DELETE", "PATCH"].includes(method) && csrfToken) {
        if (!headers.has("x-csrf-token")) {
          headers.set("x-csrf-token", csrfToken);
        }
      }

      return fetch(input, {
        ...init,
        headers,
      });
    },
    [csrfToken]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || "READONLY",
        permissions,
        isLoading,
        csrfToken,
        hasPermission: checkPerm,
        login,
        logout,
        refreshAuth,
        fetchWithCsrf,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
