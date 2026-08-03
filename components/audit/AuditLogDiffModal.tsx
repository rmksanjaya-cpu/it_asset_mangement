"use client";

import React, { useState } from "react";
import {
  X,
  Clock,
  User,
  Globe,
  Layers,
  ArrowRight,
  PlusCircle,
  MinusCircle,
  Edit3,
  Copy,
  Check,
  Code,
  Table as TableIcon,
} from "lucide-react";

export interface AuditLogEntry {
  id: string;
  date: string | Date;
  user: string;
  module: string;
  action: string;
  entityId?: string | null;
  entityName?: string | null;
  details?: string | null;
  ipAddress?: string | null;
  previousValue?: string | null;
  newValue?: string | null;
}

interface AuditLogDiffModalProps {
  log: AuditLogEntry | null;
  onClose: () => void;
}

export function AuditLogDiffModal({ log, onClose }: AuditLogDiffModalProps) {
  const [viewMode, setViewMode] = useState<"visual" | "raw">("visual");
  const [copied, setCopied] = useState(false);

  if (!log) return null;

  let prevObj: Record<string, any> | null = null;
  let newObj: Record<string, any> | null = null;

  try {
    if (log.previousValue) {
      prevObj = typeof log.previousValue === "string" ? JSON.parse(log.previousValue) : log.previousValue;
    }
  } catch (e) {
    prevObj = null;
  }

  try {
    if (log.newValue) {
      newObj = typeof log.newValue === "string" ? JSON.parse(log.newValue) : log.newValue;
    }
  } catch (e) {
    newObj = null;
  }

  const allKeys = Array.from(
    new Set([...(prevObj ? Object.keys(prevObj) : []), ...(newObj ? Object.keys(newObj) : [])])
  ).sort();

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getActionColor = (action: string) => {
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

  const formatVal = (val: any) => {
    if (val === null || val === undefined) return <span className="text-zinc-500 italic">null</span>;
    if (typeof val === "boolean") return <span className="text-cyan-400 font-mono">{val ? "true" : "false"}</span>;
    if (typeof val === "number") return <span className="text-amber-400 font-mono">{val}</span>;
    if (typeof val === "object") return <span className="text-zinc-400 font-mono text-xs">{JSON.stringify(val)}</span>;
    return <span className="text-zinc-200">{String(val)}</span>;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div
        className="relative w-full max-w-4xl max-h-[90vh] bg-[#0c1322] border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-zinc-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <span
              className={`px-2.5 py-1 text-xs font-semibold rounded-md border tracking-wider uppercase ${getActionColor(
                log.action
              )}`}
            >
              {log.action}
            </span>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>{log.entityName || log.module}</span>
                {log.entityId && (
                  <span className="text-xs font-mono text-zinc-400 font-normal">#{log.entityId.slice(0, 8)}</span>
                )}
              </h2>
              <p className="text-xs text-zinc-400 flex items-center gap-2 mt-0.5">
                <span className="flex items-center gap-1">
                  <Layers size={13} className="text-indigo-400" />
                  {log.module}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Clock size={13} className="text-zinc-400" />
                  {new Date(log.date).toLocaleString()}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex bg-black/40 p-0.5 rounded-lg border border-white/10 text-xs">
              <button
                type="button"
                onClick={() => setViewMode("visual")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-all ${
                  viewMode === "visual"
                    ? "bg-indigo-600 text-white shadow"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <TableIcon size={13} />
                Visual Diff
              </button>
              <button
                type="button"
                onClick={() => setViewMode("raw")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-all ${
                  viewMode === "raw"
                    ? "bg-indigo-600 text-white shadow"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <Code size={13} />
                Raw JSON
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-zinc-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Audit Meta Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 px-6 py-3 bg-white/[0.01] border-b border-white/5 text-xs text-zinc-300">
          <div className="flex items-center gap-2">
            <User size={14} className="text-indigo-400" />
            <div>
              <span className="text-zinc-500 block text-[10px] uppercase font-semibold">User</span>
              <span className="font-medium text-zinc-200">{log.user}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Globe size={14} className="text-emerald-400" />
            <div>
              <span className="text-zinc-500 block text-[10px] uppercase font-semibold">IP Address</span>
              <span className="font-mono text-zinc-200">{log.ipAddress || "Unknown"}</span>
            </div>
          </div>
          <div className="col-span-2 flex items-center justify-between">
            <div>
              <span className="text-zinc-500 block text-[10px] uppercase font-semibold">Details</span>
              <span className="text-zinc-200 line-clamp-1">{log.details || "No narrative details provided"}</span>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(JSON.stringify(log, null, 2))}
              className="flex items-center gap-1 text-[11px] px-2 py-1 bg-white/5 hover:bg-white/10 rounded border border-white/10 text-zinc-300 transition-colors"
            >
              {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
              {copied ? "Copied" : "Copy Event"}
            </button>
          </div>
        </div>

        {/* Diff Content Area */}
        <div className="flex-1 overflow-y-auto p-6">
          {viewMode === "visual" ? (
            <div className="space-y-4">
              {allKeys.length === 0 ? (
                <div className="py-12 text-center text-zinc-400 bg-white/[0.02] border border-white/5 rounded-xl">
                  <p className="text-sm font-medium">No state payload captured for this action.</p>
                  <p className="text-xs text-zinc-500 mt-1">Narrative: {log.details || "N/A"}</p>
                </div>
              ) : (
                <div className="border border-white/10 rounded-xl overflow-hidden bg-black/20">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-white/5 border-b border-white/10 text-zinc-400 uppercase text-[10px] tracking-wider font-semibold">
                        <th className="py-2.5 px-4 w-1/4">Field / Property</th>
                        <th className="py-2.5 px-4 w-[35%]">Previous State</th>
                        <th className="py-2.5 px-4 w-10 text-center"></th>
                        <th className="py-2.5 px-4 w-[35%]">New State</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {allKeys.map((key) => {
                        const prevVal = prevObj ? prevObj[key] : undefined;
                        const newVal = newObj ? newObj[key] : undefined;
                        const isAdded = prevVal === undefined && newVal !== undefined;
                        const isRemoved = prevVal !== undefined && newVal === undefined;
                        const isModified =
                          prevVal !== undefined &&
                          newVal !== undefined &&
                          JSON.stringify(prevVal) !== JSON.stringify(newVal);
                        const isUnchanged = !isAdded && !isRemoved && !isModified;

                        let rowBg = "hover:bg-white/[0.02]";
                        if (isModified) rowBg = "bg-amber-500/[0.04] hover:bg-amber-500/[0.08]";
                        if (isAdded) rowBg = "bg-emerald-500/[0.04] hover:bg-emerald-500/[0.08]";
                        if (isRemoved) rowBg = "bg-rose-500/[0.04] hover:bg-rose-500/[0.08]";

                        return (
                          <tr key={key} className={`transition-colors ${rowBg}`}>
                            <td className="py-2.5 px-4 font-mono font-medium text-zinc-300 flex items-center gap-2">
                              {isModified && <Edit3 size={12} className="text-amber-400" />}
                              {isAdded && <PlusCircle size={12} className="text-emerald-400" />}
                              {isRemoved && <MinusCircle size={12} className="text-rose-400" />}
                              {isUnchanged && <span className="w-3" />}
                              {key}
                            </td>
                            <td className={`py-2.5 px-4 break-all ${isRemoved ? "bg-rose-500/10 text-rose-200" : ""}`}>
                              {formatVal(prevVal)}
                            </td>
                            <td className="py-2.5 px-2 text-center text-zinc-600">
                              {(isModified || isAdded || isRemoved) && (
                                <ArrowRight size={13} className="text-indigo-400 inline" />
                              )}
                            </td>
                            <td className={`py-2.5 px-4 break-all ${isAdded ? "bg-emerald-500/10 text-emerald-200" : isModified ? "bg-amber-500/10 text-amber-200" : ""}`}>
                              {formatVal(newVal)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-400"></span> Previous State Payload
                </span>
                <pre className="flex-1 p-4 bg-black/40 border border-white/10 rounded-xl text-xs font-mono text-zinc-300 overflow-x-auto max-h-96">
                  {prevObj ? JSON.stringify(prevObj, null, 2) : "// null (Initial creation or uncaptured)"}
                </pre>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span> New State Payload
                </span>
                <pre className="flex-1 p-4 bg-black/40 border border-white/10 rounded-xl text-xs font-mono text-zinc-300 overflow-x-auto max-h-96">
                  {newObj ? JSON.stringify(newObj, null, 2) : "// null (Decommissioned or deleted)"}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-white/10 bg-white/[0.02] text-xs text-zinc-400">
          <span>Audit ID: <span className="font-mono text-zinc-300">{log.id}</span></span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg transition-colors font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
