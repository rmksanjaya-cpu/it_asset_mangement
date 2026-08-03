"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  CheckCheck,
  ShieldAlert,
  Key,
  Wrench,
  UserPlus,
  CornerDownLeft,
  ArrowRightLeft,
  Trash2,
  Check,
  ExternalLink,
  X,
  Clock,
  Sparkles,
} from "lucide-react";

export interface AppNotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  severity: "info" | "warning" | "danger" | "success";
  isRead: boolean;
  link?: string | null;
  entityType?: string | null;
  entityId?: string | null;
  createdAt: string;
}

export const NotificationBell = () => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [categoryCounts, setCategoryCounts] = useState({
    warranties: 0,
    licenses: 0,
    maintenance: 0,
    custody: 0,
  });
  const [activeTab, setActiveTab] = useState<"ALL" | "UNREAD" | "WARRANTY_EXPIRY" | "LICENSE_EXPIRY" | "MAINTENANCE_DUE" | "CUSTODY">("ALL");
  const [isLoading, setIsLoading] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/notifications?limit=25");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
        if (data.categoryCounts) {
          setCategoryCounts(data.categoryCounts);
        }
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // 30s polling
    return () => clearInterval(interval);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleMarkAsRead = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isRead: true }),
      });
      if (res.ok) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error("Failed to mark as read:", err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAllRead: true }),
      });
      if (res.ok) {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        setUnreadCount(0);
        setCategoryCounts({ warranties: 0, licenses: 0, maintenance: 0, custody: 0 });
      }
    } catch (err) {
      console.error("Failed to mark all as read:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleItemClick = async (notif: AppNotificationItem) => {
    if (!notif.isRead) {
      await handleMarkAsRead(notif.id);
    }
    setIsOpen(false);
    if (notif.link) {
      router.push(notif.link);
    }
  };

  const getRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffSeconds < 60) return "Just now";
    if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
    if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
    if (diffSeconds < 604800) return `${Math.floor(diffSeconds / 86400)}d ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const getNotificationIcon = (type: string, severity: string) => {
    let color = "var(--primary-color)";
    if (severity === "danger") color = "#EF4444";
    else if (severity === "warning") color = "#F59E0B";
    else if (severity === "success") color = "#10B981";
    else if (severity === "info") color = "#3B82F6";

    switch (type) {
      case "WARRANTY_EXPIRY":
        return <ShieldAlert size={16} color={color} />;
      case "LICENSE_EXPIRY":
        return <Key size={16} color={color} />;
      case "MAINTENANCE_DUE":
        return <Wrench size={16} color={color} />;
      case "ASSET_ASSIGNED":
        return <UserPlus size={16} color={color} />;
      case "ASSET_RETURNED":
        return <CornerDownLeft size={16} color={color} />;
      case "ASSET_TRANSFERRED":
        return <ArrowRightLeft size={16} color={color} />;
      case "ASSET_DISPOSED":
        return <Trash2 size={16} color={color} />;
      default:
        return <Bell size={16} color={color} />;
    }
  };

  const filteredNotifications = notifications.filter((notif) => {
    if (activeTab === "UNREAD") return !notif.isRead;
    if (activeTab === "WARRANTY_EXPIRY") return notif.type === "WARRANTY_EXPIRY";
    if (activeTab === "LICENSE_EXPIRY") return notif.type === "LICENSE_EXPIRY";
    if (activeTab === "MAINTENANCE_DUE") return notif.type === "MAINTENANCE_DUE";
    if (activeTab === "CUSTODY") {
      return ["ASSET_ASSIGNED", "ASSET_RETURNED", "ASSET_TRANSFERRED", "ASSET_DISPOSED"].includes(notif.type);
    }
    return true;
  });

  return (
    <div className="notification-bell-container" ref={dropdownRef} style={{ position: "relative" }}>
      {/* Bell Trigger Button */}
      <button
        type="button"
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) fetchNotifications();
        }}
        aria-label={`Notifications (${unreadCount} unread)`}
        style={{
          position: "relative",
          background: isOpen ? "rgba(255, 255, 255, 0.08)" : "transparent",
          border: "1px solid",
          borderColor: isOpen ? "var(--border-color)" : "transparent",
          borderRadius: "8px",
          width: "40px",
          height: "40px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          color: unreadCount > 0 ? "var(--text-primary)" : "var(--text-secondary)",
          transition: "all 0.2s ease",
        }}
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span
            style={{
              position: "absolute",
              top: "6px",
              right: "6px",
              minWidth: "18px",
              height: "18px",
              borderRadius: "9px",
              background: "#EF4444",
              color: "#FFFFFF",
              fontSize: "0.68rem",
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0 4px",
              boxShadow: "0 0 10px rgba(239, 68, 68, 0.5)",
              border: "2px solid var(--bg-panel)",
              animation: "pulse 2s infinite",
            }}
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Popover Dropdown */}
      {isOpen && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            right: 0,
            width: "420px",
            maxWidth: "calc(100vw - 24px)",
            background: "var(--bg-panel)",
            borderRadius: "14px",
            border: "1px solid var(--border-color)",
            boxShadow: "0 16px 40px -10px rgba(0, 0, 0, 0.5)",
            zIndex: 1000,
            animation: "fadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: "16px 20px",
              borderBottom: "1px solid var(--border-color)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: "rgba(255, 255, 255, 0.02)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontWeight: 700, fontSize: "1.05rem" }}>Notifications</span>
              {unreadCount > 0 && (
                <span
                  style={{
                    background: "rgba(239, 68, 68, 0.15)",
                    color: "#EF4444",
                    fontSize: "0.72rem",
                    padding: "2px 8px",
                    borderRadius: "10px",
                    fontWeight: 700,
                  }}
                >
                  {unreadCount} new
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllAsRead}
                disabled={isLoading}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--primary-color)",
                  fontSize: "0.8rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  fontWeight: 600,
                  padding: "4px 8px",
                  borderRadius: "6px",
                }}
              >
                <CheckCheck size={14} /> Mark all read
              </button>
            )}
          </div>

          {/* Filter Tabs */}
          <div
            style={{
              display: "flex",
              gap: "4px",
              padding: "8px 12px",
              background: "rgba(0, 0, 0, 0.15)",
              borderBottom: "1px solid var(--border-color)",
              overflowX: "auto",
              scrollbarWidth: "none",
            }}
          >
            {[
              { id: "ALL", label: "All" },
              { id: "UNREAD", label: `Unread (${unreadCount})` },
              { id: "WARRANTY_EXPIRY", label: "Warranties" },
              { id: "LICENSE_EXPIRY", label: "Licenses" },
              { id: "MAINTENANCE_DUE", label: "Maintenance" },
              { id: "CUSTODY", label: "Custody" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                style={{
                  padding: "6px 12px",
                  borderRadius: "6px",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  border: "none",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  background: activeTab === tab.id ? "var(--primary-color)" : "transparent",
                  color: activeTab === tab.id ? "#FFFFFF" : "var(--text-secondary)",
                  transition: "all 0.15s ease",
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Notification List */}
          <div
            style={{
              maxHeight: "380px",
              overflowY: "auto",
              padding: "6px",
              display: "flex",
              flexDirection: "column",
              gap: "4px",
            }}
          >
            {filteredNotifications.length === 0 ? (
              <div
                style={{
                  padding: "40px 20px",
                  textAlign: "center",
                  color: "var(--text-secondary)",
                }}
              >
                <Sparkles size={28} style={{ opacity: 0.3, marginBottom: "10px" }} />
                <div style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--text-primary)" }}>
                  All caught up!
                </div>
                <div style={{ fontSize: "0.8rem", marginTop: "4px" }}>
                  No notifications in this category.
                </div>
              </div>
            ) : (
              filteredNotifications.map((notif) => {
                let borderHighlight = "transparent";
                if (!notif.isRead) {
                  if (notif.severity === "danger") borderHighlight = "rgba(239, 68, 68, 0.4)";
                  else if (notif.severity === "warning") borderHighlight = "rgba(245, 158, 11, 0.4)";
                  else borderHighlight = "rgba(59, 130, 246, 0.4)";
                }

                return (
                  <div
                    key={notif.id}
                    onClick={() => handleItemClick(notif)}
                    style={{
                      padding: "12px 14px",
                      borderRadius: "10px",
                      background: notif.isRead ? "rgba(255, 255, 255, 0.01)" : "rgba(255, 255, 255, 0.04)",
                      border: "1px solid",
                      borderColor: borderHighlight,
                      cursor: notif.link ? "pointer" : "default",
                      display: "flex",
                      gap: "12px",
                      alignItems: "flex-start",
                      transition: "all 0.15s ease",
                      position: "relative",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "rgba(255, 255, 255, 0.06)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = notif.isRead
                        ? "rgba(255, 255, 255, 0.01)"
                        : "rgba(255, 255, 255, 0.04)";
                    }}
                  >
                    {/* Icon Container */}
                    <div
                      style={{
                        width: "32px",
                        height: "32px",
                        borderRadius: "8px",
                        background: "rgba(255, 255, 255, 0.05)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        marginTop: "2px",
                      }}
                    >
                      {getNotificationIcon(notif.type, notif.severity)}
                    </div>

                    {/* Content */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "8px",
                          marginBottom: "3px",
                        }}
                      >
                        <span
                          style={{
                            fontWeight: notif.isRead ? 600 : 700,
                            fontSize: "0.85rem",
                            color: notif.isRead ? "var(--text-secondary)" : "var(--text-primary)",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {notif.title}
                        </span>

                        <span
                          style={{
                            fontSize: "0.72rem",
                            color: "var(--text-secondary)",
                            whiteSpace: "nowrap",
                            display: "flex",
                            alignItems: "center",
                            gap: "3px",
                          }}
                        >
                          <Clock size={11} />
                          {getRelativeTime(notif.createdAt)}
                        </span>
                      </div>

                      <div
                        style={{
                          fontSize: "0.8rem",
                          color: "var(--text-secondary)",
                          lineHeight: 1.4,
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {notif.message}
                      </div>
                    </div>

                    {/* Unread Dot or Mark read button */}
                    {!notif.isRead && (
                      <div
                        style={{
                          width: "8px",
                          height: "8px",
                          borderRadius: "50%",
                          background: "var(--primary-color)",
                          flexShrink: 0,
                          marginTop: "6px",
                        }}
                        title="Unread"
                      />
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div
            style={{
              padding: "12px 16px",
              borderTop: "1px solid var(--border-color)",
              background: "rgba(255, 255, 255, 0.02)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Link
              href="/notifications"
              onClick={() => setIsOpen(false)}
              style={{
                fontSize: "0.82rem",
                color: "var(--primary-color)",
                textDecoration: "none",
                fontWeight: 600,
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                width: "100%",
                justifyContent: "center",
                padding: "4px 0",
              }}
            >
              Open Notification Centre <ExternalLink size={13} />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
