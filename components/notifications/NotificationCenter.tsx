"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCheck,
  Trash2,
  Search,
  Filter,
  ShieldAlert,
  Key,
  Wrench,
  UserPlus,
  CornerDownLeft,
  ArrowRightLeft,
  ExternalLink,
  CheckCircle,
  AlertTriangle,
  AlertOctagon,
  Info,
  Clock,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { AppNotificationItem } from "./NotificationBell";

export const NotificationCenter = () => {
  const [notifications, setNotifications] = useState<AppNotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [categoryCounts, setCategoryCounts] = useState({
    warranties: 0,
    licenses: 0,
    maintenance: 0,
    custody: 0,
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"ALL" | "UNREAD" | "WARRANTY_EXPIRY" | "LICENSE_EXPIRY" | "MAINTENANCE_DUE" | "CUSTODY">("ALL");
  const [severityFilter, setSeverityFilter] = useState<string>("ALL");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchNotifications = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/notifications?limit=200");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
        setTotalCount(data.totalCount || 0);
        if (data.categoryCounts) {
          setCategoryCounts(data.categoryCounts);
        }
      }
    } catch (err) {
      console.error("Failed to load notifications:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleToggleRead = async (id: string, currentRead: boolean) => {
    try {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isRead: !currentRead }),
      });
      if (res.ok) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, isRead: !currentRead } : n))
        );
        setUnreadCount((prev) => (currentRead ? prev + 1 : Math.max(0, prev - 1)));
      }
    } catch (err) {
      console.error("Failed to toggle read state:", err);
    }
  };

  const handleMarkAllRead = async () => {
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
      }
    } catch (err) {
      console.error("Failed to mark all as read:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/notifications?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        const target = notifications.find((n) => n.id === id);
        setNotifications((prev) => prev.filter((n) => n.id !== id));
        setSelectedIds((prev) => prev.filter((i) => i !== id));
        setTotalCount((prev) => Math.max(0, prev - 1));
        if (target && !target.isRead) {
          setUnreadCount((prev) => Math.max(0, prev - 1));
        }
      }
    } catch (err) {
      console.error("Failed to delete notification:", err);
    }
  };

  const handleClearRead = async () => {
    if (!confirm("Are you sure you want to delete all read notifications?")) return;
    try {
      setIsLoading(true);
      const res = await fetch("/api/notifications?clearRead=true", {
        method: "DELETE",
      });
      if (res.ok) {
        setNotifications((prev) => prev.filter((n) => !n.isRead));
        setSelectedIds([]);
        fetchNotifications();
      }
    } catch (err) {
      console.error("Failed to clear read notifications:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filteredNotifications.map((n) => n.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleBulkMarkRead = async () => {
    for (const id of selectedIds) {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isRead: true }),
      });
    }
    setNotifications((prev) =>
      prev.map((n) => (selectedIds.includes(n.id) ? { ...n, isRead: true } : n))
    );
    setSelectedIds([]);
    fetchNotifications();
  };

  const getNotificationIcon = (type: string, severity: string) => {
    switch (type) {
      case "WARRANTY_EXPIRY":
        return <ShieldAlert size={18} color={severity === "danger" ? "#EF4444" : "#F59E0B"} />;
      case "LICENSE_EXPIRY":
        return <Key size={18} color={severity === "danger" ? "#EF4444" : "#A855F7"} />;
      case "MAINTENANCE_DUE":
        return <Wrench size={18} color={severity === "danger" ? "#EF4444" : "#F59E0B"} />;
      case "ASSET_ASSIGNED":
        return <UserPlus size={18} color="#3B82F6" />;
      case "ASSET_RETURNED":
        return <CornerDownLeft size={18} color="#10B981" />;
      case "ASSET_TRANSFERRED":
        return <ArrowRightLeft size={18} color="#06B6D4" />;
      case "ASSET_DISPOSED":
        return <Trash2 size={18} color="#EF4444" />;
      default:
        return <Bell size={18} color="var(--primary-color)" />;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "danger":
        return (
          <span
            style={{
              background: "rgba(239, 68, 68, 0.15)",
              color: "#EF4444",
              padding: "2px 8px",
              borderRadius: "4px",
              fontSize: "0.72rem",
              fontWeight: 700,
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
            }}
          >
            <AlertOctagon size={11} /> Critical
          </span>
        );
      case "warning":
        return (
          <span
            style={{
              background: "rgba(245, 158, 11, 0.15)",
              color: "#F59E0B",
              padding: "2px 8px",
              borderRadius: "4px",
              fontSize: "0.72rem",
              fontWeight: 700,
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
            }}
          >
            <AlertTriangle size={11} /> Warning
          </span>
        );
      case "success":
        return (
          <span
            style={{
              background: "rgba(16, 185, 129, 0.15)",
              color: "#10B981",
              padding: "2px 8px",
              borderRadius: "4px",
              fontSize: "0.72rem",
              fontWeight: 700,
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
            }}
          >
            <CheckCircle size={11} /> Success
          </span>
        );
      default:
        return (
          <span
            style={{
              background: "rgba(59, 130, 246, 0.15)",
              color: "#3B82F6",
              padding: "2px 8px",
              borderRadius: "4px",
              fontSize: "0.72rem",
              fontWeight: 700,
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
            }}
          >
            <Info size={11} /> Info
          </span>
        );
    }
  };

  const filteredNotifications = notifications.filter((notif) => {
    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        notif.title.toLowerCase().includes(q) ||
        notif.message.toLowerCase().includes(q) ||
        notif.type.toLowerCase().includes(q);
      if (!match) return false;
    }

    // Category Tabs
    if (activeTab === "UNREAD" && notif.isRead) return false;
    if (activeTab === "WARRANTY_EXPIRY" && notif.type !== "WARRANTY_EXPIRY") return false;
    if (activeTab === "LICENSE_EXPIRY" && notif.type !== "LICENSE_EXPIRY") return false;
    if (activeTab === "MAINTENANCE_DUE" && notif.type !== "MAINTENANCE_DUE") return false;
    if (
      activeTab === "CUSTODY" &&
      !["ASSET_ASSIGNED", "ASSET_RETURNED", "ASSET_TRANSFERRED", "ASSET_DISPOSED"].includes(notif.type)
    ) {
      return false;
    }

    // Severity Filter
    if (severityFilter !== "ALL" && notif.severity !== severityFilter) {
      return false;
    }

    return true;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Top Metric Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
        <div
          style={{
            background: "var(--bg-panel)",
            padding: "20px",
            borderRadius: "12px",
            border: "1px solid var(--border-color)",
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "10px",
              background: "rgba(59, 130, 246, 0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--primary-color)",
            }}
          >
            <Bell size={24} />
          </div>
          <div>
            <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>Total Alerts</div>
            <div style={{ fontSize: "1.6rem", fontWeight: 700 }}>{totalCount}</div>
          </div>
        </div>

        <div
          style={{
            background: "var(--bg-panel)",
            padding: "20px",
            borderRadius: "12px",
            border: "1px solid var(--border-color)",
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "10px",
              background: "rgba(239, 68, 68, 0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#EF4444",
            }}
          >
            <AlertOctagon size={24} />
          </div>
          <div>
            <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>Unread Alerts</div>
            <div style={{ fontSize: "1.6rem", fontWeight: 700, color: unreadCount > 0 ? "#EF4444" : "inherit" }}>
              {unreadCount}
            </div>
          </div>
        </div>

        <div
          style={{
            background: "var(--bg-panel)",
            padding: "20px",
            borderRadius: "12px",
            border: "1px solid var(--border-color)",
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "10px",
              background: "rgba(245, 158, 11, 0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#F59E0B",
            }}
          >
            <ShieldAlert size={24} />
          </div>
          <div>
            <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>Warranty / License</div>
            <div style={{ fontSize: "1.6rem", fontWeight: 700 }}>
              {categoryCounts.warranties + categoryCounts.licenses}
            </div>
          </div>
        </div>

        <div
          style={{
            background: "var(--bg-panel)",
            padding: "20px",
            borderRadius: "12px",
            border: "1px solid var(--border-color)",
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "10px",
              background: "rgba(16, 185, 129, 0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#10B981",
            }}
          >
            <Wrench size={24} />
          </div>
          <div>
            <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>Maintenance / Custody</div>
            <div style={{ fontSize: "1.6rem", fontWeight: 700 }}>
              {categoryCounts.maintenance + categoryCounts.custody}
            </div>
          </div>
        </div>
      </div>

      {/* Main Panel */}
      <div
        style={{
          background: "var(--bg-panel)",
          borderRadius: "12px",
          border: "1px solid var(--border-color)",
          overflow: "hidden",
        }}
      >
        {/* Controls Bar */}
        <div
          style={{
            padding: "20px",
            borderBottom: "1px solid var(--border-color)",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          {/* Top Row: Search + Bulk Buttons */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            {/* Search */}
            <div style={{ position: "relative", minWidth: "280px", flex: 1, maxWidth: "450px" }}>
              <Search
                size={16}
                style={{
                  position: "absolute",
                  left: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--text-secondary)",
                }}
              />
              <input
                type="text"
                placeholder="Search alerts by asset, employee, or keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: "100%",
                  padding: "9px 12px 9px 36px",
                  borderRadius: "8px",
                  border: "1px solid var(--border-color)",
                  background: "rgba(255, 255, 255, 0.03)",
                  color: "var(--text-primary)",
                  fontSize: "0.85rem",
                }}
              />
            </div>

            {/* Actions */}
            <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
              {selectedIds.length > 0 && (
                <button
                  type="button"
                  onClick={handleBulkMarkRead}
                  className="btn btn-outline"
                  style={{ fontSize: "0.85rem", padding: "8px 12px", display: "inline-flex", alignItems: "center", gap: "6px" }}
                >
                  <CheckCheck size={14} /> Mark ({selectedIds.length}) Read
                </button>
              )}

              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={unreadCount === 0 || isLoading}
                className="btn btn-outline"
                style={{ fontSize: "0.85rem", padding: "8px 12px", display: "inline-flex", alignItems: "center", gap: "6px" }}
              >
                <CheckCheck size={14} /> Mark All Read
              </button>

              <button
                type="button"
                onClick={handleClearRead}
                className="btn btn-outline"
                style={{ fontSize: "0.85rem", padding: "8px 12px", display: "inline-flex", alignItems: "center", gap: "6px", color: "#EF4444" }}
              >
                <Trash2 size={14} /> Clear Read
              </button>

              <button
                type="button"
                onClick={fetchNotifications}
                disabled={isLoading}
                className="btn btn-outline"
                style={{ fontSize: "0.85rem", padding: "8px 12px", display: "inline-flex", alignItems: "center", gap: "6px" }}
                title="Refresh"
              >
                <RefreshCw size={14} className={isLoading ? "spin" : ""} />
              </button>
            </div>
          </div>

          {/* Bottom Row: Tab Filters + Severity Filter */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            {/* Category Tabs */}
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {[
                { id: "ALL", label: `All (${totalCount})` },
                { id: "UNREAD", label: `Unread (${unreadCount})` },
                { id: "WARRANTY_EXPIRY", label: `Warranties (${categoryCounts.warranties})` },
                { id: "LICENSE_EXPIRY", label: `Licenses (${categoryCounts.licenses})` },
                { id: "MAINTENANCE_DUE", label: `Maintenance (${categoryCounts.maintenance})` },
                { id: "CUSTODY", label: `Custody (${categoryCounts.custody})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: "6px",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    border: "1px solid",
                    borderColor: activeTab === tab.id ? "var(--primary-color)" : "var(--border-color)",
                    background: activeTab === tab.id ? "var(--primary-color)" : "transparent",
                    color: activeTab === tab.id ? "#FFFFFF" : "var(--text-secondary)",
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Severity Filter */}
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: "4px" }}>
                <SlidersHorizontal size={13} /> Severity:
              </span>
              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                style={{
                  padding: "6px 10px",
                  borderRadius: "6px",
                  border: "1px solid var(--border-color)",
                  background: "var(--bg-panel)",
                  color: "var(--text-primary)",
                  fontSize: "0.8rem",
                }}
              >
                <option value="ALL">All Severities</option>
                <option value="danger">Critical (Red)</option>
                <option value="warning">Warning (Amber)</option>
                <option value="info">Info (Blue)</option>
                <option value="success">Success (Green)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notification Table / Feed */}
        <div style={{ overflowX: "auto" }}>
          {filteredNotifications.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--text-secondary)" }}>
              <Bell size={40} style={{ opacity: 0.2, marginBottom: "12px" }} />
              <div style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--text-primary)" }}>
                No notifications found
              </div>
              <div style={{ fontSize: "0.85rem", marginTop: "4px" }}>
                {searchQuery ? "No alerts match your search query." : "All systems are clear!"}
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column" }}>
              {/* Select All Bar */}
              <div
                style={{
                  padding: "10px 20px",
                  background: "rgba(255, 255, 255, 0.02)",
                  borderBottom: "1px solid var(--border-color)",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  fontSize: "0.8rem",
                  color: "var(--text-secondary)",
                }}
              >
                <input
                  type="checkbox"
                  checked={
                    filteredNotifications.length > 0 &&
                    selectedIds.length === filteredNotifications.length
                  }
                  onChange={handleSelectAll}
                  style={{ cursor: "pointer", width: "16px", height: "16px" }}
                />
                <span>Select All ({filteredNotifications.length} items)</span>
              </div>

              {filteredNotifications.map((notif) => {
                const isSelected = selectedIds.includes(notif.id);
                return (
                  <div
                    key={notif.id}
                    style={{
                      padding: "16px 20px",
                      borderBottom: "1px solid var(--border-color)",
                      background: isSelected
                        ? "rgba(59, 130, 246, 0.08)"
                        : notif.isRead
                        ? "transparent"
                        : "rgba(255, 255, 255, 0.02)",
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "16px",
                      transition: "background 0.15s ease",
                    }}
                  >
                    {/* Checkbox */}
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleSelect(notif.id)}
                      style={{ marginTop: "4px", cursor: "pointer", width: "16px", height: "16px" }}
                    />

                    {/* Icon */}
                    <div
                      style={{
                        width: "38px",
                        height: "38px",
                        borderRadius: "10px",
                        background: "rgba(255, 255, 255, 0.05)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      {getNotificationIcon(notif.type, notif.severity)}
                    </div>

                    {/* Main Content */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          flexWrap: "wrap",
                          marginBottom: "4px",
                        }}
                      >
                        <span
                          style={{
                            fontWeight: notif.isRead ? 600 : 700,
                            fontSize: "0.95rem",
                            color: notif.isRead ? "var(--text-secondary)" : "var(--text-primary)",
                          }}
                        >
                          {notif.title}
                        </span>

                        {getSeverityBadge(notif.severity)}

                        {!notif.isRead && (
                          <span
                            style={{
                              background: "rgba(59, 130, 246, 0.2)",
                              color: "var(--primary-color)",
                              fontSize: "0.7rem",
                              fontWeight: 700,
                              padding: "1px 6px",
                              borderRadius: "4px",
                            }}
                          >
                            NEW
                          </span>
                        )}
                      </div>

                      <div
                        style={{
                          fontSize: "0.85rem",
                          color: "var(--text-secondary)",
                          lineHeight: 1.5,
                          marginBottom: "8px",
                        }}
                      >
                        {notif.message}
                      </div>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "16px",
                          fontSize: "0.78rem",
                          color: "var(--text-secondary)",
                        }}
                      >
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                          <Clock size={12} />
                          {new Date(notif.createdAt).toLocaleString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>

                        {notif.entityType && (
                          <span>
                            Target: <strong>{notif.entityType}</strong>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
                      {notif.link && (
                        <Link
                          href={notif.link}
                          className="btn btn-outline"
                          style={{
                            fontSize: "0.8rem",
                            padding: "6px 12px",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                          }}
                        >
                          View <ExternalLink size={12} />
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={() => handleToggleRead(notif.id, notif.isRead)}
                        title={notif.isRead ? "Mark as unread" : "Mark as read"}
                        style={{
                          background: "transparent",
                          border: "1px solid var(--border-color)",
                          borderRadius: "6px",
                          width: "32px",
                          height: "32px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                          color: notif.isRead ? "var(--text-secondary)" : "var(--primary-color)",
                        }}
                      >
                        <CheckCircle size={15} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(notif.id)}
                        title="Delete notification"
                        style={{
                          background: "transparent",
                          border: "1px solid var(--border-color)",
                          borderRadius: "6px",
                          width: "32px",
                          height: "32px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                          color: "var(--text-secondary)",
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.color = "#EF4444")}
                        onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-secondary)")}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
