"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
  BLOCK_CATALOG,
  PAGE_TEMPLATES,
  createBlockInstance,
  buildLandingFunnelBlocks,
  type PageBlock,
  type PageBlockType,
  type PageDocument,
  type BlockCategoryGroup,
} from "@/lib/pageBuilder";
import type { PublicStorefrontBootstrap } from "@/lib/settingsStore";
import PageBlockRenderer from "@/components/PageBlockRenderer";
import {
  ArrowLeft,
  Monitor,
  Tablet,
  Smartphone,
  LayoutTemplate,
  Image as ImageIcon,
  Eye,
  Save,
  Globe,
  Undo2,
  Redo2,
  GripVertical,
  Plus,
  Trash2,
  Copy,
  ClipboardPaste,
  ChevronUp,
  ChevronDown,
  EyeOff,
  Layers,
  Box,
  Settings2,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  X,
  Upload,
  CheckCircle2,
  Loader2,
  FilePlus2,
  ExternalLink,
  Sparkles,
  Search,
  Rocket,
  Link2,
} from "lucide-react";

type EditablePage = PageDocument & { publicUrl: string; isSystem: boolean };

interface BuilderMediaAsset {
  id: string;
  title: string;
  url: string;
  type: string;
}

interface NavItemDraft {
  id?: string;
  location: string;
  label: string;
  labelBn?: string | null;
  href: string;
  openInNewTab?: boolean;
}

const BLOCK_GROUPS: BlockCategoryGroup[] = [
  "Storefront",
  "Landing Page",
  "Elements",
  "Content & Media",
  "Conversion & Layout",
];

export default function VisualPageBuilder() {
  const [loading, setLoading] = useState(true);
  const [pages, setPages] = useState<EditablePage[]>([]);
  const [activeSlug, setActiveSlug] = useState<string>("home");
  const [bootstrap, setBootstrap] = useState<PublicStorefrontBootstrap | null>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [mediaAssets, setMediaAssets] = useState<BuilderMediaAsset[]>([]);
  const [navItems, setNavItems] = useState<NavItemDraft[]>([]);

  // Global editable copies
  const [globalBrand, setGlobalBrand] = useState({
    name: "",
    nameHighlight: "",
    tagline: "",
    description: "",
  });
  const [globalContact, setGlobalContact] = useState({
    hotline: "",
    whatsapp: "",
    email: "",
    address: "",
    hours: "",
  });
  const [globalTheme, setGlobalTheme] = useState({
    primaryColor: "#240046",
    accentColor: "#F59E0B",
    announcementEnabled: true,
    announcementText: "",
    announcementLink: "/policy/shipping",
    footerAbout: "",
    footerCopyright: "",
  });

  // Builder UI state
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [leftTab, setLeftTab] = useState<"components" | "layers" | "pages" | "site">("components");
  const [blockSearch, setBlockSearch] = useState("");
  const [inspectorMode, setInspectorMode] = useState<"block" | "page" | "global">("page");
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);

  // Clipboard & quick insert
  const [copiedBlock, setCopiedBlock] = useState<PageBlock | null>(null);
  const [quickInsertAtIdx, setQuickInsertAtIdx] = useState<number | null>(null);

  // History (Undo / Redo)
  const [history, setHistory] = useState<PageBlock[][]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  // Drag & Drop state
  const [draggedBlockId, setDraggedBlockId] = useState<string | null>(null);
  const [draggedNewType, setDraggedNewType] = useState<PageBlockType | null>(null);
  const [dropTargetIdx, setDropTargetIdx] = useState<number | null>(null);

  // Modals & notifications
  const [showTemplatesModal, setShowTemplatesModal] = useState(false);
  const [showMediaModal, setShowMediaModal] = useState(false);
  const [mediaPickerCallback, setMediaPickerCallback] = useState<((url: string) => void) | null>(null);
  const [showNewPageModal, setShowNewPageModal] = useState(false);
  const [newPageKind, setNewPageKind] = useState<"landing" | "blank">("landing");
  const [newPageTitle, setNewPageTitle] = useState("");
  const [newPageSlug, setNewPageSlug] = useState("");
  const [newPageProductId, setNewPageProductId] = useState("");
  const [pageToDelete, setPageToDelete] = useState<EditablePage | null>(null);
  const [deletingPage, setDeletingPage] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [newMediaUrl, setNewMediaUrl] = useState("");
  const [newMediaTitle, setNewMediaTitle] = useState("");

  // Save / Draft / Local Recovery state
  const [savingState, setSavingState] = useState<"idle" | "draft" | "publish" | "global">("idle");
  const [statusBanner, setStatusBanner] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [lastSavedText, setLastSavedText] = useState<string>("");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [localRecoveryBlocks, setLocalRecoveryBlocks] = useState<PageBlock[] | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const handledUrlParamsRef = useRef(false);

  const activePage = pages.find((p) => p.slug === activeSlug) || pages[0] || null;
  const activeBlocks = activePage?.blocks || [];
  const selectedBlock = activeBlocks.find((b) => b.id === selectedBlockId) || null;

  const notify = useCallback((type: "ok" | "err", text: string) => {
    setStatusBanner({ type, text });
    setTimeout(() => setStatusBanner(null), 3500);
  }, []);

  const fetchBuilderState = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/builder", { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        const loadedPages: EditablePage[] = data.pages || [];
        setPages(loadedPages);
        setBootstrap(data.bootstrap);
        setProducts(data.products || []);
        setMediaAssets(data.mediaAssets || []);
        setNavItems(data.navItems || []);

        if (data.bootstrap) {
          setGlobalBrand({
            name: data.bootstrap.brand?.name || "RayyanCart",
            nameHighlight: data.bootstrap.brand?.nameHighlight || "CART",
            tagline: data.bootstrap.brand?.tagline || "",
            description: data.bootstrap.brand?.description || "",
          });
          setGlobalContact({
            hotline: data.bootstrap.contact?.hotline || "",
            whatsapp: data.bootstrap.contact?.whatsapp || "",
            email: data.bootstrap.contact?.email || "",
            address: data.bootstrap.contact?.address || "",
            hours: data.bootstrap.contact?.hours || "",
          });
          setGlobalTheme({
            primaryColor: data.bootstrap.themeConfig?.global?.primaryColor || "#240046",
            accentColor: data.bootstrap.themeConfig?.global?.accentColor || "#F59E0B",
            announcementEnabled: data.bootstrap.themeConfig?.announcement?.enabled !== false,
            announcementText: data.bootstrap.themeConfig?.announcement?.text || "",
            announcementLink: data.bootstrap.themeConfig?.announcement?.link || "/policy/shipping",
            footerAbout: data.bootstrap.themeConfig?.footer?.aboutText || "",
            footerCopyright: data.bootstrap.themeConfig?.footer?.copyrightText || "",
          });
        }

        let requestedSlug: string | null = null;
        let shouldOpenNewModal = false;
        if (!handledUrlParamsRef.current && typeof window !== "undefined") {
          handledUrlParamsRef.current = true;
          const params = new URLSearchParams(window.location.search);
          requestedSlug = params.get("page");
          shouldOpenNewModal = params.get("new") === "1" || params.get("new") === "true";
        }

        const initial =
          (requestedSlug && loadedPages.find((p) => p.slug === requestedSlug)) ||
          loadedPages.find((p) => p.slug === "home") ||
          loadedPages[0];
        if (initial) {
          setActiveSlug(initial.slug);
          setHistory([initial.blocks]);
          setHistoryIndex(0);
          if (initial.blocks[0]) {
            setSelectedBlockId(initial.blocks[0].id);
            setInspectorMode("block");
          }
        }
        if (shouldOpenNewModal) {
          setNewPageKind("landing");
          setShowNewPageModal(true);
        }
      }
    } catch {
      notify("err", "Failed to load page builder data");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    fetchBuilderState();
  }, [fetchBuilderState]);

  useEffect(() => {
    if (!activeSlug || typeof window === "undefined") return;
    try {
      const saved = localStorage.getItem(`rc_builder_local_${activeSlug}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setLocalRecoveryBlocks(parsed);
          return;
        }
      }
    } catch {}
    setLocalRecoveryBlocks(null);
  }, [activeSlug]);

  const updateActiveBlocks = useCallback(
    (nextBlocks: PageBlock[], recordHistory = true) => {
      setPages((prev) =>
        prev.map((p) => (p.slug === activeSlug ? { ...p, blocks: nextBlocks } : p))
      );
      setHasUnsavedChanges(true);

      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(`rc_builder_local_${activeSlug}`, JSON.stringify(nextBlocks));
        } catch {}
      }

      if (recordHistory) {
        setHistory((prev) => {
          const sliced = prev.slice(0, historyIndex + 1);
          const nextHist = [...sliced, nextBlocks].slice(-30);
          setHistoryIndex(nextHist.length - 1);
          return nextHist;
        });
      }
    },
    [activeSlug, historyIndex]
  );

  const handleUndo = useCallback(() => {
    if (historyIndex <= 0) return;
    const targetIdx = historyIndex - 1;
    const restored = history[targetIdx];
    if (restored) {
      setHistoryIndex(targetIdx);
      updateActiveBlocks(restored, false);
    }
  }, [history, historyIndex, updateActiveBlocks]);

  const handleRedo = useCallback(() => {
    if (historyIndex >= history.length - 1) return;
    const targetIdx = historyIndex + 1;
    const restored = history[targetIdx];
    if (restored) {
      setHistoryIndex(targetIdx);
      updateActiveBlocks(restored, false);
    }
  }, [history, historyIndex, updateActiveBlocks]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        if (
          document.activeElement?.tagName === "INPUT" ||
          document.activeElement?.tagName === "TEXTAREA"
        ) {
          return;
        }
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleUndo, handleRedo]);

  const handleSelectPage = (slug: string) => {
    const target = pages.find((p) => p.slug === slug);
    if (!target) return;
    setActiveSlug(slug);
    const startingBlocks = target.draftBlocks?.length ? target.draftBlocks : target.blocks;
    if (target.draftBlocks?.length) {
      setPages((prev) => prev.map((p) => (p.slug === slug ? { ...p, blocks: startingBlocks } : p)));
    }
    setHistory([startingBlocks]);
    setHistoryIndex(0);
    setHasUnsavedChanges(false);
    if (startingBlocks[0]) {
      setSelectedBlockId(startingBlocks[0].id);
      setInspectorMode("block");
    } else {
      setSelectedBlockId(null);
      setInspectorMode("page");
    }
  };

  const insertBlockAt = (type: PageBlockType, index: number) => {
    const newBlk = createBlockInstance(type);
    const next = [...activeBlocks];
    next.splice(index, 0, newBlk);
    updateActiveBlocks(next);
    setSelectedBlockId(newBlk.id);
    setInspectorMode("block");
    setRightOpen(true);
    setQuickInsertAtIdx(null);
  };

  const pasteCopiedBlockAt = (index: number) => {
    if (!copiedBlock) return;
    const cloned: PageBlock = {
      ...JSON.parse(JSON.stringify(copiedBlock)),
      id: `blk-${copiedBlock.type}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    };
    const next = [...activeBlocks];
    next.splice(index, 0, cloned);
    updateActiveBlocks(next);
    setSelectedBlockId(cloned.id);
    setInspectorMode("block");
    notify("ok", `Pasted "${cloned.label || cloned.type}"`);
  };

  const moveBlock = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx || toIdx < 0 || toIdx >= activeBlocks.length) return;
    const next = [...activeBlocks];
    const [item] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, item);
    updateActiveBlocks(next);
  };

  const duplicateBlock = (idx: number) => {
    const orig = activeBlocks[idx];
    if (!orig) return;
    const copy: PageBlock = {
      ...JSON.parse(JSON.stringify(orig)),
      id: `blk-${orig.type}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    };
    const next = [...activeBlocks];
    next.splice(idx + 1, 0, copy);
    updateActiveBlocks(next);
    setSelectedBlockId(copy.id);
    setInspectorMode("block");
  };

  const toggleBlockVisibility = (idx: number) => {
    const next = activeBlocks.map((b, i) => (i === idx ? { ...b, visible: !b.visible } : b));
    updateActiveBlocks(next);
  };

  const deleteBlock = (idx: number) => {
    const removed = activeBlocks[idx];
    const next = activeBlocks.filter((_, i) => i !== idx);
    updateActiveBlocks(next);
    if (selectedBlockId === removed?.id) {
      setSelectedBlockId(next[0]?.id || null);
      if (!next[0]) setInspectorMode("page");
    }
  };

  const updateSelectedBlock = (updater: (blk: PageBlock) => PageBlock) => {
    if (!selectedBlockId) return;
    const next = activeBlocks.map((b) => (b.id === selectedBlockId ? updater(b) : b));
    updateActiveBlocks(next);
  };

  const handleDropAt = (e: React.DragEvent, targetIdx: number) => {
    e.preventDefault();
    e.stopPropagation();

    if (draggedNewType) {
      insertBlockAt(draggedNewType, targetIdx);
    } else if (draggedBlockId) {
      const fromIdx = activeBlocks.findIndex((b) => b.id === draggedBlockId);
      if (fromIdx !== -1) {
        const next = [...activeBlocks];
        const [moved] = next.splice(fromIdx, 1);
        const adjustedIdx = fromIdx < targetIdx ? targetIdx - 1 : targetIdx;
        next.splice(Math.max(0, adjustedIdx), 0, moved);
        updateActiveBlocks(next);
      }
    }

    setDraggedBlockId(null);
    setDraggedNewType(null);
    setDropTargetIdx(null);
  };

  const handleSavePage = async (mode: "draft" | "publish") => {
    if (!activePage) return;
    setSavingState(mode);
    try {
      const res = await fetch("/api/admin/builder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_page",
          slug: activePage.slug,
          mode,
          document: {
            __builderVersion: 2,
            slug: activePage.slug,
            title: activePage.title,
            metaTitle: activePage.metaTitle,
            metaDesc: activePage.metaDesc,
            blocks: activePage.blocks,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        notify("err", data.error || "Failed to save page");
      } else {
        setHasUnsavedChanges(false);
        setLocalRecoveryBlocks(null);
        if (typeof window !== "undefined") {
          try {
            localStorage.removeItem(`rc_builder_local_${activePage.slug}`);
          } catch {}
        }
        setPages((prev) =>
          prev.map((p) =>
            p.slug === activePage.slug
              ? { ...p, status: mode === "publish" ? "PUBLISHED" : p.status }
              : p
          )
        );
        const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        setLastSavedText(`${mode === "publish" ? "Published" : "Draft saved"} at ${nowStr}`);
        notify("ok", mode === "publish" ? "Page published live!" : "Draft saved to server");
      }
    } catch {
      notify("err", "Network error while saving");
    } finally {
      setSavingState("idle");
    }
  };

  const handleSaveGlobal = async () => {
    setSavingState("global");
    try {
      const res = await fetch("/api/admin/builder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_global",
          brand: globalBrand,
          contact: globalContact,
          navItems,
          themeConfig: {
            global: {
              primaryColor: globalTheme.primaryColor,
              accentColor: globalTheme.accentColor,
            },
            announcement: {
              enabled: globalTheme.announcementEnabled,
              text: globalTheme.announcementText,
              link: globalTheme.announcementLink,
            },
            footer: {
              aboutText: globalTheme.footerAbout,
              copyrightText: globalTheme.footerCopyright,
            },
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        notify("err", data.error || "Failed to save site settings");
      } else {
        notify("ok", "Header, Footer & Brand saved live!");
      }
    } catch {
      notify("err", "Failed to save global settings");
    } finally {
      setSavingState("idle");
    }
  };

  const handleCreatePage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPageTitle.trim()) return;
    try {
      const pickedProduct = newPageProductId
        ? products.find((p) => p.id === newPageProductId)
        : undefined;
      const initialBlocks =
        newPageKind === "landing"
          ? buildLandingFunnelBlocks(pickedProduct)
          : [
              createBlockInstance("heading", { text: newPageTitle.trim(), eyebrow: "New Page" }),
              createBlockInstance("text"),
              createBlockInstance("cta-banner"),
            ];

      const res = await fetch("/api/admin/builder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_page",
          title: newPageTitle.trim(),
          slug: newPageSlug.trim() || newPageTitle.trim(),
          blocks: initialBlocks,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        notify("err", data.error || "Could not create page");
        return;
      }
      const created: EditablePage = data.page;
      setPages((prev) => [...prev, created]);
      setShowNewPageModal(false);
      setNewPageTitle("");
      setNewPageSlug("");
      setNewPageProductId("");
      setActiveSlug(created.slug);
      setHistory([created.blocks]);
      setHistoryIndex(0);
      setSelectedBlockId(created.blocks[0]?.id || null);
      setInspectorMode(created.blocks[0] ? "block" : "page");
      notify("ok", `Created ${newPageKind === "landing" ? "Landing Page" : "Page"} /pages/${created.slug}`);
    } catch {
      notify("err", "Failed to create page");
    }
  };

  const requestDeletePage = (target?: EditablePage | null) => {
    const page = target || activePage;
    if (!page || page.isSystem) return;
    setPageToDelete(page);
  };

  const confirmDeletePage = async () => {
    if (!pageToDelete || pageToDelete.isSystem || deletingPage) return;
    setDeletingPage(true);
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
        const deletedSlug = pageToDelete.slug;
        const deletedTitle = pageToDelete.title;
        const remaining = pages.filter((p) => p.slug !== deletedSlug);
        setPages(remaining);
        setPageToDelete(null);
        if (activeSlug === deletedSlug && remaining[0]) {
          setActiveSlug(remaining[0].slug);
          setHistory([remaining[0].blocks]);
          setHistoryIndex(0);
          setSelectedBlockId(remaining[0].blocks[0]?.id || null);
          setHasUnsavedChanges(false);
        }
        notify("ok", `Deleted "${deletedTitle}"`);
      } else {
        notify("err", data.error || "Failed to delete page");
      }
    } catch {
      notify("err", "Failed to delete page");
    } finally {
      setDeletingPage(false);
    }
  };

  const handleUploadMediaFile = async (file: File) => {
    setUploadingMedia(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("title", file.name);
      fd.append("category", "BANNER");
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (data.success && data.asset) {
        setMediaAssets((prev) => [data.asset, ...prev]);
        if (mediaPickerCallback) {
          mediaPickerCallback(data.asset.url);
          setShowMediaModal(false);
          setMediaPickerCallback(null);
        }
        notify("ok", "Media uploaded");
      } else {
        notify("err", data.message || "Upload failed");
      }
    } catch {
      notify("err", "Upload failed");
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleAddMediaUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMediaUrl.trim()) return;
    setUploadingMedia(true);
    try {
      const res = await fetch("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newMediaTitle.trim() || "Builder Media Asset",
          url: newMediaUrl.trim(),
          category: "BANNER",
        }),
      });
      const data = await res.json();
      if (data.success && data.asset) {
        setMediaAssets((prev) => [data.asset, ...prev]);
        setNewMediaUrl("");
        setNewMediaTitle("");
        if (mediaPickerCallback) {
          mediaPickerCallback(data.asset.url);
          setShowMediaModal(false);
          setMediaPickerCallback(null);
        }
        notify("ok", "Media added");
      } else {
        notify("err", data.message || "Failed to add media");
      }
    } catch {
      notify("err", "Failed to add media");
    } finally {
      setUploadingMedia(false);
    }
  };

  const openMediaPicker = (onPick?: (url: string) => void) => {
    setMediaPickerCallback(() => onPick || null);
    setShowMediaModal(true);
  };

  const copyPagePublicUrl = () => {
    if (!activePage || typeof window === "undefined" || !navigator.clipboard) return;
    const full = `${window.location.origin}${activePage.publicUrl}`;
    navigator.clipboard.writeText(full);
    notify("ok", `Copied ${full}`);
  };

  if (loading) {
    return (
      <div className="h-screen w-screen bg-[#0D0A14] text-white flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-7 h-7 text-amber-400 animate-spin" />
        <p className="text-sm text-purple-200">Loading Visual Page Builder...</p>
      </div>
    );
  }

  const systemPages = pages.filter((p) => p.isSystem);
  const customLandingPages = pages.filter((p) => !p.isSystem);
  const searchLower = blockSearch.trim().toLowerCase();

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#0C0814] text-slate-100 select-none">
      {/* ==================== TOP STUDIO HEADER BAR ==================== */}
      <header className="h-14 bg-[#140B24] border-b border-purple-500/25 px-3 sm:px-4 flex items-center justify-between gap-2.5 shrink-0 z-30">
        {/* Left: Back + Page Switcher + New Landing Page */}
        <div className="flex items-center gap-2 min-w-0">
          <Link
            href="/admin"
            className="h-8 px-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-purple-500/25 text-xs font-medium text-purple-100 inline-flex items-center gap-1.5 transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Admin</span>
          </Link>

          <select
            value={activeSlug}
            onChange={(e) => handleSelectPage(e.target.value)}
            className="h-8 px-2.5 rounded-lg bg-[#1E1035] border border-purple-500/35 text-xs font-semibold text-white focus:outline-none focus:border-amber-400 cursor-pointer max-w-[165px] sm:max-w-[210px]"
          >
            <optgroup label="Core Store Pages" className="bg-[#18042B]">
              {systemPages.map((p) => (
                <option key={p.slug} value={p.slug} className="bg-[#18042B]">
                  {p.title} ({p.publicUrl})
                </option>
              ))}
            </optgroup>
            {customLandingPages.length > 0 && (
              <optgroup label="Landing & Custom Pages" className="bg-[#18042B]">
                {customLandingPages.map((p) => (
                  <option key={p.slug} value={p.slug} className="bg-[#18042B]">
                    {p.title} ({p.publicUrl})
                  </option>
                ))}
              </optgroup>
            )}
          </select>

          <button
            type="button"
            onClick={() => {
              setNewPageKind("landing");
              setShowNewPageModal(true);
            }}
            className="h-8 px-2.5 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-xs font-medium text-amber-300 inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            title="Create a new high-converting Landing Page"
          >
            <Rocket className="w-3.5 h-3.5" />
            <span className="hidden md:inline">+ Landing Page</span>
          </button>

          <button
            type="button"
            onClick={copyPagePublicUrl}
            className="hidden xl:inline-flex h-8 px-2 rounded-lg bg-white/5 hover:bg-white/10 border border-purple-500/25 text-[11px] text-purple-200 items-center gap-1 cursor-pointer"
            title="Copy live page URL"
          >
            <Link2 className="w-3.5 h-3.5 text-amber-300" />
            <span>Copy URL</span>
          </button>

          {activePage && !activePage.isSystem && (
            <button
              type="button"
              onClick={() => requestDeletePage(activePage)}
              className="h-8 px-2.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/80 border border-rose-500/35 text-[11px] font-medium text-rose-200 inline-flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
              title={`Delete page "${activePage.title}"`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Delete</span>
            </button>
          )}

          <span
            className={`hidden lg:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border ${
              activePage?.status === "PUBLISHED"
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                : "bg-amber-400/15 text-amber-300 border-amber-400/30"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                activePage?.status === "PUBLISHED" ? "bg-emerald-400" : "bg-amber-400"
              }`}
            />
            <span>{activePage?.status === "PUBLISHED" ? "Live" : "Draft"}</span>
          </span>
        </div>

        {/* Center: Viewport Switcher */}
        <div className="hidden md:flex items-center gap-1 bg-[#0C0616] p-1 rounded-lg border border-purple-500/25">
          {[
            { id: "desktop", icon: Monitor, label: "Desktop" },
            { id: "tablet", icon: Tablet, label: "Tablet" },
            { id: "mobile", icon: Smartphone, label: "Mobile" },
          ].map((vp) => {
            const Icon = vp.icon;
            const active = viewport === vp.id;
            return (
              <button
                key={vp.id}
                type="button"
                onClick={() => setViewport(vp.id as any)}
                className={`h-7 px-2.5 rounded-md inline-flex items-center gap-1.5 text-xs transition-colors cursor-pointer ${
                  active
                    ? "bg-amber-400 text-slate-950 font-semibold"
                    : "text-purple-200/75 hover:text-white"
                }`}
                title={`${vp.label} preview`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            );
          })}
        </div>

        {/* Right: Undo/Redo, Templates, Media, Preview, Save Draft, Publish */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="hidden lg:flex items-center gap-1 mr-1">
            <button
              type="button"
              onClick={handleUndo}
              disabled={historyIndex <= 0}
              className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 flex items-center justify-center text-purple-200 cursor-pointer"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={historyIndex >= history.length - 1}
              className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 flex items-center justify-center text-purple-200 cursor-pointer"
              title="Redo (Ctrl+Shift+Z)"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowTemplatesModal(true)}
            className="h-8 px-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-purple-500/25 text-xs text-purple-100 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <LayoutTemplate className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden xl:inline">Templates</span>
          </button>

          <button
            type="button"
            onClick={() => openMediaPicker()}
            className="h-8 px-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-purple-500/25 text-xs text-purple-100 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden xl:inline">Media</span>
          </button>

          <a
            href={activePage?.publicUrl || "/"}
            target="_blank"
            rel="noopener noreferrer"
            className="h-8 px-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-purple-500/25 text-xs text-purple-100 inline-flex items-center gap-1.5 transition-colors"
          >
            <Eye className="w-3.5 h-3.5 text-purple-300" />
            <span className="hidden lg:inline">Preview</span>
          </a>

          <button
            type="button"
            onClick={() => handleSavePage("draft")}
            disabled={savingState !== "idle"}
            className="h-8 px-3 rounded-lg bg-[#24133D] hover:bg-[#311A54] border border-purple-500/35 text-xs font-medium text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            {savingState === "draft" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5 text-purple-300" />
            )}
            <span className="hidden sm:inline">Save Draft</span>
          </button>

          <button
            type="button"
            onClick={() => handleSavePage("publish")}
            disabled={savingState !== "idle"}
            className="h-8 px-3.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            {savingState === "publish" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Globe className="w-3.5 h-3.5" />
            )}
            <span>Publish</span>
          </button>
        </div>
      </header>

      {/* Local Recovery Banner */}
      {localRecoveryBlocks && (
        <div className="bg-amber-950/80 border-b border-amber-500/35 px-4 py-1.5 flex items-center justify-between text-xs text-amber-200 shrink-0">
          <div className="flex items-center gap-3">
            <span>Unsaved local edits are available for this page.</span>
            <button
              type="button"
              onClick={() => {
                updateActiveBlocks(localRecoveryBlocks);
                setLocalRecoveryBlocks(null);
                notify("ok", "Recovered local edits");
              }}
              className="underline font-semibold hover:text-white cursor-pointer"
            >
              Recover local edits
            </button>
            <button
              type="button"
              onClick={() => {
                setLocalRecoveryBlocks(null);
                try {
                  localStorage.removeItem(`rc_builder_local_${activeSlug}`);
                } catch {}
              }}
              className="underline text-amber-300/80 hover:text-white cursor-pointer"
            >
              Use server version
            </button>
          </div>
          {hasUnsavedChanges && <span className="text-[11px] text-amber-300">Unsaved changes</span>}
        </div>
      )}

      {/* Toast Banner */}
      {statusBanner && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl border text-xs font-semibold shadow-2xl flex items-center gap-2 ${
            statusBanner.type === "ok"
              ? "bg-[#1A032F] border-emerald-500/40 text-emerald-300"
              : "bg-rose-950 border-rose-500/40 text-rose-200"
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusBanner.text}</span>
        </div>
      )}

      {/* ==================== SECONDARY SUB-BAR ==================== */}
      <div className="h-10 bg-[#110820] border-b border-purple-500/20 px-3 flex items-center justify-between text-xs shrink-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLeftOpen(!leftOpen)}
            className="h-7 px-2 rounded hover:bg-white/10 text-purple-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            {leftOpen ? <PanelLeftClose className="w-3.5 h-3.5" /> : <PanelLeftOpen className="w-3.5 h-3.5" />}
            <span>Components</span>
          </button>

          {copiedBlock && (
            <button
              type="button"
              onClick={() => pasteCopiedBlockAt(activeBlocks.length)}
              className="h-7 px-2.5 rounded bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/35 text-amber-300 inline-flex items-center gap-1.5 text-[11px] cursor-pointer"
              title="Paste copied block at bottom of page"
            >
              <ClipboardPaste className="w-3.5 h-3.5" />
              <span>Paste &ldquo;{copiedBlock.label || copiedBlock.type}&rdquo;</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 text-purple-200/80">
          <span className="font-medium text-white">{activePage?.title}</span>
          <span className="text-purple-400">•</span>
          <span>{activeBlocks.length} sections</span>
          {lastSavedText && (
            <>
              <span className="hidden md:inline text-purple-400">•</span>
              <span className="hidden md:inline text-[11px] text-purple-300/70">{lastSavedText}</span>
            </>
          )}
          {hasUnsavedChanges && (
            <span className="px-2 py-0.5 rounded bg-amber-400/15 text-amber-300 text-[10px]">
              Modified
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setInspectorMode("page");
              setRightOpen(true);
            }}
            className={`h-7 px-2.5 rounded text-xs cursor-pointer ${
              inspectorMode === "page" ? "bg-purple-800/70 text-white" : "text-purple-200 hover:bg-white/10"
            }`}
          >
            Page SEO
          </button>
          <button
            type="button"
            onClick={() => setRightOpen(!rightOpen)}
            className="h-7 px-2 rounded hover:bg-white/10 text-purple-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>Inspector</span>
            {rightOpen ? <PanelRightClose className="w-3.5 h-3.5" /> : <PanelRightOpen className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* ==================== 3-PANE WORKSPACE ==================== */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* ---------- LEFT PANE: BLOCKS, ELEMENTS, LAYERS, PAGES, SITE ---------- */}
        {leftOpen && (
          <aside className="w-72 bg-[#140B24] border-r border-purple-500/25 flex flex-col shrink-0 overflow-hidden">
            <div className="grid grid-cols-4 border-b border-purple-500/20 text-[11px] font-medium">
              {[
                { id: "components", label: "Blocks", icon: Box },
                { id: "layers", label: "Layers", icon: Layers },
                { id: "pages", label: "Landing", icon: Rocket },
                { id: "site", label: "Site", icon: Settings2 },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = leftTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLeftTab(tab.id as any)}
                    className={`py-2.5 flex flex-col items-center justify-center gap-1 border-b-2 transition-colors cursor-pointer ${
                      active
                        ? "border-amber-400 text-amber-300 bg-white/5"
                        : "border-transparent text-purple-300/75 hover:text-white"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              {leftTab === "components" && (
                <>
                  {/* Quick Block & Element Search */}
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search blocks & elements..."
                      value={blockSearch}
                      onChange={(e) => setBlockSearch(e.target.value)}
                      className="w-full h-8 pl-8 pr-7 rounded-lg bg-[#0C0616] border border-purple-500/30 text-xs text-white placeholder-purple-400/60 focus:outline-none focus:border-amber-400"
                    />
                    <Search className="w-3.5 h-3.5 text-purple-400 absolute left-2.5 top-2.5 pointer-events-none" />
                    {blockSearch && (
                      <button
                        type="button"
                        onClick={() => setBlockSearch("")}
                        className="absolute right-2 top-2 text-purple-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {BLOCK_GROUPS.map((group) => {
                    const items = BLOCK_CATALOG.filter(
                      (b) =>
                        b.category === group &&
                        (!searchLower ||
                          b.name.toLowerCase().includes(searchLower) ||
                          b.description.toLowerCase().includes(searchLower) ||
                          b.category.toLowerCase().includes(searchLower))
                    );
                    if (items.length === 0) return null;

                    return (
                      <div key={group} className="space-y-2">
                        <div className="flex items-center justify-between px-1">
                          <p className="text-[11px] font-semibold text-amber-300/90 uppercase tracking-wider">
                            {group}
                          </p>
                          <span className="text-[10px] text-purple-400">{items.length}</span>
                        </div>
                        <div className="space-y-1.5">
                          {items.map((item) => (
                            <div
                              key={item.type}
                              draggable
                              onDragStart={() => {
                                setDraggedNewType(item.type);
                                setDraggedBlockId(null);
                              }}
                              onDragEnd={() => {
                                setDraggedNewType(null);
                                setDropTargetIdx(null);
                              }}
                              className="group p-2.5 rounded-xl bg-[#1C1030] hover:bg-[#251540] border border-purple-500/25 hover:border-amber-400/50 transition-colors flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <GripVertical className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                                <div className="min-w-0">
                                  <p className="text-xs font-medium text-white truncate">{item.name}</p>
                                  <p className="text-[10px] text-purple-300/70 truncate">{item.description}</p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => insertBlockAt(item.type, activeBlocks.length)}
                                className="w-6 h-6 rounded-md bg-purple-900/70 hover:bg-amber-400 text-purple-200 hover:text-slate-950 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                                title={`Add ${item.name}`}
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </>
              )}

              {leftTab === "layers" && (
                <div className="space-y-2">
                  <p className="text-[11px] text-purple-300/75 mb-2">
                    Click a layer to edit, or drag to reorder.
                  </p>
                  {activeBlocks.length === 0 ? (
                    <div className="p-4 rounded-xl border border-dashed border-purple-500/30 text-center text-xs text-purple-300/70">
                      No sections on this page yet.
                    </div>
                  ) : (
                    activeBlocks.map((blk, idx) => {
                      const isSel = selectedBlockId === blk.id && inspectorMode === "block";
                      return (
                        <div
                          key={blk.id}
                          draggable
                          onDragStart={() => {
                            setDraggedBlockId(blk.id);
                            setDraggedNewType(null);
                          }}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDropTargetIdx(idx);
                          }}
                          onDrop={(e) => handleDropAt(e, idx)}
                          onClick={() => {
                            setSelectedBlockId(blk.id);
                            setInspectorMode("block");
                            setRightOpen(true);
                          }}
                          className={`p-2.5 rounded-xl border text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                            isSel
                              ? "bg-amber-400/15 border-amber-400 text-amber-200"
                              : "bg-[#1C1030] border-purple-500/20 text-purple-100 hover:border-purple-400/50"
                          } ${!blk.visible ? "opacity-50" : ""}`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <GripVertical className="w-3.5 h-3.5 text-purple-400 shrink-0 cursor-grab" />
                            <span className="truncate font-medium">
                              {idx + 1}. {blk.label || blk.type}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleBlockVisibility(idx);
                              }}
                              className="p-1 rounded hover:bg-white/10"
                              title={blk.visible ? "Hide" : "Show"}
                            >
                              {blk.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteBlock(idx);
                              }}
                              className="p-1 rounded hover:bg-rose-500/20 text-rose-300"
                              title="Delete"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {leftTab === "pages" && (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => {
                      setNewPageKind("landing");
                      setShowNewPageModal(true);
                    }}
                    className="w-full h-9 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Rocket className="w-3.5 h-3.5" />
                    <span>Create New Landing Page</span>
                  </button>

                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold text-amber-300/90 uppercase tracking-wider px-1">
                      Landing &amp; Custom Pages ({customLandingPages.length})
                    </p>
                    {customLandingPages.length === 0 ? (
                      <div className="p-3.5 rounded-xl border border-dashed border-purple-500/30 text-xs text-purple-300/75 leading-relaxed">
                        No landing pages yet. Click above to build a high-converting COD landing page for any product.
                      </div>
                    ) : (
                      customLandingPages.map((p) => (
                        <div
                          key={p.slug}
                          onClick={() => handleSelectPage(p.slug)}
                          className={`group p-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                            activeSlug === p.slug
                              ? "bg-amber-400/15 border-amber-400 text-amber-200"
                              : "bg-[#1C1030] border-purple-500/20 text-purple-100 hover:border-purple-400/50"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium truncate flex-1">{p.title}</span>
                            <div className="flex items-center gap-1 shrink-0">
                              <span
                                className={`text-[10px] px-1.5 py-0.5 rounded ${
                                  p.status === "PUBLISHED"
                                    ? "bg-emerald-500/20 text-emerald-300"
                                    : "bg-amber-400/20 text-amber-300"
                                }`}
                              >
                                {p.status === "PUBLISHED" ? "Live" : "Draft"}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  requestDeletePage(p);
                                }}
                                className="p-1 rounded-md text-rose-300/80 hover:text-rose-200 hover:bg-rose-950/70 transition-colors cursor-pointer"
                                title={`Delete "${p.title}"`}
                                aria-label={`Delete ${p.title}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          <p className="text-[10px] text-purple-300/70 truncate mt-1">{p.publicUrl}</p>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="space-y-2 pt-2 border-t border-purple-500/20">
                    <p className="text-[11px] font-semibold text-purple-300/80 uppercase tracking-wider px-1">
                      Core Store Pages
                    </p>
                    {systemPages.map((p) => (
                      <div
                        key={p.slug}
                        onClick={() => handleSelectPage(p.slug)}
                        className={`p-2 rounded-xl border text-xs cursor-pointer flex items-center justify-between ${
                          activeSlug === p.slug
                            ? "bg-amber-400/15 border-amber-400 text-amber-200"
                            : "bg-[#1C1030] border-purple-500/20 text-purple-100 hover:border-purple-400/50"
                        }`}
                      >
                        <span className="truncate">{p.title}</span>
                        <span className="text-[10px] text-purple-300/70">{p.publicUrl}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {leftTab === "site" && (
                <div className="space-y-3">
                  <p className="text-[11px] text-purple-300/75">
                    Edit global site elements that appear across every page.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setInspectorMode("global");
                      setRightOpen(true);
                    }}
                    className="w-full p-3 rounded-xl bg-[#1C1030] hover:bg-[#251540] border border-purple-500/30 text-left space-y-1 transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-amber-300">Header, Brand &amp; Colors</p>
                    <p className="text-[11px] text-purple-200/75">
                      Announcement bar, store logo text, navigation menu, and purple/gold palette.
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInspectorMode("global");
                      setRightOpen(true);
                    }}
                    className="w-full p-3 rounded-xl bg-[#1C1030] hover:bg-[#251540] border border-purple-500/30 text-left space-y-1 transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-amber-300">Footer &amp; Store Contact</p>
                    <p className="text-[11px] text-purple-200/75">
                      Phone, WhatsApp, email, address, hours, and footer copyright text.
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInspectorMode("page");
                      setRightOpen(true);
                    }}
                    className="w-full p-3 rounded-xl bg-[#1C1030] hover:bg-[#251540] border border-purple-500/30 text-left space-y-1 transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-white">Current Page SEO</p>
                    <p className="text-[11px] text-purple-200/75">
                      Page title, meta title, and meta description for {activePage?.publicUrl}.
                    </p>
                  </button>
                </div>
              )}
            </div>
          </aside>
        )}

        {/* ---------- CENTER PANE: LIVE RESPONSIVE DRAG-DROP CANVAS ---------- */}
        <main className="flex-1 bg-[#090510] overflow-y-auto p-4 sm:p-6 flex justify-center">
          <div
            className={`w-full transition-[max-width] duration-300 bg-[#120220] rounded-2xl border border-purple-500/30 shadow-2xl overflow-hidden flex flex-col self-start min-h-[75vh] ${
              viewport === "mobile"
                ? "max-w-[390px]"
                : viewport === "tablet"
                ? "max-w-[768px]"
                : "max-w-[1280px]"
            }`}
          >
            {/* Clickable Header Preview Strip */}
            <div
              onClick={() => {
                setInspectorMode("global");
                setSelectedBlockId(null);
                setRightOpen(true);
              }}
              className="cursor-pointer group relative border-b border-purple-500/30"
              title="Click to edit Announcement Bar, Header & Brand"
            >
              {globalTheme.announcementEnabled && (
                <div className="bg-[#140224] px-4 py-1.5 text-center text-[11px] text-amber-300 truncate border-b border-purple-700/30">
                  {globalTheme.announcementText || "Announcement bar text..."}
                </div>
              )}
              <div
                className="px-5 h-14 flex items-center justify-between text-white"
                style={{ backgroundColor: globalTheme.primaryColor || "#240046" }}
              >
                <div className="text-sm font-semibold">
                  {globalBrand.name}
                  {globalBrand.nameHighlight && (
                    <span className="text-amber-400 ml-1">{globalBrand.nameHighlight}</span>
                  )}
                </div>
                <div className="hidden sm:flex items-center gap-4 text-xs text-purple-200">
                  <span>Home</span>
                  <span>Categories</span>
                  <span>Shop</span>
                  <span>About</span>
                  <span>Contact</span>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-amber-400 text-slate-950 text-[11px] font-semibold">
                  Bag 0
                </span>
              </div>
              <div className="absolute inset-0 bg-amber-400/0 group-hover:bg-amber-400/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100 pointer-events-none">
                <span className="px-2.5 py-1 rounded-full bg-[#120220]/90 text-amber-300 text-[11px] font-medium border border-amber-400/40">
                  Click to Edit Header &amp; Brand
                </span>
              </div>
            </div>

            {/* Canvas Blocks Stack */}
            <div className="flex-1">
              {activeBlocks.length === 0 ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDropTargetIdx(0);
                  }}
                  onDrop={(e) => handleDropAt(e, 0)}
                  className={`m-8 p-16 rounded-2xl border-2 border-dashed text-center space-y-3 transition-colors ${
                    dropTargetIdx === 0
                      ? "border-amber-400 bg-amber-400/10"
                      : "border-purple-500/30 bg-[#1A032F]/40"
                  }`}
                >
                  <Sparkles className="w-8 h-8 text-amber-400 mx-auto" />
                  <p className="text-sm font-medium text-white">This page has no sections yet</p>
                  <p className="text-xs text-purple-200/75">
                    Drag a block or element from the left panel here, or click Templates at the top.
                  </p>
                </div>
              ) : (
                activeBlocks.map((block, idx) => {
                  const isSelected = selectedBlockId === block.id && inspectorMode === "block";
                  return (
                    <div key={block.id} className="relative">
                      {/* Drop Zone + Quick Insert Strip Above Block */}
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDropTargetIdx(idx);
                        }}
                        onDragLeave={() => setDropTargetIdx(null)}
                        onDrop={(e) => handleDropAt(e, idx)}
                        className={`relative z-20 flex items-center justify-center transition-all ${
                          draggedBlockId || draggedNewType ? "h-5 -my-1" : "h-3 -my-1.5 group/ins"
                        }`}
                      >
                        {dropTargetIdx === idx ? (
                          <div className="w-full h-1.5 bg-amber-400 rounded-full shadow-lg" />
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setQuickInsertAtIdx(quickInsertAtIdx === idx ? null : idx);
                            }}
                            className="opacity-0 group-hover/ins:opacity-100 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-semibold shadow-md transition-opacity cursor-pointer flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Insert</span>
                          </button>
                        )}
                      </div>

                      {quickInsertAtIdx === idx && (
                        <QuickInsertBar
                          onSelect={(t) => insertBlockAt(t, idx)}
                          onPaste={copiedBlock ? () => pasteCopiedBlockAt(idx) : undefined}
                          copiedLabel={copiedBlock?.label || copiedBlock?.type}
                          onClose={() => setQuickInsertAtIdx(null)}
                        />
                      )}

                      {/* Selectable & Draggable Block Wrapper */}
                      <div
                        draggable
                        onDragStart={() => {
                          setDraggedBlockId(block.id);
                          setDraggedNewType(null);
                        }}
                        onDragEnd={() => {
                          setDraggedBlockId(null);
                          setDropTargetIdx(null);
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedBlockId(block.id);
                          setInspectorMode("block");
                          setRightOpen(true);
                        }}
                        className={`relative group transition-all cursor-pointer ${
                          isSelected
                            ? "ring-2 ring-amber-400 ring-inset z-10"
                            : "hover:ring-1 hover:ring-purple-400/60 hover:ring-inset"
                        } ${!block.visible ? "opacity-40 grayscale" : ""}`}
                      >
                        {/* Floating Block Controls Toolbar */}
                        <div
                          className={`absolute top-2.5 right-3 z-30 flex items-center gap-1 bg-[#140B24]/95 backdrop-blur-md border border-purple-500/40 rounded-lg px-2 py-1 shadow-xl transition-opacity ${
                            isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                          }`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className="text-[11px] font-medium text-amber-300 px-1.5 cursor-grab flex items-center gap-1">
                            <GripVertical className="w-3 h-3" />
                            {block.label || block.type}
                          </span>
                          <div className="w-px h-3.5 bg-purple-500/30" />
                          <button
                            type="button"
                            onClick={() => moveBlock(idx, idx - 1)}
                            disabled={idx === 0}
                            className="p-1 rounded hover:bg-white/10 disabled:opacity-30 text-purple-200 cursor-pointer"
                            title="Move Up"
                          >
                            <ChevronUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveBlock(idx, idx + 1)}
                            disabled={idx === activeBlocks.length - 1}
                            className="p-1 rounded hover:bg-white/10 disabled:opacity-30 text-purple-200 cursor-pointer"
                            title="Move Down"
                          >
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setCopiedBlock(JSON.parse(JSON.stringify(block)));
                              notify("ok", `Copied "${block.label || block.type}" to clipboard`);
                            }}
                            className="p-1 rounded hover:bg-white/10 text-amber-300 cursor-pointer"
                            title="Copy block to paste on any page"
                          >
                            <Link2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => duplicateBlock(idx)}
                            className="p-1 rounded hover:bg-white/10 text-purple-200 cursor-pointer"
                            title="Duplicate"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleBlockVisibility(idx)}
                            className="p-1 rounded hover:bg-white/10 text-purple-200 cursor-pointer"
                            title={block.visible ? "Hide section" : "Show section"}
                          >
                            {block.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteBlock(idx)}
                            className="p-1 rounded hover:bg-rose-500/20 text-rose-300 cursor-pointer"
                            title="Delete section"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <PageBlockRenderer
                          block={block}
                          products={products}
                          categories={bootstrap?.categories}
                          whatsappNumber={globalContact.whatsapp || "8801570243305"}
                          advanceDhaka={bootstrap?.pricing?.advanceDhaka || 70}
                          isPreview={true}
                        />
                      </div>
                    </div>
                  );
                })
              )}

              {/* Bottom Drop Zone + Insert Button */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDropTargetIdx(activeBlocks.length);
                }}
                onDragLeave={() => setDropTargetIdx(null)}
                onDrop={(e) => handleDropAt(e, activeBlocks.length)}
                className="py-5 px-4 flex flex-col items-center justify-center gap-2"
              >
                {dropTargetIdx === activeBlocks.length ? (
                  <div className="w-full h-1.5 bg-amber-400 rounded-full shadow-lg" />
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setQuickInsertAtIdx(
                        quickInsertAtIdx === activeBlocks.length ? null : activeBlocks.length
                      )
                    }
                    className="h-8 px-3.5 rounded-full border border-dashed border-purple-500/40 hover:border-amber-400 text-xs text-purple-200 hover:text-amber-300 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Block or Element</span>
                  </button>
                )}

                {quickInsertAtIdx === activeBlocks.length && (
                  <div className="w-full">
                    <QuickInsertBar
                      onSelect={(t) => insertBlockAt(t, activeBlocks.length)}
                      onPaste={copiedBlock ? () => pasteCopiedBlockAt(activeBlocks.length) : undefined}
                      copiedLabel={copiedBlock?.label || copiedBlock?.type}
                      onClose={() => setQuickInsertAtIdx(null)}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Clickable Footer Preview Strip */}
            <div
              onClick={() => {
                setInspectorMode("global");
                setSelectedBlockId(null);
                setRightOpen(true);
              }}
              className="cursor-pointer group relative bg-[#0C0214] border-t border-purple-900/50 px-6 py-6 text-xs text-purple-300/80"
              title="Click to edit Footer & Contact Info"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-white">
                    {globalBrand.name}
                    {globalBrand.nameHighlight && (
                      <span className="text-amber-400 ml-1">{globalBrand.nameHighlight}</span>
                    )}
                  </p>
                  <p className="text-[11px] mt-1 line-clamp-1">
                    {globalTheme.footerAbout || globalBrand.description}
                  </p>
                </div>
                <div className="text-[11px] text-purple-300/70">
                  {globalContact.hotline} • {globalContact.email}
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-purple-950 flex items-center justify-between text-[11px] text-purple-400">
                <span>{globalTheme.footerCopyright || `© ${new Date().getFullYear()} ${globalBrand.name}`}</span>
                <span className="text-amber-300 opacity-0 group-hover:opacity-100 transition-opacity">
                  Click to Edit Footer
                </span>
              </div>
            </div>
          </div>
        </main>

        {/* ---------- RIGHT PANE: CONTEXTUAL INSPECTOR ---------- */}
        {rightOpen && (
          <aside className="w-80 xl:w-96 bg-[#140B24] border-l border-purple-500/25 flex flex-col shrink-0 overflow-hidden">
            <div className="px-4 py-3 border-b border-purple-500/20 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-semibold text-white">
                  {inspectorMode === "block" && selectedBlock
                    ? selectedBlock.label || selectedBlock.type
                    : inspectorMode === "global"
                    ? "Site Header, Footer & Brand"
                    : "Page Settings & SEO"}
                </h3>
                <p className="text-[11px] text-purple-300/70">
                  {inspectorMode === "block" && selectedBlock
                    ? `Type: ${selectedBlock.type}`
                    : inspectorMode === "global"
                    ? "Applies across all storefront pages"
                    : `Route: ${activePage?.publicUrl}`}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setInspectorMode("page")}
                  className={`px-2 py-1 rounded text-[11px] cursor-pointer ${
                    inspectorMode === "page" ? "bg-amber-400 text-slate-950 font-semibold" : "bg-white/5 text-purple-200"
                  }`}
                >
                  Page
                </button>
                <button
                  type="button"
                  onClick={() => setInspectorMode("global")}
                  className={`px-2 py-1 rounded text-[11px] cursor-pointer ${
                    inspectorMode === "global" ? "bg-amber-400 text-slate-950 font-semibold" : "bg-white/5 text-purple-200"
                  }`}
                >
                  Site
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-5 select-text">
              {inspectorMode === "block" && selectedBlock ? (
                <BlockInspectorForm
                  block={selectedBlock}
                  products={products}
                  onChange={updateSelectedBlock}
                  onPickMedia={openMediaPicker}
                />
              ) : inspectorMode === "global" ? (
                <div className="space-y-5 text-xs">
                  <div className="space-y-3">
                    <p className="font-semibold text-amber-300 uppercase tracking-wider text-[11px]">
                      Brand &amp; Colors
                    </p>
                    <InspectorInput
                      label="Store Name"
                      value={globalBrand.name}
                      onChange={(v) => setGlobalBrand({ ...globalBrand, name: v })}
                    />
                    <InspectorInput
                      label="Highlight Word"
                      value={globalBrand.nameHighlight}
                      onChange={(v) => setGlobalBrand({ ...globalBrand, nameHighlight: v })}
                    />
                    <InspectorInput
                      label="Tagline"
                      value={globalBrand.tagline}
                      onChange={(v) => setGlobalBrand({ ...globalBrand, tagline: v })}
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <label className="block space-y-1">
                        <span className="text-purple-200">Primary Color</span>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={globalTheme.primaryColor}
                            onChange={(e) => setGlobalTheme({ ...globalTheme, primaryColor: e.target.value })}
                            className="w-8 h-8 rounded border border-purple-500/30 bg-transparent cursor-pointer"
                          />
                          <input
                            type="text"
                            value={globalTheme.primaryColor}
                            onChange={(e) => setGlobalTheme({ ...globalTheme, primaryColor: e.target.value })}
                            className="w-full h-8 px-2 rounded bg-[#0C0616] border border-purple-500/30 text-white"
                          />
                        </div>
                      </label>
                      <label className="block space-y-1">
                        <span className="text-purple-200">Accent Gold</span>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={globalTheme.accentColor}
                            onChange={(e) => setGlobalTheme({ ...globalTheme, accentColor: e.target.value })}
                            className="w-8 h-8 rounded border border-purple-500/30 bg-transparent cursor-pointer"
                          />
                          <input
                            type="text"
                            value={globalTheme.accentColor}
                            onChange={(e) => setGlobalTheme({ ...globalTheme, accentColor: e.target.value })}
                            className="w-full h-8 px-2 rounded bg-[#0C0616] border border-purple-500/30 text-white"
                          />
                        </div>
                      </label>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-purple-500/20 space-y-3">
                    <p className="font-semibold text-amber-300 uppercase tracking-wider text-[11px]">
                      Announcement Bar
                    </p>
                    <InspectorToggle
                      label="Show Announcement Bar"
                      checked={globalTheme.announcementEnabled}
                      onChange={(v) => setGlobalTheme({ ...globalTheme, announcementEnabled: v })}
                    />
                    <InspectorTextarea
                      label="Announcement Text"
                      value={globalTheme.announcementText}
                      onChange={(v) => setGlobalTheme({ ...globalTheme, announcementText: v })}
                    />
                    <InspectorInput
                      label="Announcement Link"
                      value={globalTheme.announcementLink}
                      onChange={(v) => setGlobalTheme({ ...globalTheme, announcementLink: v })}
                    />
                  </div>

                  <div className="pt-4 border-t border-purple-500/20 space-y-3">
                    <p className="font-semibold text-amber-300 uppercase tracking-wider text-[11px]">
                      Footer &amp; Store Contact
                    </p>
                    <InspectorTextarea
                      label="Footer About Text"
                      value={globalTheme.footerAbout}
                      onChange={(v) => setGlobalTheme({ ...globalTheme, footerAbout: v })}
                    />
                    <InspectorInput
                      label="Hotline"
                      value={globalContact.hotline}
                      onChange={(v) => setGlobalContact({ ...globalContact, hotline: v })}
                    />
                    <InspectorInput
                      label="WhatsApp Number"
                      value={globalContact.whatsapp}
                      onChange={(v) => setGlobalContact({ ...globalContact, whatsapp: v })}
                    />
                    <InspectorInput
                      label="Support Email"
                      value={globalContact.email}
                      onChange={(v) => setGlobalContact({ ...globalContact, email: v })}
                    />
                    <InspectorInput
                      label="Address"
                      value={globalContact.address}
                      onChange={(v) => setGlobalContact({ ...globalContact, address: v })}
                    />
                    <InspectorInput
                      label="Operating Hours"
                      value={globalContact.hours}
                      onChange={(v) => setGlobalContact({ ...globalContact, hours: v })}
                    />
                    <InspectorInput
                      label="Copyright Text"
                      value={globalTheme.footerCopyright}
                      onChange={(v) => setGlobalTheme({ ...globalTheme, footerCopyright: v })}
                    />
                  </div>

                  <div className="pt-4 border-t border-purple-500/20 space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-amber-300 uppercase tracking-wider text-[11px]">
                        Custom Nav Links
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setNavItems([
                            ...navItems,
                            { location: "HEADER", label: "New Link", href: "/category" },
                          ])
                        }
                        className="px-2 py-1 rounded bg-purple-800/70 hover:bg-purple-700 text-white text-[11px] cursor-pointer"
                      >
                        + Add Link
                      </button>
                    </div>
                    {navItems.map((nav, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-[#0C0616] border border-purple-500/25 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <select
                            value={nav.location}
                            onChange={(e) => {
                              const next = [...navItems];
                              next[idx] = { ...next[idx], location: e.target.value };
                              setNavItems(next);
                            }}
                            className="h-7 px-2 rounded bg-[#18042B] border border-purple-500/30 text-[11px] text-white"
                          >
                            <option value="HEADER">Header</option>
                            <option value="FOOTER_COL_2">Footer Customer</option>
                            <option value="FOOTER_COL_3">Footer Info</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => setNavItems(navItems.filter((_, i) => i !== idx))}
                            className="text-rose-300 hover:text-rose-200 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <InspectorInput
                          label="Label"
                          value={nav.label}
                          onChange={(v) => {
                            const next = [...navItems];
                            next[idx] = { ...next[idx], label: v };
                            setNavItems(next);
                          }}
                        />
                        <InspectorInput
                          label="Href URL"
                          value={nav.href}
                          onChange={(v) => {
                            const next = [...navItems];
                            next[idx] = { ...next[idx], href: v };
                            setNavItems(next);
                          }}
                        />
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveGlobal}
                    disabled={savingState !== "idle"}
                    className="w-full h-10 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {savingState === "global" ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    <span>Save Site Header, Footer &amp; Brand</span>
                  </button>
                </div>
              ) : activePage ? (
                <div className="space-y-4 text-xs">
                  <InspectorInput
                    label="Page Title"
                    value={activePage.title}
                    onChange={(v) => {
                      setPages((prev) =>
                        prev.map((p) => (p.slug === activePage.slug ? { ...p, title: v } : p))
                      );
                      setHasUnsavedChanges(true);
                    }}
                  />
                  <InspectorInput
                    label="SEO Meta Title"
                    value={activePage.metaTitle || ""}
                    onChange={(v) => {
                      setPages((prev) =>
                        prev.map((p) => (p.slug === activePage.slug ? { ...p, metaTitle: v } : p))
                      );
                      setHasUnsavedChanges(true);
                    }}
                  />
                  <InspectorTextarea
                    label="SEO Meta Description"
                    value={activePage.metaDesc || ""}
                    onChange={(v) => {
                      setPages((prev) =>
                        prev.map((p) => (p.slug === activePage.slug ? { ...p, metaDesc: v } : p))
                      );
                      setHasUnsavedChanges(true);
                    }}
                  />

                  <div className="p-3 rounded-xl bg-[#0C0616] border border-purple-500/25 space-y-1.5">
                    <p className="text-purple-300">Public URL</p>
                    <a
                      href={activePage.publicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-amber-300 hover:underline inline-flex items-center gap-1 font-medium"
                    >
                      <span>{activePage.publicUrl}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  {!activePage.isSystem ? (
                    <button
                      type="button"
                      onClick={() => requestDeletePage(activePage)}
                      className="w-full h-9 rounded-xl bg-rose-950/60 hover:bg-rose-900/80 border border-rose-500/35 text-rose-200 font-medium text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Custom Page</span>
                    </button>
                  ) : (
                    <p className="text-[11px] text-purple-300/65 px-1">
                      Core store pages cannot be deleted, but every section inside them can be edited or removed.
                    </p>
                  )}
                </div>
              ) : null}
            </div>
          </aside>
        )}
      </div>

      {/* ==================== TEMPLATES MODAL ==================== */}
      {showTemplatesModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-3xl bg-[#160B28] border border-purple-500/35 rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-purple-500/20 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">Apply a Page Template</h3>
                <p className="text-xs text-purple-300/75 mt-0.5">
                  Replaces current page sections with a pre-built layout (can be undone).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowTemplatesModal(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-purple-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[70vh] overflow-y-auto">
              {PAGE_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    if (bootstrap?.themeConfig) {
                      const next = tpl.createBlocks(bootstrap.themeConfig, products[0]);
                      updateActiveBlocks(next);
                      setSelectedBlockId(next[0]?.id || null);
                      setInspectorMode(next[0] ? "block" : "page");
                    }
                    setShowTemplatesModal(false);
                    notify("ok", `Applied "${tpl.name}" template`);
                  }}
                  className="p-4 rounded-xl bg-[#1F1138] hover:bg-[#2A184B] border border-purple-500/25 hover:border-amber-400/60 text-left space-y-1.5 transition-colors cursor-pointer"
                >
                  <p className="text-sm font-semibold text-amber-300">{tpl.name}</p>
                  <p className="text-xs text-purple-200/80 leading-relaxed">{tpl.description}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== MEDIA LIBRARY PICKER MODAL ==================== */}
      {showMediaModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-4xl max-h-[85vh] bg-[#160B28] border border-purple-500/35 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-purple-500/20 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">Media Library</h3>
                <p className="text-xs text-purple-300/75 mt-0.5">
                  {mediaPickerCallback
                    ? "Click any asset or upload a new file to insert it into the selected block."
                    : "Upload images or videos for your storefront blocks."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowMediaModal(false);
                  setMediaPickerCallback(null);
                }}
                className="p-1.5 rounded-lg hover:bg-white/10 text-purple-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 border-b border-purple-500/20 bg-[#110820] flex flex-col sm:flex-row gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/mp4,video/webm"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUploadMediaFile(file);
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingMedia}
                className="h-9 px-4 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingMedia ? "Uploading..." : "Upload File"}</span>
              </button>

              <form onSubmit={handleAddMediaUrl} className="flex-1 flex gap-2">
                <input
                  type="text"
                  placeholder="Title (optional)"
                  value={newMediaTitle}
                  onChange={(e) => setNewMediaTitle(e.target.value)}
                  className="w-32 h-9 px-2.5 rounded-lg bg-[#1A0D30] border border-purple-500/30 text-xs text-white"
                />
                <input
                  type="url"
                  placeholder="Or paste image / video URL (https://...)"
                  value={newMediaUrl}
                  onChange={(e) => setNewMediaUrl(e.target.value)}
                  className="flex-1 h-9 px-3 rounded-lg bg-[#1A0D30] border border-purple-500/30 text-xs text-white"
                />
                <button
                  type="submit"
                  disabled={uploadingMedia}
                  className="h-9 px-3.5 rounded-lg bg-purple-700 hover:bg-purple-600 text-white text-xs font-medium cursor-pointer shrink-0"
                >
                  Add URL
                </button>
              </form>
            </div>

            <div className="flex-1 overflow-y-auto p-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {mediaAssets.map((asset) => (
                <div
                  key={asset.id}
                  onClick={() => {
                    if (mediaPickerCallback) {
                      mediaPickerCallback(asset.url);
                      setShowMediaModal(false);
                      setMediaPickerCallback(null);
                    } else if (navigator.clipboard) {
                      navigator.clipboard.writeText(asset.url);
                      notify("ok", "Copied asset URL");
                    }
                  }}
                  className="group rounded-xl bg-[#1F1138] border border-purple-500/25 hover:border-amber-400 overflow-hidden cursor-pointer transition-colors"
                >
                  <div className="aspect-square bg-[#120220] relative overflow-hidden">
                    {asset.type === "VIDEO" ? (
                      <div className="w-full h-full flex items-center justify-center text-xs text-amber-300">
                        VIDEO
                      </div>
                    ) : (
                      <img
                        src={asset.url}
                        alt={asset.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    )}
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-medium text-white truncate">{asset.title}</p>
                    <p className="text-[10px] text-purple-300/70 truncate mt-0.5">{asset.url}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== NEW LANDING / CUSTOM PAGE MODAL ==================== */}
      {showNewPageModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreatePage}
            className="w-full max-w-lg bg-[#160B28] border border-purple-500/35 rounded-2xl shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Rocket className="w-4 h-4 text-amber-300" />
                <h3 className="text-sm font-semibold text-white">Create New Landing or Custom Page</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowNewPageModal(false)}
                className="p-1 rounded hover:bg-white/10 text-purple-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setNewPageKind("landing")}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  newPageKind === "landing"
                    ? "bg-amber-400/15 border-amber-400 text-amber-200"
                    : "bg-[#0C0616] border-purple-500/25 text-purple-200"
                }`}
              >
                <p className="text-xs font-semibold">COD Landing Funnel</p>
                <p className="text-[11px] opacity-80 mt-0.5">
                  Hero, stats, benefits, comparison, reviews &amp; instant order form
                </p>
              </button>
              <button
                type="button"
                onClick={() => setNewPageKind("blank")}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  newPageKind === "blank"
                    ? "bg-amber-400/15 border-amber-400 text-amber-200"
                    : "bg-[#0C0616] border-purple-500/25 text-purple-200"
                }`}
              >
                <p className="text-xs font-semibold">Blank / Custom Page</p>
                <p className="text-[11px] opacity-80 mt-0.5">
                  Clean starter canvas to compose with Elements &amp; Blocks
                </p>
              </button>
            </div>

            <InspectorInput
              label="Page Title *"
              value={newPageTitle}
              onChange={(v) => {
                setNewPageTitle(v);
                if (!newPageSlug) {
                  setNewPageSlug(v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""));
                }
              }}
              placeholder="e.g. Talking Flashcards Offer"
            />
            <InspectorInput
              label="URL Slug (live at /pages/slug)"
              value={newPageSlug}
              onChange={setNewPageSlug}
              placeholder="e.g. talking-flashcards-offer"
            />

            {newPageKind === "landing" && products.length > 0 && (
              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-purple-200">
                  Link Featured Product (Auto-fills Hero &amp; COD Order Form)
                </span>
                <select
                  value={newPageProductId}
                  onChange={(e) => setNewPageProductId(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-[#0C0616] border border-purple-500/30 text-xs text-white"
                >
                  <option value="">Default Sample Product</option>
                  {products.map((prod) => (
                    <option key={prod.id} value={prod.id}>
                      {prod.name} (৳{prod.price})
                    </option>
                  ))}
                </select>
              </label>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewPageModal(false)}
                className="h-9 px-4 rounded-lg bg-white/5 text-purple-200 text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 px-5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                <span>Create Page</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== DELETE PAGE CONFIRMATION MODAL ==================== */}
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
                    This action permanently removes this custom page.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !deletingPage && setPageToDelete(null)}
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
                disabled={deletingPage}
                onClick={() => setPageToDelete(null)}
                className="h-9 px-4 rounded-lg bg-white/5 hover:bg-white/10 text-purple-200 text-xs cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingPage}
                onClick={confirmDeletePage}
                className="h-9 px-4 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{deletingPage ? "Deleting..." : "Delete Page"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== QUICK INSERT PICKER BAR ==================== */

function QuickInsertBar({
  onSelect,
  onPaste,
  copiedLabel,
  onClose,
}: {
  onSelect: (type: PageBlockType) => void;
  onPaste?: () => void;
  copiedLabel?: string;
  onClose: () => void;
}) {
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="mx-4 my-2 p-3 rounded-xl bg-[#1A0D30] border border-amber-400/45 shadow-2xl space-y-2.5"
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold text-amber-300">Quick Insert Section or Element</span>
        <div className="flex items-center gap-2">
          {onPaste && (
            <button
              type="button"
              onClick={onPaste}
              className="px-2 py-1 rounded bg-amber-400 text-slate-950 text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <ClipboardPaste className="w-3 h-3" />
              <span>Paste {copiedLabel}</span>
            </button>
          )}
          <button type="button" onClick={onClose} className="text-purple-300 hover:text-white cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {BLOCK_CATALOG.map((item) => (
          <button
            key={item.type}
            type="button"
            onClick={() => onSelect(item.type)}
            className="px-2.5 py-1.5 rounded-lg bg-[#120220] hover:bg-amber-400 text-purple-100 hover:text-slate-950 border border-purple-500/30 text-[11px] font-medium transition-colors cursor-pointer"
          >
            + {item.name}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ==================== INSPECTOR FIELD HELPERS & PER-BLOCK EDITOR ==================== */

function InspectorInput({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string | number;
  onChange: (val: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-[11px] font-medium text-purple-200">{label}</span>
      <input
        type={type}
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-9 px-3 rounded-lg bg-[#0C0616] border border-purple-500/30 text-xs text-white placeholder-purple-400/50 focus:outline-none focus:border-amber-400"
      />
    </label>
  );
}

function InspectorTextarea({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  rows?: number;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-[11px] font-medium text-purple-200">{label}</span>
      <textarea
        rows={rows}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full p-2.5 rounded-lg bg-[#0C0616] border border-purple-500/30 text-xs text-white focus:outline-none focus:border-amber-400"
      />
    </label>
  );
}

function InspectorToggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-2 py-1 cursor-pointer">
      <span className="text-xs text-purple-100">{label}</span>
      <input
        type="checkbox"
        checked={Boolean(checked)}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 accent-amber-400 rounded cursor-pointer"
      />
    </label>
  );
}

function InspectorMediaField({
  label,
  value,
  onChange,
  onPickMedia,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  onPickMedia: (cb: (url: string) => void) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium text-purple-200">{label}</span>
        <button
          type="button"
          onClick={() => onPickMedia(onChange)}
          className="text-[11px] text-amber-300 hover:underline cursor-pointer"
        >
          Choose from Media
        </button>
      </div>
      <input
        type="text"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://... or /uploads/..."
        className="w-full h-9 px-3 rounded-lg bg-[#0C0616] border border-purple-500/30 text-xs text-white focus:outline-none focus:border-amber-400"
      />
    </div>
  );
}

function BlockInspectorForm({
  block,
  products,
  onChange,
  onPickMedia,
}: {
  block: PageBlock;
  products: any[];
  onChange: (updater: (blk: PageBlock) => PageBlock) => void;
  onPickMedia: (cb: (url: string) => void) => void;
}) {
  const setProp = (key: string, val: any) => {
    onChange((b) => ({ ...b, props: { ...b.props, [key]: val } }));
  };

  const setStyle = (key: string, val: any) => {
    onChange((b) => ({ ...b, style: { ...(b.style || {}), [key]: val } }));
  };

  return (
    <div className="space-y-5 text-xs">
      <div className="space-y-2.5 pb-4 border-b border-purple-500/20">
        <InspectorInput
          label="Section Label"
          value={block.label || ""}
          onChange={(v) => onChange((b) => ({ ...b, label: v }))}
        />
        <InspectorToggle
          label="Visible on Storefront"
          checked={block.visible}
          onChange={(v) => onChange((b) => ({ ...b, visible: v }))}
        />
      </div>

      {block.type === "hero" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            <label className="space-y-1">
              <span className="text-[11px] font-medium text-purple-200">Height</span>
              <select
                value={block.props.heightMode || "fullscreen"}
                onChange={(e) => setProp("heightMode", e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg bg-[#0C0616] border border-purple-500/30 text-xs text-white"
              >
                <option value="fullscreen">Full Screen</option>
                <option value="compact">Compact Banner</option>
              </select>
            </label>
            <InspectorInput
              label="Scrim Darkness (%)"
              type="number"
              value={block.props.overlayOpacity ?? 78}
              onChange={(v) => setProp("overlayOpacity", Number(v))}
            />
          </div>
          <InspectorToggle
            label="Autoplay Slides"
            checked={block.props.autoplay !== false}
            onChange={(v) => setProp("autoplay", v)}
          />
          {block.props.autoplay !== false && (
            <label className="block space-y-1">
              <div className="flex items-center justify-between text-[11px] font-medium text-purple-200">
                <span>Autoplay Timer (seconds)</span>
                <span className="font-mono text-amber-300">{block.props.autoplayIntervalSec || 6}s</span>
              </div>
              <input
                type="range"
                min={2}
                max={15}
                step={1}
                value={block.props.autoplayIntervalSec || 6}
                onChange={(e) => setProp("autoplayIntervalSec", Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </label>
          )}

          <div className="pt-2 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-amber-300">Hero Slides</span>
              <button
                type="button"
                onClick={() => {
                  const slides = Array.isArray(block.props.slides) ? block.props.slides : [];
                  setProp("slides", [
                    ...slides,
                    {
                      id: `slide-${Date.now()}`,
                      pillTitle: "New Season Drop",
                      mainTitle: "Curated",
                      titleItalic: "Collection",
                      taglineDesc: "Explore safe, authentic essentials for your family.",
                      ctaText: "Explore Now",
                      ctaLink: "/#catalogue",
                      prizeImg:
                        "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1600&q=85",
                    },
                  ]);
                }}
                className="px-2.5 py-1 rounded bg-purple-800 hover:bg-purple-700 text-white text-[11px] cursor-pointer"
              >
                + Add Slide
              </button>
            </div>

            {(block.props.slides || []).map((slide: any, idx: number) => {
              const updateSlide = (k: string, v: any) => {
                const next = [...(block.props.slides || [])];
                next[idx] = { ...next[idx], [k]: v };
                setProp("slides", next);
              };
              return (
                <div key={slide.id || idx} className="p-3 rounded-xl bg-[#0C0616] border border-purple-500/25 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-amber-300">Slide #{idx + 1}</span>
                    {(block.props.slides || []).length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setProp(
                            "slides",
                            (block.props.slides || []).filter((_: any, i: number) => i !== idx)
                          )
                        }
                        className="text-rose-300 hover:text-rose-200 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <InspectorInput label="Eyebrow" value={slide.pillTitle || ""} onChange={(v) => updateSlide("pillTitle", v)} />
                  <InspectorInput label="Headline Prefix" value={slide.mainTitle || ""} onChange={(v) => updateSlide("mainTitle", v)} />
                  <InspectorInput label="Gold Accent Word" value={slide.titleItalic || ""} onChange={(v) => updateSlide("titleItalic", v)} />
                  <InspectorInput label="Headline Suffix" value={slide.titleNumber || ""} onChange={(v) => updateSlide("titleNumber", v)} />
                  <InspectorTextarea label="Subtitle" value={slide.taglineDesc || ""} onChange={(v) => updateSlide("taglineDesc", v)} />
                  <InspectorMediaField
                    label="Background Image"
                    value={slide.prizeImg || ""}
                    onChange={(v) => updateSlide("prizeImg", v)}
                    onPickMedia={onPickMedia}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <InspectorInput label="Primary CTA" value={slide.ctaText || ""} onChange={(v) => updateSlide("ctaText", v)} />
                    <InspectorInput label="Primary Link" value={slide.ctaLink || ""} onChange={(v) => updateSlide("ctaLink", v)} />
                  </div>
                  <InspectorInput label="Bottom Offer Note" value={slide.shippingOffer || ""} onChange={(v) => updateSlide("shippingOffer", v)} />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {block.type === "categories" && (
        <div className="space-y-3">
          <InspectorInput label="Eyebrow (EN)" value={block.props.eyebrow || ""} onChange={(v) => setProp("eyebrow", v)} />
          <InspectorInput label="Eyebrow (BN)" value={block.props.eyebrowBn || ""} onChange={(v) => setProp("eyebrowBn", v)} />
          <InspectorInput label="Title (EN)" value={block.props.title || ""} onChange={(v) => setProp("title", v)} />
          <InspectorInput label="Title (BN)" value={block.props.titleBn || ""} onChange={(v) => setProp("titleBn", v)} />
          <InspectorTextarea label="Subtitle (EN)" value={block.props.subtitle || ""} onChange={(v) => setProp("subtitle", v)} rows={2} />
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-purple-200">Desktop Columns</span>
            <select
              value={block.props.columns || 5}
              onChange={(e) => setProp("columns", Number(e.target.value))}
              className="w-full h-9 px-2.5 rounded-lg bg-[#0C0616] border border-purple-500/30 text-xs text-white"
            >
              <option value={3}>3 Columns</option>
              <option value={4}>4 Columns</option>
              <option value={5}>5 Columns</option>
            </select>
          </label>
          <InspectorToggle label="Show Item Counts" checked={block.props.showCounts !== false} onChange={(v) => setProp("showCounts", v)} />
          <InspectorToggle label="Show View All Link" checked={block.props.showViewAll !== false} onChange={(v) => setProp("showViewAll", v)} />
        </div>
      )}

      {block.type === "catalog" && (
        <div className="space-y-3">
          <InspectorInput label="Eyebrow (EN)" value={block.props.eyebrow || ""} onChange={(v) => setProp("eyebrow", v)} />
          <InspectorInput label="Title (EN)" value={block.props.title || ""} onChange={(v) => setProp("title", v)} />
          <InspectorInput label="Title (BN)" value={block.props.titleBn || ""} onChange={(v) => setProp("titleBn", v)} />
          <InspectorTextarea label="Subtitle (EN)" value={block.props.subtitle || ""} onChange={(v) => setProp("subtitle", v)} rows={2} />
          <div className="grid grid-cols-2 gap-2.5">
            <label className="space-y-1">
              <span className="text-[11px] font-medium text-purple-200">Columns</span>
              <select
                value={block.props.columns || 4}
                onChange={(e) => setProp("columns", Number(e.target.value))}
                className="w-full h-9 px-2.5 rounded-lg bg-[#0C0616] border border-purple-500/30 text-xs text-white"
              >
                <option value={2}>2 Columns</option>
                <option value={3}>3 Columns</option>
                <option value={4}>4 Columns</option>
              </select>
            </label>
            <InspectorInput
              label="Initial Visible"
              type="number"
              value={block.props.initialVisible || 16}
              onChange={(v) => setProp("initialVisible", Number(v))}
            />
          </div>
          <InspectorInput label="Default Category Slug" value={block.props.defaultCategory || "all"} onChange={(v) => setProp("defaultCategory", v)} />
          <InspectorToggle label="Featured Products Only" checked={Boolean(block.props.featuredOnly)} onChange={(v) => setProp("featuredOnly", v)} />
          <InspectorToggle label="Show Search Bar" checked={block.props.showSearch !== false} onChange={(v) => setProp("showSearch", v)} />
          <InspectorToggle label="Show Sort Dropdown" checked={block.props.showSort !== false} onChange={(v) => setProp("showSort", v)} />
          <InspectorToggle label="Show Category Tabs" checked={block.props.showCategoryTabs !== false} onChange={(v) => setProp("showCategoryTabs", v)} />
          <InspectorToggle label="Show Discount Badges" checked={block.props.showDiscountBadge !== false} onChange={(v) => setProp("showDiscountBadge", v)} />
        </div>
      )}

      {block.type === "trust" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-amber-300">Trust Pillars</span>
            <button
              type="button"
              onClick={() =>
                setProp("pillars", [
                  ...(block.props.pillars || []),
                  { id: `p-${Date.now()}`, icon: "ShieldCheck", title: "New Pillar", subtitle: "Description" },
                ])
              }
              className="px-2 py-1 rounded bg-purple-800 text-white text-[11px] cursor-pointer"
            >
              + Add
            </button>
          </div>
          {(block.props.pillars || []).map((p: any, idx: number) => (
            <div key={p.id || idx} className="p-2.5 rounded-xl bg-[#0C0616] border border-purple-500/25 space-y-2">
              <div className="flex items-center justify-between">
                <select
                  value={p.icon || "ShieldCheck"}
                  onChange={(e) => {
                    const next = [...(block.props.pillars || [])];
                    next[idx] = { ...next[idx], icon: e.target.value };
                    setProp("pillars", next);
                  }}
                  className="h-7 px-2 rounded bg-[#18042B] border border-purple-500/30 text-[11px] text-white"
                >
                  <option value="ShieldCheck">Shield</option>
                  <option value="Truck">Truck</option>
                  <option value="Clock">Clock</option>
                  <option value="RefreshCw">Exchange</option>
                  <option value="Headphones">Support</option>
                </select>
                <button
                  type="button"
                  onClick={() => setProp("pillars", (block.props.pillars || []).filter((_: any, i: number) => i !== idx))}
                  className="text-rose-300 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <InspectorInput
                label="Title"
                value={p.title || ""}
                onChange={(v) => {
                  const next = [...(block.props.pillars || [])];
                  next[idx] = { ...next[idx], title: v };
                  setProp("pillars", next);
                }}
              />
              <InspectorInput
                label="Subtitle"
                value={p.subtitle || ""}
                onChange={(v) => {
                  const next = [...(block.props.pillars || [])];
                  next[idx] = { ...next[idx], subtitle: v };
                  setProp("pillars", next);
                }}
              />
            </div>
          ))}
        </div>
      )}

      {block.type === "promo" && (
        <div className="space-y-3">
          <InspectorInput label="Section Eyebrow" value={block.props.eyebrow || ""} onChange={(v) => setProp("eyebrow", v)} />
          <InspectorInput label="Section Heading" value={block.props.heading || ""} onChange={(v) => setProp("heading", v)} />
          <InspectorTextarea label="Section Subtitle" value={block.props.subtitle || ""} onChange={(v) => setProp("subtitle", v)} rows={2} />
          {(block.props.cards || []).map((card: any, idx: number) => {
            const updateCard = (k: string, v: string) => {
              const next = [...(block.props.cards || [])];
              next[idx] = { ...next[idx], [k]: v };
              setProp("cards", next);
            };
            return (
              <div key={idx} className="p-3 rounded-xl bg-[#0C0616] border border-purple-500/25 space-y-2">
                <p className="font-semibold text-amber-300">Promo Card #{idx + 1}</p>
                <InspectorInput label="Badge" value={card.badge || ""} onChange={(v) => updateCard("badge", v)} />
                <InspectorInput label="Title" value={card.title || ""} onChange={(v) => updateCard("title", v)} />
                <InspectorTextarea label="Subtitle" value={card.subtitle || ""} onChange={(v) => updateCard("subtitle", v)} rows={2} />
                <div className="grid grid-cols-2 gap-2">
                  <InspectorInput label="Button" value={card.btnText || ""} onChange={(v) => updateCard("btnText", v)} />
                  <InspectorInput label="Link" value={card.link || ""} onChange={(v) => updateCard("link", v)} />
                </div>
                <InspectorMediaField
                  label="Card Image"
                  value={card.img || ""}
                  onChange={(v) => updateCard("img", v)}
                  onPickMedia={onPickMedia}
                />
              </div>
            );
          })}
        </div>
      )}

      {block.type === "landing-hero" && (
        <div className="space-y-3">
          <InspectorInput label="Badge" value={block.props.badge || ""} onChange={(v) => setProp("badge", v)} />
          <InspectorInput label="Headline" value={block.props.heading || ""} onChange={(v) => setProp("heading", v)} />
          <InspectorInput label="Gold Highlight" value={block.props.highlight || ""} onChange={(v) => setProp("highlight", v)} />
          <InspectorTextarea label="Subtitle" value={block.props.subtitle || ""} onChange={(v) => setProp("subtitle", v)} rows={3} />
          <div className="grid grid-cols-3 gap-2">
            <InspectorInput label="Price" value={block.props.priceText || ""} onChange={(v) => setProp("priceText", v)} />
            <InspectorInput label="Compare At" value={block.props.comparePriceText || ""} onChange={(v) => setProp("comparePriceText", v)} />
            <InspectorInput label="Save Tag" value={block.props.saveBadge || ""} onChange={(v) => setProp("saveBadge", v)} />
          </div>
          <InspectorTextarea
            label="Highlights (one per line)"
            value={(block.props.bullets || []).join("\n")}
            onChange={(v) => setProp("bullets", v.split("\n").filter((x: string) => x.trim()))}
            rows={4}
          />
          <InspectorMediaField
            label="Product / Offer Image"
            value={block.props.imageUrl || ""}
            onChange={(v) => setProp("imageUrl", v)}
            onPickMedia={onPickMedia}
          />
          <div className="grid grid-cols-2 gap-2">
            <InspectorInput label="CTA Text" value={block.props.primaryCtaText || ""} onChange={(v) => setProp("primaryCtaText", v)} />
            <InspectorInput label="CTA Link" value={block.props.primaryCtaLink || ""} onChange={(v) => setProp("primaryCtaLink", v)} />
          </div>
          <InspectorToggle label="Show WhatsApp Button" checked={block.props.showWhatsApp !== false} onChange={(v) => setProp("showWhatsApp", v)} />
        </div>
      )}

      {block.type === "cod-order-form" && (
        <div className="space-y-3">
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-amber-300">Linked Catalog Product *</span>
            <select
              value={block.props.productId || ""}
              onChange={(e) => setProp("productId", e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg bg-[#0C0616] border border-purple-500/35 text-xs text-white"
            >
              <option value="">Auto (First Active Product)</option>
              {products.map((prod) => (
                <option key={prod.id} value={prod.id}>
                  {prod.name} (৳{prod.price})
                </option>
              ))}
            </select>
          </label>
          <InspectorInput label="Badge" value={block.props.badge || ""} onChange={(v) => setProp("badge", v)} />
          <InspectorInput label="Heading" value={block.props.heading || ""} onChange={(v) => setProp("heading", v)} />
          <InspectorTextarea label="Subtitle" value={block.props.subtitle || ""} onChange={(v) => setProp("subtitle", v)} rows={2} />
          <InspectorInput label="Submit Button Text" value={block.props.submitBtnText || ""} onChange={(v) => setProp("submitBtnText", v)} />
          <InspectorInput label="Urgency Footnote" value={block.props.urgencyNote || ""} onChange={(v) => setProp("urgencyNote", v)} />
          <InspectorToggle label="Show Coupon Code Field" checked={block.props.showCouponField !== false} onChange={(v) => setProp("showCouponField", v)} />
        </div>
      )}

      {block.type === "feature-grid" && (
        <div className="space-y-3">
          <InspectorInput label="Eyebrow" value={block.props.eyebrow || ""} onChange={(v) => setProp("eyebrow", v)} />
          <InspectorInput label="Heading" value={block.props.heading || ""} onChange={(v) => setProp("heading", v)} />
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-purple-200">Columns</span>
            <select
              value={block.props.columns || 3}
              onChange={(e) => setProp("columns", Number(e.target.value))}
              className="w-full h-9 px-2.5 rounded-lg bg-[#0C0616] border border-purple-500/30 text-xs text-white"
            >
              <option value={3}>3 Columns</option>
              <option value={4}>4 Columns</option>
            </select>
          </label>
          <div className="flex items-center justify-between pt-2">
            <span className="font-semibold text-amber-300">Feature Cards</span>
            <button
              type="button"
              onClick={() =>
                setProp("items", [
                  ...(block.props.items || []),
                  { icon: "Sparkles", title: "New Benefit", description: "Describe this benefit." },
                ])
              }
              className="px-2 py-1 rounded bg-purple-800 text-white text-[11px] cursor-pointer"
            >
              + Add
            </button>
          </div>
          {(block.props.items || []).map((it: any, idx: number) => (
            <div key={idx} className="p-2.5 rounded-xl bg-[#0C0616] border border-purple-500/25 space-y-2">
              <div className="flex justify-between items-center">
                <select
                  value={it.icon || "Sparkles"}
                  onChange={(e) => {
                    const next = [...(block.props.items || [])];
                    next[idx] = { ...next[idx], icon: e.target.value };
                    setProp("items", next);
                  }}
                  className="h-7 px-2 rounded bg-[#18042B] border border-purple-500/30 text-[11px] text-white"
                >
                  <option value="Sparkles">Sparkles</option>
                  <option value="ShieldCheck">Shield</option>
                  <option value="Truck">Truck</option>
                  <option value="Clock">Clock</option>
                  <option value="RefreshCw">Refresh</option>
                </select>
                <button
                  type="button"
                  onClick={() => setProp("items", (block.props.items || []).filter((_: any, i: number) => i !== idx))}
                  className="text-rose-300 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <InspectorInput
                label="Title"
                value={it.title || ""}
                onChange={(v) => {
                  const next = [...(block.props.items || [])];
                  next[idx] = { ...next[idx], title: v };
                  setProp("items", next);
                }}
              />
              <InspectorTextarea
                label="Description"
                value={it.description || ""}
                onChange={(v) => {
                  const next = [...(block.props.items || [])];
                  next[idx] = { ...next[idx], description: v };
                  setProp("items", next);
                }}
                rows={2}
              />
            </div>
          ))}
        </div>
      )}

      {block.type === "comparison" && (
        <div className="space-y-3">
          <InspectorInput label="Eyebrow" value={block.props.eyebrow || ""} onChange={(v) => setProp("eyebrow", v)} />
          <InspectorInput label="Heading" value={block.props.heading || ""} onChange={(v) => setProp("heading", v)} />
          <div className="grid grid-cols-2 gap-2">
            <InspectorInput label="Our Column Title" value={block.props.leftTitle || ""} onChange={(v) => setProp("leftTitle", v)} />
            <InspectorInput label="Other Column Title" value={block.props.rightTitle || ""} onChange={(v) => setProp("rightTitle", v)} />
          </div>
          <div className="flex items-center justify-between pt-2">
            <span className="font-semibold text-amber-300">Rows</span>
            <button
              type="button"
              onClick={() =>
                setProp("rows", [
                  ...(block.props.rows || []),
                  { feature: "Feature", ours: "Verified", theirs: "Standard" },
                ])
              }
              className="px-2 py-1 rounded bg-purple-800 text-white text-[11px] cursor-pointer"
            >
              + Add Row
            </button>
          </div>
          {(block.props.rows || []).map((r: any, idx: number) => (
            <div key={idx} className="p-2.5 rounded-xl bg-[#0C0616] border border-purple-500/25 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-amber-300">Row #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => setProp("rows", (block.props.rows || []).filter((_: any, i: number) => i !== idx))}
                  className="text-rose-300 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <InspectorInput
                label="Feature"
                value={r.feature || ""}
                onChange={(v) => {
                  const next = [...(block.props.rows || [])];
                  next[idx] = { ...next[idx], feature: v };
                  setProp("rows", next);
                }}
              />
              <InspectorInput
                label="Ours"
                value={r.ours || ""}
                onChange={(v) => {
                  const next = [...(block.props.rows || [])];
                  next[idx] = { ...next[idx], ours: v };
                  setProp("rows", next);
                }}
              />
              <InspectorInput
                label="Theirs"
                value={r.theirs || ""}
                onChange={(v) => {
                  const next = [...(block.props.rows || [])];
                  next[idx] = { ...next[idx], theirs: v };
                  setProp("rows", next);
                }}
              />
            </div>
          ))}
        </div>
      )}

      {block.type === "stats-bar" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-amber-300">Stats</span>
            <button
              type="button"
              onClick={() =>
                setProp("items", [
                  ...(block.props.items || []),
                  { value: "100%", label: "Safe Quality", subtext: "Tested" },
                ])
              }
              className="px-2 py-1 rounded bg-purple-800 text-white text-[11px] cursor-pointer"
            >
              + Add Stat
            </button>
          </div>
          {(block.props.items || []).map((st: any, idx: number) => (
            <div key={idx} className="p-2.5 rounded-xl bg-[#0C0616] border border-purple-500/25 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-amber-300">Stat #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => setProp("items", (block.props.items || []).filter((_: any, i: number) => i !== idx))}
                  className="text-rose-300 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <InspectorInput
                label="Big Value"
                value={st.value || ""}
                onChange={(v) => {
                  const next = [...(block.props.items || [])];
                  next[idx] = { ...next[idx], value: v };
                  setProp("items", next);
                }}
              />
              <InspectorInput
                label="Label"
                value={st.label || ""}
                onChange={(v) => {
                  const next = [...(block.props.items || [])];
                  next[idx] = { ...next[idx], label: v };
                  setProp("items", next);
                }}
              />
              <InspectorInput
                label="Subtext"
                value={st.subtext || ""}
                onChange={(v) => {
                  const next = [...(block.props.items || [])];
                  next[idx] = { ...next[idx], subtext: v };
                  setProp("items", next);
                }}
              />
            </div>
          ))}
        </div>
      )}

      {block.type === "heading" && (
        <div className="space-y-3">
          <InspectorInput label="Eyebrow" value={block.props.eyebrow || ""} onChange={(v) => setProp("eyebrow", v)} />
          <InspectorInput label="Heading Text" value={block.props.text || ""} onChange={(v) => setProp("text", v)} />
          <InspectorTextarea label="Subtitle" value={block.props.subtitle || ""} onChange={(v) => setProp("subtitle", v)} rows={2} />
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="text-[11px] font-medium text-purple-200">Size</span>
              <select
                value={block.props.level || "h2"}
                onChange={(e) => setProp("level", e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg bg-[#0C0616] border border-purple-500/30 text-xs text-white"
              >
                <option value="h1">Display (H1)</option>
                <option value="h2">Section (H2)</option>
                <option value="h3">Subhead (H3)</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-medium text-purple-200">Alignment</span>
              <select
                value={block.props.align || "left"}
                onChange={(e) => setProp("align", e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg bg-[#0C0616] border border-purple-500/30 text-xs text-white"
              >
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </label>
          </div>
        </div>
      )}

      {block.type === "text" && (
        <div className="space-y-3">
          <InspectorTextarea label="Paragraph Text" value={block.props.body || ""} onChange={(v) => setProp("body", v)} rows={6} />
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="text-[11px] font-medium text-purple-200">Text Size</span>
              <select
                value={block.props.size || "base"}
                onChange={(e) => setProp("size", e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg bg-[#0C0616] border border-purple-500/30 text-xs text-white"
              >
                <option value="sm">Small</option>
                <option value="base">Normal</option>
                <option value="lg">Large</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-medium text-purple-200">Alignment</span>
              <select
                value={block.props.align || "left"}
                onChange={(e) => setProp("align", e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg bg-[#0C0616] border border-purple-500/30 text-xs text-white"
              >
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </label>
          </div>
        </div>
      )}

      {block.type === "image" && (
        <div className="space-y-3">
          <InspectorMediaField
            label="Image"
            value={block.props.imageUrl || ""}
            onChange={(v) => setProp("imageUrl", v)}
            onPickMedia={onPickMedia}
          />
          <InspectorInput label="Alt Text" value={block.props.alt || ""} onChange={(v) => setProp("alt", v)} />
          <InspectorInput label="Caption (optional)" value={block.props.caption || ""} onChange={(v) => setProp("caption", v)} />
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="text-[11px] font-medium text-purple-200">Aspect Ratio</span>
              <select
                value={block.props.aspectRatio || "16/9"}
                onChange={(e) => setProp("aspectRatio", e.target.value)}
                className="w-full h-9 px-2 rounded-lg bg-[#0C0616] border border-purple-500/30 text-xs text-white"
              >
                <option value="16/9">16:9 Wide</option>
                <option value="4/3">4:3 Standard</option>
                <option value="1/1">1:1 Square</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-medium text-purple-200">Max Width</span>
              <select
                value={block.props.maxWidth || "full"}
                onChange={(e) => setProp("maxWidth", e.target.value)}
                className="w-full h-9 px-2 rounded-lg bg-[#0C0616] border border-purple-500/30 text-xs text-white"
              >
                <option value="sm">Small</option>
                <option value="md">Medium</option>
                <option value="lg">Large</option>
                <option value="full">Full Container</option>
              </select>
            </label>
          </div>
          <InspectorInput label="Click Link URL (opt)" value={block.props.linkUrl || ""} onChange={(v) => setProp("linkUrl", v)} />
          <InspectorToggle label="Rounded Corners" checked={block.props.rounded !== false} onChange={(v) => setProp("rounded", v)} />
        </div>
      )}

      {block.type === "gallery" && (
        <div className="space-y-3">
          <InspectorInput label="Eyebrow" value={block.props.eyebrow || ""} onChange={(v) => setProp("eyebrow", v)} />
          <InspectorInput label="Heading" value={block.props.heading || ""} onChange={(v) => setProp("heading", v)} />
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-purple-200">Columns</span>
            <select
              value={block.props.columns || 3}
              onChange={(e) => setProp("columns", Number(e.target.value))}
              className="w-full h-9 px-2.5 rounded-lg bg-[#0C0616] border border-purple-500/30 text-xs text-white"
            >
              <option value={2}>2 Columns</option>
              <option value={3}>3 Columns</option>
              <option value={4}>4 Columns</option>
            </select>
          </label>
          <div className="flex items-center justify-between pt-2">
            <span className="font-semibold text-amber-300">Gallery Photos</span>
            <button
              type="button"
              onClick={() =>
                setProp("images", [
                  ...(block.props.images || []),
                  {
                    url: "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=800&q=80",
                    caption: "Photo",
                  },
                ])
              }
              className="px-2 py-1 rounded bg-purple-800 text-white text-[11px] cursor-pointer"
            >
              + Add Photo
            </button>
          </div>
          {(block.props.images || []).map((im: any, idx: number) => (
            <div key={idx} className="p-2.5 rounded-xl bg-[#0C0616] border border-purple-500/25 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-amber-300">Photo #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => setProp("images", (block.props.images || []).filter((_: any, i: number) => i !== idx))}
                  className="text-rose-300 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <InspectorMediaField
                label="Image"
                value={im.url || ""}
                onChange={(v) => {
                  const next = [...(block.props.images || [])];
                  next[idx] = { ...next[idx], url: v };
                  setProp("images", next);
                }}
                onPickMedia={onPickMedia}
              />
              <InspectorInput
                label="Caption"
                value={im.caption || ""}
                onChange={(v) => {
                  const next = [...(block.props.images || [])];
                  next[idx] = { ...next[idx], caption: v };
                  setProp("images", next);
                }}
              />
            </div>
          ))}
        </div>
      )}

      {block.type === "buttons" && (
        <div className="space-y-3">
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-purple-200">Alignment</span>
            <select
              value={block.props.align || "center"}
              onChange={(e) => setProp("align", e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg bg-[#0C0616] border border-purple-500/30 text-xs text-white"
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </label>
          <div className="p-2.5 rounded-xl bg-[#0C0616] border border-purple-500/25 space-y-2">
            <p className="text-amber-300 font-semibold">Primary Button</p>
            <InspectorInput label="Label" value={block.props.primaryText || ""} onChange={(v) => setProp("primaryText", v)} />
            <InspectorInput label="Link" value={block.props.primaryLink || ""} onChange={(v) => setProp("primaryLink", v)} />
            <select
              value={block.props.primaryStyle || "gold"}
              onChange={(e) => setProp("primaryStyle", e.target.value)}
              className="w-full h-8 px-2 rounded bg-[#18042B] border border-purple-500/30 text-xs text-white"
            >
              <option value="gold">Gold Accent</option>
              <option value="purple">Royal Purple</option>
              <option value="outline">Outline</option>
            </select>
          </div>
          <div className="p-2.5 rounded-xl bg-[#0C0616] border border-purple-500/25 space-y-2">
            <p className="text-purple-200 font-semibold">Secondary Button (optional)</p>
            <InspectorInput label="Label" value={block.props.secondaryText || ""} onChange={(v) => setProp("secondaryText", v)} />
            <InspectorInput label="Link" value={block.props.secondaryLink || ""} onChange={(v) => setProp("secondaryLink", v)} />
            <select
              value={block.props.secondaryStyle || "outline"}
              onChange={(e) => setProp("secondaryStyle", e.target.value)}
              className="w-full h-8 px-2 rounded bg-[#18042B] border border-purple-500/30 text-xs text-white"
            >
              <option value="outline">Outline</option>
              <option value="purple">Royal Purple</option>
              <option value="gold">Gold Accent</option>
            </select>
          </div>
        </div>
      )}

      {block.type === "offer-strip" && (
        <div className="space-y-3">
          <InspectorInput label="Badge" value={block.props.badge || ""} onChange={(v) => setProp("badge", v)} />
          <InspectorInput label="Message" value={block.props.message || ""} onChange={(v) => setProp("message", v)} />
          <InspectorInput label="Coupon Code (1-click copy)" value={block.props.couponCode || ""} onChange={(v) => setProp("couponCode", v.toUpperCase())} />
          <div className="grid grid-cols-2 gap-2">
            <InspectorInput label="CTA Text" value={block.props.ctaText || ""} onChange={(v) => setProp("ctaText", v)} />
            <InspectorInput label="CTA Link" value={block.props.ctaLink || ""} onChange={(v) => setProp("ctaLink", v)} />
          </div>
        </div>
      )}

      {block.type === "rich-text" && (
        <div className="space-y-3">
          <InspectorInput label="Badge" value={block.props.badge || ""} onChange={(v) => setProp("badge", v)} />
          <InspectorInput label="Heading" value={block.props.heading || ""} onChange={(v) => setProp("heading", v)} />
          <InspectorTextarea label="Body Content" value={block.props.body || ""} onChange={(v) => setProp("body", v)} rows={6} />
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-purple-200">Alignment</span>
            <select
              value={block.props.align || "left"}
              onChange={(e) => setProp("align", e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg bg-[#0C0616] border border-purple-500/30 text-xs text-white"
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <InspectorInput label="CTA Label (opt)" value={block.props.ctaText || ""} onChange={(v) => setProp("ctaText", v)} />
            <InspectorInput label="CTA Link" value={block.props.ctaLink || ""} onChange={(v) => setProp("ctaLink", v)} />
          </div>
        </div>
      )}

      {block.type === "image-text" && (
        <div className="space-y-3">
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-purple-200">Image Position</span>
            <select
              value={block.props.imagePosition || "right"}
              onChange={(e) => setProp("imagePosition", e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg bg-[#0C0616] border border-purple-500/30 text-xs text-white"
            >
              <option value="left">Left</option>
              <option value="right">Right</option>
            </select>
          </label>
          <InspectorInput label="Eyebrow" value={block.props.eyebrow || ""} onChange={(v) => setProp("eyebrow", v)} />
          <InspectorInput label="Heading" value={block.props.heading || ""} onChange={(v) => setProp("heading", v)} />
          <InspectorTextarea label="Body" value={block.props.body || ""} onChange={(v) => setProp("body", v)} />
          <InspectorTextarea
            label="Bullet Points (one per line)"
            value={(block.props.bullets || []).join("\n")}
            onChange={(v) => setProp("bullets", v.split("\n").filter((x: string) => x.trim()))}
            rows={4}
          />
          <InspectorMediaField
            label="Feature Image"
            value={block.props.imageUrl || ""}
            onChange={(v) => setProp("imageUrl", v)}
            onPickMedia={onPickMedia}
          />
          <div className="grid grid-cols-2 gap-2">
            <InspectorInput label="CTA Text" value={block.props.ctaText || ""} onChange={(v) => setProp("ctaText", v)} />
            <InspectorInput label="CTA Link" value={block.props.ctaLink || ""} onChange={(v) => setProp("ctaLink", v)} />
          </div>
        </div>
      )}

      {block.type === "video" && (
        <div className="space-y-3">
          <InspectorInput label="Eyebrow" value={block.props.eyebrow || ""} onChange={(v) => setProp("eyebrow", v)} />
          <InspectorInput label="Heading" value={block.props.heading || ""} onChange={(v) => setProp("heading", v)} />
          <InspectorTextarea label="Subtitle" value={block.props.subtitle || ""} onChange={(v) => setProp("subtitle", v)} rows={2} />
          <InspectorMediaField
            label="Video URL (YouTube, Vimeo, or MP4)"
            value={block.props.videoUrl || ""}
            onChange={(v) => setProp("videoUrl", v)}
            onPickMedia={onPickMedia}
          />
          <InspectorMediaField
            label="Poster Image"
            value={block.props.posterUrl || ""}
            onChange={(v) => setProp("posterUrl", v)}
            onPickMedia={onPickMedia}
          />
        </div>
      )}

      {block.type === "testimonials" && (
        <div className="space-y-3">
          <InspectorInput label="Eyebrow" value={block.props.eyebrow || ""} onChange={(v) => setProp("eyebrow", v)} />
          <InspectorInput label="Heading" value={block.props.heading || ""} onChange={(v) => setProp("heading", v)} />
          <InspectorTextarea label="Subtitle" value={block.props.subtitle || ""} onChange={(v) => setProp("subtitle", v)} rows={2} />
          <div className="flex items-center justify-between pt-2">
            <span className="font-semibold text-amber-300">Reviews</span>
            <button
              type="button"
              onClick={() =>
                setProp("items", [
                  ...(block.props.items || []),
                  { quote: "Great quality!", author: "Customer", location: "Dhaka", rating: 5 },
                ])
              }
              className="px-2 py-1 rounded bg-purple-800 text-white text-[11px] cursor-pointer"
            >
              + Add
            </button>
          </div>
          {(block.props.items || []).map((item: any, idx: number) => (
            <div key={idx} className="p-2.5 rounded-xl bg-[#0C0616] border border-purple-500/25 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-amber-300">Review #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => setProp("items", (block.props.items || []).filter((_: any, i: number) => i !== idx))}
                  className="text-rose-300 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <InspectorTextarea
                label="Quote"
                value={item.quote || ""}
                onChange={(v) => {
                  const next = [...(block.props.items || [])];
                  next[idx] = { ...next[idx], quote: v };
                  setProp("items", next);
                }}
                rows={2}
              />
              <div className="grid grid-cols-2 gap-2">
                <InspectorInput
                  label="Author"
                  value={item.author || ""}
                  onChange={(v) => {
                    const next = [...(block.props.items || [])];
                    next[idx] = { ...next[idx], author: v };
                    setProp("items", next);
                  }}
                />
                <InspectorInput
                  label="Location"
                  value={item.location || ""}
                  onChange={(v) => {
                    const next = [...(block.props.items || [])];
                    next[idx] = { ...next[idx], location: v };
                    setProp("items", next);
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {block.type === "faq" && (
        <div className="space-y-3">
          <InspectorInput label="Eyebrow" value={block.props.eyebrow || ""} onChange={(v) => setProp("eyebrow", v)} />
          <InspectorInput label="Heading" value={block.props.heading || ""} onChange={(v) => setProp("heading", v)} />
          <InspectorTextarea label="Subtitle" value={block.props.subtitle || ""} onChange={(v) => setProp("subtitle", v)} rows={2} />
          <InspectorToggle label="Center Header" checked={block.props.centered !== false} onChange={(v) => setProp("centered", v)} />
          <div className="flex items-center justify-between pt-2">
            <span className="font-semibold text-amber-300">FAQ Items</span>
            <button
              type="button"
              onClick={() =>
                setProp("items", [
                  ...(block.props.items || []),
                  { question: "New question?", answer: "Answer details here." },
                ])
              }
              className="px-2 py-1 rounded bg-purple-800 text-white text-[11px] cursor-pointer"
            >
              + Add Q&amp;A
            </button>
          </div>
          {(block.props.items || []).map((item: any, idx: number) => (
            <div key={idx} className="p-2.5 rounded-xl bg-[#0C0616] border border-purple-500/25 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-amber-300">Q#{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => setProp("items", (block.props.items || []).filter((_: any, i: number) => i !== idx))}
                  className="text-rose-300 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <InspectorInput
                label="Question"
                value={item.question || ""}
                onChange={(v) => {
                  const next = [...(block.props.items || [])];
                  next[idx] = { ...next[idx], question: v };
                  setProp("items", next);
                }}
              />
              <InspectorTextarea
                label="Answer"
                value={item.answer || ""}
                onChange={(v) => {
                  const next = [...(block.props.items || [])];
                  next[idx] = { ...next[idx], answer: v };
                  setProp("items", next);
                }}
                rows={2}
              />
            </div>
          ))}
        </div>
      )}

      {block.type === "countdown" && (
        <div className="space-y-3">
          <InspectorInput label="Badge" value={block.props.badge || ""} onChange={(v) => setProp("badge", v)} />
          <InspectorInput label="Heading" value={block.props.heading || ""} onChange={(v) => setProp("heading", v)} />
          <InspectorTextarea label="Subtitle" value={block.props.subtitle || ""} onChange={(v) => setProp("subtitle", v)} rows={2} />
          <InspectorInput label="Target Date/Time (ISO)" value={block.props.targetDate || ""} onChange={(v) => setProp("targetDate", v)} />
          <div className="grid grid-cols-2 gap-2">
            <InspectorInput label="CTA Text" value={block.props.ctaText || ""} onChange={(v) => setProp("ctaText", v)} />
            <InspectorInput label="CTA Link" value={block.props.ctaLink || ""} onChange={(v) => setProp("ctaLink", v)} />
          </div>
        </div>
      )}

      {block.type === "cta-banner" && (
        <div className="space-y-3">
          <InspectorInput label="Badge" value={block.props.badge || ""} onChange={(v) => setProp("badge", v)} />
          <InspectorInput label="Heading" value={block.props.heading || ""} onChange={(v) => setProp("heading", v)} />
          <InspectorTextarea label="Subtitle" value={block.props.subtitle || ""} onChange={(v) => setProp("subtitle", v)} rows={2} />
          <div className="grid grid-cols-2 gap-2">
            <InspectorInput label="Primary Text" value={block.props.primaryText || ""} onChange={(v) => setProp("primaryText", v)} />
            <InspectorInput label="Primary Link" value={block.props.primaryLink || ""} onChange={(v) => setProp("primaryLink", v)} />
          </div>
          <InspectorToggle label="Show WhatsApp Button" checked={block.props.showWhatsApp !== false} onChange={(v) => setProp("showWhatsApp", v)} />
          <InspectorInput label="WhatsApp Button Text" value={block.props.whatsappText || ""} onChange={(v) => setProp("whatsappText", v)} />
        </div>
      )}

      {block.type === "collection-highlights" && (
        <div className="space-y-3">
          <InspectorInput label="Eyebrow" value={block.props.eyebrow || ""} onChange={(v) => setProp("eyebrow", v)} />
          <InspectorInput label="Heading" value={block.props.heading || ""} onChange={(v) => setProp("heading", v)} />
          <InspectorTextarea label="Subtitle" value={block.props.subtitle || ""} onChange={(v) => setProp("subtitle", v)} rows={2} />
          <div className="grid grid-cols-2 gap-2">
            <InspectorInput label="View All Label" value={block.props.viewAllText || ""} onChange={(v) => setProp("viewAllText", v)} />
            <InspectorInput label="View All Link" value={block.props.viewAllLink || ""} onChange={(v) => setProp("viewAllLink", v)} />
          </div>
          <div className="flex items-center justify-between pt-2">
            <span className="font-semibold text-amber-300">Highlight Cards</span>
            <button
              type="button"
              onClick={() =>
                setProp("items", [
                  ...(block.props.items || []),
                  {
                    icon: "✦",
                    title: "New collection",
                    description: "Curated essentials for your family.",
                    linkText: "Explore collection",
                    linkUrl: "/#catalogue",
                  },
                ])
              }
              className="px-2 py-1 rounded bg-purple-800 text-white text-[11px] cursor-pointer"
            >
              + Add Card
            </button>
          </div>
          {(block.props.items || []).map((item: any, idx: number) => {
            const updateItem = (k: string, v: string) => {
              const next = [...(block.props.items || [])];
              next[idx] = { ...next[idx], [k]: v };
              setProp("items", next);
            };
            return (
              <div key={idx} className="p-2.5 rounded-xl bg-[#0C0616] border border-purple-500/25 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-amber-300">Card #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => setProp("items", (block.props.items || []).filter((_: any, i: number) => i !== idx))}
                    className="text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <InspectorInput label="Icon / Emoji" value={item.icon || ""} onChange={(v) => updateItem("icon", v)} />
                  <div className="col-span-2">
                    <InspectorInput label="Title" value={item.title || ""} onChange={(v) => updateItem("title", v)} />
                  </div>
                </div>
                <InspectorTextarea label="Description" value={item.description || ""} onChange={(v) => updateItem("description", v)} rows={2} />
                <div className="grid grid-cols-2 gap-2">
                  <InspectorInput label="Link Text" value={item.linkText || ""} onChange={(v) => updateItem("linkText", v)} />
                  <InspectorInput label="Link URL" value={item.linkUrl || ""} onChange={(v) => updateItem("linkUrl", v)} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {block.type === "newsletter" && (
        <div className="space-y-3">
          <InspectorInput label="Eyebrow" value={block.props.eyebrow || ""} onChange={(v) => setProp("eyebrow", v)} />
          <InspectorInput label="Heading" value={block.props.heading || ""} onChange={(v) => setProp("heading", v)} />
          <InspectorTextarea label="Subtitle" value={block.props.subtitle || ""} onChange={(v) => setProp("subtitle", v)} rows={2} />
          <div className="grid grid-cols-2 gap-2">
            <InspectorInput label="Input Placeholder" value={block.props.placeholder || ""} onChange={(v) => setProp("placeholder", v)} />
            <InspectorInput label="Button Text" value={block.props.buttonText || ""} onChange={(v) => setProp("buttonText", v)} />
          </div>
        </div>
      )}

      {block.type === "spacer" && (
        <div className="space-y-3">
          <InspectorInput
            label="Height (px)"
            type="number"
            value={block.props.height || 48}
            onChange={(v) => setProp("height", Number(v))}
          />
          <InspectorToggle label="Show Divider Line" checked={block.props.showLine !== false} onChange={(v) => setProp("showLine", v)} />
        </div>
      )}

      {/* Section Background & Spacing Overrides */}
      <div className="pt-4 border-t border-purple-500/20 space-y-3">
        <p className="font-semibold text-amber-300 uppercase tracking-wider text-[11px]">
          Section Appearance
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          <label className="space-y-1">
            <span className="text-[11px] font-medium text-purple-200">Background</span>
            <select
              value={block.style?.background || "default"}
              onChange={(e) => setStyle("background", e.target.value)}
              className="w-full h-9 px-2 rounded-lg bg-[#0C0616] border border-purple-500/30 text-xs text-white"
            >
              <option value="default">Default</option>
              <option value="purple-deep">Deep Purple</option>
              <option value="purple-surface">Purple Surface</option>
              <option value="light-soft">Soft Tint</option>
              <option value="custom">Custom Color</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-[11px] font-medium text-purple-200">Padding Y</span>
            <select
              value={block.style?.paddingY || "md"}
              onChange={(e) => setStyle("paddingY", e.target.value)}
              className="w-full h-9 px-2 rounded-lg bg-[#0C0616] border border-purple-500/30 text-xs text-white"
            >
              <option value="none">None</option>
              <option value="sm">Compact</option>
              <option value="md">Standard</option>
              <option value="lg">Spacious</option>
            </select>
          </label>
        </div>
        {block.style?.background === "custom" && (
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={block.style?.customBg || "#1A032F"}
              onChange={(e) => setStyle("customBg", e.target.value)}
              className="w-8 h-8 rounded border border-purple-500/30 bg-transparent cursor-pointer"
            />
            <input
              type="text"
              value={block.style?.customBg || "#1A032F"}
              onChange={(e) => setStyle("customBg", e.target.value)}
              className="flex-1 h-8 px-2 rounded bg-[#0C0616] border border-purple-500/30 text-xs text-white"
            />
          </div>
        )}
      </div>
    </div>
  );
}
