"use client";

import { useEffect, useState } from "react";
import { Activity, RefreshCw, Search, ShieldCheck, X } from "lucide-react";

const ENTITY_FILTERS = [
  { id: "ALL", label: "All Activity" },
  { id: "Order", label: "Orders" },
  { id: "Product", label: "Products" },
  { id: "CmsPage", label: "Pages" },
  { id: "SiteSetting", label: "Settings" },
  { id: "AdminUser", label: "Staff & Auth" },
  { id: "Coupon", label: "Coupons" },
];

export default function AdminAuditTab({ isDarkMode }: { isDarkMode: boolean }) {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [entityFilter, setEntityFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const fetchLogs = async (nextEntity = entityFilter, nextSearch = search) => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (nextEntity !== "ALL") params.set("entityType", nextEntity);
      if (nextSearch.trim()) params.set("search", nextSearch.trim());
      const res = await fetch(`/api/admin/audit?${params.toString()}`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.logs)) {
        setLogs(data.logs);
      } else {
        setError(data.error || "Failed to load audit logs.");
      }
    } catch {
      setError("Network error while loading audit logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs(entityFilter, search);
  }, [entityFilter]);

  const formatDetails = (raw: string | null) => {
    if (!raw) return "—";
    try {
      const parsed = JSON.parse(raw);
      return Object.entries(parsed)
        .map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : String(v)}`)
        .join(" • ");
    } catch {
      return raw;
    }
  };

  return (
    <div
      className={`p-5 rounded-xl border space-y-4 ${
        isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
      }`}
    >
      <div className="pb-4 border-b border-slate-800/40 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-400" />
            <span>Activity &amp; Audit Logs</span>
          </h2>
          <p className="text-xs text-slate-400">
            Super Admin security trail of logins and changes to orders, products, pages, coupons, and settings
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  fetchLogs(entityFilter, search);
                }
              }}
              placeholder="Search user, action, details..."
              className={`h-8 pl-8 pr-7 rounded-lg border text-xs focus:outline-none ${
                isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
              }`}
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  fetchLogs(entityFilter, "");
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => fetchLogs(entityFilter, search)}
            disabled={loading}
            className="h-8 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {ENTITY_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setEntityFilter(f.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              entityFilter === f.id
                ? "bg-indigo-600 text-white"
                : isDarkMode
                ? "bg-[#0C101C] text-slate-400 hover:text-white border border-[#1E2638]"
                : "bg-slate-100 text-slate-600 hover:text-slate-900"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-bold">
          {error}
        </div>
      )}

      {logs.length === 0 ? (
        <div className="py-12 text-center space-y-2">
          <ShieldCheck className="w-8 h-8 text-slate-500 mx-auto" />
          <p className="text-sm font-bold">{loading ? "Loading audit trail..." : "No Audit Events Found"}</p>
          <p className="text-xs text-slate-400">
            {loading ? "Fetching recent administrative actions." : "Try clearing your search or switching entity filters."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr
                className={`border-b text-slate-400 uppercase font-bold text-[10px] tracking-wider ${
                  isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"
                }`}
              >
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Admin</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Target</th>
                <th className="py-3 px-4">Details</th>
                <th className="py-3 px-4">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {logs.map((log) => (
                <tr key={log.id} className={isDarkMode ? "hover:bg-[#182035]" : "hover:bg-slate-50"}>
                  <td className="py-3 px-4 whitespace-nowrap text-slate-400 font-mono text-[11px]">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-indigo-300">@{log.adminUsername}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-mono text-[10px] font-bold">
                      {log.action}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-semibold text-white">{log.entityType}</span>
                    {log.entityId && (
                      <span className="block font-mono text-[10px] text-slate-400 truncate max-w-[140px]">
                        {log.entityId}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-slate-300 max-w-md truncate" title={formatDetails(log.details)}>
                    {formatDetails(log.details)}
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                    {log.ipAddress || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
