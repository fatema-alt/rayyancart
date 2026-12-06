"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  FileText,
  Plus,
  Search,
  ExternalLink,
  Pencil,
  Trash2,
  RefreshCw,
  Rocket,
  Globe,
  Layers,
  X,
  Copy,
  Check,
} from "lucide-react";

interface BuilderPageSummary {
  slug: string;
  title: string;
  publicUrl: string;
  isSystem: boolean;
  status?: "DRAFT" | "PUBLISHED";
  blocks?: Array<{ id: string; type: string }>;
  updatedAt?: string;
}

export default function AdminPagesTab({ isDarkMode }: { isDarkMode: boolean }) {
  const [pages, setPages] = useState<BuilderPageSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "custom" | "system">("all");
  const [pageToDelete, setPageToDelete] = useState<BuilderPageSummary | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const notify = (type: "ok" | "err", text: string) => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 3500);
  };

  const loadPages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/builder", { cache: "no-store" });
      const data = await res.json();
      if (data.success && Array.isArray(data.pages)) {
        setPages(data.pages);
      } else {
        notify("err", data.error || "Could not load pages");
      }
    } catch {
      notify("err", "Failed to load pages");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPages();
  }, [loadPages]);

  const handleConfirmDelete = async () => {
    if (!pageToDelete || pageToDelete.isSystem || deleting) return;
    setDeleting(true);
    try {
      const res = await fetch("/api/admin/builder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete_page", slug: pageToDelete.slug }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        try {
          localStorage.removeItem(`rayyancart_builder_draft_${pageToDelete.slug}`);
        } catch {
          // ignore
        }
        const removedTitle = pageToDelete.title;
        setPages((prev) => prev.filter((p) => p.slug !== pageToDelete.slug));
        setPageToDelete(null);
        notify("ok", `Deleted "${removedTitle}"`);
      } else {
        notify("err", data.error || "Failed to delete page");
      }
    } catch {
      notify("err", "Failed to delete page");
    } finally {
      setDeleting(false);
    }
  };

  const handleCopyUrl = async (page: BuilderPageSummary) => {
    try {
      const fullUrl = `${window.location.origin}${page.publicUrl}`;
      await navigator.clipboard.writeText(fullUrl);
      setCopiedSlug(page.slug);
      setTimeout(() => setCopiedSlug(null), 1800);
    } catch {
      notify("err", "Could not copy URL");
    }
  };

  const customCount = pages.filter((p) => !p.isSystem).length;
  const systemCount = pages.filter((p) => p.isSystem).length;

  const filteredPages = pages.filter((p) => {
    if (filter === "custom" && p.isSystem) return false;
    if (filter === "system" && !p.isSystem) return false;
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q) ||
      p.publicUrl.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div
        className={`p-5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
          isDarkMode
            ? "bg-gradient-to-r from-[#240046]/80 via-[#160B28] to-[#131929] border-purple-500/30"
            : "bg-white border-slate-200 shadow-xs"
        }`}
      >
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/15 text-amber-300 text-[11px] font-bold border border-amber-400/30 mb-1.5">
            <FileText className="w-3.5 h-3.5" />
            <span>Storefront &amp; Landing Pages</span>
          </div>
          <h2 className="text-lg font-black text-white">Pages</h2>
          <p className="text-xs text-slate-300/80 mt-0.5">
            View, edit, or delete existing pages, or launch a new landing/custom page in the Visual Page Builder.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadPages}
            disabled={loading}
            className="h-9 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-purple-500/25 text-xs font-semibold text-purple-100 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          <Link
            href="/admin/builder?new=1"
            className="h-9 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 shadow-lg shadow-amber-500/15 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Page</span>
          </Link>
        </div>
      </div>

      {banner && (
        <div
          className={`px-4 py-2.5 rounded-xl border text-xs font-semibold ${
            banner.type === "ok"
              ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
              : "bg-rose-500/15 border-rose-500/30 text-rose-200"
          }`}
        >
          {banner.text}
        </div>
      )}

      {/* Filters & Search */}
      <div
        className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
        }`}
      >
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", label: `All Pages (${pages.length})` },
            { id: "custom", label: `Landing & Custom (${customCount})` },
            { id: "system", label: `Core Pages (${systemCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as "all" | "custom" | "system")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                filter === tab.id
                  ? "bg-amber-400 text-slate-950"
                  : isDarkMode
                    ? "bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title or /slug..."
            className={`w-full h-9 pl-8 pr-3 rounded-lg border text-xs focus:outline-none ${
              isDarkMode
                ? "bg-[#0C101C] border-slate-800 text-white placeholder:text-slate-500 focus:border-amber-400/60"
                : "bg-slate-50 border-slate-200 text-slate-900"
            }`}
          />
        </div>
      </div>

      {/* Pages Grid / List */}
      {loading ? (
        <div className="p-10 rounded-2xl border border-slate-800 bg-[#131929] text-center text-xs text-slate-400">
          Loading pages...
        </div>
      ) : filteredPages.length === 0 ? (
        <div className="p-10 rounded-2xl border border-dashed border-purple-500/30 bg-[#131929] text-center space-y-3">
          <p className="text-sm font-bold text-white">No matching pages found</p>
          <p className="text-xs text-slate-400">
            Create a new high-converting COD landing page or custom storefront page in the Visual Builder.
          </p>
          <Link
            href="/admin/builder?new=1"
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold"
          >
            <Rocket className="w-3.5 h-3.5" />
            <span>Add New Page</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredPages.map((p) => {
            const blockCount = Array.isArray(p.blocks) ? p.blocks.length : 0;
            return (
              <div
                key={p.slug}
                className={`p-4 rounded-2xl border flex flex-col justify-between gap-4 transition ${
                  isDarkMode
                    ? "bg-[#131929] border-purple-500/20 hover:border-amber-400/50"
                    : "bg-white border-slate-200 hover:border-purple-400 shadow-xs"
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap mb-1">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wide ${
                            p.isSystem
                              ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                              : "bg-amber-400/15 text-amber-300 border border-amber-400/30"
                          }`}
                        >
                          {p.isSystem ? "Core Page" : "Landing / Custom"}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            p.status === "PUBLISHED"
                              ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                              : "bg-slate-700/60 text-amber-200 border border-amber-400/25"
                          }`}
                        >
                          {p.status === "PUBLISHED" ? "Live" : "Draft"}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-white truncate">{p.title}</h3>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#0C0616] border border-purple-500/20 text-[11px]">
                    <span className="font-mono text-amber-300/90 truncate flex items-center gap-1.5">
                      <Globe className="w-3 h-3 shrink-0 text-purple-300" />
                      <span className="truncate">{p.publicUrl}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(p)}
                      className="text-purple-300 hover:text-white shrink-0 cursor-pointer"
                      title="Copy live URL"
                    >
                      {copiedSlug === p.slug ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-3 text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5 text-purple-400" />
                      {blockCount} {blockCount === 1 ? "section" : "sections"}
                    </span>
                    {p.updatedAt && (
                      <span>Updated {new Date(p.updatedAt).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                  <Link
                    href={`/admin/builder?page=${encodeURIComponent(p.slug)}`}
                    className="flex-1 h-8 px-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-1.5 transition"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit in Builder</span>
                  </Link>

                  <a
                    href={p.publicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-8 px-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-purple-500/25 text-purple-200 text-xs inline-flex items-center justify-center"
                    title="Open live page"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  {!p.isSystem && (
                    <button
                      type="button"
                      onClick={() => setPageToDelete(p)}
                      className="h-8 px-2.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/80 border border-rose-500/35 text-rose-200 text-xs inline-flex items-center justify-center cursor-pointer"
                      title={`Delete "${p.title}"`}
                      aria-label={`Delete ${p.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {pageToDelete && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#160B28] border border-rose-500/40 rounded-2xl shadow-2xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/35 flex items-center justify-center text-rose-300 shrink-0">
                  <Trash2 className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-white">Delete Page?</h3>
                  <p className="text-xs text-purple-300/80 mt-0.5">
                    This action permanently deletes this page from your store.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !deleting && setPageToDelete(null)}
                className="p-1 rounded hover:bg-white/10 text-purple-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-[#0C0616] border border-purple-500/25 space-y-1 text-xs">
              <p className="font-semibold text-white">{pageToDelete.title}</p>
              <p className="text-amber-300/90 font-mono text-[11px]">{pageToDelete.publicUrl}</p>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setPageToDelete(null)}
                className="h-9 px-4 rounded-lg bg-white/5 hover:bg-white/10 text-purple-200 text-xs cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="h-9 px-4 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{deleting ? "Deleting..." : "Delete Page"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
