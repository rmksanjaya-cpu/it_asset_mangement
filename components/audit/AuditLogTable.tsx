"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  Filter,
  RotateCcw,
  Clock,
  Layers,
  User,
  ShieldCheck,
  AlertTriangle,
  FileSpreadsheet,
  ChevronLeft,
  ChevronRight,
  Eye,
  Activity,
  Globe,
  Calendar,
  X,
  ExternalLink,
} from "lucide-react";
import { AuditLogDiffModal, AuditLogEntry } from "./AuditLogDiffModal";

const MODULES = [
  "ALL",
  "Assets",
  "Transfers",
  "Disposals",
  "Licenses",
  "Maintenance",
  "Suppliers",
  "Departments",
  "Categories",
  "Security",
];

const ACTIONS = [
  "ALL",
  "CREATE",
  "UPDATE",
  "DELETE",
  "ARCHIVE",
  "ASSIGN",
  "RETURN",
  "TRANSFER",
  "DISPOSE",
];

export function AuditLogTable() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [selectedModule, setSelectedModule] = useState("ALL");
  const [selectedAction, setSelectedAction] = useState("ALL");
  const [selectedUser, setSelectedUser] = useState("ALL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Stats
  const [stats, setStats] = useState({
    totalEvents: 0,
    todayCount: 0,
    criticalCount: 0,
    distinctUsers: 0,
    usersList: [] as string[],
  });

  const fetchAuditLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", page.toString());
      params.set("limit", limit.toString());
      if (search.trim()) params.set("search", search.trim());
      if (selectedModule !== "ALL") params.set("module", selectedModule);
      if (selectedAction !== "ALL") params.set("action", selectedAction);
      if (selectedUser !== "ALL") params.set("user", selectedUser);
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);

      const res = await fetch(`/api/audit-logs?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setLogs(json.data || []);
        setTotalPages(json.meta?.totalPages || 1);
        setTotalCount(json.meta?.total || 0);
        if (json.stats) {
          setStats(json.stats);
        }
      }
    } catch (error) {
      console.error("Failed to fetch audit logs:", error);
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, selectedModule, selectedAction, selectedUser, startDate, endDate]);

  useEffect(() => {
    fetchAuditLogs();
  }, [fetchAuditLogs]);

  const handleResetFilters = () => {
    setSearch("");
    setSelectedModule("ALL");
    setSelectedAction("ALL");
    setSelectedUser("ALL");
    setStartDate("");
    setEndDate("");
    setPage(1);
  };

  const getActionBadgeClass = (action: string) => {
    switch (action.toUpperCase()) {
      case "CREATE":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "UPDATE":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "DELETE":
      case "DISPOSE":
        return "bg-rose-500/10 text-rose-400 border-rose-500/20";
      case "ARCHIVE":
        return "bg-purple-500/10 text-purple-400 border-purple-500/20";
      case "TRANSFER":
        return "bg-indigo-500/10 text-indigo-400 border-indigo-500/20";
      case "ASSIGN":
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";
      case "RETURN":
        return "bg-teal-500/10 text-teal-400 border-teal-500/20";
      default:
        return "bg-slate-500/10 text-slate-400 border-slate-500/20";
    }
  };

  const hasActiveFilters =
    search !== "" ||
    selectedModule !== "ALL" ||
    selectedAction !== "ALL" ||
    selectedUser !== "ALL" ||
    startDate !== "" ||
    endDate !== "";

  return (
    <div className="space-y-6">
      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0f172a]/60 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-lg relative overflow-hidden group hover:border-indigo-500/30 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Total System Events</p>
              <h3 className="text-2xl font-bold text-white mt-1">{stats.totalEvents.toLocaleString()}</h3>
            </div>
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
              <Layers size={22} />
            </div>
          </div>
          <div className="mt-3 text-xs text-zinc-400 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
            <span>Immutable activity trail</span>
          </div>
        </div>

        <div className="bg-[#0f172a]/60 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-lg relative overflow-hidden group hover:border-emerald-500/30 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Logged Today</p>
              <h3 className="text-2xl font-bold text-emerald-400 mt-1">{stats.todayCount.toLocaleString()}</h3>
            </div>
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
              <Activity size={22} />
            </div>
          </div>
          <div className="mt-3 text-xs text-zinc-400 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Real-time stream active</span>
          </div>
        </div>

        <div className="bg-[#0f172a]/60 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-lg relative overflow-hidden group hover:border-cyan-500/30 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Active Actors</p>
              <h3 className="text-2xl font-bold text-cyan-400 mt-1">{stats.distinctUsers.toLocaleString()}</h3>
            </div>
            <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400">
              <User size={22} />
            </div>
          </div>
          <div className="mt-3 text-xs text-zinc-400 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
            <span>Unique operator identities</span>
          </div>
        </div>

        <div className="bg-[#0f172a]/60 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-lg relative overflow-hidden group hover:border-rose-500/30 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Critical Actions</p>
              <h3 className="text-2xl font-bold text-rose-400 mt-1">{stats.criticalCount.toLocaleString()}</h3>
            </div>
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400">
              <AlertTriangle size={22} />
            </div>
          </div>
          <div className="mt-3 text-xs text-zinc-400 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
            <span>Deletions, Disposals & Archivals</span>
          </div>
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div className="bg-[#0f172a]/80 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          {/* Search bar */}
          <div className="relative flex-1 min-w-[240px]">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="Search by entity, operator, IP, or keywords..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 bg-black/40 border border-white/10 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Quick links & Refresh */}
          <div className="flex items-center gap-2">
            <Link
              href="/reports/audit-log"
              className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-semibold transition-all hover:scale-[1.02]"
            >
              <FileSpreadsheet size={15} />
              <span>Export Audit Report</span>
              <ExternalLink size={12} className="opacity-70" />
            </Link>

            <button
              type="button"
              onClick={() => fetchAuditLogs()}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 rounded-xl text-xs font-medium transition-colors"
              title="Refresh Logs"
            >
              <RotateCcw size={14} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Dropdown Filters Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 pt-2 border-t border-white/5 text-xs">
          {/* Module Filter */}
          <div>
            <label className="block text-[10px] uppercase font-semibold text-zinc-400 mb-1">Module</label>
            <select
              value={selectedModule}
              onChange={(e) => {
                setSelectedModule(e.target.value);
                setPage(1);
              }}
              className="w-full px-2.5 py-1.5 bg-black/40 border border-white/10 rounded-lg text-zinc-200 focus:outline-none focus:border-indigo-500 text-xs"
            >
              {MODULES.map((m) => (
                <option key={m} value={m} className="bg-slate-900 text-white">
                  {m === "ALL" ? "All Modules" : m}
                </option>
              ))}
            </select>
          </div>

          {/* Action Filter */}
          <div>
            <label className="block text-[10px] uppercase font-semibold text-zinc-400 mb-1">Action</label>
            <select
              value={selectedAction}
              onChange={(e) => {
                setSelectedAction(e.target.value);
                setPage(1);
              }}
              className="w-full px-2.5 py-1.5 bg-black/40 border border-white/10 rounded-lg text-zinc-200 focus:outline-none focus:border-indigo-500 text-xs"
            >
              {ACTIONS.map((a) => (
                <option key={a} value={a} className="bg-slate-900 text-white">
                  {a === "ALL" ? "All Actions" : a}
                </option>
              ))}
            </select>
          </div>

          {/* User Filter */}
          <div>
            <label className="block text-[10px] uppercase font-semibold text-zinc-400 mb-1">Actor / User</label>
            <select
              value={selectedUser}
              onChange={(e) => {
                setSelectedUser(e.target.value);
                setPage(1);
              }}
              className="w-full px-2.5 py-1.5 bg-black/40 border border-white/10 rounded-lg text-zinc-200 focus:outline-none focus:border-indigo-500 text-xs"
            >
              <option value="ALL" className="bg-slate-900 text-white">
                All Users
              </option>
              {stats.usersList?.map((u) => (
                <option key={u} value={u} className="bg-slate-900 text-white">
                  {u}
                </option>
              ))}
            </select>
          </div>

          {/* Start Date */}
          <div>
            <label className="block text-[10px] uppercase font-semibold text-zinc-400 mb-1">Start Date</label>
            <div className="relative">
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPage(1);
                }}
                className="w-full px-2.5 py-1 bg-black/40 border border-white/10 rounded-lg text-zinc-200 focus:outline-none focus:border-indigo-500 text-xs"
              />
            </div>
          </div>

          {/* End Date & Reset */}
          <div className="flex items-end gap-1.5">
            <div className="flex-1">
              <label className="block text-[10px] uppercase font-semibold text-zinc-400 mb-1">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(1);
                }}
                className="w-full px-2.5 py-1 bg-black/40 border border-white/10 rounded-lg text-zinc-200 focus:outline-none focus:border-indigo-500 text-xs"
              />
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-lg transition-colors"
                title="Clear all filters"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-[#0f172a]/80 backdrop-blur-md border border-white/10 rounded-2xl shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-white/10 text-zinc-400 uppercase text-[10px] tracking-wider font-semibold">
                <th className="py-3.5 px-4">Date & Time</th>
                <th className="py-3.5 px-4">User</th>
                <th className="py-3.5 px-4">Module</th>
                <th className="py-3.5 px-4">Action</th>
                <th className="py-3.5 px-4">Target Entity</th>
                <th className="py-3.5 px-4">IP Address</th>
                <th className="py-3.5 px-4">Event Narrative</th>
                <th className="py-3.5 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-zinc-200">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={8} className="py-4 px-4">
                      <div className="h-4 bg-white/5 rounded w-full"></div>
                    </td>
                  </tr>
                ))
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-zinc-400">
                    <ShieldCheck size={36} className="mx-auto text-zinc-600 mb-2" />
                    <p className="text-sm font-semibold text-zinc-300">No audit records match your filters</p>
                    <p className="text-xs text-zinc-500 mt-1">Try broadening your search term or date range.</p>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 text-indigo-400 border border-white/10 rounded-lg text-xs"
                      >
                        <RotateCcw size={12} />
                        Reset Filters
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr
                    key={log.id}
                    onClick={() => setSelectedLog(log)}
                    className="hover:bg-white/[0.03] transition-colors cursor-pointer group"
                  >
                    {/* Timestamp */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-zinc-300">
                        <Clock size={13} className="text-zinc-500" />
                        <span>{new Date(log.date).toLocaleDateString()}</span>
                        <span className="text-zinc-500 font-mono text-[11px]">
                          {new Date(log.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                        </span>
                      </div>
                    </td>

                    {/* User */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-[10px] font-bold text-white uppercase shadow">
                          {log.user.slice(0, 2)}
                        </div>
                        <span className="font-medium text-zinc-100">{log.user}</span>
                      </div>
                    </td>

                    {/* Module */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-white/5 text-zinc-300 border border-white/10">
                        {log.module}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold border uppercase tracking-wider ${getActionBadgeClass(
                          log.action
                        )}`}
                      >
                        {log.action}
                      </span>
                    </td>

                    {/* Target Entity */}
                    <td className="py-3 px-4 max-w-[180px] truncate">
                      <span className="font-medium text-zinc-200" title={log.entityName || "-"}>
                        {log.entityName || log.entityId || "-"}
                      </span>
                    </td>

                    {/* IP Address */}
                    <td className="py-3 px-4 whitespace-nowrap font-mono text-[11px] text-zinc-400">
                      <div className="flex items-center gap-1">
                        <Globe size={11} className="text-zinc-500" />
                        <span>{log.ipAddress || "127.0.0.1"}</span>
                      </div>
                    </td>

                    {/* Narrative */}
                    <td className="py-3 px-4 max-w-[280px] truncate text-zinc-400" title={log.details || ""}>
                      {log.details || "-"}
                    </td>

                    {/* Action button */}
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedLog(log);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-white/5 hover:bg-indigo-600 hover:text-white text-zinc-300 border border-white/10 rounded-lg text-[11px] font-medium transition-all group-hover:border-indigo-500/40"
                      >
                        <Eye size={12} />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination & Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 border-t border-white/10 bg-white/[0.01] gap-3 text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <span>
              Showing <span className="font-semibold text-zinc-200">{logs.length}</span> of{" "}
              <span className="font-semibold text-zinc-200">{totalCount.toLocaleString()}</span> entries
            </span>
            <span className="text-zinc-600">•</span>
            <div className="flex items-center gap-1">
              <span>Per page:</span>
              <select
                value={limit}
                onChange={(e) => {
                  setLimit(parseInt(e.target.value));
                  setPage(1);
                }}
                className="bg-black/40 border border-white/10 rounded px-2 py-0.5 text-zinc-200 text-xs focus:outline-none"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="flex items-center gap-1 px-3 py-1.5 bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed text-zinc-300 border border-white/10 rounded-lg transition-colors"
            >
              <ChevronLeft size={14} />
              <span>Previous</span>
            </button>

            <span className="px-2 font-medium text-zinc-300">
              Page {page} of {Math.max(1, totalPages)}
            </span>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="flex items-center gap-1 px-3 py-1.5 bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed text-zinc-300 border border-white/10 rounded-lg transition-colors"
            >
              <span>Next</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* State Diff Modal */}
      {selectedLog && (
        <AuditLogDiffModal log={selectedLog} onClose={() => setSelectedLog(null)} />
      )}
    </div>
  );
}
