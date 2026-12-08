"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { DEFAULT_CATEGORIES, parseCategories, StoreCategory } from "@/lib/categoriesStore";
import { parseThemeConfig, StorefrontThemeConfig } from "@/lib/themeConfig";
import type { AdminSettingsTabId } from "@/components/admin/AdminSettingsTab";

const TabLoader = () => (
  <div className="p-8 rounded-xl border border-slate-800 bg-[#131929] text-xs text-slate-400 text-center">
    Loading module...
  </div>
);

const ThemeStudio = dynamic(() => import("@/components/admin/ThemeStudio"), { ssr: false, loading: TabLoader });
const AdminMediaTab = dynamic(() => import("@/components/admin/AdminMediaTab"), { ssr: false, loading: TabLoader });
const AdminSettingsTab = dynamic(() => import("@/components/admin/AdminSettingsTab"), { ssr: false, loading: TabLoader });
const AdminAbandonedLeadsTab = dynamic(() => import("@/components/admin/AdminAbandonedLeadsTab"), { ssr: false, loading: TabLoader });
const AdminCustomersTab = dynamic(() => import("@/components/admin/AdminCustomersTab"), { ssr: false, loading: TabLoader });
const AdminOmnichannelTab = dynamic(() => import("@/components/admin/AdminOmnichannelTab"), { ssr: false, loading: TabLoader });
const AdminReviewsTab = dynamic(() => import("@/components/admin/AdminReviewsTab"), { ssr: false, loading: TabLoader });
const AdminPagesTab = dynamic(() => import("@/components/admin/AdminPagesTab"), { ssr: false, loading: TabLoader });
const AdminOrdersTab = dynamic(() => import("@/components/admin/AdminOrdersTab"), { ssr: false, loading: TabLoader });
const AdminAuditTab = dynamic(() => import("@/components/admin/AdminAuditTab"), { ssr: false, loading: TabLoader });
const MediaLibraryPickerModal = dynamic(() => import("@/components/admin/MediaLibraryPickerModal"), { ssr: false });
import {
  LayoutDashboard,
  Package,
  Layers,
  Tag,
  Star,
  ShoppingBag,
  ShoppingCart,
  Users,
  Sliders,
  Radio,
  CreditCard,
  Truck,
  Settings,
  Moon,
  Sun,
  Bell,
  Plus,
  Search,
  CheckCircle,
  Clock,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  ExternalLink,
  RefreshCw,
  Trash2,
  UserPlus,
  ChevronDown,
  ChevronRight,
  X,
  Menu,
  ArrowUpRight,
  Activity,
  ShieldCheck,
  Check,
  Send,
  PhoneCall,
  Eye,
  LogOut,
  Palette,
  Video,
  Image as ImageIcon,
  Film,
  Upload,
  Play,
  Type,
  Copy,
  Filter,
  Sparkles,
  Globe,
  BarChart3,
  Box,
  Key,
  FileText,
} from "lucide-react";

export default function AdminDashboardClient({
  currentAdmin,
  gatewayStatus,
  initialOrders = [],
  initialProducts = [],
  initialSettings = {},
  initialUsers = [],
  initialCustomers = [],
  initialLeads = [],
  initialMediaAssets = [],
  initialReviews = [],
  initialCoupons = [],
  initialShippingZones = [],
  initialCmsPages = [],
  initialNavItems = [],
}: {
  currentAdmin?: { name: string; username: string; role: string };
  gatewayStatus?: { steadfast: boolean; pathao: boolean; bkash: boolean; stripe: boolean };
  initialOrders?: any[];
  initialProducts?: any[];
  initialSettings?: Record<string, string>;
  initialUsers?: any[];
  initialCustomers?: any[];
  initialLeads?: any[];
  initialMediaAssets?: any[];
  initialReviews?: any[];
  initialCoupons?: any[];
  initialShippingZones?: any[];
  initialCmsPages?: any[];
  initialNavItems?: any[];
}) {
  const [mounted, setMounted] = useState(false);

  const adminName = currentAdmin?.name || currentAdmin?.username || "Administrator";
  const adminUsername = currentAdmin?.username || "admin";
  const adminRole = (currentAdmin?.role || "SUPPORT").toUpperCase();
  const isSuperAdmin = adminRole === "SUPER_ADMIN";
  const canManageCatalog = adminRole === "SUPER_ADMIN" || adminRole === "MANAGER";
  const canModerateReviews =
    adminRole === "SUPER_ADMIN" || adminRole === "MANAGER" || adminRole === "SUPPORT";
  const adminRoleLabel =
    adminRole === "SUPER_ADMIN"
      ? "Super Administrator"
      : adminRole === "MANAGER"
      ? "Store Manager"
      : adminRole === "DISPATCH"
      ? "Fulfillment & Courier"
      : "Customer Support";
  const adminInitials = adminName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("") || "AD";

  // Navigation State
  const [activeMenu, setActiveMenu] = useState<string>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Collapsible Sections
  const [openCatalog, setOpenCatalog] = useState(true);
  const [openSales, setOpenSales] = useState(true);
  const [openContent, setOpenContent] = useState(true);
  const [openSettings, setOpenSettings] = useState(false);

  // Theme Mode (Dark / Light)
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Data States
  const [orders, setOrders] = useState(initialOrders || []);
  const [products, setProducts] = useState(initialProducts || []);
  const [settings, setSettings] = useState(initialSettings || {});
  const [users, setUsers] = useState(initialUsers || []);
  const [customers, setCustomers] = useState(initialCustomers || []);
  const [leads, setLeads] = useState(initialLeads || []);
  const [reviewsList, setReviewsList] = useState<any[]>(initialReviews || []);
  const [mediaCount, setMediaCount] = useState<number>(() =>
    initialMediaAssets && initialMediaAssets.length > 0 ? initialMediaAssets.length : 2
  );

  // Filter & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [showGlobalSearch, setShowGlobalSearch] = useState(false);
  const [customerSearchQuery, setCustomerSearchQuery] = useState("");
  const [hoveredChartIdx, setHoveredChartIdx] = useState<number | null>(null);
  const globalSearchRef = useRef<HTMLInputElement>(null);
  const globalSearchContainerRef = useRef<HTMLDivElement>(null);
  const [timeRange, setTimeRange] = useState<"today" | "7d" | "30d" | "all">("30d");
  const [chartMetric, setChartMetric] = useState<"revenue" | "orders" | "advance">("revenue");
  const [orderFilterTab, setOrderFilterTab] = useState<"ALL" | "CONFIRMED" | "DISPATCHED" | "DELIVERED">("ALL");

  // Modals & Notifications
  const [showNotifications, setShowNotifications] = useState(false);
  const [themeStudioTab, setThemeStudioTab] = useState("hero");
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [prodModalTab, setProdModalTab] = useState<"general" | "pricing" | "content" | "media" | "seo">("general");
  const [editProdName, setEditProdName] = useState("");
  const [editProdNameBn, setEditProdNameBn] = useState("");
  const [editProdSlug, setEditProdSlug] = useState("");
  const [editProdSku, setEditProdSku] = useState("");
  const [editProdStatus, setEditProdStatus] = useState<"ACTIVE" | "DRAFT" | "ARCHIVED">("ACTIVE");
  const [editProdWeightGrams, setEditProdWeightGrams] = useState("300");
  const [editProdTags, setEditProdTags] = useState("");
  const [editProdPrice, setEditProdPrice] = useState("");
  const [editProdComparePrice, setEditProdComparePrice] = useState("");
  const [editProdCat, setEditProdCat] = useState("baby");
  const [editProdSubCat, setEditProdSubCat] = useState("");
  const [editProdStock, setEditProdStock] = useState("50");
  const [editProdDesc, setEditProdDesc] = useState("");
  const [editProdDescBn, setEditProdDescBn] = useState("");
  const [editProdSizes, setEditProdSizes] = useState("");
  const [editProdColors, setEditProdColors] = useState("");
  const [editProdVariants, setEditProdVariants] = useState<
    Array<{
      id?: string;
      sku: string;
      size: string;
      color: string;
      priceOverride: string;
      compareAtPriceOverride: string;
      stock: string;
      isActive: boolean;
    }>
  >([]);
  const [editProdImages, setEditProdImages] = useState<string[]>([]);
  const [editNewImageUrl, setEditNewImageUrl] = useState("");
  const [showMediaPickerModal, setShowMediaPickerModal] = useState(false);
  const [editProdVideoUrl, setEditProdVideoUrl] = useState("");
  const [editProdMetaTitle, setEditProdMetaTitle] = useState("");
  const [editProdMetaDesc, setEditProdMetaDesc] = useState("");
  const [editProdIsFeatured, setEditProdIsFeatured] = useState(true);
  const [savingProduct, setSavingProduct] = useState(false);
  const [productSearchQuery, setProductSearchQuery] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState("all");

  const [newProdName, setNewProdName] = useState("");
  const [newProdPrice, setNewProdPrice] = useState("");
  const [newProdCat, setNewProdCat] = useState("baby");
  const [newProdStock, setNewProdStock] = useState("50");
  const [newProdImage, setNewProdImage] = useState("");

  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserUsername, setNewUserUsername] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState("MANAGER");

  const [changePassUserId, setChangePassUserId] = useState<string | null>(null);
  const [newPasswordVal, setNewPasswordVal] = useState("");
  const [passSuccessMsg, setPassSuccessMsg] = useState("");

  const [savingSettings, setSavingSettings] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState("");
  const [settingsTab, setSettingsTab] = useState<AdminSettingsTabId>("general");

  // In-app toast & confirmation / prompt modals (replaces browser alert/confirm/prompt)
  const [adminToast, setAdminToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const showToast = (type: "ok" | "err", text: string) => {
    setAdminToast({ type, text });
    setTimeout(() => setAdminToast(null), 3500);
  };
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    danger?: boolean;
    onConfirm: () => Promise<void> | void;
  } | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [manualDispatchModal, setManualDispatchModal] = useState<{
    orderId: string;
    courierName: string;
    reason: string;
  } | null>(null);
  const [manualTrackingCode, setManualTrackingCode] = useState("");
  const [submittingManualDispatch, setSubmittingManualDispatch] = useState(false);

  // Dynamic Categories Management
  const [categories, setCategories] = useState<StoreCategory[]>(() =>
    parseCategories(initialSettings?.["store_categories"])
  );
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<StoreCategory | null>(null);
  const [catNameInput, setCatNameInput] = useState("");
  const [catSlugInput, setCatSlugInput] = useState("");
  const [catImageInput, setCatImageInput] = useState("");

  const handleOpenAddCategory = () => {
    setEditingCategory(null);
    setCatNameInput("");
    setCatSlugInput("");
    setCatImageInput("");
    setShowCategoryModal(true);
  };

  const handleOpenEditCategory = (cat: StoreCategory) => {
    setEditingCategory(cat);
    setCatNameInput(cat.name);
    setCatSlugInput(cat.slug);
    setCatImageInput(cat.image || "");
    setShowCategoryModal(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = (catSlugInput || catNameInput)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!slug) {
      showToast("err", "Please enter a valid collection name or slug.");
      return;
    }
    let updated: StoreCategory[];
    if (editingCategory) {
      updated = categories.map((c) =>
        c.id === editingCategory.id ? { ...c, name: catNameInput, slug, image: catImageInput } : c
      );
    } else {
      const newCat: StoreCategory = {
        id: `cat-${Date.now()}`,
        name: catNameInput,
        slug,
        image:
          catImageInput ||
          "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=600&q=80",
      };
      updated = [...categories, newCat];
    }

    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ store_categories: JSON.stringify(updated) }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showToast("err", data.error || "Failed to save collection.");
        return;
      }
      setCategories(updated);
      setSettings({ ...settings, store_categories: JSON.stringify(updated) });
      setShowCategoryModal(false);
      showToast("ok", editingCategory ? "Collection updated." : "Collection added.");
    } catch {
      showToast("err", "Error saving collection.");
    }
  };

  const handleDeleteCategory = (catId: string, catName?: string) => {
    setConfirmDialog({
      title: "Delete Collection?",
      message: `Are you sure you want to permanently remove "${catName || "this collection"}" from the database and storefront?`,
      confirmLabel: "Delete Collection",
      danger: true,
      onConfirm: async () => {
        const updated = categories.filter((c) => c.id !== catId);
        const res = await fetch("/api/admin/settings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ store_categories: JSON.stringify(updated) }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          showToast("err", data.error || "Failed to delete collection.");
          return;
        }
        setCategories(updated);
        setSettings({ ...settings, store_categories: JSON.stringify(updated) });
        showToast("ok", "Collection deleted from database.");
      },
    });
  };

  useEffect(() => {
    setMounted(true);
    try {
      const savedTheme = localStorage.getItem("rayyan_admin_theme");
      if (savedTheme === "light") {
        setIsDarkMode(false);
      }
    } catch {
      // ignore
    }
  }, []);

  // Global Ctrl+K / Cmd+K search shortcut & outside-click dismissal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        globalSearchRef.current?.focus();
        globalSearchRef.current?.select();
        setShowGlobalSearch(true);
      } else if (e.key === "Escape") {
        setShowGlobalSearch(false);
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      if (
        globalSearchContainerRef.current &&
        !globalSearchContainerRef.current.contains(e.target as Node)
      ) {
        setShowGlobalSearch(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onMouseDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onMouseDown);
    };
  }, []);

  const toggleTheme = () => {
    const nextTheme = !isDarkMode;
    setIsDarkMode(nextTheme);
    try {
      localStorage.setItem("rayyan_admin_theme", nextTheme ? "dark" : "light");
    } catch {
      // ignore
    }
  };

  // Time-range filtered orders & period comparison
  const { filteredOrders, previousOrders, rangeLabel } = useMemo(() => {
    const now = new Date();
    if (timeRange === "all") {
      return { filteredOrders: orders, previousOrders: [] as any[], rangeLabel: "All Time" };
    }
    let startMs = 0;
    let prevStartMs = 0;
    let label = "Last 30 Days";
    if (timeRange === "today") {
      startMs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      prevStartMs = startMs - 24 * 60 * 60 * 1000;
      label = "Today";
    } else if (timeRange === "7d") {
      startMs = now.getTime() - 7 * 24 * 60 * 60 * 1000;
      prevStartMs = startMs - 7 * 24 * 60 * 60 * 1000;
      label = "Last 7 Days";
    } else {
      startMs = now.getTime() - 30 * 24 * 60 * 60 * 1000;
      prevStartMs = startMs - 30 * 24 * 60 * 60 * 1000;
      label = "Last 30 Days";
    }

    const curr = orders.filter((o) => {
      const t = o.createdAt ? new Date(o.createdAt).getTime() : 0;
      return t >= startMs;
    });
    const prev = orders.filter((o) => {
      const t = o.createdAt ? new Date(o.createdAt).getTime() : 0;
      return t >= prevStartMs && t < startMs;
    });
    return { filteredOrders: curr, previousOrders: prev, rangeLabel: label };
  }, [orders, timeRange]);

  const calcGrowthBadge = (currentVal: number, previousVal: number) => {
    if (timeRange === "all") {
      return { label: "All Time", positive: true, neutral: true };
    }
    if (previousVal <= 0) {
      if (currentVal > 0) return { label: "New", positive: true, neutral: false };
      return { label: "0%", positive: true, neutral: true };
    }
    const pct = ((currentVal - previousVal) / previousVal) * 100;
    const rounded = Math.round(pct * 10) / 10;
    return {
      label: `${rounded > 0 ? "+" : ""}${rounded}%`,
      positive: rounded >= 0,
      neutral: rounded === 0,
    };
  };

  // Metrics (driven strictly by filteredOrders for selected timeRange)
  const totalGMV = useMemo(
    () => filteredOrders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0),
    [filteredOrders]
  );
  const prevGMV = useMemo(
    () => previousOrders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0),
    [previousOrders]
  );
  const totalCollected = useMemo(
    () => filteredOrders.reduce((sum, o) => sum + (Number(o.advanceAmount) || 0), 0),
    [filteredOrders]
  );
  const deliveredCount = useMemo(
    () => filteredOrders.filter((o) => o.orderStatus === "DELIVERED").length,
    [filteredOrders]
  );
  const dispatchedCount = useMemo(
    () => filteredOrders.filter((o) => o.orderStatus === "DISPATCHED" || o.orderStatus === "IN_TRANSIT").length,
    [filteredOrders]
  );
  const pendingCount = useMemo(
    () =>
      filteredOrders.filter((o) =>
        ["PENDING_PAYMENT", "CONFIRMED", "PROCESSING", "PENDING"].includes(o.orderStatus)
      ).length,
    [filteredOrders]
  );
  const advancePaidCount = useMemo(
    () => filteredOrders.filter((o) => o.paymentStatus === "ADVANCE_PAID" || o.paymentStatus === "FULLY_PAID").length,
    [filteredOrders]
  );
  const avgOrderValue = useMemo(
    () => (filteredOrders.length > 0 ? Math.round(totalGMV / filteredOrders.length) : 0),
    [filteredOrders, totalGMV]
  );
  const prevAvgOrderValue = useMemo(
    () => (previousOrders.length > 0 ? Math.round(prevGMV / previousOrders.length) : 0),
    [previousOrders, prevGMV]
  );
  const gmvGrowth = useMemo(
    () => calcGrowthBadge(totalGMV, prevGMV),
    [totalGMV, prevGMV, timeRange]
  );
  const aovGrowth = useMemo(
    () => calcGrowthBadge(avgOrderValue, prevAvgOrderValue),
    [avgOrderValue, prevAvgOrderValue, timeRange]
  );

  // Real-time Velocity Chart buckets derived from filteredOrders
  const chartAnalytics = useMemo(() => {
    const now = new Date();
    type Bucket = { label: string; startMs: number; endMs: number; revenue: number; ordersCount: number; advance: number };
    const buckets: Bucket[] = [];

    if (timeRange === "today") {
      const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      const labels = ["12AM", "4AM", "8AM", "12PM", "4PM", "8PM"];
      for (let i = 0; i < 6; i++) {
        buckets.push({
          label: labels[i],
          startMs: dayStart + i * 4 * 3600 * 1000,
          endMs: dayStart + (i + 1) * 4 * 3600 * 1000,
          revenue: 0,
          ordersCount: 0,
          advance: 0,
        });
      }
    } else if (timeRange === "7d") {
      const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999).getTime();
      const dayMs = 24 * 3600 * 1000;
      for (let i = 6; i >= 0; i--) {
        const endMs = todayEnd - i * dayMs;
        const startMs = endMs - dayMs + 1;
        const d = new Date(startMs);
        buckets.push({
          label: d.toLocaleDateString("en-US", { month: "short", day: "2-digit" }),
          startMs,
          endMs,
          revenue: 0,
          ordersCount: 0,
          advance: 0,
        });
      }
    } else if (timeRange === "30d") {
      const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999).getTime();
      const spanMs = 3 * 24 * 3600 * 1000;
      for (let i = 9; i >= 0; i--) {
        const endMs = todayEnd - i * spanMs;
        const startMs = endMs - spanMs + 1;
        const d = new Date(endMs);
        buckets.push({
          label: d.toLocaleDateString("en-US", { month: "short", day: "2-digit" }),
          startMs,
          endMs,
          revenue: 0,
          ordersCount: 0,
          advance: 0,
        });
      }
    } else {
      // "all": dynamically span from earliest order to now in 7 buckets
      const times = filteredOrders
        .map((o) => (o.createdAt ? new Date(o.createdAt).getTime() : NaN))
        .filter((t) => Number.isFinite(t));
      const minMs = times.length > 0 ? Math.min(...times) : now.getTime() - 6 * 24 * 3600 * 1000;
      const maxMs = Math.max(now.getTime(), minMs + 6 * 24 * 3600 * 1000);
      const count = 7;
      const step = Math.max(24 * 3600 * 1000, Math.ceil((maxMs - minMs + 1) / count));
      for (let i = 0; i < count; i++) {
        const startMs = minMs + i * step;
        const endMs = i === count - 1 ? maxMs + 1000 : startMs + step;
        const d = new Date(startMs);
        buckets.push({
          label: d.toLocaleDateString("en-US", { month: "short", day: "2-digit" }),
          startMs,
          endMs,
          revenue: 0,
          ordersCount: 0,
          advance: 0,
        });
      }
    }

    for (const o of filteredOrders) {
      const t = o.createdAt ? new Date(o.createdAt).getTime() : 0;
      const target = buckets.find((b) => t >= b.startMs && t < b.endMs) || buckets[buckets.length - 1];
      if (target) {
        target.revenue += Number(o.totalAmount) || 0;
        target.ordersCount += 1;
        target.advance += Number(o.advanceAmount) || 0;
      }
    }

    const values = buckets.map((b) =>
      chartMetric === "revenue" ? b.revenue : chartMetric === "orders" ? b.ordersCount : b.advance
    );
    const maxVal = Math.max(...values, 1);
    const peakVal = Math.max(...values, 0);
    const peakIdx = values.indexOf(peakVal);

    const width = 600;
    const padX = 16;
    const topY = 18;
    const bottomY = 144;
    const stepX = buckets.length > 1 ? (width - padX * 2) / (buckets.length - 1) : 0;

    const points = buckets.map((b, i) => {
      const val = values[i];
      const x = Math.round(padX + i * stepX);
      const y = Math.round(bottomY - (val / maxVal) * (bottomY - topY));
      return { ...b, value: val, x, y };
    });

    const linePath =
      points.length > 0
        ? points.map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x},${pt.y}`).join(" ")
        : "M 16,144 L 584,144";
    const areaPath =
      points.length > 0
        ? `${linePath} L ${points[points.length - 1].x},160 L ${points[0].x},160 Z`
        : "M 16,144 L 584,144 L 584,160 L 16,160 Z";

    const axisLabels =
      points.length <= 7
        ? points.map((p) => p.label)
        : [
            points[0].label,
            points[Math.floor(points.length * 0.25)].label,
            points[Math.floor(points.length * 0.5)].label,
            points[Math.floor(points.length * 0.75)].label,
            points[points.length - 1].label,
          ];

    return {
      points,
      linePath,
      areaPath,
      axisLabels,
      peakVal,
      peakLabel: points[peakIdx]?.label || "",
      hasData: values.some((v) => v > 0),
    };
  }, [filteredOrders, timeRange, chartMetric]);

  // Real API Gateway Configuration Status (server flags + live edited settings)
  const liveGatewayStatus = useMemo(
    () => ({
      steadfast:
        Boolean(gatewayStatus?.steadfast) ||
        Boolean(settings["steadfast_api_key"]?.trim() && settings["steadfast_secret"]?.trim()),
      pathao:
        Boolean(gatewayStatus?.pathao) ||
        Boolean(
          settings["pathao_client_id"]?.trim() &&
            settings["pathao_client_secret"]?.trim() &&
            settings["pathao_username"]?.trim() &&
            settings["pathao_password"]?.trim()
        ),
      bkash:
        Boolean(gatewayStatus?.bkash) ||
        Boolean(
          settings["bkash_app_key"]?.trim() &&
            settings["bkash_secret"]?.trim() &&
            settings["bkash_username"]?.trim() &&
            settings["bkash_password"]?.trim()
        ),
      stripe: Boolean(gatewayStatus?.stripe) || Boolean(settings["stripe_secret_key"]?.trim()),
    }),
    [gatewayStatus, settings]
  );
  const configuredGatewaysCount =
    (liveGatewayStatus.steadfast ? 1 : 0) +
    (liveGatewayStatus.pathao ? 1 : 0) +
    (liveGatewayStatus.bkash ? 1 : 0) +
    (liveGatewayStatus.stripe ? 1 : 0);

  const customersList = useMemo(() => {
    const map = new Map<
      string,
      {
        id?: string;
        name: string;
        phone: string;
        email?: string;
        address: string;
        city: string;
        orderCount: number;
        totalSpent: number;
        lastOrderDate?: any;
        isLead?: boolean;
        customerOrders: any[];
      }
    >();

    const getPhoneKey = (p: string) => {
      if (!p) return "";
      const digits = p.replace(/[^0-9]/g, "");
      return digits.length >= 10 ? digits.slice(-10) : p.trim().toLowerCase();
    };

    // 1. Seed from real Customer table
    customers.forEach((c) => {
      if (!c.phone) return;
      const key = getPhoneKey(c.phone);
      map.set(key, {
        id: c.id,
        name: c.name || "Customer",
        phone: c.phone,
        email: c.email || undefined,
        address: c.address || "",
        city: c.city || "Dhaka",
        orderCount: c.totalOrders || 0,
        totalSpent: Number(c.totalSpent) || 0,
        lastOrderDate: c.lastOrderDate,
        customerOrders: [],
      });
    });

    // 2. Merge from Orders table so repeat orders & LTV are accurately summed
    orders.forEach((o) => {
      const phone = o.customerPhone;
      if (!phone) return;
      const key = getPhoneKey(phone);
      const orderCity =
        o.destination === "INSIDE_DHAKA"
          ? "Dhaka"
          : typeof o.destination === "string" && o.destination.startsWith("INTERNATIONAL")
          ? o.destination.replace("INTERNATIONAL_", "")
          : "Outside Dhaka";

      if (map.has(key)) {
        const existing = map.get(key)!;
        existing.customerOrders.push(o);
        if (!existing.address && o.address) existing.address = o.address;
        if (!existing.name || existing.name === "Customer") existing.name = o.customerName;
        if (!existing.lastOrderDate || new Date(o.createdAt) > new Date(existing.lastOrderDate)) {
          existing.lastOrderDate = o.createdAt;
        }
      } else {
        map.set(key, {
          id: o.id,
          name: o.customerName || "Customer",
          phone: phone,
          email: o.customerEmail || undefined,
          address: o.address || "",
          city: orderCity,
          orderCount: 0,
          totalSpent: 0,
          lastOrderDate: o.createdAt,
          customerOrders: [o],
        });
      }
    });

    // Recalculate orderCount & totalSpent from matched orders (excluding CANCELLED/RETURNED if desired, or all placed orders)
    map.forEach((entry) => {
      if (entry.customerOrders.length > 0) {
        entry.customerOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        const validOrders = entry.customerOrders.filter(
          (o) => o.orderStatus !== "CANCELLED" && o.orderStatus !== "RETURNED"
        );
        const ordersForTotals = validOrders.length > 0 ? validOrders : entry.customerOrders;
        entry.orderCount = Math.max(entry.orderCount, entry.customerOrders.length);
        entry.totalSpent = ordersForTotals.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
      }
    });

    // 3. Merge from Incomplete Leads so all leads appear in CRM
    leads.forEach((l: any) => {
      if (!l.customerPhone) return;
      const key = getPhoneKey(l.customerPhone);
      if (!map.has(key)) {
        map.set(key, {
          id: l.id,
          name: l.customerName || "Incomplete Cart Lead",
          phone: l.customerPhone,
          email: l.customerEmail || undefined,
          address: l.address || "",
          city: l.destination === "INSIDE_DHAKA" ? "Dhaka" : "Outside Dhaka",
          orderCount: 0,
          totalSpent: 0,
          lastOrderDate: l.updatedAt,
          isLead: true,
          customerOrders: [],
        });
      }
    });

    return Array.from(map.values());
  }, [customers, orders, leads]);

  const globalSearchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return { orders: [] as any[], customers: [] as any[], products: [] as any[], total: 0 };
    }
    const matchedOrders = orders
      .filter(
        (o) =>
          (o.orderNumber && o.orderNumber.toLowerCase().includes(q)) ||
          (o.customerName && o.customerName.toLowerCase().includes(q)) ||
          (o.customerPhone && String(o.customerPhone).toLowerCase().includes(q))
      )
      .slice(0, 4);
    const matchedCustomers = customersList
      .filter(
        (c) =>
          (c.name && c.name.toLowerCase().includes(q)) ||
          (c.phone && String(c.phone).toLowerCase().includes(q)) ||
          (c.email && c.email.toLowerCase().includes(q))
      )
      .slice(0, 4);
    const matchedProducts = products
      .filter(
        (p) =>
          (p.name && p.name.toLowerCase().includes(q)) ||
          (p.slug && p.slug.toLowerCase().includes(q)) ||
          (p.sku && String(p.sku).toLowerCase().includes(q)) ||
          (p.category && p.category.toLowerCase().includes(q))
      )
      .slice(0, 4);
    return {
      orders: matchedOrders,
      customers: matchedCustomers,
      products: matchedProducts,
      total: matchedOrders.length + matchedCustomers.length + matchedProducts.length,
    };
  }, [searchQuery, orders, customersList, products]);

  // Lead Status Updater
  const handleUpdateLeadStatus = async (leadId: string, newStep: string) => {
    try {
      const res = await fetch("/api/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: leadId, step: newStep }),
      });
      if (res.ok) {
        setLeads((prev: any[]) =>
          prev.map((l) => (l.id === leadId ? { ...l, step: newStep } : l))
        );
      }
    } catch (e) {
      console.error("Lead update error:", e);
    }
  };

  // Logout
  const handleLogout = () => {
    setConfirmDialog({
      title: "Sign Out?",
      message: "আপনি কি নিশ্চিত অ্যাডমিন প্যানেল থেকে লগআউট করতে চান?",
      confirmLabel: "Logout",
      danger: true,
      onConfirm: async () => {
        await fetch("/api/admin/auth/logout", { method: "POST" });
        window.location.href = "/admin/login";
      },
    });
  };

  // Courier Dispatch (Real Steadfast & Pathao APIs with in-app manual tracking modal fallback)
  const handleDispatch = async (orderId: string, courierName: string) => {
    try {
      const normalized = courierName.toUpperCase();
      if (normalized === "STEADFAST" || normalized === "PATHAO") {
        const res = await fetch(`/api/admin/orders/${orderId}/dispatch`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ courier: normalized }),
        });
        const data = await res.json();
        if (res.ok && data.success && data.order) {
          setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...data.order } : o)));
          showToast("ok", `${normalized} Consignment Booked! Tracking: ${data.order.courierTrackingCode}`);
          return;
        }
        setManualTrackingCode("");
        setManualDispatchModal({
          orderId,
          courierName: normalized,
          reason: data.message || `${normalized} API unavailable.`,
        });
      }
    } catch {
      showToast("err", "Error dispatching parcel.");
    }
  };

  // Full Order Update Handler (status + paymentStatus + tracking + notes + restock notification)
  const handleUpdateOrder = async (
    orderId: string,
    payload: {
      orderStatus?: string;
      paymentStatus?: string;
      courierName?: string;
      courierTrackingCode?: string;
      notes?: string;
    }
  ) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success && data.order) {
        setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...data.order } : o)));
        showToast(
          "ok",
          data.restocked
            ? `Order updated (${data.order.orderStatus}) and stock automatically restored!`
            : `Order ${data.order.orderNumber} updated.`
        );
        return data.order;
      }
      showToast("err", data.error || "Failed to update order.");
      return null;
    } catch {
      showToast("err", "Failed to update order.");
      return null;
    }
  };

  const handleConfirmManualDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualDispatchModal || !manualTrackingCode.trim() || submittingManualDispatch) return;
    setSubmittingManualDispatch(true);
    try {
      const { orderId, courierName } = manualDispatchModal;
      const patchRes = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderStatus: "DISPATCHED",
          courierName,
          courierTrackingCode: manualTrackingCode.trim(),
        }),
      });
      if (patchRes.ok) {
        setOrders(
          orders.map((o) =>
            o.id === orderId
              ? { ...o, orderStatus: "DISPATCHED", courierName, courierTrackingCode: manualTrackingCode.trim() }
              : o
          )
        );
        setManualDispatchModal(null);
        setManualTrackingCode("");
        showToast("ok", `Order marked Dispatched (${manualTrackingCode.trim()}).`);
      } else {
        const err = await patchRes.json().catch(() => ({}));
        showToast("err", err.error || "Failed to update tracking code.");
      }
    } catch {
      showToast("err", "Failed to dispatch parcel.");
    } finally {
      setSubmittingManualDispatch(false);
    }
  };

  // Review Moderation
  const handleReviewStatus = async (id: string, status: "APPROVED" | "REJECTED") => {
    const res = await fetch("/api/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setReviewsList((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    }
  };

  const handleDeleteReview = async (id: string) => {
    const res = await fetch(`/api/admin/reviews?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      setReviewsList((prev) => prev.filter((r) => r.id !== id));
    }
  };

  // ====================================================
  // PRODUCT EDIT, OPTIMIZE & INVENTORY MANAGEMENT
  // ====================================================
  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setEditProdName("");
    setEditProdNameBn("");
    setEditProdSlug("");
    setEditProdSku("");
    setEditProdStatus("ACTIVE");
    setEditProdWeightGrams("300");
    setEditProdTags("");
    setEditProdPrice("");
    setEditProdComparePrice("");
    setEditProdCat(categories[0]?.slug || "baby");
    setEditProdSubCat("");
    setEditProdStock("50");
    setEditProdDesc("Premium curated baby product for comfort, safety and playful joy.");
    setEditProdDescBn("");
    setEditProdSizes("0-6M, 6-12M, 1-2Y");
    setEditProdColors("Sky Blue, Pastel Pink, Cream");
    setEditProdVariants([]);
    setEditProdImages(["/placeholder-product.svg"]);
    setEditNewImageUrl("");
    setEditProdVideoUrl("");
    setEditProdMetaTitle("");
    setEditProdMetaDesc("");
    setEditProdIsFeatured(true);
    setProdModalTab("general");
    setShowProductModal(true);
  };

  const handleOpenEditProduct = (p: any) => {
    setEditingProduct(p);
    setEditProdName(p.name || "");
    setEditProdNameBn(p.nameBn || "");
    setEditProdSlug(p.slug || "");
    setEditProdSku(p.sku || "");
    setEditProdStatus((p.status === "DRAFT" || p.status === "ARCHIVED" ? p.status : "ACTIVE"));
    setEditProdWeightGrams(p.weightGrams !== null && p.weightGrams !== undefined ? String(p.weightGrams) : "300");
    setEditProdTags(p.tags || "");
    setEditProdPrice(p.price !== undefined ? p.price.toString() : "");
    setEditProdComparePrice(p.compareAtPrice !== null && p.compareAtPrice !== undefined ? p.compareAtPrice.toString() : "");
    setEditProdCat(p.category || "baby");
    setEditProdSubCat(p.subCategory || "");
    setEditProdStock(p.stock !== undefined ? p.stock.toString() : "50");
    setEditProdDesc(p.description || "");
    setEditProdDescBn(p.descriptionBn || "");
    setEditProdSizes(p.sizes || "");
    setEditProdColors(p.colors || "");
    setEditProdVariants(
      Array.isArray(p.variants)
        ? p.variants.map((v: any) => ({
            id: v.id,
            sku: v.sku || "",
            size: v.size || "",
            color: v.color || "",
            priceOverride: v.priceOverride !== null && v.priceOverride !== undefined ? String(v.priceOverride) : "",
            compareAtPriceOverride:
              v.compareAtPriceOverride !== null && v.compareAtPriceOverride !== undefined
                ? String(v.compareAtPriceOverride)
                : "",
            stock: v.stock !== undefined ? String(v.stock) : "0",
            isActive: v.isActive !== false,
          }))
        : []
    );
    setEditProdVideoUrl(p.videoUrl || "");
    setEditProdMetaTitle(p.metaTitle || "");
    setEditProdMetaDesc(p.metaDesc || "");
    setEditProdIsFeatured(p.isFeatured !== false);

    let imgs: string[] = [];
    try {
      const parsed = typeof p.images === "string" ? JSON.parse(p.images) : p.images;
      if (Array.isArray(parsed)) imgs = parsed.filter(Boolean);
      else if (typeof parsed === "string") imgs = [parsed];
    } catch {}
    if (imgs.length === 0) imgs = ["/placeholder-product.svg"];
    setEditProdImages(imgs);
    setEditNewImageUrl("");
    setProdModalTab("general");
    setShowProductModal(true);
  };

  const handleAutoGenerateSEO = () => {
    if (!editProdName) return;
    const catObj = categories.find((c) => c.slug === editProdCat);
    const catLabel = catObj?.name || editProdCat;
    const autoTitle = `${editProdName} - ${catLabel} | RayyanCart`;
    const autoDesc = editProdDesc
      ? editProdDesc.slice(0, 155).trim() + "..."
      : `Buy authentic ${editProdName} online in Bangladesh at RayyanCart. 100% genuine baby product with cash on delivery & quick return.`;
    setEditProdMetaTitle(autoTitle);
    setEditProdMetaDesc(autoDesc);
  };

  const handleAddEditImage = () => {
    if (!editNewImageUrl.trim()) return;
    const base = editProdImages.filter((u) => u !== "/placeholder-product.svg");
    const nextUrl = editNewImageUrl.trim();
    setEditProdImages(base.includes(nextUrl) ? base : [...base, nextUrl]);
    setEditNewImageUrl("");
  };

  const handleMediaPickerSelect = (urls: string[]) => {
    if (!urls.length) return;
    const base = editProdImages.filter((u) => u !== "/placeholder-product.svg");
    const merged = [...base];
    for (const u of urls) {
      if (u && !merged.includes(u)) merged.push(u);
    }
    setEditProdImages(merged.length > 0 ? merged : ["/placeholder-product.svg"]);
  };

  const handleAddVariant = () => {
    setEditProdVariants((prev) => [
      ...prev,
      {
        id: `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sku: "",
        size: "",
        color: "",
        priceOverride: "",
        compareAtPriceOverride: "",
        stock: editProdStock || "0",
        isActive: true,
      },
    ]);
  };

  const handleUpdateVariant = (
    index: number,
    field: "sku" | "size" | "color" | "priceOverride" | "compareAtPriceOverride" | "stock" | "isActive",
    value: string | boolean
  ) => {
    setEditProdVariants((prev) =>
      prev.map((v, i) => (i === index ? { ...v, [field]: value } : v))
    );
  };

  const handleRemoveVariant = (index: number) => {
    setEditProdVariants((prev) => prev.filter((_, i) => i !== index));
  };

  const handleGenerateVariantsFromOptions = () => {
    const sizeList = editProdSizes
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const colorList = editProdColors
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);

    if (sizeList.length === 0 && colorList.length === 0) {
      showToast("err", "Enter at least one size or color first.");
      return;
    }

    const sizesToUse = sizeList.length > 0 ? sizeList : [""];
    const colorsToUse = colorList.length > 0 ? colorList : [""];

    const existingMap = new Map(
      editProdVariants.map((v) => [`${v.size.trim().toLowerCase()}::${v.color.trim().toLowerCase()}`, v])
    );

    const next: typeof editProdVariants = [];
    for (const s of sizesToUse) {
      for (const c of colorsToUse) {
        const key = `${s.toLowerCase()}::${c.toLowerCase()}`;
        const existing = existingMap.get(key);
        if (existing) {
          next.push(existing);
        } else {
          const skuSuffix = [s, c]
            .filter(Boolean)
            .map((part) => part.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 4))
            .join("-");
          next.push({
            id: `tmp-${Date.now()}-${next.length}`,
            sku: editProdSku ? `${editProdSku}-${skuSuffix}` : "",
            size: s,
            color: c,
            priceOverride: "",
            compareAtPriceOverride: "",
            stock: editProdStock || "0",
            isActive: true,
          });
        }
      }
    }
    setEditProdVariants(next);
  };

  const handleRemoveEditImage = (index: number) => {
    const updated = editProdImages.filter((_, i) => i !== index);
    setEditProdImages(updated.length > 0 ? updated : ["/placeholder-product.svg"]);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProdName.trim() || !editProdPrice) {
      showToast("err", "Product name and selling price are required.");
      return;
    }

    setSavingProduct(true);
    try {
      const isNew = !editingProduct;
      const url = "/api/admin/products";
      const method = isNew ? "POST" : "PUT";

      const cleanSlug = (editProdSlug || editProdName)
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/[\s_-]+/g, "-")
        .replace(/^-+|-+$/g, "");

      const body: any = {
        name: editProdName.trim(),
        nameBn: editProdNameBn.trim() || null,
        slug: cleanSlug,
        sku: editProdSku.trim() || null,
        status: editProdStatus,
        weightGrams: editProdWeightGrams === "" ? null : Number(editProdWeightGrams),
        tags: editProdTags.trim() || null,
        price: Number(editProdPrice),
        compareAtPrice: editProdComparePrice ? Number(editProdComparePrice) : null,
        category: editProdCat,
        subCategory: editProdSubCat.trim() || null,
        stock: Number(editProdStock) || 0,
        description: editProdDesc,
        descriptionBn: editProdDescBn.trim() || null,
        sizes: editProdSizes.trim(),
        colors: editProdColors.trim(),
        variants: editProdVariants.map((v) => ({
          id: v.id,
          sku: v.sku.trim() || null,
          size: v.size.trim() || null,
          color: v.color.trim() || null,
          priceOverride: v.priceOverride !== "" ? Number(v.priceOverride) : null,
          compareAtPriceOverride: v.compareAtPriceOverride !== "" ? Number(v.compareAtPriceOverride) : null,
          stock: Number(v.stock) || 0,
          isActive: v.isActive,
        })),
        images: JSON.stringify(editProdImages.length > 0 ? editProdImages : [
          "/placeholder-product.svg"
        ]),
        videoUrl: editProdVideoUrl.trim() || null,
        metaTitle: editProdMetaTitle.trim() || null,
        metaDesc: editProdMetaDesc.trim() || null,
        isFeatured: editProdIsFeatured,
      };

      if (!isNew) {
        body.id = editingProduct.id;
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (res.ok && data.product) {
        if (isNew) {
          setProducts([data.product, ...products]);
        } else {
          setProducts(products.map((p) => (p.id === data.product.id ? data.product : p)));
        }
        setShowProductModal(false);
        setEditingProduct(null);
        showToast("ok", isNew ? "Product created successfully!" : "Product and SEO updated successfully!");
      } else {
        showToast("err", data.error || "Failed to save product.");
      }
    } catch (e: any) {
      showToast("err", "Error saving product: " + e.message);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = (id: string, name: string) => {
    setConfirmDialog({
      title: "Delete Product?",
      message: `Are you sure you want to permanently delete "${name}" from the catalog?`,
      confirmLabel: "Delete Product",
      danger: true,
      onConfirm: async () => {
        try {
          const res = await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, { method: "DELETE" });
          if (res.ok) {
            setProducts(products.filter((p) => p.id !== id));
            setSelectedProductIds((prev) => prev.filter((item) => item !== id));
            showToast("ok", "Product deleted successfully.");
          } else {
            const err = await res.json().catch(() => ({}));
            showToast("err", err.error || "Failed to delete product.");
          }
        } catch {
          showToast("err", "Error deleting product.");
        }
      },
    });
  };

  // Bulk Product Selection & Deletion
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);

  const handleToggleSelectProduct = (id: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAllFilteredProducts = (filteredIds: string[]) => {
    const allSelected = filteredIds.length > 0 && filteredIds.every((id) => selectedProductIds.includes(id));
    if (allSelected) {
      setSelectedProductIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
    } else {
      setSelectedProductIds(Array.from(new Set([...selectedProductIds, ...filteredIds])));
    }
  };

  const handleBulkDeleteProducts = () => {
    if (selectedProductIds.length === 0) return;
    const count = selectedProductIds.length;
    setConfirmDialog({
      title: `Delete ${count} Products?`,
      message: `Are you sure you want to permanently delete ${count} selected product(s)? This action cannot be undone.`,
      confirmLabel: `Delete ${count} Products`,
      danger: true,
      onConfirm: async () => {
        setIsBulkDeleting(true);
        try {
          const res = await fetch("/api/admin/products", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ids: selectedProductIds }),
          });

          if (res.ok) {
            setProducts(products.filter((p) => !selectedProductIds.includes(p.id)));
            setSelectedProductIds([]);
            showToast("ok", `${count} product(s) deleted successfully.`);
          } else {
            const err = await res.json().catch(() => ({}));
            showToast("err", err.error || "Failed to delete selected products.");
          }
        } catch (e: any) {
          showToast("err", "Error during bulk delete: " + e.message);
        } finally {
          setIsBulkDeleting(false);
        }
      },
    });
  };

  // Save Settings
  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      if (res.ok) {
        setSaveSuccessMsg("সেটিংস সফলভাবে সংরক্ষিত হয়েছে!");
        setTimeout(() => setSaveSuccessMsg(""), 3000);
        showToast("ok", "সেটিংস সফলভাবে সংরক্ষিত হয়েছে!");
      } else {
        const data = await res.json().catch(() => ({}));
        showToast("err", data.error || "Failed to save settings.");
      }
    } catch {
      showToast("err", "Error saving settings.");
    } finally {
      setSavingSettings(false);
    }
  };

  // Save Theme Studio Config
  const handleSaveThemeConfig = async (newConfig: StorefrontThemeConfig) => {
    setSavingSettings(true);
    try {
      const serialized = JSON.stringify(newConfig);
      const updatedSettings = {
        ...settings,
        storefront_theme_config: serialized,
        contact_whatsapp: newConfig.global.whatsappNumber,
        announcement_bar: newConfig.announcement.text,
        theme_accent_color: newConfig.global.primaryColor,
      };
      setSettings(updatedSettings);

      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedSettings),
      });

      if (res.ok) {
        setSaveSuccessMsg("থিম ও স্টোরফ্রন্ট সেটিংস সফলভাবে সেভ ও লাইভ পাবলিশ করা হয়েছে!");
        setTimeout(() => setSaveSuccessMsg(""), 4000);
        showToast("ok", "থিম ও স্টোরফ্রন্ট সেটিংস লাইভ পাবলিশ করা হয়েছে!");
      } else {
        const data = await res.json().catch(() => ({}));
        showToast("err", data.error || "Failed to save theme settings.");
      }
    } catch {
      showToast("err", "Error saving theme settings.");
    } finally {
      setSavingSettings(false);
    }
  };

  // Create Staff
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newUserName,
          username: newUserUsername,
          password: newUserPassword,
          role: newUserRole,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setUsers([...users, data.user]);
        setShowAddUserModal(false);
        setNewUserName("");
        setNewUserUsername("");
        setNewUserPassword("");
        showToast("ok", "নতুন ইউজার অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে।");
      } else {
        showToast("err", data.message || "ইউজার তৈরিতে সমস্যা হয়েছে।");
      }
    } catch {
      showToast("err", "Error creating user.");
    }
  };

  // Update Password
  const handleUpdatePassword = async (userId: string) => {
    if (!newPasswordVal.trim()) {
      showToast("err", "নতুন পাসওয়ার্ড লিখুন!");
      return;
    }

    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: userId, password: newPasswordVal.trim() }),
      });

      if (res.ok) {
        setPassSuccessMsg("পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে!");
        setNewPasswordVal("");
        setChangePassUserId(null);
        setTimeout(() => setPassSuccessMsg(""), 3000);
        showToast("ok", "পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে!");
      } else {
        const err = await res.json().catch(() => ({}));
        showToast("err", err.message || "Failed to update password.");
      }
    } catch {
      showToast("err", "Error updating password.");
    }
  };

  // Toggle Staff Active / Suspended
  const handleToggleUserStatus = async (user: any) => {
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: user.id, isActive: !user.isActive }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
        showToast("ok", `${data.user.username} ${data.user.isActive ? "enabled" : "suspended"}.`);
      } else {
        showToast("err", data.message || "Failed to update account status.");
      }
    } catch {
      showToast("err", "Error updating account status.");
    }
  };

  // Change Staff Role
  const handleChangeUserRole = async (userId: string, newRole: string) => {
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: userId, role: newRole }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
        showToast("ok", `Role updated to ${data.user.role}.`);
      } else {
        showToast("err", data.message || "Failed to update role.");
      }
    } catch {
      showToast("err", "Error updating role.");
    }
  };

  // Delete Staff
  const handleDeleteUser = (userId: string) => {
    setConfirmDialog({
      title: "Delete Staff Account?",
      message: "আপনি কি নিশ্চিত এই স্টাফ অ্যাকাউন্টটি ডিলিট করতে চান?",
      confirmLabel: "Delete Account",
      danger: true,
      onConfirm: async () => {
        try {
          const res = await fetch(`/api/admin/users?id=${encodeURIComponent(userId)}`, { method: "DELETE" });
          const data = await res.json();
          if (res.ok && data.success) {
            setUsers(users.filter((u) => u.id !== userId));
            showToast("ok", "অ্যাকাউন্ট ডিলিট করা হয়েছে।");
          } else {
            showToast("err", data.message || "ডিলিট করা যায়নি!");
          }
        } catch {
          showToast("err", "Error deleting user.");
        }
      },
    });
  };

  // Copy helper
  const copyText = (txt: string) => {
    navigator.clipboard?.writeText(txt);
  };

  return (
    <div
      className={`min-h-screen font-sans flex antialiased transition-colors duration-200 ${
        isDarkMode ? "bg-[#0B0F19] text-slate-100" : "bg-[#F8FAFC] text-slate-900"
      }`}
    >
      {/* ==================================================== */}
      {/* SAAS SIDEBAR (LINEAR / STRIPE / SUPABASE AESTHETIC) */}
      {/* ==================================================== */}
      <aside
        className={`fixed md:sticky top-0 z-50 h-screen w-[260px] flex flex-col justify-between transition-transform duration-300 ${
          isDarkMode ? "bg-[#0F1422] border-r border-[#1E2638]" : "bg-white border-r border-slate-200"
        } ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      >
        <div className="overflow-y-auto overflow-x-hidden flex-1 py-4 px-3 space-y-6">
          {/* Brand Workspace Switcher */}
          <div className="px-2 pt-1 flex items-center justify-between">
            <Link href="/" target="_blank" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white font-black text-sm shadow-md shadow-indigo-500/25">
                R
              </div>
              <div className="text-left">
                <div className="text-xs font-black tracking-tight flex items-center gap-1 group-hover:text-indigo-400 transition">
                  <span>RayyanCart Cloud</span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </div>
                <div className="flex items-center gap-1 text-[10px] text-slate-400 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>Production v2.4</span>
                </div>
              </div>
            </Link>
            <button onClick={() => setSidebarOpen(false)} className="md:hidden text-slate-400 p-1">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Grouped SaaS Navigation */}
          <div className="space-y-4 text-xs font-semibold">
            {/* CORE */}
            <div>
              <div className="px-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                Platform
              </div>
              <button
                onClick={() => {
                  setActiveMenu("dashboard");
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition font-medium ${
                  activeMenu === "dashboard"
                    ? isDarkMode
                      ? "bg-indigo-600/15 text-indigo-400 font-bold border border-indigo-500/30"
                      : "bg-indigo-50 text-indigo-700 font-bold border border-indigo-200"
                    : isDarkMode
                    ? "text-slate-400 hover:text-white hover:bg-slate-800/50"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Executive Overview</span>
              </button>
            </div>

            {/* SALES & ORDERS */}
            <div>
              <div
                onClick={() => setOpenSales(!openSales)}
                className="px-2.5 flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 cursor-pointer hover:text-slate-200 select-none"
              >
                <span>Sales & Orders</span>
                {openSales ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              </div>
              {openSales && (
                <div className="space-y-1">
                  <button
                    onClick={() => {
                      setActiveMenu("orders");
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg transition ${
                      activeMenu === "orders"
                        ? isDarkMode
                          ? "bg-indigo-600/15 text-indigo-400 font-bold border border-indigo-500/30"
                          : "bg-indigo-50 text-indigo-700 font-bold border border-indigo-200"
                        : isDarkMode
                        ? "text-slate-400 hover:text-white hover:bg-slate-800/50"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <ShoppingBag className="w-4 h-4" />
                      <span>Live Orders</span>
                    </div>
                    <span className="text-[10px] px-1.5 py-0.2 rounded-full font-bold bg-indigo-500/20 text-indigo-400">
                      {orders.length}
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveMenu("abandoned");
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg transition ${
                      activeMenu === "abandoned"
                        ? isDarkMode
                          ? "bg-amber-500/15 text-amber-300 font-bold border border-amber-500/30"
                          : "bg-amber-50 text-amber-700 font-bold border border-amber-200"
                        : isDarkMode
                        ? "text-slate-400 hover:text-white hover:bg-slate-800/50"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <ShoppingCart className="w-4 h-4 text-amber-400" />
                      <span>Incomplete Carts</span>
                    </div>
                    {leads.length > 0 && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full font-bold bg-amber-500/20 text-amber-300">
                        {leads.length}
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => {
                      setActiveMenu("customers");
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg transition ${
                      activeMenu === "customers"
                        ? isDarkMode
                          ? "bg-indigo-600/15 text-indigo-400 font-bold border border-indigo-500/30"
                          : "bg-indigo-50 text-indigo-700 font-bold border border-indigo-200"
                        : isDarkMode
                        ? "text-slate-400 hover:text-white hover:bg-slate-800/50"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Users className="w-4 h-4" />
                      <span>Customers CRM</span>
                    </div>
                    {customersList.length > 0 && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full font-bold bg-indigo-500/20 text-indigo-400">
                        {customersList.length}
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => {
                      setActiveMenu("omnichannel");
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg transition ${
                      activeMenu === "omnichannel"
                        ? isDarkMode
                          ? "bg-emerald-500/15 text-emerald-300 font-bold border border-emerald-500/30"
                          : "bg-emerald-50 text-emerald-700 font-bold border border-emerald-200"
                        : isDarkMode
                        ? "text-slate-400 hover:text-white hover:bg-slate-800/50"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <PhoneCall className="w-4 h-4 text-emerald-400" />
                      <span>Omnichannel Sales</span>
                    </div>
                    <span className="text-[9px] px-1.5 py-0.2 rounded font-black bg-emerald-500/20 text-emerald-300">
                      LIVE
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* CATALOG */}
            <div>
              <div
                onClick={() => setOpenCatalog(!openCatalog)}
                className="px-2.5 flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 cursor-pointer hover:text-slate-200 select-none"
              >
                <span>Commerce & Catalog</span>
                {openCatalog ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              </div>
              {openCatalog && (
                <div className="space-y-1">
                  <button
                    onClick={() => {
                      setActiveMenu("products");
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg transition ${
                      activeMenu === "products"
                        ? isDarkMode
                          ? "bg-indigo-600/15 text-indigo-400 font-bold border border-indigo-500/30"
                          : "bg-indigo-50 text-indigo-700 font-bold border border-indigo-200"
                        : isDarkMode
                        ? "text-slate-400 hover:text-white hover:bg-slate-800/50"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Package className="w-4 h-4" />
                      <span>Products & Stock</span>
                    </div>
                    <span className="text-[10px] px-1.5 py-0.2 rounded-full font-bold bg-slate-800 text-slate-300">
                      {products.length}
                    </span>
                  </button>

                  {canManageCatalog && (
                    <button
                      onClick={() => {
                        setActiveMenu("categories");
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition ${
                        activeMenu === "categories"
                          ? isDarkMode
                            ? "bg-indigo-600/15 text-indigo-400 font-bold border border-indigo-500/30"
                            : "bg-indigo-50 text-indigo-700 font-bold border border-indigo-200"
                          : isDarkMode
                          ? "text-slate-400 hover:text-white hover:bg-slate-800/50"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                      }`}
                    >
                      <Tag className="w-4 h-4" />
                      <span>Collections</span>
                    </button>
                  )}

                  {canModerateReviews && (
                    <button
                      onClick={() => {
                        setActiveMenu("reviews");
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition ${
                        activeMenu === "reviews"
                          ? isDarkMode
                            ? "bg-indigo-600/15 text-indigo-400 font-bold border border-indigo-500/30"
                            : "bg-indigo-50 text-indigo-700 font-bold border border-indigo-200"
                          : isDarkMode
                          ? "text-slate-400 hover:text-white hover:bg-slate-800/50"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                      }`}
                    >
                      <Star className="w-4 h-4" />
                      <span>Customer Reviews</span>
                    </button>
                  )}

                  {canManageCatalog && (
                    <button
                      onClick={() => {
                        setActiveMenu("media");
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg transition ${
                        activeMenu === "media"
                          ? isDarkMode
                            ? "bg-purple-600/20 text-purple-300 font-bold border border-purple-500/30"
                            : "bg-purple-50 text-purple-700 font-bold border border-purple-200"
                          : isDarkMode
                          ? "text-slate-400 hover:text-white hover:bg-slate-800/50"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Film className="w-4 h-4 text-purple-400" />
                        <span>Media Library</span>
                      </div>
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full font-bold bg-purple-900/50 text-purple-300 border border-purple-700/50">
                        {mediaCount}
                      </span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* STOREFRONT & CUSTOMIZER */}
            {canManageCatalog && (
              <div>
                <div
                  className="px-2.5 flex items-center justify-between text-[10px] font-bold text-amber-400 uppercase tracking-widest mb-1.5 select-none"
                >
                  <span>Storefront Customizer</span>
                </div>
                <div className="space-y-1">
                  <Link
                    href="/admin/builder"
                    className="w-full flex items-center justify-between px-2.5 py-2.5 rounded-xl transition bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-extrabold shadow-lg hover:brightness-105"
                  >
                    <div className="flex items-center gap-2.5">
                      <Layers className="w-4 h-4 text-slate-950" />
                      <span>Visual Page Builder</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-black bg-slate-950 text-amber-300">
                      Studio
                    </span>
                  </Link>

                  <button
                    onClick={() => {
                      setActiveMenu("pages");
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg transition ${
                      activeMenu === "pages"
                        ? isDarkMode
                          ? "bg-purple-600/25 text-amber-300 font-bold border border-purple-500/35"
                          : "bg-purple-50 text-purple-800 font-bold border border-purple-200"
                        : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-4 h-4 text-amber-400" />
                      <span>Pages</span>
                    </div>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold bg-purple-500/20 text-purple-300">
                      Manage
                    </span>
                  </button>

                  {isSuperAdmin && (
                    <>
                      <button
                        onClick={() => {
                          setActiveMenu("theme-studio");
                          setSidebarOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-2.5 rounded-xl transition ${
                          activeMenu === "theme-studio"
                            ? "bg-amber-400 text-slate-950 font-extrabold shadow-lg"
                            : "bg-purple-950/60 text-amber-300 font-bold border border-amber-400/50 hover:bg-purple-900/80"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Palette className="w-4 h-4 text-amber-400" />
                          <span>Theme Studio</span>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-black bg-amber-400 text-slate-950">
                          Settings
                        </span>
                      </button>

                      <button
                        onClick={() => {
                          setThemeStudioTab("announcement");
                          setActiveMenu("theme-studio");
                          setSidebarOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition text-slate-400 hover:text-white hover:bg-slate-800/50"
                      >
                        <Bell className="w-4 h-4 text-amber-400" />
                        <span>Announcement Bar</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* SYSTEM & SETTINGS */}
            {isSuperAdmin && (
              <div>
                <div
                  onClick={() => setOpenSettings(!openSettings)}
                  className="px-2.5 flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 cursor-pointer hover:text-slate-200 select-none"
                >
                  <span>Settings & Security</span>
                  {openSettings ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                </div>
                {openSettings && (
                  <div className="space-y-1">
                    <button
                      onClick={() => {
                        setActiveMenu("settings");
                        setSettingsTab("general");
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition ${
                        activeMenu === "settings" && settingsTab === "general"
                          ? "bg-indigo-600/15 text-indigo-300 font-bold"
                          : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                      }`}
                    >
                      <Settings className="w-4 h-4" />
                      <span>General Settings</span>
                    </button>

                    <button
                      onClick={() => {
                        setActiveMenu("settings");
                        setSettingsTab("delivery");
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition ${
                        activeMenu === "settings" && settingsTab === "delivery"
                          ? "bg-indigo-600/15 text-indigo-300 font-bold"
                          : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Anti-Fraud & Delivery</span>
                    </button>

                    <button
                      onClick={() => {
                        setActiveMenu("settings");
                        setSettingsTab("payment");
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition ${
                        activeMenu === "settings" && settingsTab === "payment"
                          ? "bg-indigo-600/15 text-indigo-300 font-bold"
                          : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                      }`}
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>bKash & Payments</span>
                    </button>

                    <button
                      onClick={() => {
                        setActiveMenu("settings");
                        setSettingsTab("tracking");
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition ${
                        activeMenu === "settings" && settingsTab === "tracking"
                          ? "bg-indigo-600/15 text-indigo-300 font-bold"
                          : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                      }`}
                    >
                      <Radio className="w-4 h-4" />
                      <span>Meta Pixel & CAPI</span>
                    </button>

                    <button
                      onClick={() => {
                        setActiveMenu("settings");
                        setSettingsTab("courier");
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition ${
                        activeMenu === "settings" && settingsTab === "courier"
                          ? "bg-indigo-600/15 text-indigo-300 font-bold"
                          : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                      }`}
                    >
                      <Truck className="w-4 h-4" />
                      <span>Steadfast & Pathao APIs</span>
                    </button>

                    <button
                      onClick={() => {
                        setActiveMenu("team");
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition ${
                        activeMenu === "team"
                          ? "bg-indigo-600/15 text-indigo-300 font-bold"
                          : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                      }`}
                    >
                      <Key className="w-4 h-4" />
                      <span>Staff & Passwords</span>
                    </button>

                    <button
                      onClick={() => {
                        setActiveMenu("audit");
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition ${
                        activeMenu === "audit"
                          ? "bg-indigo-600/15 text-indigo-300 font-bold"
                          : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                      }`}
                    >
                      <Activity className="w-4 h-4" />
                      <span>Audit Logs</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Profile Pill */}
        <div
          className={`p-3 border-t text-xs ${
            isDarkMode ? "border-[#1E2638] bg-[#0C101C]" : "border-slate-200 bg-slate-50"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shadow-xs shrink-0">
                {adminInitials}
              </div>
              <div className="min-w-0">
                <div className="font-bold text-xs truncate">{adminName}</div>
                <div className="text-[10px] text-slate-400 truncate">
                  @{adminUsername} • {adminRoleLabel}
                </div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-1.5 rounded-md text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* ==================================================== */}
      {/* SAAS MAIN APP VIEWPORT                               */}
      {/* ==================================================== */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top SaaS Header */}
        <header
          className={`sticky top-0 z-40 h-14 border-b backdrop-blur-md px-4 lg:px-6 flex items-center justify-between gap-4 transition-colors ${
            isDarkMode ? "bg-[#0F1422]/90 border-[#1E2638]" : "bg-white/90 border-slate-200"
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Global Search Command Bar (Ctrl+K / Cmd+K) */}
            <div ref={globalSearchContainerRef} className="relative hidden sm:block w-72 lg:w-96">
              <input
                ref={globalSearchRef}
                type="text"
                placeholder="Search orders, customers, products... (Ctrl+K)"
                value={searchQuery}
                onFocus={() => setShowGlobalSearch(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowGlobalSearch(true);
                }}
                className={`w-full pl-8 pr-16 py-1.5 rounded-lg text-xs transition border focus:outline-none ${
                  isDarkMode
                    ? "bg-[#141A29] border-[#20293D] text-slate-200 focus:border-indigo-500"
                    : "bg-slate-100 border-slate-200 text-slate-900 focus:border-indigo-600"
                }`}
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setShowGlobalSearch(false);
                  }}
                  className="absolute right-2 top-1.5 text-slate-400 hover:text-white cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <span className="absolute right-2.5 top-1.5 text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-700/40 text-slate-400 pointer-events-none">
                  ⌘K
                </span>
              )}

              {showGlobalSearch && searchQuery.trim().length > 0 && (
                <div
                  className={`absolute left-0 right-0 top-full mt-2 rounded-2xl border shadow-2xl z-50 overflow-hidden max-h-[70vh] overflow-y-auto ${
                    isDarkMode
                      ? "bg-[#0D121F] border-[#20293D] text-white"
                      : "bg-white border-slate-200 text-slate-900"
                  }`}
                >
                  {globalSearchResults.total === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-400">
                      No matching orders, customers, or products for &ldquo;{searchQuery}&rdquo;
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-800/50 text-xs">
                      {globalSearchResults.orders.length > 0 && (
                        <div className="p-2 space-y-1">
                          <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                            Orders ({globalSearchResults.orders.length})
                          </div>
                          {globalSearchResults.orders.map((o) => (
                            <button
                              key={o.id}
                              type="button"
                              onClick={() => {
                                setSearchQuery(o.orderNumber || o.customerPhone || "");
                                setActiveMenu("orders");
                                setShowGlobalSearch(false);
                              }}
                              className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-indigo-600/20 flex items-center justify-between gap-2 cursor-pointer"
                            >
                              <div className="min-w-0">
                                <div className="font-mono font-bold text-indigo-300 truncate">{o.orderNumber}</div>
                                <div className="text-[11px] text-slate-400 truncate">
                                  {o.customerName} • {o.customerPhone}
                                </div>
                              </div>
                              <span className="text-[11px] font-bold text-amber-300 shrink-0">
                                ৳{Number(o.totalAmount || 0).toLocaleString()}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      {globalSearchResults.customers.length > 0 && (
                        <div className="p-2 space-y-1">
                          <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                            Customers ({globalSearchResults.customers.length})
                          </div>
                          {globalSearchResults.customers.map((c, idx) => (
                            <button
                              key={c.id || c.phone || idx}
                              type="button"
                              onClick={() => {
                                setCustomerSearchQuery(c.phone || c.name || "");
                                setActiveMenu("customers");
                                setShowGlobalSearch(false);
                              }}
                              className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-emerald-600/20 flex items-center justify-between gap-2 cursor-pointer"
                            >
                              <div className="min-w-0">
                                <div className="font-bold truncate">{c.name}</div>
                                <div className="text-[11px] text-slate-400 font-mono truncate">
                                  {c.phone} {c.email ? `• ${c.email}` : ""}
                                </div>
                              </div>
                              <span className="text-[10px] text-emerald-300 font-bold shrink-0">
                                {c.orderCount} orders
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      {globalSearchResults.products.length > 0 && (
                        <div className="p-2 space-y-1">
                          <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-400">
                            Products ({globalSearchResults.products.length})
                          </div>
                          {globalSearchResults.products.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => {
                                setProductSearchQuery(p.name || "");
                                setProductCategoryFilter("all");
                                setActiveMenu("products");
                                setShowGlobalSearch(false);
                              }}
                              className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-amber-500/15 flex items-center justify-between gap-2 cursor-pointer"
                            >
                              <div className="min-w-0">
                                <div className="font-bold truncate">{p.name}</div>
                                <div className="text-[11px] text-slate-400 truncate">
                                  {p.category} {p.sku ? `• SKU: ${p.sku}` : ""}
                                </div>
                              </div>
                              <span className="text-[11px] font-bold text-amber-300 shrink-0">
                                ৳{Number(p.price || 0).toLocaleString()}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* View Live Store */}
            <Link
              href="/"
              target="_blank"
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                isDarkMode
                  ? "border-[#20293D] text-slate-300 hover:text-white hover:bg-[#141A29]"
                  : "border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-indigo-400" />
              <span>Storefront</span>
              <ArrowUpRight className="w-3 h-3 text-slate-400" />
            </Link>

            {/* Dark/Light Switcher */}
            <button
              onClick={toggleTheme}
              className={`p-1.5 rounded-lg border transition ${
                isDarkMode
                  ? "border-[#20293D] text-slate-300 hover:text-white hover:bg-[#141A29]"
                  : "border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-100"
              }`}
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            {/* Notifications with Live Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className={`relative p-1.5 rounded-lg border transition ${
                  isDarkMode
                    ? "border-[#20293D] text-slate-300 hover:text-white hover:bg-[#141A29]"
                    : "border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-100"
                }`}
                title="Notifications & System Alerts"
              >
                <Bell className="w-4 h-4" />
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping absolute top-1 right-1" />
                <span className="w-2 h-2 rounded-full bg-indigo-500 absolute top-1 right-1" />
              </button>

              {showNotifications && (
                <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 rounded-2xl bg-[#0D121F] border border-[#20293D] shadow-2xl p-4 z-50 text-white animate-in fade-in slide-in-from-top-1">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-amber-400" />
                      <h4 className="font-black text-xs uppercase tracking-wider">Live System Alerts</h4>
                    </div>
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="text-slate-400 hover:text-white text-xs"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="py-2 space-y-2 max-h-72 overflow-y-auto">
                    {/* Orders Alert */}
                    <div
                      onClick={() => {
                        setActiveMenu("orders");
                        setShowNotifications(false);
                      }}
                      className="p-2.5 rounded-xl bg-[#141A29] hover:bg-[#1A2236] border border-slate-800 transition cursor-pointer flex items-center gap-3"
                    >
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                        <ShoppingBag className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-white">Orders Status</p>
                        <p className="text-[11px] text-slate-400">{orders.length} total orders recorded</p>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded">
                        Active
                      </span>
                    </div>

                    {/* Abandoned / Leads Alert */}
                    <div
                      onClick={() => {
                        setActiveMenu("abandoned");
                        setShowNotifications(false);
                      }}
                      className="p-2.5 rounded-xl bg-[#141A29] hover:bg-[#1A2236] border border-slate-800 transition cursor-pointer flex items-center gap-3"
                    >
                      <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                        <ShoppingCart className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-white">Incomplete Cart Recovery</p>
                        <p className="text-[11px] text-slate-400">{leads.length} customer sessions tracked</p>
                      </div>
                      <span className="text-[10px] font-bold text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded">
                        Follow-up
                      </span>
                    </div>

                    {/* Low Stock Alert */}
                    {products.filter((p) => p.stock < 10).length > 0 ? (
                      <div
                        onClick={() => {
                          setActiveMenu("products");
                          setShowNotifications(false);
                        }}
                        className="p-2.5 rounded-xl bg-red-950/40 hover:bg-red-950/60 border border-red-500/30 transition cursor-pointer flex items-center gap-3"
                      >
                        <div className="w-8 h-8 rounded-lg bg-red-500/20 text-red-400 flex items-center justify-center shrink-0">
                          <AlertTriangle className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-red-300">Low Stock Notice</p>
                          <p className="text-[11px] text-red-200/70">
                            {products.filter((p) => p.stock < 10).length} items have low inventory (&lt;10 pcs)
                          </p>
                        </div>
                        <span className="text-[10px] font-bold text-red-400 bg-red-500/20 px-2 py-0.5 rounded">
                          Restock
                        </span>
                      </div>
                    ) : (
                      <div className="p-2.5 rounded-xl bg-[#141A29] border border-slate-800 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                          <CheckCircle className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-white">Inventory Health</p>
                          <p className="text-[11px] text-slate-400">All {products.length} products well-stocked</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      RayyanCart Cloud v2.0
                    </span>
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="text-indigo-400 hover:underline font-bold"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* New Product Drop CTA */}
            {canManageCatalog && (
              <button
                onClick={handleOpenAddProduct}
                className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-sm shadow-indigo-600/30 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Product</span>
              </button>
            )}
          </div>
        </header>

        {/* Viewport Content */}
        <div className="p-4 sm:p-6 lg:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
          {/* ==================================================== */}
          {/* 1. EXECUTIVE DASHBOARD (SAAS MODEL)                  */}
          {/* ==================================================== */}
          {activeMenu === "dashboard" && (
            <div className="space-y-6">
              {/* Executive Header & Controls */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800/40">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black tracking-tight">
                    Executive Commerce Overview
                  </h1>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Real-time revenue telemetry, anti-fraud defense, and Steadfast/Pathao dispatch pipeline
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {/* Time Range Pills */}
                  <div
                    className={`flex items-center p-1 rounded-lg border text-xs font-semibold ${
                      isDarkMode ? "bg-[#121726] border-[#1E2638] text-slate-400" : "bg-white border-slate-200 text-slate-600"
                    }`}
                  >
                    {(["today", "7d", "30d", "all"] as const).map((r) => (
                      <button
                        key={r}
                        onClick={() => setTimeRange(r)}
                        className={`px-2.5 py-1 rounded-md capitalize transition ${
                          timeRange === r
                            ? "bg-indigo-600 text-white font-bold shadow-xs"
                            : "hover:text-white"
                        }`}
                      >
                        {r === "7d" ? "7 Days" : r === "30d" ? "30 Days" : r}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => window.location.reload()}
                    className={`p-2 rounded-lg border text-xs font-semibold transition flex items-center gap-1.5 ${
                      isDarkMode
                        ? "bg-[#121726] border-[#1E2638] text-slate-300 hover:text-white"
                        : "bg-white border-slate-200 text-slate-700 hover:text-slate-900"
                    }`}
                    title="Refresh telemetry"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* 4 HIGH-IMPACT SAAS KPI CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. GMV */}
                <div
                  className={`p-5 rounded-xl border transition shadow-xs space-y-3 ${
                    isDarkMode
                      ? "bg-[#131929] border-[#1E2638] hover:border-indigo-500/30"
                      : "bg-white border-slate-200 hover:border-indigo-300"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-bold uppercase tracking-wider text-[10px]">Net Sales (GMV)</span>
                    <span
                      className={`flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        gmvGrowth.neutral
                          ? "bg-slate-500/10 text-slate-300 border-slate-500/20"
                          : gmvGrowth.positive
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                          : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                      }`}
                    >
                      <TrendingUp className={`w-3 h-3 ${gmvGrowth.positive ? "" : "rotate-180"}`} />
                      <span>{gmvGrowth.label}</span>
                    </span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black tracking-tight">
                    ৳{totalGMV.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    <span>
                      {filteredOrders.length} orders • {rangeLabel}
                    </span>
                  </div>
                </div>

                {/* 2. Advance Collected */}
                <div
                  className={`p-5 rounded-xl border transition shadow-xs space-y-3 ${
                    isDarkMode
                      ? "bg-[#131929] border-[#1E2638] hover:border-emerald-500/30"
                      : "bg-white border-slate-200 hover:border-emerald-300"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-bold uppercase tracking-wider text-[10px]">Advance Secured</span>
                    <span className="flex items-center gap-1 text-emerald-400 text-[10px] font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                      <ShieldCheck className="w-3 h-3" />
                      <span>Zero Return Guard</span>
                    </span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black tracking-tight text-emerald-400">
                    ৳{totalCollected.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    <span>
                      {advancePaidCount} of {filteredOrders.length} orders advance-verified
                    </span>
                  </div>
                </div>

                {/* 3. Orders Volume */}
                <div
                  className={`p-5 rounded-xl border transition shadow-xs space-y-3 ${
                    isDarkMode
                      ? "bg-[#131929] border-[#1E2638] hover:border-indigo-500/30"
                      : "bg-white border-slate-200 hover:border-indigo-300"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-bold uppercase tracking-wider text-[10px]">Orders Pipeline</span>
                    <span className="text-[10px] font-bold bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-full border border-indigo-500/20">
                      {rangeLabel}
                    </span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black tracking-tight">
                    {filteredOrders.length} <span className="text-sm font-semibold text-slate-400">Parcels</span>
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    <span className="text-amber-400 font-bold">{pendingCount} Pending</span>
                    <span>•</span>
                    <span className="text-emerald-400 font-bold">{deliveredCount} Settled</span>
                  </div>
                </div>

                {/* 4. Average Order Value */}
                <div
                  className={`p-5 rounded-xl border transition shadow-xs space-y-3 ${
                    isDarkMode
                      ? "bg-[#131929] border-[#1E2638] hover:border-purple-500/30"
                      : "bg-white border-slate-200 hover:border-purple-300"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-bold uppercase tracking-wider text-[10px]">Avg Order Value (AOV)</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        aovGrowth.neutral
                          ? "bg-slate-500/10 text-slate-300 border-slate-500/20"
                          : aovGrowth.positive
                          ? "bg-purple-500/10 text-purple-300 border-purple-500/20"
                          : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                      }`}
                    >
                      {aovGrowth.label}
                    </span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black tracking-tight">
                    ৳{avgOrderValue.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {filteredOrders.length > 0
                      ? `Across ${filteredOrders.length} order(s) • ${rangeLabel}`
                      : `No orders in ${rangeLabel.toLowerCase()}`}
                  </div>
                </div>
              </div>

              {/* REVENUE VELOCITY CHART & LOGISTICS TELEMETRY */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Live SVG Area Chart */}
                <div
                  className={`lg:col-span-8 p-5 sm:p-6 rounded-xl border space-y-4 ${
                    isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-indigo-400" />
                        <h3 className="font-bold text-sm">Revenue & Order Velocity</h3>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 font-bold">
                          {rangeLabel}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {hoveredChartIdx !== null && chartAnalytics.points[hoveredChartIdx]
                          ? `${chartAnalytics.points[hoveredChartIdx].label}: ${
                              chartMetric === "orders"
                                ? `${chartAnalytics.points[hoveredChartIdx].value} order(s)`
                                : `৳${chartAnalytics.points[hoveredChartIdx].value.toLocaleString()}`
                            }`
                          : "Live telemetry computed from recorded orders (hover points for details)"}
                      </p>
                    </div>

                    {/* Metric Switcher */}
                    <div
                      className={`flex items-center p-0.5 rounded-lg border text-xs font-semibold ${
                        isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-100 border-slate-200"
                      }`}
                    >
                      <button
                        onClick={() => setChartMetric("revenue")}
                        className={`px-2.5 py-1 rounded-md text-[11px] transition cursor-pointer ${
                          chartMetric === "revenue"
                            ? "bg-indigo-600 text-white font-bold shadow-xs"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Revenue (৳)
                      </button>
                      <button
                        onClick={() => setChartMetric("orders")}
                        className={`px-2.5 py-1 rounded-md text-[11px] transition cursor-pointer ${
                          chartMetric === "orders"
                            ? "bg-indigo-600 text-white font-bold shadow-xs"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Orders
                      </button>
                      <button
                        onClick={() => setChartMetric("advance")}
                        className={`px-2.5 py-1 rounded-md text-[11px] transition cursor-pointer ${
                          chartMetric === "advance"
                            ? "bg-indigo-600 text-white font-bold shadow-xs"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Advance Fees
                      </button>
                    </div>
                  </div>

                  {/* Real SVG Chart */}
                  <div className="h-52 w-full pt-4 flex flex-col justify-end">
                    <svg
                      viewBox="0 0 600 160"
                      className="w-full h-full overflow-visible"
                      onMouseLeave={() => setHoveredChartIdx(null)}
                    >
                      <defs>
                        <linearGradient id="saasChartGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6366F1" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#6366F1" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

                      {[32, 72, 112, 144].map((gy) => (
                        <line
                          key={gy}
                          x1="16"
                          y1={gy}
                          x2="584"
                          y2={gy}
                          stroke="currentColor"
                          className="text-slate-700/30"
                          strokeDasharray="3 4"
                        />
                      ))}

                      <path d={chartAnalytics.areaPath} fill="url(#saasChartGrad)" />

                      <path
                        d={chartAnalytics.linePath}
                        fill="none"
                        stroke="#6366F1"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {chartAnalytics.points.map((pt, idx) => (
                        <g key={idx} onMouseEnter={() => setHoveredChartIdx(idx)} className="cursor-pointer">
                          <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={hoveredChartIdx === idx ? 6 : pt.value > 0 ? 4.5 : 3}
                            fill={hoveredChartIdx === idx ? "#F59E0B" : pt.value > 0 ? "#6366F1" : "#475569"}
                            stroke="#0B0F19"
                            strokeWidth="2"
                          />
                        </g>
                      ))}
                    </svg>

                    <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono pt-3 border-t border-slate-800/40 gap-2">
                      {chartAnalytics.axisLabels.map((lbl, idx) => (
                        <span key={idx}>{lbl}</span>
                      ))}
                      <span className="text-amber-400 font-bold">
                        Peak:{" "}
                        {chartMetric === "orders"
                          ? `${chartAnalytics.peakVal} orders`
                          : `৳${chartAnalytics.peakVal.toLocaleString()}`}
                        {chartAnalytics.hasData && chartAnalytics.peakLabel ? ` (${chartAnalytics.peakLabel})` : ""}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Logistics Pipeline Funnel */}
                <div
                  className={`lg:col-span-4 p-5 sm:p-6 rounded-xl border flex flex-col justify-between space-y-4 ${
                    isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-indigo-400" />
                      <h3 className="font-bold text-sm">Fulfillment & Logistics</h3>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Courier &amp; payment gateway status ({rangeLabel})
                    </p>
                  </div>

                  {/* 4-Step Pipeline */}
                  <div className="space-y-3">
                    <div className="p-3 rounded-lg bg-slate-800/30 border border-slate-800/50 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                        <span className="font-semibold">Advance Verified</span>
                      </div>
                      <span className="font-bold text-emerald-400">{advancePaidCount}</span>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-800/30 border border-slate-800/50 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                        <span className="font-semibold">Packing & Ready</span>
                      </div>
                      <span className="font-bold text-amber-400">{pendingCount}</span>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-800/30 border border-slate-800/50 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-sky-400"></span>
                        <span className="font-semibold">In Transit (Courier)</span>
                      </div>
                      <span className="font-bold text-sky-400">{dispatchedCount}</span>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-800/30 border border-slate-800/50 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
                        <span className="font-semibold">Delivered & Settled</span>
                      </div>
                      <span className="font-bold text-indigo-400">{deliveredCount}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/40 space-y-2 text-[11px]">
                    <div className="flex items-center justify-between text-slate-400">
                      <span>API Gateways:</span>
                      <span className="font-bold text-slate-200">{configuredGatewaysCount}/4 Configured</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {[
                        { name: "Steadfast", active: liveGatewayStatus.steadfast, tab: "courier" as const },
                        { name: "Pathao", active: liveGatewayStatus.pathao, tab: "courier" as const },
                        { name: "bKash", active: liveGatewayStatus.bkash, tab: "payment" as const },
                        { name: "Stripe", active: liveGatewayStatus.stripe, tab: "payment" as const },
                      ].map((gw) => (
                        <button
                          key={gw.name}
                          type="button"
                          onClick={() => {
                            if (isSuperAdmin) {
                              setActiveMenu("settings");
                              setSettingsTab(gw.tab);
                            }
                          }}
                          title={gw.active ? `${gw.name} API keys configured` : `${gw.name} keys not set`}
                          className={`px-2 py-1 rounded-md border text-[10px] font-bold flex items-center justify-center gap-1 transition ${
                            isSuperAdmin ? "cursor-pointer hover:brightness-110" : "cursor-default"
                          } ${
                            gw.active
                              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                              : "bg-amber-500/10 border-amber-500/25 text-amber-300"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              gw.active ? "bg-emerald-400" : "bg-amber-400"
                            }`}
                          />
                          <span>{gw.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* SAAS OPERATIONAL SHORTCUTS */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {canManageCatalog && (
                  <button
                    onClick={handleOpenAddProduct}
                    className={`p-3.5 rounded-xl border text-left transition flex items-center gap-3 cursor-pointer ${
                      isDarkMode ? "bg-[#131929] border-[#1E2638] hover:border-indigo-500/40" : "bg-white border-slate-200 hover:border-indigo-300 shadow-xs"
                    }`}
                  >
                    <div className="w-9 h-9 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
                      <Plus className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-xs">New Product</div>
                      <div className="text-[10px] text-slate-400">Deploy inventory drop</div>
                    </div>
                  </button>
                )}

                <button
                  onClick={() => setActiveMenu("orders")}
                  className={`p-3.5 rounded-xl border text-left transition flex items-center gap-3 cursor-pointer ${
                    isDarkMode ? "bg-[#131929] border-[#1E2638] hover:border-sky-500/40" : "bg-white border-slate-200 hover:border-sky-300 shadow-xs"
                  }`}
                >
                  <div className="w-9 h-9 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center">
                    <Truck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-xs">Dispatch Courier</div>
                    <div className="text-[10px] text-slate-400">1-click Steadfast sync</div>
                  </div>
                </button>

                {isSuperAdmin && (
                  <>
                    <button
                      onClick={() => {
                        setActiveMenu("settings");
                        setSettingsTab("customizer");
                      }}
                      className={`p-3.5 rounded-xl border text-left transition flex items-center gap-3 cursor-pointer ${
                        isDarkMode ? "bg-[#131929] border-[#1E2638] hover:border-purple-500/40" : "bg-white border-slate-200 hover:border-purple-300 shadow-xs"
                      }`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                        <Palette className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-xs">Customizer</div>
                        <div className="text-[10px] text-slate-400">Theme & video control</div>
                      </div>
                    </button>

                    <button
                      onClick={() => {
                        setActiveMenu("settings");
                        setSettingsTab("delivery");
                      }}
                      className={`p-3.5 rounded-xl border text-left transition flex items-center gap-3 cursor-pointer ${
                        isDarkMode ? "bg-[#131929] border-[#1E2638] hover:border-emerald-500/40" : "bg-white border-slate-200 hover:border-emerald-300 shadow-xs"
                      }`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-xs">Fraud Policy</div>
                        <div className="text-[10px] text-slate-400">Advance ৳70 settings</div>
                      </div>
                    </button>
                  </>
                )}
              </div>

              {/* RECENT ORDERS TABLE (SAAS STYLE) */}
              <div
                className={`rounded-xl border overflow-hidden ${
                  isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
                }`}
              >
                <div className="p-4 border-b border-slate-800/40 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-indigo-400" />
                    <h3 className="font-bold text-sm">Recent Commercial Orders</h3>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-bold">
                      {filteredOrders.length} ({rangeLabel})
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Status Tabs */}
                    <div
                      className={`flex items-center p-0.5 rounded-lg border text-xs font-semibold ${
                        isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-100 border-slate-200"
                      }`}
                    >
                      {(["ALL", "CONFIRMED", "DISPATCHED", "DELIVERED"] as const).map((tab) => (
                        <button
                          key={tab}
                          onClick={() => setOrderFilterTab(tab)}
                          className={`px-2 py-1 rounded text-[10px] font-bold capitalize transition ${
                            orderFilterTab === tab
                              ? "bg-indigo-600 text-white shadow-xs"
                              : "text-slate-400 hover:text-white"
                          }`}
                        >
                          {tab === "ALL" ? "All" : tab.toLowerCase()}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => setActiveMenu("orders")}
                      className="text-xs text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1"
                    >
                      <span>Full Register</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr
                        className={`border-b text-slate-400 uppercase font-bold text-[10px] tracking-wider ${
                          isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"
                        }`}
                      >
                        <th className="py-3 px-4">Order ID</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Payment & Advance</th>
                        <th className="py-3 px-4">Courier Status</th>
                        <th className="py-3 px-4">Total</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/40">
                      {filteredOrders
                        .filter((o) => orderFilterTab === "ALL" || o.orderStatus === orderFilterTab)
                        .slice(0, 6)
                        .map((o) => (
                          <tr
                            key={o.id}
                            className={`transition ${
                              isDarkMode ? "hover:bg-[#182035]" : "hover:bg-slate-50"
                            }`}
                          >
                            <td className="py-3.5 px-4 font-mono font-bold text-indigo-400">
                              <div className="flex items-center gap-1.5">
                                <span>{o.orderNumber}</span>
                                <button
                                  onClick={() => copyText(o.orderNumber)}
                                  className="text-slate-500 hover:text-slate-300"
                                  title="Copy Order ID"
                                >
                                  <Copy className="w-3 h-3" />
                                </button>
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-bold">{o.customerName}</div>
                              <div className="text-[11px] text-slate-400 font-mono">{o.customerPhone}</div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-1.5">
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                  ৳{o.advanceAmount} Adv. Paid
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-400 mt-0.5">
                                ৳{(o.totalAmount - o.advanceAmount).toLocaleString()} Cash on Delivery
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                  o.orderStatus === "DELIVERED"
                                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                    : o.orderStatus === "DISPATCHED"
                                    ? "bg-sky-500/10 text-sky-400 border-sky-500/20"
                                    : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                                }`}
                              >
                                {o.orderStatus}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-bold">
                              ৳{o.totalAmount.toLocaleString()}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              {o.orderStatus !== "DISPATCHED" && o.orderStatus !== "DELIVERED" ? (
                                <button
                                  onClick={() => handleDispatch(o.id, "STEADFAST")}
                                  className="px-2.5 py-1 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold transition shadow-2xs"
                                >
                                  Dispatch Steadfast
                                </button>
                              ) : (
                                <span className="text-[11px] text-slate-400 font-mono">
                                  {o.courierTrackingCode || "Dispatched"}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* 2. ORDERS VIEW                                       */}
          {/* ==================================================== */}
          {activeMenu === "orders" && (
            <AdminOrdersTab
              orders={orders}
              isDarkMode={isDarkMode}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              storeName={`${settings["store_name"] || "Rayyan"} ${settings["store_name_highlight"] ?? "Cart"}`.trim()}
              storePhone={settings["contact_whatsapp"] || "+8801570243305"}
              storeAddress={settings["contact_address"] || "Dhaka, Bangladesh"}
              onDispatch={handleDispatch}
              onUpdateOrder={handleUpdateOrder}
              onToast={showToast}
            />
          )}

          {/* ==================================================== */}
          {/* 3. PRODUCTS VIEW & OPTIMIZATION ATELIER               */}
          {/* ==================================================== */}
          {activeMenu === "products" && (() => {
            const filteredCatalog = products.filter((p) => {
              const matchCat =
                productCategoryFilter === "all" ||
                p.category?.toLowerCase() === productCategoryFilter.toLowerCase();
              const matchSearch =
                !productSearchQuery.trim() ||
                p.name?.toLowerCase().includes(productSearchQuery.toLowerCase()) ||
                p.category?.toLowerCase().includes(productSearchQuery.toLowerCase()) ||
                p.slug?.toLowerCase().includes(productSearchQuery.toLowerCase());
              return matchCat && matchSearch;
            });

            const lowStockCount = products.filter((p) => p.stock !== undefined && p.stock < 10).length;
            const seoReadyCount = products.filter((p) => p.metaTitle || p.metaDesc).length;

            return (
              <div
                className={`p-5 rounded-2xl border space-y-5 ${
                  isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
                }`}
              >
                {/* Header & Main Action */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800/40">
                  <div>
                    <h2 className="text-lg font-black text-white flex items-center gap-2">
                      <span>Product Catalog, Variations &amp; SEO Suite</span>
                      <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-full border border-indigo-500/30">
                        {products.length} Products
                      </span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Optimize product titles, descriptions, pricing, pictures, stock, variations &amp; Google SEO
                    </p>
                  </div>
                  {canManageCatalog && (
                    <button
                      onClick={handleOpenAddProduct}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-extrabold text-xs flex items-center gap-1.5 transition shadow-lg shadow-indigo-600/30 active:scale-95 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add New Product</span>
                    </button>
                  )}
                </div>

                {/* Quick Stats Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className={`p-3 rounded-xl border ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider block">Total Catalog</span>
                    <span className="text-xl font-black text-white mt-1 block">{products.length} Items</span>
                  </div>
                  <div className={`p-3 rounded-xl border ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider block">In Stock</span>
                    <span className="text-xl font-black text-emerald-400 mt-1 block">{products.length - lowStockCount} Items</span>
                  </div>
                  <div className={`p-3 rounded-xl border ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider block">Low Stock Alert</span>
                    <span className={`text-xl font-black mt-1 block ${lowStockCount > 0 ? "text-amber-400" : "text-slate-400"}`}>
                      {lowStockCount} Items
                    </span>
                  </div>
                  <div className={`p-3 rounded-xl border ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider block">SEO Optimized</span>
                    <span className="text-xl font-black text-indigo-400 mt-1 block">{seoReadyCount} Items</span>
                  </div>
                </div>

                {/* Search & Filters */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
                  <div className="relative w-full sm:w-80">
                    <input
                      type="text"
                      placeholder="Search by title, category, or slug..."
                      value={productSearchQuery}
                      onChange={(e) => setProductSearchQuery(e.target.value)}
                      className={`w-full pl-9 pr-8 py-2 rounded-xl text-xs font-medium border focus:outline-none focus:border-indigo-500 transition ${
                        isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white placeholder-slate-500" : "bg-slate-50 border-slate-200"
                      }`}
                    />
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                    {productSearchQuery && (
                      <button
                        onClick={() => setProductSearchQuery("")}
                        className="w-4 h-4 text-slate-400 hover:text-white absolute right-2.5 top-2.5 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1">
                    <button
                      onClick={() => setProductCategoryFilter("all")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                        productCategoryFilter === "all"
                          ? "bg-indigo-600 text-white"
                          : "bg-[#0C101C] border border-[#1E2638] text-slate-400 hover:text-white"
                      }`}
                    >
                      All Categories
                    </button>
                    {categories.map((c) => (
                      <button
                        key={c.slug}
                        onClick={() => setProductCategoryFilter(c.slug)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                          productCategoryFilter === c.slug
                            ? "bg-indigo-600 text-white"
                            : "bg-[#0C101C] border border-[#1E2638] text-slate-400 hover:text-white"
                        }`}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bulk Actions Toolbar */}
                {canManageCatalog && (
                  <div className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-3 transition-all ${
                    selectedProductIds.length > 0 
                      ? "bg-red-950/40 border-red-500/40 shadow-lg" 
                      : isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-white border-slate-200"
                  }`}>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleSelectAllFilteredProducts(filteredCatalog.map((p) => p.id))}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition cursor-pointer flex items-center gap-2 border border-slate-700"
                      >
                        <input
                          type="checkbox"
                          checked={filteredCatalog.length > 0 && filteredCatalog.every((p) => selectedProductIds.includes(p.id))}
                          onChange={() => {}}
                          className="w-3.5 h-3.5 rounded text-indigo-600 pointer-events-none accent-indigo-600"
                        />
                        <span>
                          {filteredCatalog.length > 0 && filteredCatalog.every((p) => selectedProductIds.includes(p.id))
                            ? "Deselect All"
                            : `Select All (${filteredCatalog.length})`}
                        </span>
                      </button>
                      {selectedProductIds.length > 0 && (
                        <span className="text-xs font-bold text-amber-400">
                          {selectedProductIds.length} product(s) selected
                        </span>
                      )}
                    </div>

                    {selectedProductIds.length > 0 && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedProductIds([])}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleBulkDeleteProducts}
                          disabled={isBulkDeleting}
                          className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-black transition flex items-center gap-1.5 shadow-md shadow-red-600/30 cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{isBulkDeleting ? "Deleting..." : `Delete Selected (${selectedProductIds.length})`}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Catalog Grid */}
                {filteredCatalog.length === 0 ? (
                  <div className="text-center py-12 space-y-3 bg-[#0C101C] rounded-2xl border border-slate-800">
                    <Package className="w-10 h-10 text-slate-600 mx-auto" />
                    <p className="text-sm font-bold text-white">No products found matching &ldquo;{productSearchQuery}&rdquo;</p>
                    <p className="text-xs text-slate-400">Try adjusting your search query or category filter.</p>
                    <button
                      onClick={() => { setProductSearchQuery(""); setProductCategoryFilter("all"); }}
                      className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredCatalog.map((p) => {
                      let img = "/placeholder-product.svg";
                      try {
                        const parsed = typeof p.images === "string" ? JSON.parse(p.images) : p.images;
                        if (Array.isArray(parsed) && parsed.length > 0) img = parsed[0];
                        else if (typeof parsed === "string") img = parsed;
                      } catch {}

                      const hasSEO = Boolean(p.metaTitle || p.metaDesc);
                      const isLowStock = p.stock !== undefined && p.stock < 10;
                      const discountPercent =
                        p.compareAtPrice && p.compareAtPrice > p.price
                          ? Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100)
                          : null;

                      return (
                        <div
                          key={p.id}
                          className={`p-4 rounded-2xl border flex flex-col justify-between transition-all duration-200 hover:border-indigo-500/50 hover:shadow-xl ${
                            selectedProductIds.includes(p.id)
                              ? "border-red-500/80 bg-red-950/20 shadow-lg shadow-red-500/10"
                              : isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"
                          }`}
                        >
                          <div>
                            {/* Top row: Checkbox, Category & SEO Badges */}
                            <div className="flex items-center justify-between gap-2 mb-2.5">
                              <div className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={selectedProductIds.includes(p.id)}
                                  onChange={() => handleToggleSelectProduct(p.id)}
                                  className="w-4 h-4 rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 cursor-pointer accent-indigo-600"
                                />
                                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/30">
                                  {p.category}
                                </span>
                              </div>
                              {hasSEO ? (
                                <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                                  <Sparkles className="w-2.5 h-2.5" />
                                  <span>SEO Ready</span>
                                </span>
                              ) : (
                                <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                  Needs SEO
                                </span>
                              )}
                            </div>

                            {/* Main Card Media & Details */}
                            <div className="flex gap-3.5 items-start">
                              <div className="relative w-20 h-24 rounded-xl overflow-hidden bg-slate-900 border border-slate-800 shrink-0">
                                <img src={img} alt={p.name} className="w-full h-full object-cover" />
                                {discountPercent && (
                                  <span className="absolute top-1 left-1 bg-red-600 text-white text-[9px] font-black px-1 rounded shadow-xs">
                                    {discountPercent}% OFF
                                  </span>
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                <h4 className="font-bold text-xs text-white line-clamp-2 leading-tight">
                                  {p.name}
                                </h4>
                                <p className="text-[10px] text-slate-500 font-mono truncate mt-0.5">
                                  /{p.slug}
                                </p>

                                <div className="flex items-baseline gap-2 mt-2">
                                  <span className="text-sm font-black text-amber-400">
                                    ৳{p.price?.toLocaleString()}
                                  </span>
                                  {p.compareAtPrice && (
                                    <span className="text-[11px] text-slate-500 line-through">
                                      ৳{p.compareAtPrice.toLocaleString()}
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-2 mt-2">
                                  <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                                      isLowStock
                                        ? "bg-red-500/20 text-red-400 border border-red-500/30"
                                        : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                    }`}
                                  >
                                    Stock: {p.stock ?? 50} pcs
                                  </span>
                                  {p.sizes && (
                                    <span className="text-[10px] text-slate-400 truncate max-w-[80px]" title={p.sizes}>
                                      {p.sizes}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons Toolbar */}
                          <div className="pt-3 mt-3 border-t border-slate-800/60 flex items-center justify-between gap-1.5">
                            {canManageCatalog && (
                              <button
                                onClick={() => handleOpenEditProduct(p)}
                                className="flex-1 py-1.5 px-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-95 shadow-sm cursor-pointer"
                              >
                                <Sliders className="w-3.5 h-3.5" />
                                <span>Edit &amp; Optimize</span>
                              </button>
                            )}

                            <a
                              href={`/product/${p.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                              title="View on Storefront"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>

                            {canManageCatalog && (
                              <button
                                onClick={() => handleDeleteProduct(p.id, p.name)}
                                className="p-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-400 hover:text-red-300 border border-red-500/20 transition cursor-pointer"
                                title="Delete Product"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

          {/* ==================================================== */}
          {/* 4. INCOMPLETE CARTS & LEADS RECOVERY ENGINE           */}
          {/* ==================================================== */}
          {activeMenu === "abandoned" && (
            <AdminAbandonedLeadsTab
              leads={leads}
              isDarkMode={isDarkMode}
              onUpdateLeadStatus={handleUpdateLeadStatus}
            />
          )}

          {/* ==================================================== */}
          {/* 5. CATEGORIES & COLLECTIONS VIEW (CUSTOMIZABLE)      */}
          {/* ==================================================== */}
          {activeMenu === "categories" && (
            <div
              className={`p-5 rounded-xl border space-y-4 ${
                isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800/40">
                <div>
                  <h2 className="text-lg font-black">Store Collections & Categories</h2>
                  <p className="text-xs text-slate-400">
                    Add, edit, and organize product categories. Categories appear dynamically in the storefront navigation bar, hero tabs, and product forms.
                  </p>
                </div>

                {isSuperAdmin && (
                  <button
                    onClick={handleOpenAddCategory}
                    className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-sm shadow-indigo-600/30 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Add Collection</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {categories.map((c) => {
                  const count = products.filter((p) => p.category.toLowerCase() === c.slug.toLowerCase()).length;
                  return (
                    <div
                      key={c.id || c.slug}
                      className={`p-4 rounded-xl border flex flex-col justify-between space-y-3 transition ${
                        isDarkMode ? "bg-[#0C101C] border-[#1E2638] hover:border-indigo-500/30" : "bg-slate-50 border-slate-200 hover:border-indigo-300"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {c.image && (
                          <img
                            src={c.image}
                            alt={c.name}
                            className="w-12 h-12 rounded-lg object-cover bg-slate-800 border border-slate-700/50"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-sm truncate">{c.name}</div>
                          <div className="text-[11px] text-slate-400 font-mono">/category/{c.slug}</div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-800/40 flex justify-between items-center text-xs">
                        <span className="text-slate-400 font-semibold">{count} products</span>
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/category/${c.slug}`}
                            target="_blank"
                            className="text-indigo-400 hover:text-indigo-300 font-bold"
                          >
                            View ↗
                          </Link>
                          {isSuperAdmin && (
                            <>
                              <button
                                onClick={() => handleOpenEditCategory(c)}
                                className="text-slate-400 hover:text-white cursor-pointer"
                                title="Edit Collection"
                              >
                                <Settings className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteCategory(c.id, c.name)}
                                className="text-slate-400 hover:text-red-400 cursor-pointer"
                                title="Delete Collection"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* 6. CUSTOMERS CRM & LTV RETENTION                      */}
          {/* ==================================================== */}
          {activeMenu === "customers" && (
            <AdminCustomersTab
              customersList={customersList}
              isDarkMode={isDarkMode}
              searchQuery={customerSearchQuery}
              onSearchChange={setCustomerSearchQuery}
            />
          )}

          {/* ==================================================== */}
          {/* OMNICHANNEL SALES & FOLLOW-UP SUITE                   */}
          {/* ==================================================== */}
          {activeMenu === "omnichannel" && (
            <AdminOmnichannelTab
              leads={leads}
              orders={orders}
              customersList={customersList}
              isDarkMode={isDarkMode}
              savedTemplatesJson={settings["omnichannel_templates"]}
              onSaveTemplates={async (templatesJson: string) => {
                setSettings((prev) => ({ ...prev, omnichannel_templates: templatesJson }));
                const res = await fetch("/api/admin/settings", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ omnichannel_templates: templatesJson }),
                });
                if (res.ok) {
                  showToast("ok", "Omnichannel template saved!");
                } else {
                  showToast("err", "Failed to save template to server.");
                }
              }}
            />
          )}

          {/* ==================================================== */}
          {/* 7. CUSTOMER REVIEWS                                  */}
          {/* ==================================================== */}
          {activeMenu === "reviews" && (
            <AdminReviewsTab
              reviewsList={reviewsList}
              isDarkMode={isDarkMode}
              onReviewStatus={handleReviewStatus}
              onDeleteReview={handleDeleteReview}
            />
          )}

          {/* ==================================================== */}
          {/* 8. SETTINGS & STOREFRONT CUSTOMIZER                  */}
          {/* ==================================================== */}
          {(activeMenu === "settings" || activeMenu === "hero" || activeMenu === "announcement") && isSuperAdmin && (
            <AdminSettingsTab
              isDarkMode={isDarkMode}
              settings={settings}
              setSettings={setSettings}
              settingsTab={settingsTab}
              setSettingsTab={setSettingsTab}
              themeStudioTab={themeStudioTab}
              savingSettings={savingSettings}
              saveSuccessMsg={saveSuccessMsg}
              onSaveSettings={handleSaveSettings}
              onSaveThemeConfig={handleSaveThemeConfig}
              initialCoupons={initialCoupons}
              initialShippingZones={initialShippingZones}
              initialCmsPages={initialCmsPages}
              initialNavItems={initialNavItems}
              onSuccessToast={(msg) => {
                setSaveSuccessMsg(msg);
                setTimeout(() => setSaveSuccessMsg(""), 3000);
              }}
            />
          )}

          {/* ==================================================== */}
          {/* PAGES & LANDING FUNNELS                              */}
          {/* ==================================================== */}
          {activeMenu === "pages" && canManageCatalog && <AdminPagesTab isDarkMode={isDarkMode} />}

          {/* ==================================================== */}
          {/* THEME STUDIO (STOREFRONT CUSTOMIZER)                 */}
          {/* ==================================================== */}
          {activeMenu === "theme-studio" && isSuperAdmin && (
            <ThemeStudio
              initialConfig={parseThemeConfig(settings["storefront_theme_config"])}
              initialTab={themeStudioTab}
              onSave={handleSaveThemeConfig}
              saving={savingSettings}
              saveSuccessMsg={saveSuccessMsg}
            />
          )}

          {/* ==================================================== */}
          {/* MEDIA LIBRARY & CREATIVE ASSETS                      */}
          {/* ==================================================== */}
          {activeMenu === "media" && canManageCatalog && (
            <AdminMediaTab
              initialMediaAssets={initialMediaAssets}
              isDarkMode={isDarkMode}
              onCountChange={setMediaCount}
            />
          )}

          {/* ==================================================== */}
          {/* 9. TEAM & PASSWORDS                                  */}
          {/* ==================================================== */}
          {activeMenu === "team" && isSuperAdmin && (
            <div
              className={`p-5 rounded-xl border space-y-4 ${
                isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
              }`}
            >
              <div className="pb-4 border-b border-slate-800/40 flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-black">Staff Accounts & Passwords</h2>
                  <p className="text-xs text-slate-400">Manage administrator roles and credentials</p>
                </div>
                <button
                  onClick={() => setShowAddUserModal(true)}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs"
                >
                  + Add User
                </button>
              </div>

              <div className="space-y-2">
                {users.map((u) => {
                  const isSelf = u.username === currentAdmin?.username;
                  return (
                    <div
                      key={u.id}
                      className={`p-3.5 rounded-lg border flex flex-wrap items-center justify-between gap-3 ${
                        isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs">{u.name || u.username}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              u.isActive !== false
                                ? "bg-emerald-500/15 text-emerald-400"
                                : "bg-rose-500/15 text-rose-400"
                            }`}
                          >
                            {u.isActive !== false ? "Active" : "Suspended"}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">@{u.username}</div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={u.role}
                          disabled={isSelf}
                          onChange={(e) => handleChangeUserRole(u.id, e.target.value)}
                          className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white text-xs font-semibold disabled:opacity-50"
                          title={isSelf ? "Cannot change your own role" : "Change staff role"}
                        >
                          <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                          <option value="MANAGER">MANAGER</option>
                          <option value="DISPATCH">DISPATCH</option>
                          <option value="SUPPORT">SUPPORT</option>
                        </select>
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => handleToggleUserStatus(u)}
                          className={`px-2.5 py-1 rounded text-xs font-semibold disabled:opacity-40 cursor-pointer ${
                            u.isActive !== false
                              ? "bg-amber-500/15 text-amber-300 hover:bg-amber-500/25"
                              : "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                          }`}
                        >
                          {u.isActive !== false ? "Suspend" : "Enable"}
                        </button>
                        <button
                          onClick={() => setChangePassUserId(u.id)}
                          className="px-2.5 py-1 rounded bg-slate-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          Change Password
                        </button>
                        <button
                          disabled={isSelf}
                          onClick={() => handleDeleteUser(u.id)}
                          className="p-1 rounded text-slate-400 hover:text-red-400 disabled:opacity-30 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {changePassUserId && (
                <div className="p-4 rounded-lg bg-indigo-500/10 border border-indigo-500/20 space-y-2">
                  <div className="text-xs font-bold">New Password:</div>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      autoComplete="new-password"
                      value={newPasswordVal}
                      onChange={(e) => setNewPasswordVal(e.target.value)}
                      placeholder="Enter new password..."
                      className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white flex-1"
                    />
                    <button
                      onClick={() => handleUpdatePassword(changePassUserId)}
                      className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Update
                    </button>
                    <button
                      onClick={() => {
                        setChangePassUserId(null);
                        setNewPasswordVal("");
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-400 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==================================================== */}
          {/* 10. AUDIT LOGS (SUPER ADMIN ONLY)                    */}
          {/* ==================================================== */}
          {activeMenu === "audit" && isSuperAdmin && <AdminAuditTab isDarkMode={isDarkMode} />}
        </div>
      </main>

      {/* MODAL 1: PRODUCT EDIT & OPTIMIZATION ATELIER */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div
            className={`border rounded-2xl max-w-2xl w-full my-auto shadow-2xl flex flex-col max-h-[92vh] ${
              isDarkMode ? "bg-[#131929] border-[#1E2638] text-white" : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800/40 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
                  <Package className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-black text-sm text-white">
                    {editingProduct ? "Edit & Optimize Product" : "Create New Product Drop"}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {editingProduct ? `Optimizing: ${editingProduct.name}` : "Configure product details, stock, pricing and Google SEO"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => { setShowProductModal(false); setEditingProduct(null); }}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800/50 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Sub-Tabs */}
            <div className="flex items-center gap-1.5 px-4 sm:px-5 pt-3 pb-2 border-b border-slate-800/40 bg-[#0C101C]/60 shrink-0 overflow-x-auto">
              {[
                { id: "general", label: "General & Stock", icon: Package },
                { id: "pricing", label: "Pricing & Discounts", icon: DollarSign },
                { id: "content", label: "Content & Variants", icon: Type },
                { id: "media", label: "Pictures & Video", icon: ImageIcon },
                { id: "seo", label: "Google SEO Suite", icon: Sparkles },
              ].map((t) => {
                const Icon = t.icon;
                const isActive = prodModalTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setProdModalTab(t.id as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer ${
                      isActive
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-slate-400 hover:text-white hover:bg-slate-800/40"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Modal Scrollable Form Body */}
            <form onSubmit={handleSaveProduct} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-xs">
              {/* TAB 1: GENERAL */}
              {prodModalTab === "general" && (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-slate-400 mb-1 font-bold">Product Title / Name *</label>
                      <input
                        type="text"
                        required
                        value={editProdName}
                        onChange={(e) => {
                          setEditProdName(e.target.value);
                          if (!editingProduct) {
                            setEditProdSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
                          }
                        }}
                        placeholder="e.g. Anti-Colic Natural Latch Feeding Bottle 240ml"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white font-semibold focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1 font-bold">Status</label>
                      <select
                        value={editProdStatus}
                        onChange={(e) => setEditProdStatus(e.target.value as "ACTIVE" | "DRAFT" | "ARCHIVED")}
                        className="w-full px-3 py-2.5 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white font-semibold focus:outline-none focus:border-indigo-500"
                      >
                        <option value="ACTIVE">Active (Published)</option>
                        <option value="DRAFT">Draft (Hidden)</option>
                        <option value="ARCHIVED">Archived</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1 font-bold">Bangla Title (বাংলা নাম)</label>
                    <input
                      type="text"
                      value={editProdNameBn}
                      onChange={(e) => setEditProdNameBn(e.target.value)}
                      placeholder="যেমন: অ্যান্টি-কলিক ফিডিং বোতল ২৪০ মিলি"
                      className="w-full px-3.5 py-2 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-400 mb-1 font-bold">Product URL Slug</label>
                      <input
                        type="text"
                        value={editProdSlug}
                        onChange={(e) => setEditProdSlug(e.target.value)}
                        placeholder="anti-colic-feeding-bottle"
                        className="w-full px-3 py-2 rounded-xl bg-[#0C101C] border border-[#1E2638] text-indigo-300 font-mono text-[11px]"
                      />
                      <span className="text-[10px] text-slate-500 mt-1 block">Live: rayyancart.com/product/{editProdSlug || "..."}</span>
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1 font-bold">Category *</label>
                      <select
                        value={editProdCat}
                        onChange={(e) => setEditProdCat(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white font-semibold"
                      >
                        {categories.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-slate-400 mb-1 font-bold">Sub-Category (Optional)</label>
                      <input
                        type="text"
                        value={editProdSubCat}
                        onChange={(e) => setEditProdSubCat(e.target.value)}
                        placeholder="e.g. Bottles, Teethers"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1 font-bold">SKU</label>
                      <input
                        type="text"
                        value={editProdSku}
                        onChange={(e) => setEditProdSku(e.target.value)}
                        placeholder="e.g. RC-BOT-240"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white font-mono text-[11px]"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1 font-bold">Weight (Grams)</label>
                      <input
                        type="number"
                        min={0}
                        value={editProdWeightGrams}
                        onChange={(e) => setEditProdWeightGrams(e.target.value)}
                        placeholder="300"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-400 mb-1 font-bold">Stock Quantity (In-Inventory) *</label>
                      <input
                        type="number"
                        required
                        min={0}
                        value={editProdStock}
                        onChange={(e) => setEditProdStock(e.target.value)}
                        placeholder="50"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1 font-bold">Tags (Comma Separated)</label>
                      <input
                        type="text"
                        value={editProdTags}
                        onChange={(e) => setEditProdTags(e.target.value)}
                        placeholder="newborn, bpa-free, feeding"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={editProdIsFeatured}
                        onChange={(e) => setEditProdIsFeatured(e.target.checked)}
                        className="w-4 h-4 rounded accent-indigo-500"
                      />
                      <span className="font-bold text-white">Showcase as Featured in Homepage Carousel</span>
                    </label>
                  </div>
                </div>
              )}

              {/* TAB 2: PRICING */}
              {prodModalTab === "pricing" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-400 mb-1 font-bold">Selling Price (৳ BDT) *</label>
                      <input
                        type="number"
                        required
                        value={editProdPrice}
                        onChange={(e) => setEditProdPrice(e.target.value)}
                        placeholder="1450"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C101C] border border-[#1E2638] text-amber-400 font-black text-base focus:outline-none focus:border-amber-400"
                      />
                      <span className="text-[10px] text-slate-500 mt-1 block">Customer pays this final price</span>
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1 font-bold">Regular / Compare-At Price (৳ BDT)</label>
                      <input
                        type="number"
                        value={editProdComparePrice}
                        onChange={(e) => setEditProdComparePrice(e.target.value)}
                        placeholder="2100"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C101C] border border-[#1E2638] text-slate-300 font-bold focus:outline-none focus:border-indigo-500"
                      />
                      <span className="text-[10px] text-slate-500 mt-1 block">Displays as crossed-out original price</span>
                    </div>
                  </div>

                  {/* Calculated Discount Callout */}
                  {Number(editProdComparePrice) > Number(editProdPrice) && Number(editProdPrice) > 0 && (
                    <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-between">
                      <span className="font-bold">Calculated Discount:</span>
                      <span className="font-black text-sm">
                        {Math.round(((Number(editProdComparePrice) - Number(editProdPrice)) / Number(editProdComparePrice)) * 100)}% OFF (Save ৳{Number(editProdComparePrice) - Number(editProdPrice)})
                      </span>
                    </div>
                  )}

                  <div className="p-3.5 rounded-xl bg-[#0C101C] border border-slate-800 text-[11px] text-slate-400 space-y-1">
                    <p className="font-bold text-white">Anti-Fraud Cash on Delivery Policy:</p>
                    <p>Customers pay only ৳70 Advance Delivery Fee to confirm order. The remaining ৳{Number(editProdPrice) || 0} is collected upon delivery.</p>
                  </div>
                </div>
              )}

              {/* TAB 3: CONTENT & VARIANTS */}
              {prodModalTab === "content" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-slate-400 mb-1 font-bold">Short Description &amp; Highlights</label>
                    <textarea
                      rows={3}
                      value={editProdDesc}
                      onChange={(e) => setEditProdDesc(e.target.value)}
                      placeholder="e.g. 100% BPA-free silicone nipple, anti-colic ventilation system, easy to sterilize."
                      className="w-full px-3.5 py-2 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white leading-relaxed"
                    />
                    <span className="text-[10px] text-slate-500">Appears on product catalog cards and top details summary.</span>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1 font-bold">Bangla Description (বাংলা বিবরণ)</label>
                    <textarea
                      rows={3}
                      value={editProdDescBn}
                      onChange={(e) => setEditProdDescBn(e.target.value)}
                      placeholder="বাংলায় পণ্যের বিস্তারিত বিবরণ লিখুন..."
                      className="w-full px-3.5 py-2 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white leading-relaxed"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-400 mb-1 font-bold">Available Sizes / Age Group (Comma Separated)</label>
                      <input
                        type="text"
                        value={editProdSizes}
                        onChange={(e) => setEditProdSizes(e.target.value)}
                        placeholder="0-6M, 6-12M, 1-2Y or 240ml, 300ml"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white"
                      />
                      <span className="text-[10px] text-slate-500 mt-1 block">Separated by comma (e.g. 0-6M, 6-12M)</span>
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1 font-bold">Available Colors / Variants (Comma Separated)</label>
                      <input
                        type="text"
                        value={editProdColors}
                        onChange={(e) => setEditProdColors(e.target.value)}
                        placeholder="Sky Blue, Baby Pink, Mint Green"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white"
                      />
                      <span className="text-[10px] text-slate-500 mt-1 block">Separated by comma</span>
                    </div>
                  </div>

                  {/* Per-Variant Stock & Price Controls */}
                  <div className="pt-2 border-t border-slate-800/60 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-white text-xs">Per-Variant Stock &amp; Price Controls</h4>
                        <p className="text-[10px] text-slate-400">
                          Optional per-variant inventory, SKU, and price overrides (leave price blank to use base price).
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleGenerateVariantsFromOptions}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[11px] cursor-pointer"
                        >
                          Generate from Sizes/Colors
                        </button>
                        <button
                          type="button"
                          onClick={handleAddVariant}
                          className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Add Variant</span>
                        </button>
                      </div>
                    </div>

                    {editProdVariants.length === 0 ? (
                      <div className="p-3 rounded-xl bg-[#0C101C] border border-[#1E2638] text-[11px] text-slate-400 text-center">
                        No explicit variants configured. Product uses base stock ({editProdStock || 0}) and base price (৳{editProdPrice || 0}).
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {editProdVariants.map((variant, idx) => (
                          <div
                            key={variant.id || idx}
                            className="p-2.5 rounded-xl bg-[#0C101C] border border-[#1E2638] grid grid-cols-2 sm:grid-cols-7 gap-2 items-end"
                          >
                            <div>
                              <label className="block text-[10px] text-slate-400 mb-0.5">Size</label>
                              <input
                                type="text"
                                value={variant.size}
                                onChange={(e) => handleUpdateVariant(idx, "size", e.target.value)}
                                placeholder="0-6M"
                                className="w-full px-2 py-1.5 rounded-lg bg-[#131929] border border-[#1E2638] text-white text-[11px]"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-slate-400 mb-0.5">Color</label>
                              <input
                                type="text"
                                value={variant.color}
                                onChange={(e) => handleUpdateVariant(idx, "color", e.target.value)}
                                placeholder="Blue"
                                className="w-full px-2 py-1.5 rounded-lg bg-[#131929] border border-[#1E2638] text-white text-[11px]"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-slate-400 mb-0.5">SKU</label>
                              <input
                                type="text"
                                value={variant.sku}
                                onChange={(e) => handleUpdateVariant(idx, "sku", e.target.value)}
                                placeholder="SKU-1"
                                className="w-full px-2 py-1.5 rounded-lg bg-[#131929] border border-[#1E2638] text-white font-mono text-[11px]"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-slate-400 mb-0.5">Stock *</label>
                              <input
                                type="number"
                                min={0}
                                value={variant.stock}
                                onChange={(e) => handleUpdateVariant(idx, "stock", e.target.value)}
                                placeholder="0"
                                className="w-full px-2 py-1.5 rounded-lg bg-[#131929] border border-[#1E2638] text-white text-[11px]"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-slate-400 mb-0.5">Price (৳)</label>
                              <input
                                type="number"
                                min={0}
                                value={variant.priceOverride}
                                onChange={(e) => handleUpdateVariant(idx, "priceOverride", e.target.value)}
                                placeholder={editProdPrice || "Base"}
                                className="w-full px-2 py-1.5 rounded-lg bg-[#131929] border border-[#1E2638] text-amber-300 text-[11px]"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-slate-400 mb-0.5">Compare (৳)</label>
                              <input
                                type="number"
                                min={0}
                                value={variant.compareAtPriceOverride}
                                onChange={(e) => handleUpdateVariant(idx, "compareAtPriceOverride", e.target.value)}
                                placeholder={editProdComparePrice || "None"}
                                className="w-full px-2 py-1.5 rounded-lg bg-[#131929] border border-[#1E2638] text-slate-300 text-[11px]"
                              />
                            </div>
                            <div className="flex items-center justify-between gap-1 pb-1">
                              <label className="flex items-center gap-1 text-[10px] text-slate-300 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={variant.isActive}
                                  onChange={(e) => handleUpdateVariant(idx, "isActive", e.target.checked)}
                                  className="rounded accent-indigo-500"
                                />
                                <span>On</span>
                              </label>
                              <button
                                type="button"
                                onClick={() => handleRemoveVariant(idx)}
                                className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/15 cursor-pointer"
                                title="Remove Variant"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: MEDIA & GALLERY */}
              {prodModalTab === "media" && (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-xl bg-indigo-950/30 border border-indigo-500/30 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-white text-xs">Product Image Gallery</p>
                      <p className="text-[11px] text-slate-400">
                        Pick existing assets or upload new product photos directly from the Media Library.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowMediaPickerModal(true)}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-2 whitespace-nowrap cursor-pointer shadow-sm"
                    >
                      <ImageIcon className="w-4 h-4" />
                      <span>Pick from Media Library</span>
                    </button>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1 font-bold">Or Add Image by URL</label>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        placeholder="https://example.com/product-image.webp"
                        value={editNewImageUrl}
                        onChange={(e) => setEditNewImageUrl(e.target.value)}
                        className="flex-1 px-3.5 py-2 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white font-mono text-[11px]"
                      />
                      <button
                        type="button"
                        onClick={handleAddEditImage}
                        className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold whitespace-nowrap cursor-pointer"
                      >
                        Add URL
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-2 font-bold">Current Pictures Gallery ({editProdImages.length} images)</label>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                      {editProdImages.map((imgUrl, idx) => (
                        <div key={idx} className="relative group rounded-xl overflow-hidden border border-slate-800 aspect-square bg-slate-900">
                          <img src={imgUrl} alt={`Product ${idx}`} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-1.5 p-1">
                            <button
                              type="button"
                              onClick={() => handleRemoveEditImage(idx)}
                              className="p-1 rounded-lg bg-red-600 text-white hover:bg-red-500 transition cursor-pointer"
                              title="Delete Image"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          {idx === 0 && (
                            <span className="absolute bottom-1 left-1 bg-indigo-600 text-[8px] font-black uppercase px-1.5 py-0.5 rounded text-white shadow-xs">
                              Cover
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1 font-bold">Video Showcase URL (Optional)</label>
                    <input
                      type="url"
                      placeholder="https://... MP4 or YouTube short"
                      value={editProdVideoUrl}
                      onChange={(e) => setEditProdVideoUrl(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white text-[11px]"
                    />
                  </div>
                </div>
              )}

              {/* TAB 5: SEO OPTIMIZATION SUITE */}
              {prodModalTab === "seo" && (
                <div className="space-y-4">
                  {/* Smart Auto-Generate Button */}
                  <div className="p-3.5 rounded-xl bg-indigo-950/40 border border-indigo-500/30 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-white flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-amber-400" />
                        <span>Smart AI / SEO Generator</span>
                      </p>
                      <p className="text-[11px] text-indigo-300/80">
                        Auto-generate high-ranking title and meta description based on product name and category
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAutoGenerateSEO}
                      className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shrink-0 transition active:scale-95 shadow-sm cursor-pointer"
                    >
                      ⚡ Auto-Fill SEO
                    </button>
                  </div>

                  {/* Meta Title */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-slate-400 font-bold">SEO Meta Title (Title Tag)</label>
                      <span className={`text-[10px] font-mono ${editProdMetaTitle.length > 60 ? "text-amber-400" : "text-slate-500"}`}>
                        {editProdMetaTitle.length}/60 chars
                      </span>
                    </div>
                    <input
                      type="text"
                      value={editProdMetaTitle}
                      onChange={(e) => setEditProdMetaTitle(e.target.value)}
                      placeholder={`${editProdName || "Product Name"} | RayyanCart`}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white font-medium"
                    />
                  </div>

                  {/* Meta Description */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-slate-400 font-bold">SEO Meta Description</label>
                      <span className={`text-[10px] font-mono ${editProdMetaDesc.length > 160 ? "text-amber-400" : "text-slate-500"}`}>
                        {editProdMetaDesc.length}/160 chars
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      value={editProdMetaDesc}
                      onChange={(e) => setEditProdMetaDesc(e.target.value)}
                      placeholder="Buy authentic baby products online in Bangladesh with cash on delivery at RayyanCart."
                      className="w-full px-3.5 py-2 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white text-[11px]"
                    />
                  </div>

                  {/* Live Google Search Preview Snippet */}
                  <div className="mt-3 p-4 rounded-xl bg-white text-slate-900 space-y-1 shadow-md">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block mb-1">
                      Google Search Result Live Mockup Preview
                    </span>
                    <div className="text-[11px] text-slate-600 truncate flex items-center gap-1 font-sans">
                      <span>https://rayyancart.com</span>
                      <span className="text-slate-400">›</span>
                      <span>product</span>
                      <span className="text-slate-400">›</span>
                      <span className="text-slate-500 truncate">{editProdSlug || "sample-slug"}</span>
                    </div>
                    <h4 className="text-base font-medium text-[#1a0dab] hover:underline cursor-pointer line-clamp-1">
                      {editProdMetaTitle || `${editProdName || "Product Name"} | RayyanCart`}
                    </h4>
                    <p className="text-xs text-[#4d5156] line-clamp-2 leading-relaxed">
                      {editProdMetaDesc || editProdDesc || "Authentic premium baby essentials at RayyanCart BD with fast delivery and easy returns."}
                    </p>
                  </div>
                </div>
              )}

              {/* Modal Action Buttons */}
              <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-800/40">
                <button
                  type="button"
                  onClick={() => { setShowProductModal(false); setEditingProduct(null); }}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-slate-400 hover:text-white font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-6 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-extrabold transition shadow-lg shadow-indigo-600/30 flex items-center gap-2 cursor-pointer"
                >
                  {savingProduct ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Saving Changes...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{editingProduct ? "Save & Optimize Product" : "Create Product"}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <MediaLibraryPickerModal
        isOpen={showMediaPickerModal}
        onClose={() => setShowMediaPickerModal(false)}
        onSelect={handleMediaPickerSelect}
        initialAssets={initialMediaAssets}
        isDarkMode={isDarkMode}
        multiple
      />

      {/* MODAL 2: ADD USER */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`border rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl ${
              isDarkMode ? "bg-[#131929] border-[#1E2638] text-white" : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/40">
              <h3 className="font-bold text-sm">Add Administrator</h3>
              <button onClick={() => setShowAddUserModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Name *</label>
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="e.g. Tarek Hasan"
                  className="w-full px-3.5 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Username *</label>
                  <input
                    type="text"
                    required
                    value={newUserUsername}
                    onChange={(e) => setNewUserUsername(e.target.value)}
                    placeholder="tarek"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Role *</label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                  >
                    <option value="SUPER_ADMIN">Super Admin</option>
                    <option value="MANAGER">Store Manager</option>
                    <option value="DISPATCH">Fulfillment &amp; Courier</option>
                    <option value="SUPPORT">Customer Support</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Password *</label>
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                  placeholder="Set password..."
                  className="w-full px-3.5 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white font-mono"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-700 text-slate-400 font-bold"
                >
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-indigo-600 text-white font-extrabold">
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: ADD / EDIT COLLECTION */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`border rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl ${
              isDarkMode ? "bg-[#131929] border-[#1E2638] text-white" : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/40">
              <h3 className="font-bold text-sm">
                {editingCategory ? "Edit Collection" : "Add New Collection"}
              </h3>
              <button onClick={() => setShowCategoryModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveCategory} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Collection Name *</label>
                <input
                  type="text"
                  required
                  value={catNameInput}
                  onChange={(e) => {
                    setCatNameInput(e.target.value);
                    if (!editingCategory && !catSlugInput) {
                      setCatSlugInput(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
                    }
                  }}
                  placeholder="e.g. Watch, Bags, Saree, Electronics..."
                  className="w-full px-3.5 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-semibold">URL Slug (e.g. /category/slug) *</label>
                <input
                  type="text"
                  required
                  value={catSlugInput}
                  onChange={(e) => setCatSlugInput(e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, ""))}
                  placeholder="e.g. watch"
                  className="w-full px-3.5 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Banner Image URL</label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/..."
                  value={catImageInput}
                  onChange={(e) => setCatImageInput(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800/40">
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-700 text-slate-400 font-bold"
                >
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-indigo-600 text-white font-extrabold">
                  {editingCategory ? "Update Collection" : "Add Collection"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: IN-APP CONFIRMATION DIALOG */}
      {confirmDialog && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`border rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl ${
              isDarkMode ? "bg-[#131929] border-[#1E2638] text-white" : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    confirmDialog.danger
                      ? "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                      : "bg-indigo-500/15 text-indigo-400 border border-indigo-500/30"
                  }`}
                >
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">{confirmDialog.title}</h3>
                  <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{confirmDialog.message}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={confirmBusy}
                onClick={() => setConfirmDialog(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800/40 text-xs">
              <button
                type="button"
                disabled={confirmBusy}
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300 font-semibold cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={confirmBusy}
                onClick={async () => {
                  setConfirmBusy(true);
                  try {
                    await confirmDialog.onConfirm();
                  } finally {
                    setConfirmBusy(false);
                    setConfirmDialog(null);
                  }
                }}
                className={`px-4 py-2 rounded-lg text-white font-bold cursor-pointer disabled:opacity-50 ${
                  confirmDialog.danger
                    ? "bg-rose-600 hover:bg-rose-500"
                    : "bg-indigo-600 hover:bg-indigo-500"
                }`}
              >
                {confirmBusy ? "Processing..." : confirmDialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: MANUAL COURIER TRACKING INPUT */}
      {manualDispatchModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmManualDispatch}
            className={`border rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl ${
              isDarkMode ? "bg-[#131929] border-[#1E2638] text-white" : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-bold text-sm">Manual {manualDispatchModal.courierName} Dispatch</h3>
                <p className="text-xs text-amber-300/90 mt-1">{manualDispatchModal.reason}</p>
              </div>
              <button
                type="button"
                onClick={() => setManualDispatchModal(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="block text-slate-300 font-semibold">
                Enter {manualDispatchModal.courierName} Tracking Code *
              </label>
              <input
                type="text"
                required
                autoFocus
                value={manualTrackingCode}
                onChange={(e) => setManualTrackingCode(e.target.value)}
                placeholder="e.g. SF-10294857"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white font-mono"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800/40 text-xs">
              <button
                type="button"
                onClick={() => setManualDispatchModal(null)}
                className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300 font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingManualDispatch}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold cursor-pointer disabled:opacity-50"
              >
                {submittingManualDispatch ? "Saving..." : "Mark Dispatched"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* IN-APP TOAST NOTIFICATION */}
      {adminToast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl border shadow-2xl text-xs font-bold flex items-center gap-2.5 backdrop-blur-md ${
            adminToast.type === "ok"
              ? "bg-emerald-950/95 border-emerald-500/40 text-emerald-200"
              : "bg-rose-950/95 border-rose-500/40 text-rose-200"
          }`}
        >
          {adminToast.type === "ok" ? (
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{adminToast.text}</span>
        </div>
      )}
    </div>
  );
}
