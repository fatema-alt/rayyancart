"use client";

import { useState, useMemo, useEffect } from "react";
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
  const [editProdSlug, setEditProdSlug] = useState("");
  const [editProdPrice, setEditProdPrice] = useState("");
  const [editProdComparePrice, setEditProdComparePrice] = useState("");
  const [editProdCat, setEditProdCat] = useState("baby");
  const [editProdSubCat, setEditProdSubCat] = useState("");
  const [editProdStock, setEditProdStock] = useState("50");
  const [editProdDesc, setEditProdDesc] = useState("");
  const [editProdSizes, setEditProdSizes] = useState("");
  const [editProdColors, setEditProdColors] = useState("");
  const [editProdImages, setEditProdImages] = useState<string[]>([]);
  const [editNewImageUrl, setEditNewImageUrl] = useState("");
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
    const slug = (catSlugInput || catNameInput).toLowerCase().replace(/[^a-z0-9]+/g, "-");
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
    setCategories(updated);
    setShowCategoryModal(false);

    // Persist to database
    const nextSettings = { ...settings, store_categories: JSON.stringify(updated) };
    setSettings(nextSettings);
    await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ store_categories: JSON.stringify(updated) }),
    });
  };

  const handleDeleteCategory = async (catId: string) => {
    if (!confirm("আপনি কি নিশ্চিত এই ক্যাটাগরিটি মুছে ফেলতে চান?")) return;
    const updated = categories.filter((c) => c.id !== catId);
    setCategories(updated);
    const nextSettings = { ...settings, store_categories: JSON.stringify(updated) };
    setSettings(nextSettings);
    await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ store_categories: JSON.stringify(updated) }),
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

  const toggleTheme = () => {
    const nextTheme = !isDarkMode;
    setIsDarkMode(nextTheme);
    try {
      localStorage.setItem("rayyan_admin_theme", nextTheme ? "dark" : "light");
    } catch {
      // ignore
    }
  };

  // Metrics
  const totalGMV = useMemo(
    () => orders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0),
    [orders]
  );
  const totalCollected = useMemo(
    () => orders.reduce((sum, o) => sum + (Number(o.advanceAmount) || 0), 0),
    [orders]
  );
  const deliveredCount = useMemo(
    () => orders.filter((o) => o.orderStatus === "DELIVERED").length,
    [orders]
  );
  const dispatchedCount = useMemo(
    () => orders.filter((o) => o.orderStatus === "DISPATCHED").length,
    [orders]
  );
  const pendingCount = useMemo(
    () => orders.filter((o) => o.orderStatus === "CONFIRMED" || o.orderStatus === "PENDING").length,
    [orders]
  );
  const advancePaidCount = useMemo(
    () => orders.filter((o) => o.paymentStatus === "ADVANCE_PAID" || o.paymentStatus === "FULLY_PAID").length,
    [orders]
  );
  const avgOrderValue = useMemo(
    () => (orders.length > 0 ? Math.round(totalGMV / orders.length) : 0),
    [orders, totalGMV]
  );

  const customersList = useMemo(() => {
    const map = new Map<string, { id?: string; name: string; phone: string; email?: string; address: string; city: string; orderCount: number; totalSpent: number; lastOrderDate?: any; isLead?: boolean }>();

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
      });
    });

    // 2. Merge from Orders table to guarantee 100% complete data
    orders.forEach((o) => {
      const phone = o.customerPhone;
      if (!phone) return;
      const key = getPhoneKey(phone);
      const spent = Number(o.totalAmount) || 0;
      const orderCity = o.destination === "INSIDE_DHAKA" ? "Dhaka" : (typeof o.destination === "string" && o.destination.startsWith("INTERNATIONAL") ? o.destination.replace("INTERNATIONAL_", "") : "Outside Dhaka");
      
      if (map.has(key)) {
        const existing = map.get(key)!;
        if (existing.orderCount === 0) {
          existing.orderCount = 1;
          existing.totalSpent = spent;
        }
        if (!existing.address && o.address) existing.address = o.address;
        if (!existing.name || existing.name === "Customer") existing.name = o.customerName;
        if (!existing.lastOrderDate) existing.lastOrderDate = o.createdAt;
      } else {
        map.set(key, {
          id: o.id,
          name: o.customerName || "Customer",
          phone: phone,
          email: o.customerEmail || undefined,
          address: o.address || "",
          city: orderCity,
          orderCount: 1,
          totalSpent: spent,
          lastOrderDate: o.createdAt,
        });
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
        });
      }
    });

    return Array.from(map.values());
  }, [customers, orders, leads]);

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
  const handleLogout = async () => {
    if (confirm("আপনি কি নিশ্চিত লগআউট করতে চান?")) {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      window.location.href = "/admin/login";
    }
  };

  // Courier Dispatch (Real Steadfast API with manual tracking fallback)
  const handleDispatch = async (orderId: string, courierName: string) => {
    try {
      if (courierName === "STEADFAST") {
        const res = await fetch(`/api/admin/orders/${orderId}/dispatch`, {
          method: "POST",
        });
        const data = await res.json();
        if (res.ok && data.success && data.order) {
          setOrders(orders.map((o) => (o.id === orderId ? { ...o, ...data.order } : o)));
          alert(`Steadfast Consignment Booked! Tracking: ${data.order.courierTrackingCode}`);
          return;
        }
        const manualCode = window.prompt(
          `${data.message || "Steadfast API unavailable."}\n\nEnter manual ${courierName} tracking code (leave blank to cancel):`
        );
        if (!manualCode || !manualCode.trim()) return;

        const patchRes = await fetch(`/api/admin/orders/${orderId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderStatus: "DISPATCHED",
            courierName,
            courierTrackingCode: manualCode.trim(),
          }),
        });
        if (patchRes.ok) {
          setOrders(
            orders.map((o) =>
              o.id === orderId
                ? { ...o, orderStatus: "DISPATCHED", courierName, courierTrackingCode: manualCode.trim() }
                : o
            )
          );
        }
      }
    } catch {
      alert("Error dispatching parcel.");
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
    setEditProdSlug("");
    setEditProdPrice("");
    setEditProdComparePrice("");
    setEditProdCat(categories[0]?.slug || "baby");
    setEditProdSubCat("");
    setEditProdStock("50");
    setEditProdDesc("Premium curated baby product for comfort, safety and playful joy.");
    setEditProdSizes("0-6M, 6-12M, 1-2Y");
    setEditProdColors("Sky Blue, Pastel Pink, Cream");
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
    setEditProdSlug(p.slug || "");
    setEditProdPrice(p.price !== undefined ? p.price.toString() : "");
    setEditProdComparePrice(p.compareAtPrice !== null && p.compareAtPrice !== undefined ? p.compareAtPrice.toString() : "");
    setEditProdCat(p.category || "baby");
    setEditProdSubCat(p.subCategory || "");
    setEditProdStock(p.stock !== undefined ? p.stock.toString() : "50");
    setEditProdDesc(p.description || "");
    setEditProdSizes(p.sizes || "");
    setEditProdColors(p.colors || "");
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
    setEditProdImages([...editProdImages, editNewImageUrl.trim()]);
    setEditNewImageUrl("");
  };

  const handleRemoveEditImage = (index: number) => {
    const updated = editProdImages.filter((_, i) => i !== index);
    setEditProdImages(updated.length > 0 ? updated : ["/placeholder-product.svg"]);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProdName.trim() || !editProdPrice) {
      alert("Product name and selling price are required.");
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
        slug: cleanSlug,
        price: Number(editProdPrice),
        compareAtPrice: editProdComparePrice ? Number(editProdComparePrice) : null,
        category: editProdCat,
        subCategory: editProdSubCat.trim() || null,
        stock: Number(editProdStock) || 0,
        description: editProdDesc,
        sizes: editProdSizes.trim(),
        colors: editProdColors.trim(),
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
        alert(isNew ? "Product created successfully!" : "Product and SEO updated successfully!");
      } else {
        alert(data.error || "Failed to save product.");
      }
    } catch (e: any) {
      alert("Error saving product: " + e.message);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"? This will permanently remove it from the catalog.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setProducts(products.filter((p) => p.id !== id));
        setSelectedProductIds((prev) => prev.filter((item) => item !== id));
        alert("Product deleted successfully.");
      } else {
        const err = await res.json();
        alert(err.error || "Failed to delete product.");
      }
    } catch {
      alert("Error deleting product.");
    }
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

  const handleBulkDeleteProducts = async () => {
    if (selectedProductIds.length === 0) return;
    const count = selectedProductIds.length;
    if (
      !window.confirm(
        `Are you sure you want to permanently delete ${count} selected product(s)? This action cannot be undone.`
      )
    ) {
      return;
    }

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
        alert(`${count} product(s) deleted successfully.`);
      } else {
        const err = await res.json();
        alert(err.error || "Failed to delete selected products.");
      }
    } catch (e: any) {
      alert("Error during bulk delete: " + e.message);
    } finally {
      setIsBulkDeleting(false);
    }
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
      }
    } catch {
      alert("Error saving settings.");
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
      }
    } catch {
      alert("Error saving theme settings.");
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
        alert("নতুন ইউজার অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে।");
      } else {
        alert(data.message || "ইউজার তৈরিতে সমস্যা হয়েছে।");
      }
    } catch {
      alert("Error creating user.");
    }
  };

  // Update Password
  const handleUpdatePassword = async (userId: string) => {
    if (!newPasswordVal.trim()) {
      alert("নতুন পাসওয়ার্ড লিখুন!");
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
      }
    } catch {
      alert("Error updating password.");
    }
  };

  // Delete Staff
  const handleDeleteUser = async (userId: string) => {
    if (!confirm("আপনি কি নিশ্চিত এই অ্যাকাউন্টটি ডিলিট করতে চান?")) return;
    try {
      const res = await fetch(`/api/admin/users?id=${userId}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok && data.success) {
        setUsers(users.filter((u) => u.id !== userId));
      } else {
        alert(data.message || "ডিলিট করা যায়নি!");
      }
    } catch {
      alert("Error deleting user.");
    }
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
                </div>
              )}
            </div>

            {/* STOREFRONT & CUSTOMIZER */}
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
                </div>
            </div>

            {/* SYSTEM & SETTINGS */}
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
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition text-slate-400 hover:text-white hover:bg-slate-800/50"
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
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition text-slate-400 hover:text-white hover:bg-slate-800/50"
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
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition text-slate-400 hover:text-white hover:bg-slate-800/50"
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
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition text-slate-400 hover:text-white hover:bg-slate-800/50"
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
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition text-slate-400 hover:text-white hover:bg-slate-800/50"
                  >
                    <Truck className="w-4 h-4" />
                    <span>Steadfast & Pathao APIs</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveMenu("team");
                      setSidebarOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition text-slate-400 hover:text-white hover:bg-slate-800/50"
                  >
                    <Key className="w-4 h-4" />
                    <span>Staff & Passwords</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Profile Pill */}
        <div
          className={`p-3 border-t text-xs ${
            isDarkMode ? "border-[#1E2638] bg-[#0C101C]" : "border-slate-200 bg-slate-50"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                AD
              </div>
              <div>
                <div className="font-bold text-xs">Master Admin</div>
                <div className="text-[10px] text-slate-400">Super Administrator</div>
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

            {/* Global Search Command Bar */}
            <div className="relative hidden sm:block w-72 lg:w-96">
              <input
                type="text"
                placeholder="Search orders, customers, SKUs... (Ctrl+K)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-8 pr-12 py-1.5 rounded-lg text-xs transition border focus:outline-none ${
                  isDarkMode
                    ? "bg-[#141A29] border-[#20293D] text-slate-200 focus:border-indigo-500"
                    : "bg-slate-100 border-slate-200 text-slate-900 focus:border-indigo-600"
                }`}
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
              <span className="absolute right-2.5 top-1.5 text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-700/40 text-slate-400">
                ⌘K
              </span>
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
            <button
              onClick={handleOpenAddProduct}
              className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-sm shadow-indigo-600/30"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Product</span>
            </button>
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
                    <span className="flex items-center gap-0.5 text-emerald-400 text-[10px] font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                      <TrendingUp className="w-3 h-3" />
                      <span>+24.8%</span>
                    </span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black tracking-tight">
                    ৳{totalGMV.toLocaleString()}.00
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    <span>100% Verified live orders</span>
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
                    ৳{totalCollected.toLocaleString()}.00
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    <span>৳70 bKash deposits in bank</span>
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
                      Active
                    </span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black tracking-tight">
                    {orders.length} <span className="text-sm font-semibold text-slate-400">Parcels</span>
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
                    <span className="text-[10px] font-bold bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded-full border border-purple-500/20">
                      +14.2%
                    </span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black tracking-tight">
                    ৳{avgOrderValue.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Above BD fashion industry avg (৳1,850)
                  </div>
                </div>
              </div>

              {/* REVENUE VELOCITY CHART & LOGISTICS TELEMETRY */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* SVG Area Chart */}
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
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Performance analytics across all customer channels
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
                        className={`px-2.5 py-1 rounded-md text-[11px] transition ${
                          chartMetric === "revenue"
                            ? "bg-indigo-600 text-white font-bold shadow-xs"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Revenue (৳)
                      </button>
                      <button
                        onClick={() => setChartMetric("orders")}
                        className={`px-2.5 py-1 rounded-md text-[11px] transition ${
                          chartMetric === "orders"
                            ? "bg-indigo-600 text-white font-bold shadow-xs"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Orders
                      </button>
                      <button
                        onClick={() => setChartMetric("advance")}
                        className={`px-2.5 py-1 rounded-md text-[11px] transition ${
                          chartMetric === "advance"
                            ? "bg-indigo-600 text-white font-bold shadow-xs"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Advance Fees
                      </button>
                    </div>
                  </div>

                  {/* SVG Spline */}
                  <div className="h-52 w-full pt-4 flex flex-col justify-end">
                    <svg viewBox="0 0 600 160" className="w-full h-full overflow-visible">
                      <defs>
                        <linearGradient id="saasChartGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6366F1" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#6366F1" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

                      <path
                        d="M 0,140 Q 60,130 120,95 T 240,40 T 360,85 T 480,50 T 600,105 L 600,160 L 0,160 Z"
                        fill="url(#saasChartGrad)"
                      />

                      <path
                        d="M 0,140 Q 60,130 120,95 T 240,40 T 360,85 T 480,50 T 600,105"
                        fill="none"
                        stroke="#6366F1"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />

                      <circle cx="240" cy="40" r="5" fill="#6366F1" stroke="#0B0F19" strokeWidth="2.5" />
                      <circle cx="480" cy="50" r="4" fill="#6366F1" stroke="#0B0F19" strokeWidth="2" />
                    </svg>

                    <div className="flex justify-between text-[10px] text-slate-400 font-mono pt-3 border-t border-slate-800/40">
                      <span>Oct 01</span>
                      <span>Oct 07</span>
                      <span>Oct 14</span>
                      <span>Oct 21</span>
                      <span>Oct 27 (Peak ৳4,200)</span>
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
                      Steadfast & Pathao parcel gateway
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
                        <span className="font-semibold">In Transit (Steadfast)</span>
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

                  <div className="pt-2 border-t border-slate-800/40 text-[11px] text-slate-400 flex items-center justify-between">
                    <span>API Gateway Status:</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      <span>Connected (99.8%)</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* SAAS OPERATIONAL SHORTCUTS */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <button
                  onClick={() => setShowProductModal(true)}
                  className={`p-3.5 rounded-xl border text-left transition flex items-center gap-3 ${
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

                <button
                  onClick={() => setActiveMenu("orders")}
                  className={`p-3.5 rounded-xl border text-left transition flex items-center gap-3 ${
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

                <button
                  onClick={() => {
                    setActiveMenu("settings");
                    setSettingsTab("customizer");
                  }}
                  className={`p-3.5 rounded-xl border text-left transition flex items-center gap-3 ${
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
                  className={`p-3.5 rounded-xl border text-left transition flex items-center gap-3 ${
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
                      {orders.length}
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
                      {orders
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
            <div
              className={`p-5 rounded-xl border space-y-4 ${
                isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800/40">
                <div>
                  <h2 className="text-lg font-black">All Orders & Courier Dispatch</h2>
                  <p className="text-xs text-slate-400">
                    Book orders with Steadfast & Pathao APIs with 1 click
                  </p>
                </div>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search by customer name, phone, order #..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-72 pl-9 pr-3.5 py-2 rounded-lg text-xs border focus:outline-none ${
                      isDarkMode
                        ? "bg-[#0C101C] border-[#1E2638] text-white focus:border-indigo-500"
                        : "bg-slate-100 border-slate-200 text-slate-900 focus:border-indigo-600"
                    }`}
                  />
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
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
                      <th className="py-3 px-4">Customer Details</th>
                      <th className="py-3 px-4">Destination</th>
                      <th className="py-3 px-4">Total</th>
                      <th className="py-3 px-4">Advance Paid</th>
                      <th className="py-3 px-4">Due on Delivery</th>
                      <th className="py-3 px-4">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40">
                    {orders
                      .filter(
                        (o) =>
                          (o.customerName && o.customerName.toLowerCase().includes(searchQuery.toLowerCase())) ||
                          (o.orderNumber && o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
                          (o.customerPhone && o.customerPhone.includes(searchQuery))
                      )
                      .map((o) => (
                        <tr key={o.id} className={`transition ${isDarkMode ? "hover:bg-[#182035]" : "hover:bg-slate-50"}`}>
                          <td className="py-3.5 px-4 font-mono font-bold text-indigo-400">
                            {o.orderNumber}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-bold">{o.customerName}</div>
                            <div className="text-[11px] text-slate-400">{o.customerPhone}</div>
                            <div className="text-[10px] text-slate-500 truncate max-w-xs">{o.address}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold text-[10px]">
                              {o.destination === "INSIDE_DHAKA" ? "ঢাকা" : "ঢাকার বাইরে"}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-bold">
                            ৳{o.totalAmount.toLocaleString()}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              ৳{o.advanceAmount} Paid
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-bold text-slate-300">
                            ৳{(o.totalAmount - o.advanceAmount).toLocaleString()}
                          </td>
                          <td className="py-3.5 px-4">
                            {o.orderStatus !== "DISPATCHED" && o.orderStatus !== "DELIVERED" ? (
                              <button
                                onClick={() => handleDispatch(o.id, "STEADFAST")}
                                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-xs"
                              >
                                Book Steadfast
                              </button>
                            ) : (
                              <span className="text-emerald-400 font-bold text-xs inline-flex items-center gap-1">
                                <CheckCircle className="w-3.5 h-3.5" />
                                <span>Dispatched ({o.courierTrackingCode || "Courier"})</span>
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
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
                  <button
                    onClick={handleOpenAddProduct}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-extrabold text-xs flex items-center gap-1.5 transition shadow-lg shadow-indigo-600/30 active:scale-95 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Product</span>
                  </button>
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
                            <button
                              onClick={() => handleOpenEditProduct(p)}
                              className="flex-1 py-1.5 px-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-95 shadow-sm cursor-pointer"
                            >
                              <Sliders className="w-3.5 h-3.5" />
                              <span>Edit &amp; Optimize</span>
                            </button>

                            <a
                              href={`/product/${p.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                              title="View on Storefront"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>

                            <button
                              onClick={() => handleDeleteProduct(p.id, p.name)}
                              className="p-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-400 hover:text-red-300 border border-red-500/20 transition cursor-pointer"
                              title="Delete Product"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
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

                <button
                  onClick={handleOpenAddCategory}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-sm shadow-indigo-600/30"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Add Collection</span>
                </button>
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
                          <button
                            onClick={() => handleOpenEditCategory(c)}
                            className="text-slate-400 hover:text-white"
                            title="Edit Collection"
                          >
                            <Settings className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(c.id)}
                            className="text-slate-400 hover:text-red-400"
                            title="Delete Collection"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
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
            <AdminCustomersTab customersList={customersList} isDarkMode={isDarkMode} />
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
          {(activeMenu === "settings" || activeMenu === "hero" || activeMenu === "announcement") && (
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
          {activeMenu === "pages" && <AdminPagesTab isDarkMode={isDarkMode} />}

          {/* ==================================================== */}
          {/* THEME STUDIO (STOREFRONT CUSTOMIZER)                 */}
          {/* ==================================================== */}
          {activeMenu === "theme-studio" && (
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
          {activeMenu === "media" && (
            <AdminMediaTab
              initialMediaAssets={initialMediaAssets}
              isDarkMode={isDarkMode}
              onCountChange={setMediaCount}
            />
          )}

          {/* ==================================================== */}
          {/* 9. TEAM & PASSWORDS                                  */}
          {/* ==================================================== */}
          {activeMenu === "team" && (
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
                {users.map((u) => (
                  <div
                    key={u.id}
                    className={`p-3.5 rounded-lg border flex items-center justify-between ${
                      isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"
                    }`}
                  >
                    <div>
                      <div className="font-bold text-xs">{u.name || u.username}</div>
                      <div className="text-[11px] text-slate-400 font-mono">@{u.username} • {u.role}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setChangePassUserId(u.id)}
                        className="px-2.5 py-1 rounded bg-slate-700 text-white text-xs font-semibold"
                      >
                        Change Password
                      </button>
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        className="p-1 rounded text-slate-400 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {changePassUserId && (
                <div className="p-4 rounded-lg bg-indigo-500/10 border border-indigo-500/20 space-y-2">
                  <div className="text-xs font-bold">New Password:</div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newPasswordVal}
                      onChange={(e) => setNewPasswordVal(e.target.value)}
                      placeholder="Enter new password..."
                      className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white flex-1"
                    />
                    <button
                      onClick={() => handleUpdatePassword(changePassUserId)}
                      className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold"
                    >
                      Update
                    </button>
                    <button
                      onClick={() => setChangePassUserId(null)}
                      className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-400"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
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
                  <div>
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-400 mb-1 font-bold">Sub-Category (Optional)</label>
                      <input
                        type="text"
                        value={editProdSubCat}
                        onChange={(e) => setEditProdSubCat(e.target.value)}
                        placeholder="e.g. Bottles, Teethers, Sets"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1 font-bold">Stock Quantity (In-Inventory) *</label>
                      <input
                        type="number"
                        required
                        value={editProdStock}
                        onChange={(e) => setEditProdStock(e.target.value)}
                        placeholder="50"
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
                </div>
              )}

              {/* TAB 4: MEDIA & GALLERY */}
              {prodModalTab === "media" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-slate-400 mb-1 font-bold">Add New Image URL</label>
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
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold whitespace-nowrap cursor-pointer"
                      >
                        Add Picture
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
                    <option value="DISPATCH">Fulfillment & Courier</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Password *</label>
                <input
                  type="text"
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
    </div>
  );
}
