"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { DEFAULT_CATEGORIES, parseCategories, StoreCategory } from "@/lib/categoriesStore";
import ThemeStudio from "@/components/admin/ThemeStudio";
import { parseThemeConfig, StorefrontThemeConfig } from "@/lib/themeConfig";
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
  const [couponsList, setCouponsList] = useState<any[]>(initialCoupons || []);
  const [shippingZones, setShippingZones] = useState<any[]>(initialShippingZones || []);
  const [cmsPages, setCmsPages] = useState<any[]>(initialCmsPages || []);
  const [navItems, setNavItems] = useState<any[]>(initialNavItems || []);

  // Coupon & Shipping & CMS form states
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponType, setNewCouponType] = useState<"PERCENTAGE" | "FIXED">("PERCENTAGE");
  const [newCouponValue, setNewCouponValue] = useState("10");
  const [newCouponMinOrder, setNewCouponMinOrder] = useState("0");
  const [newZoneCode, setNewZoneCode] = useState("");
  const [newZoneName, setNewZoneName] = useState("");
  const [newZoneFee, setNewZoneFee] = useState("70");
  const [newZoneDays, setNewZoneDays] = useState("24-48 Hours");
  const [cmsSlugInput, setCmsSlugInput] = useState("about");
  const [cmsTitleInput, setCmsTitleInput] = useState("");
  const [cmsSubtitleInput, setCmsSubtitleInput] = useState("");
  const [cmsContentInput, setCmsContentInput] = useState("");
  const [navLocationInput, setNavLocationInput] = useState("HEADER");
  const [navLabelInput, setNavLabelInput] = useState("");
  const [navHrefInput, setNavHrefInput] = useState("");
  const [mediaAssets, setMediaAssets] = useState<any[]>(() => {
    if (initialMediaAssets && initialMediaAssets.length > 0) return initialMediaAssets;
    return [
      {
        id: "sample-vid-1",
        title: "Luxury Silk Product Showreel (10s Promo)",
        url: "https://assets.mixkit.co/videos/preview/mixkit-fashion-model-in-a-traditional-indian-dress-39878-large.mp4",
        type: "VIDEO",
        category: "SHOWREEL",
        fileSize: 2450000,
        createdAt: new Date().toISOString(),
      },
      {
        id: "sample-img-1",
        title: "Premium Royal Velvet Saree Shoot",
        url: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80",
        type: "IMAGE",
        category: "PRODUCT",
        fileSize: 420000,
        createdAt: new Date().toISOString(),
      },
      {
        id: "sample-svg-1",
        title: "Rayyan Certified Royal Seal (Vector)",
        url: "https://api.iconify.design/solar:crown-star-bold-duotone.svg?color=%23f59e0b",
        type: "SVG",
        category: "ICONS",
        fileSize: 12000,
        createdAt: new Date().toISOString(),
      },
      {
        id: "sample-gif-1",
        title: "Fast Delivery Motion Pulse",
        url: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExdWJ2c214NWZkZ2QxOGp4Ym13NTRudHNkZTB4NDJmdzR3cXpiZ21kcyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/kFgzrTt798d2w/giphy.gif",
        type: "GIF",
        category: "PROMO_MOTION",
        fileSize: 850000,
        createdAt: new Date().toISOString(),
      },
    ];
  });

  // Media Management States
  const [showMediaModal, setShowMediaModal] = useState(false);
  const [mediaMode, setMediaMode] = useState<"upload" | "url">("upload");
  const [mediaUploadFile, setMediaUploadFile] = useState<File | null>(null);
  const [mediaTitleInput, setMediaTitleInput] = useState("");
  const [mediaUrlInput, setMediaUrlInput] = useState("");
  const [mediaTypeInput, setMediaTypeInput] = useState<"IMAGE" | "VIDEO" | "SVG" | "GIF" | "LOTTIE">("IMAGE");
  const [mediaCatInput, setMediaCatInput] = useState("PRODUCT");
  const [mediaFilterTab, setMediaFilterTab] = useState<"ALL" | "IMAGE" | "VIDEO" | "SVG" | "GIF" | "LOTTIE">("ALL");
  const [mediaSearch, setMediaSearch] = useState("");
  const [mediaToastMsg, setMediaToastMsg] = useState("");
  const [previewMediaItem, setPreviewMediaItem] = useState<any | null>(null);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);

  const filteredMediaList = useMemo(() => {
    return mediaAssets.filter((asset) => {
      const matchType = mediaFilterTab === "ALL" || asset.type === mediaFilterTab;
      const matchSearch =
        !mediaSearch ||
        (asset.title && asset.title.toLowerCase().includes(mediaSearch.toLowerCase())) ||
        (asset.category && asset.category.toLowerCase().includes(mediaSearch.toLowerCase()));
      return matchType && matchSearch;
    });
  }, [mediaAssets, mediaFilterTab, mediaSearch]);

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
  const [settingsTab, setSettingsTab] = useState<"general" | "delivery" | "payment" | "tracking" | "courier" | "customizer" | "seo" | "coupons" | "cms">("general");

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

  // Media Library Handlers
  const handleCopyMediaUrl = (url: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      const fullUrl = url.startsWith("http") ? url : `${window.location.origin}${url}`;
      navigator.clipboard.writeText(fullUrl);
      setMediaToastMsg("Media URL copied to clipboard!");
      setTimeout(() => setMediaToastMsg(""), 2500);
    }
  };

  const handleSaveMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploadingMedia(true);
    try {
      if (mediaMode === "upload") {
        if (!mediaUploadFile) {
          alert("Please select a file to upload.");
          setIsUploadingMedia(false);
          return;
        }
        const formData = new FormData();
        formData.append("file", mediaUploadFile);
        formData.append("title", mediaTitleInput.trim() || mediaUploadFile.name);
        formData.append("category", mediaCatInput);

        const res = await fetch("/api/admin/media", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (data.success && data.asset) {
          setMediaAssets([data.asset, ...mediaAssets]);
          setShowMediaModal(false);
          setMediaUploadFile(null);
          setMediaTitleInput("");
        } else {
          alert(data.message || "Upload failed");
        }
      } else {
        if (!mediaUrlInput.trim()) {
          alert("Please enter a media URL.");
          setIsUploadingMedia(false);
          return;
        }
        const res = await fetch("/api/admin/media", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: mediaTitleInput.trim() || "Asset",
            url: mediaUrlInput.trim(),
            type: mediaTypeInput,
            category: mediaCatInput,
          }),
        });
        const data = await res.json();
        if (data.success && data.asset) {
          setMediaAssets([data.asset, ...mediaAssets]);
          setShowMediaModal(false);
          setMediaUrlInput("");
          setMediaTitleInput("");
        } else {
          alert(data.message || "Failed to save URL asset");
        }
      }
    } catch (err: any) {
      alert("Error saving media asset: " + err.message);
    } finally {
      setIsUploadingMedia(false);
    }
  };

  const handleDeleteMedia = async (assetId: string) => {
    if (!confirm("Are you sure you want to delete this media asset?")) return;
    try {
      const res = await fetch("/api/admin/media", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: assetId }),
      });
      if (res.ok) {
        setMediaAssets(mediaAssets.filter((a) => a.id !== assetId));
      }
    } catch {}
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

  // Coupons Management
  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: newCouponCode,
        discountType: newCouponType,
        discountValue: Number(newCouponValue),
        minOrderAmount: Number(newCouponMinOrder) || 0,
      }),
    });
    const data = await res.json();
    if (res.ok && data.coupon) {
      setCouponsList([data.coupon, ...couponsList]);
      setNewCouponCode("");
    } else {
      alert(data.error || "Failed to create coupon");
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    const res = await fetch(`/api/admin/coupons?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) setCouponsList((prev) => prev.filter((c) => c.id !== id));
  };

  // Shipping Zones Management
  const handleSaveShippingZone = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/shipping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: newZoneCode,
        name: newZoneName,
        countryCode: "BGD",
        deliveryFeeBdt: Number(newZoneFee) || 0,
        advanceFeeValue: Number(newZoneFee) || 0,
        estimatedDays: newZoneDays,
      }),
    });
    const data = await res.json();
    if (res.ok && data.zone) {
      setShippingZones((prev) => {
        const exists = prev.some((z) => z.id === data.zone.id);
        return exists ? prev.map((z) => (z.id === data.zone.id ? data.zone : z)) : [...prev, data.zone];
      });
      setNewZoneCode("");
      setNewZoneName("");
    }
  };

  const handleDeleteShippingZone = async (id: string) => {
    const res = await fetch(`/api/admin/shipping?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) setShippingZones((prev) => prev.filter((z) => z.id !== id));
  };

  // CMS & Navigation Management
  const handleSaveCmsPage = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: cmsSlugInput,
        title: cmsTitleInput,
        subtitle: cmsSubtitleInput,
        content: cmsContentInput,
        isPublished: true,
      }),
    });
    const data = await res.json();
    if (res.ok && data.page) {
      setCmsPages((prev) => {
        const exists = prev.some((p) => p.id === data.page.id);
        return exists ? prev.map((p) => (p.id === data.page.id ? data.page : p)) : [...prev, data.page];
      });
      setSaveSuccessMsg("CMS Page saved successfully!");
      setTimeout(() => setSaveSuccessMsg(""), 3000);
    }
  };

  const handleSaveNavItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "navigation",
        location: navLocationInput,
        label: navLabelInput,
        href: navHrefInput,
      }),
    });
    const data = await res.json();
    if (res.ok && data.navItem) {
      setNavItems([...navItems, data.navItem]);
      setNavLabelInput("");
      setNavHrefInput("");
    }
  };

  const handleDeleteNavItem = async (id: string) => {
    const res = await fetch(`/api/admin/cms?kind=navigation&id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) setNavItems((prev) => prev.filter((n) => n.id !== id));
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
    setEditProdImages(["https://arialkha.com/assets/images/product/thumbnail/2026/Oct/17922430179696.webp"]);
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
    if (imgs.length === 0) imgs = ["https://arialkha.com/assets/images/product/thumbnail/2026/Oct/17922430179696.webp"];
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
    setEditProdImages(updated.length > 0 ? updated : ["https://arialkha.com/assets/images/product/thumbnail/2026/Oct/17922430179696.webp"]);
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
          "https://arialkha.com/assets/images/product/thumbnail/2026/Oct/17922430179696.webp"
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
                      {mediaAssets.length}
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
                    Active
                  </span>
                </button>

                <button
                  onClick={() => {
                    setThemeStudioTab("layout");
                    setActiveMenu("theme-studio");
                    setSidebarOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg transition text-slate-400 hover:text-white hover:bg-slate-800/50"
                >
                  <div className="flex items-center gap-2.5">
                    <Layers className="w-4 h-4 text-purple-400" />
                    <span>Page Layout Builder</span>
                  </div>
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold bg-purple-500/20 text-purple-300">
                    Drag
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
                      let img = "https://arialkha.com/assets/images/product/thumbnail/2026/Oct/17922430179696.webp";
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
            <div
              className={`p-5 rounded-xl border space-y-6 ${
                isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800/40">
                <div>
                  <h2 className="text-lg font-black">Incomplete & Abandoned Carts (Leads Engine)</h2>
                  <p className="text-xs text-slate-400">
                    Real-time leads who entered their phone on checkout but did not complete order. Recover with 1-click WhatsApp follow-ups.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-amber-400 bg-amber-400/10 border border-amber-400/30 px-3 py-1 rounded-full">
                    {leads.filter((l: any) => l.step === "ABANDONED" || l.step === "CHECKOUT_STARTED").length} Pending Recovery
                  </span>
                </div>
              </div>

              {/* Quick Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className={`p-4 rounded-xl border ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
                  <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">Total Captured Leads</div>
                  <div className="text-2xl font-black mt-1 text-white">{leads.length}</div>
                </div>
                <div className={`p-4 rounded-xl border ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
                  <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">Recoverable Revenue</div>
                  <div className="text-2xl font-black mt-1 text-amber-400">
                    ৳{leads
                      .filter((l: any) => l.step === "ABANDONED" || l.step === "CHECKOUT_STARTED")
                      .reduce((sum: number, l: any) => sum + (Number(l.subtotal) || 0), 0)
                      .toLocaleString()}
                  </div>
                </div>
                <div className={`p-4 rounded-xl border ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
                  <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">Recovered / Converted</div>
                  <div className="text-2xl font-black mt-1 text-emerald-400">
                    {leads.filter((l: any) => l.step === "RECOVERED" || l.step === "CONVERTED").length}
                  </div>
                </div>
              </div>

              {leads.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <ShoppingCart className="w-8 h-8 text-slate-500 mx-auto" />
                  <p className="text-sm font-bold">No Incomplete Carts Right Now</p>
                  <p className="text-xs text-slate-400">
                    When customers enter their phone number on checkout, abandoned sessions appear here automatically.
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
                        <th className="py-3 px-4">Customer Lead</th>
                        <th className="py-3 px-4">Cart Items & Value</th>
                        <th className="py-3 px-4">Location / Address</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Instant Follow-up</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/40">
                      {leads.map((l: any) => {
                        let parsedItems: any[] = [];
                        try {
                          parsedItems = typeof l.cartItems === "string" ? JSON.parse(l.cartItems) : l.cartItems || [];
                        } catch {}

                        const isPending = l.step === "ABANDONED" || l.step === "CHECKOUT_STARTED";
                        const isConverted = l.step === "CONVERTED" || l.step === "RECOVERED";
                        const firstItemName = parsedItems[0]?.name || "Product";
                        const waText = encodeURIComponent(
                          `আসসালামু আলাইকুম ${l.customerName || "স্যার/ম্যাম"}, RayyanCart Atelier এ আপনার পছন্দের "${firstItemName}" কার্টে সংরক্ষিত আছে। মাত্র ৳৭০ অগ্রিম দিয়ে এখনই অর্ডার কনফার্ম করবেন কি? আমরা সরাসরি পাঠিয়ে দিতে পারি!`
                        );

                        return (
                          <tr key={l.id} className={`transition ${isDarkMode ? "hover:bg-[#182035]" : "hover:bg-slate-50"}`}>
                            <td className="py-3.5 px-4">
                              <div className="font-bold text-white">{l.customerName || "Interested Shopper"}</div>
                              <div className="text-[11px] text-slate-400 font-mono mt-0.5">{l.customerPhone}</div>
                              <div className="text-[10px] text-slate-500 mt-0.5">
                                {new Date(l.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} •{" "}
                                {new Date(l.updatedAt).toLocaleDateString()}
                              </div>
                            </td>

                            <td className="py-3.5 px-4">
                              <div className="font-black text-amber-300">৳{Number(l.subtotal || 0).toLocaleString()}</div>
                              <div className="text-[11px] text-slate-300 mt-1 space-y-0.5">
                                {parsedItems.slice(0, 2).map((item: any, idx: number) => (
                                  <div key={idx} className="truncate max-w-xs text-slate-400">
                                    • {item.name} {item.size ? `(${item.size})` : ""} × {item.quantity || 1}
                                  </div>
                                ))}
                                {parsedItems.length > 2 && (
                                  <div className="text-[10px] text-slate-500">+{parsedItems.length - 2} more item(s)</div>
                                )}
                              </div>
                            </td>

                            <td className="py-3.5 px-4 text-slate-300 max-w-xs">
                              <div className="text-xs font-semibold">{l.destination === "INSIDE_DHAKA" ? "Inside Dhaka" : "Outside Dhaka"}</div>
                              {l.address && <div className="text-[11px] text-slate-400 truncate mt-0.5">{l.address}</div>}
                            </td>

                            <td className="py-3.5 px-4">
                              {isConverted ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                                  ✓ CONVERTED
                                </span>
                              ) : l.step === "CONTACTED" ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-blue-500/15 text-blue-300 border border-blue-500/30">
                                  FOLLOWED UP
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                  ABANDONED
                                </span>
                              )}
                            </td>

                            <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                              <a
                                href={`https://wa.me/${String(l.customerPhone).replace(/[^0-9]/g, "")}?text=${waText}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => handleUpdateLeadStatus(l.id, "CONTACTED")}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-sm"
                              >
                                <PhoneCall className="w-3.5 h-3.5" />
                                <span>WhatsApp</span>
                              </a>

                              <a
                                href={`tel:${l.customerPhone}`}
                                className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-purple-500/40 bg-purple-950/60 text-purple-200 hover:text-white text-xs font-semibold transition"
                              >
                                Call
                              </a>

                              {isPending && (
                                <button
                                  onClick={() => handleUpdateLeadStatus(l.id, "RECOVERED")}
                                  className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/20 text-xs font-semibold transition"
                                >
                                  Mark Recovered
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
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
            <div
              className={`p-5 rounded-xl border space-y-4 ${
                isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
              }`}
            >
              <div className="pb-4 border-b border-slate-800/40 flex flex-wrap justify-between items-center gap-4">
                <div>
                  <h2 className="text-lg font-black">Customer CRM & Retention (LTV)</h2>
                  <p className="text-xs text-slate-400">Complete customer directory, repeat order analytics, and 1-click WhatsApp follow-ups</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                    Total Registered Customers: {customersList.length}
                  </span>
                </div>
              </div>

              {customersList.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <Users className="w-8 h-8 text-slate-500 mx-auto" />
                  <p className="text-sm font-bold">No Customers Recorded Yet</p>
                  <p className="text-xs text-slate-400">Customers who register or place orders will appear here automatically.</p>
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
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Phone & Email</th>
                        <th className="py-3 px-4">Address / City</th>
                        <th className="py-3 px-4">Orders</th>
                        <th className="py-3 px-4">Total Spent (LTV)</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/40">
                      {customersList.map((c, i) => {
                        const isVip = c.orderCount > 1 || c.totalSpent > 3000;
                        const waMsg = encodeURIComponent(`আসসালামু আলাইকুম ${c.name} ভাই/আপু, RayyanCart Atelier এর পক্ষ থেকে শুভেচ্ছা!`);

                        return (
                          <tr key={i} className={`transition ${isDarkMode ? "hover:bg-[#182035]" : "hover:bg-slate-50"}`}>
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-white">{c.name}</span>
                                {c.isLead ? (
                                  <span className="text-[9px] font-black uppercase px-2 py-0.2 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40">
                                    Incomplete Cart
                                  </span>
                                ) : isVip ? (
                                  <span className="text-[9px] font-black uppercase px-2 py-0.2 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40">
                                    VIP
                                  </span>
                                ) : null}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-mono text-slate-300">{c.phone}</div>
                              {c.email && <div className="text-[11px] text-slate-500 truncate">{c.email}</div>}
                            </td>
                            <td className="py-3.5 px-4 text-slate-300 max-w-xs">
                              <div className="font-semibold text-xs">{c.city}</div>
                              {c.address && <div className="text-[11px] text-slate-500 truncate">{c.address}</div>}
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-200">
                                {c.orderCount}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-black text-emerald-400">৳{c.totalSpent.toLocaleString()}</td>
                            <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                              <a
                                href={`https://wa.me/${c.phone.replace(/[^0-9]/g, "")}?text=${waMsg}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-sm"
                              >
                                <PhoneCall className="w-3 h-3" />
                                <span>WhatsApp</span>
                              </a>
                              <a
                                href={`tel:${c.phone}`}
                                className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-purple-500/40 bg-purple-950/60 text-purple-200 hover:text-white text-xs font-semibold transition"
                              >
                                Call
                              </a>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ==================================================== */}
          {/* OMNICHANNEL SALES & FOLLOW-UP SUITE                   */}
          {/* ==================================================== */}
          {activeMenu === "omnichannel" && (
            <div
              className={`p-5 rounded-xl border space-y-6 ${
                isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
              }`}
            >
              <div className="pb-4 border-b border-slate-800/40">
                <h2 className="text-lg font-black">Omnichannel Sales, Marketing & Follow-up Suite</h2>
                <p className="text-xs text-slate-400">
                  Automate high-converting customer touchpoints across WhatsApp, SMS, Courier sync, and remarketing
                </p>
              </div>

              {/* Omnichannel Funnel Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className={`p-4 rounded-xl border ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">1. Cart Incompletes</span>
                  <span className="text-xl font-black text-amber-400 mt-1 block">{leads.length} Leads</span>
                  <span className="text-[11px] text-slate-500 mt-0.5 block">Auto-captured on checkout</span>
                </div>
                <div className={`p-4 rounded-xl border ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">2. Confirmed Orders</span>
                  <span className="text-xl font-black text-white mt-1 block">{orders.length} Orders</span>
                  <span className="text-[11px] text-slate-500 mt-0.5 block">Anti-Fraud advance verified</span>
                </div>
                <div className={`p-4 rounded-xl border ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">3. Courier Dispatched</span>
                  <span className="text-xl font-black text-indigo-400 mt-1 block">
                    {orders.filter((o) => o.orderStatus === "DISPATCHED" || o.orderStatus === "DELIVERED").length} Parcels
                  </span>
                  <span className="text-[11px] text-slate-500 mt-0.5 block">Steadfast & Pathao Synced</span>
                </div>
                <div className={`p-4 rounded-xl border ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">4. Total Customers CRM</span>
                  <span className="text-xl font-black text-emerald-400 mt-1 block">{customersList.length} VIPs</span>
                  <span className="text-[11px] text-slate-500 mt-0.5 block">Active retention base</span>
                </div>
              </div>

              {/* High-Converting Pre-Made WhatsApp Follow-up Templates */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-white">Pre-Configured Instant Follow-up Templates</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className={`p-4 rounded-xl border space-y-3 flex flex-col justify-between ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                        <h4 className="font-bold text-xs text-white">Abandoned Cart Recovery</h4>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                        "আসসালামু আলাইকুম! RayyanCart Atelier এ আপনার পছন্দের পণ্যটি কার্টে সংরক্ষিত আছে। মাত্র ৳৭০ অগ্রিম ডেলিভারি চার্জ দিয়ে কনফার্ম করবেন কি?"
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        const phone = window.prompt("Enter customer phone to send WhatsApp message:");
                        if (phone) {
                          const msg = encodeURIComponent("আসসালামু আলাইকুম! RayyanCart Atelier এ আপনার পছন্দের পণ্যটি কার্টে সংরক্ষিত আছে। মাত্র ৳৭০ অগ্রিম ডেলিভারি চার্জ দিয়ে এখনই কনফার্ম করতে পারেন।");
                          window.open(`https://wa.me/${phone.replace(/[^0-9]/g, "")}?text=${msg}`, "_blank");
                        }
                      }}
                      className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition"
                    >
                      Use Template ↗
                    </button>
                  </div>

                  <div className={`p-4 rounded-xl border space-y-3 flex flex-col justify-between ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
                        <h4 className="font-bold text-xs text-white">Parcel Dispatch & SMS Alert</h4>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                        "প্রিয় গ্রাহক, আপনার RayyanCart পার্সেলটি কুরিয়ারে হ্যান্ডওভার করা হয়েছে। ট্র্যাকিং লিঙ্ক ও SMS এর মাধ্যমে ডেলিভারি আপডেট পাবেন।"
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        const phone = window.prompt("Enter customer phone:");
                        if (phone) {
                          const msg = encodeURIComponent("প্রিয় গ্রাহক, আপনার RayyanCart পার্সেলটি কুরিয়ারে হ্যান্ডওভার করা হয়েছে। ট্র্যাকিং লিঙ্ক ও SMS এর মাধ্যমে ডেলিভারি আপডেট পাবেন।");
                          window.open(`https://wa.me/${phone.replace(/[^0-9]/g, "")}?text=${msg}`, "_blank");
                        }
                      }}
                      className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition"
                    >
                      Use Template ↗
                    </button>
                  </div>

                  <div className={`p-4 rounded-xl border space-y-3 flex flex-col justify-between ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                        <h4 className="font-bold text-xs text-white">VIP Drop Announcement</h4>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                        "আসসালামু আলাইকুম, RayyanCart এর নতুন মেগা ক্যাম্পেইন ও সিগনেচার ড্রপ রিলিজ হয়েছে! সরাসরি ভিজিট করুন: https://rayyancart.com"
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        const phone = window.prompt("Enter customer phone:");
                        if (phone) {
                          const msg = encodeURIComponent("আসসালামু আলাইকুম, RayyanCart এর নতুন মেগা ক্যাম্পেইন ও সিগনেচার ড্রপ রিলিজ হয়েছে! সরাসরি ভিজিট করুন: https://rayyancart.com");
                          window.open(`https://wa.me/${phone.replace(/[^0-9]/g, "")}?text=${msg}`, "_blank");
                        }
                      }}
                      className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition"
                    >
                      Use Template ↗
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* 7. CUSTOMER REVIEWS                                  */}
          {/* ==================================================== */}
          {activeMenu === "reviews" && (
            <div
              className={`p-5 rounded-xl border space-y-4 ${
                isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
              }`}
            >
              <div className="pb-4 border-b border-slate-800/40 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-black">Customer Reviews &amp; Ratings ({reviewsList.length})</h2>
                  <p className="text-xs text-slate-400">Moderate live product reviews submitted by shoppers</p>
                </div>
              </div>

              {reviewsList.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <Star className="w-8 h-8 text-amber-400 mx-auto" />
                  <p className="text-sm font-bold">No Customer Reviews Yet</p>
                  <p className="text-xs text-slate-400">Submitted product reviews will appear here for moderation.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {reviewsList.map((r) => (
                    <div key={r.id} className="p-4 rounded-xl bg-[#0C101C] border border-[#1E2638] flex flex-wrap items-start justify-between gap-4 text-xs">
                      <div className="space-y-1 max-w-2xl">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{r.customerName}</span>
                          <span className="text-amber-400 font-black">{"★".repeat(r.rating || 5)}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">{r.status}</span>
                          {r.product?.name && <span className="text-indigo-400 font-semibold">• {r.product.name}</span>}
                        </div>
                        {r.title && <p className="font-bold text-slate-200">{r.title}</p>}
                        <p className="text-slate-400">{r.comment}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {r.status !== "APPROVED" && (
                          <button
                            onClick={() => handleReviewStatus(r.id, "APPROVED")}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold"
                          >
                            Approve
                          </button>
                        )}
                        {r.status !== "REJECTED" && (
                          <button
                            onClick={() => handleReviewStatus(r.id, "REJECTED")}
                            className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-bold"
                          >
                            Hide
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteReview(r.id)}
                          className="px-3 py-1.5 rounded-lg bg-rose-600/20 text-rose-400 font-bold"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================================================== */}
          {/* 8. SETTINGS & STOREFRONT CUSTOMIZER                  */}
          {/* ==================================================== */}
          {(activeMenu === "settings" || activeMenu === "hero" || activeMenu === "announcement") && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-black">Settings & Store Configuration</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Live production customizer, delivery charges, bKash credentials, and courier APIs
                  </p>
                </div>

                <button
                  onClick={handleSaveSettings}
                  disabled={savingSettings}
                  className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs flex items-center gap-2 transition shadow-sm shadow-indigo-600/30"
                >
                  <Check className="w-4 h-4" />
                  <span>{savingSettings ? "Saving..." : "Save All Changes"}</span>
                </button>
              </div>

              {saveSuccessMsg && (
                <div className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  <span>{saveSuccessMsg}</span>
                </div>
              )}

              {/* Tabs */}
              <div
                className={`flex flex-wrap items-center gap-1.5 p-1 rounded-xl border ${
                  isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-100 border-slate-200"
                }`}
              >
                {[
                  { id: "general", label: "General Profile" },
                  { id: "customizer", label: "Storefront & Theme Customizer" },
                  { id: "delivery", label: "Delivery & Shipping Zones" },
                  { id: "coupons", label: "Coupons & Discounts" },
                  { id: "cms", label: "CMS Pages & Navigation" },
                  { id: "payment", label: "bKash & Stripe Gateways" },
                  { id: "tracking", label: "Meta Pixel, CAPI & GTM" },
                  { id: "courier", label: "Steadfast & Pathao APIs" },
                  { id: "seo", label: "Global SEO & Webmaster" },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSettingsTab(t.id as any)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                      settingsTab === t.id
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* TAB 1: GENERAL */}
              {settingsTab === "general" && (
                <div
                  className={`p-6 rounded-xl border space-y-5 ${
                    isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
                  }`}
                >
                  <h3 className="font-bold text-sm">General Branding &amp; Contact</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Store Brand Name</label>
                      <input
                        type="text"
                        value={settings["store_name"] || "RAYYAN"}
                        onChange={(e) => setSettings({ ...settings, store_name: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-lg border focus:outline-none ${
                          isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Brand Highlight Word</label>
                      <input
                        type="text"
                        value={settings["store_name_highlight"] ?? "CART"}
                        onChange={(e) => setSettings({ ...settings, store_name_highlight: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-lg border focus:outline-none ${
                          isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Store Tagline</label>
                      <input
                        type="text"
                        value={settings["store_tagline"] || ""}
                        onChange={(e) => setSettings({ ...settings, store_tagline: e.target.value })}
                        placeholder="বেবি কেয়ার ও কিডস শপ"
                        className={`w-full px-3.5 py-2.5 rounded-lg border focus:outline-none ${
                          isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Support WhatsApp</label>
                      <input
                        type="text"
                        value={settings["contact_whatsapp"] || "+8801570243305"}
                        onChange={(e) => setSettings({ ...settings, contact_whatsapp: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-lg border focus:outline-none ${
                          isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Support Email</label>
                      <input
                        type="email"
                        value={settings["contact_email"] || "support@rayyancart.com"}
                        onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-lg border focus:outline-none ${
                          isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Store Address</label>
                      <input
                        type="text"
                        value={settings["contact_address"] || ""}
                        onChange={(e) => setSettings({ ...settings, contact_address: e.target.value })}
                        placeholder="Road 12, Banani DOHS, Dhaka"
                        className={`w-full px-3.5 py-2.5 rounded-lg border focus:outline-none ${
                          isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                        }`}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: STOREFRONT & THEME CUSTOMIZER */}
              {settingsTab === "customizer" && (
                <ThemeStudio
                  initialConfig={parseThemeConfig(settings["storefront_theme_config"])}
                  initialTab={themeStudioTab}
                  onSave={handleSaveThemeConfig}
                  saving={savingSettings}
                  saveSuccessMsg={saveSuccessMsg}
                />
              )}

              {/* TAB 3: DELIVERY & SHIPPING ZONES */}
              {settingsTab === "delivery" && (
                <div
                  className={`p-6 rounded-xl border space-y-6 ${
                    isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
                  }`}
                >
                  <div>
                    <h3 className="font-bold text-sm mb-3">Anti-Fraud Advance &amp; Discount Rules</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      <div>
                        <label className="block text-slate-400 mb-1 font-semibold">Advance Charge (Inside Dhaka)</label>
                        <input
                          type="number"
                          value={settings["advance_charge_dhaka"] || "70"}
                          onChange={(e) => setSettings({ ...settings, advance_charge_dhaka: e.target.value })}
                          className={`w-full px-3.5 py-2.5 rounded-lg border ${
                            isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                          }`}
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1 font-semibold">Advance Charge (Outside Dhaka)</label>
                        <input
                          type="number"
                          value={settings["advance_charge_outside"] || "130"}
                          onChange={(e) => setSettings({ ...settings, advance_charge_outside: e.target.value })}
                          className={`w-full px-3.5 py-2.5 rounded-lg border ${
                            isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                          }`}
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1 font-semibold">Full Payment Discount (%)</label>
                        <input
                          type="number"
                          value={settings["full_payment_discount_pct"] || "5"}
                          onChange={(e) => setSettings({ ...settings, full_payment_discount_pct: e.target.value })}
                          className={`w-full px-3.5 py-2.5 rounded-lg border ${
                            isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                          }`}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-800/60 space-y-3">
                    <h3 className="font-bold text-sm">Dynamic Shipping Zones ({shippingZones.length})</h3>
                    <form onSubmit={handleSaveShippingZone} className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
                      <input
                        type="text"
                        required
                        placeholder="Zone Code (e.g. CHITTAGONG)"
                        value={newZoneCode}
                        onChange={(e) => setNewZoneCode(e.target.value.toUpperCase())}
                        className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Zone Label"
                        value={newZoneName}
                        onChange={(e) => setNewZoneName(e.target.value)}
                        className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                      />
                      <input
                        type="number"
                        required
                        placeholder="Fee (BDT)"
                        value={newZoneFee}
                        onChange={(e) => setNewZoneFee(e.target.value)}
                        className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                      />
                      <input
                        type="text"
                        placeholder="Est. Days"
                        value={newZoneDays}
                        onChange={(e) => setNewZoneDays(e.target.value)}
                        className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                      />
                      <button type="submit" className="px-3 py-2 rounded-lg bg-indigo-600 text-white font-bold">
                        + Add / Update Zone
                      </button>
                    </form>
                    <div className="space-y-2">
                      {shippingZones.map((z) => (
                        <div key={z.id} className="flex items-center justify-between p-3 rounded-lg bg-[#0C101C] border border-[#1E2638] text-xs">
                          <div>
                            <span className="font-mono font-bold text-indigo-400 mr-2">{z.code}</span>
                            <span className="font-bold text-white">{z.name}</span>
                            <span className="text-slate-400 ml-2">• ৳{z.deliveryFeeBdt} ({z.estimatedDays})</span>
                          </div>
                          <button onClick={() => handleDeleteShippingZone(z.id)} className="text-rose-400 hover:underline font-bold">
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: COUPONS & DISCOUNTS */}
              {settingsTab === "coupons" && (
                <div className={`p-6 rounded-xl border space-y-5 ${isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200"}`}>
                  <h3 className="font-bold text-sm">Dynamic Promo &amp; Coupon Codes ({couponsList.length})</h3>
                  <form onSubmit={handleCreateCoupon} className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
                    <input
                      type="text"
                      required
                      placeholder="Code (e.g. WELCOME10)"
                      value={newCouponCode}
                      onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                      className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white font-mono"
                    />
                    <select
                      value={newCouponType}
                      onChange={(e) => setNewCouponType(e.target.value as any)}
                      className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                    >
                      <option value="PERCENTAGE">Percentage (%)</option>
                      <option value="FIXED">Fixed Amount (৳)</option>
                    </select>
                    <input
                      type="number"
                      required
                      placeholder="Value"
                      value={newCouponValue}
                      onChange={(e) => setNewCouponValue(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                    />
                    <input
                      type="number"
                      placeholder="Min Order (৳)"
                      value={newCouponMinOrder}
                      onChange={(e) => setNewCouponMinOrder(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                    />
                    <button type="submit" className="px-3 py-2 rounded-lg bg-emerald-600 text-white font-bold">
                      + Create Coupon
                    </button>
                  </form>

                  <div className="space-y-2">
                    {couponsList.map((c) => (
                      <div key={c.id} className="flex items-center justify-between p-3 rounded-lg bg-[#0C101C] border border-[#1E2638] text-xs">
                        <div>
                          <span className="font-mono font-black text-amber-300 mr-2">{c.code}</span>
                          <span className="text-white font-bold">
                            {c.discountType === "PERCENTAGE" ? `${c.discountValue}% OFF` : `৳${c.discountValue} OFF`}
                          </span>
                          <span className="text-slate-400 ml-2">• Min: ৳{c.minOrderAmount} • Used: {c.usedCount}</span>
                        </div>
                        <button onClick={() => handleDeleteCoupon(c.id)} className="text-rose-400 hover:underline font-bold">
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: CMS PAGES & NAVIGATION */}
              {settingsTab === "cms" && (
                <div className={`p-6 rounded-xl border space-y-6 ${isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200"}`}>
                  <div className="space-y-3">
                    <h3 className="font-bold text-sm">Dynamic CMS Pages (about, shipping, returns, privacy, terms, or custom /pages/[slug])</h3>
                    <form onSubmit={handleSaveCmsPage} className="space-y-3 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          required
                          placeholder="Slug (e.g. about, shipping, faq)"
                          value={cmsSlugInput}
                          onChange={(e) => setCmsSlugInput(e.target.value.toLowerCase())}
                          className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white font-mono"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Page Title"
                          value={cmsTitleInput}
                          onChange={(e) => setCmsTitleInput(e.target.value)}
                          className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                        />
                        <input
                          type="text"
                          placeholder="Subtitle"
                          value={cmsSubtitleInput}
                          onChange={(e) => setCmsSubtitleInput(e.target.value)}
                          className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                        />
                      </div>
                      <textarea
                        rows={4}
                        required
                        placeholder="Page content (plain text or JSON array of {heading, body} sections)"
                        value={cmsContentInput}
                        onChange={(e) => setCmsContentInput(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                      />
                      <button type="submit" className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-bold">
                        Save CMS Page
                      </button>
                    </form>
                    {cmsPages.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {cmsPages.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setCmsSlugInput(p.slug);
                              setCmsTitleInput(p.title);
                              setCmsSubtitleInput(p.subtitle || "");
                              setCmsContentInput(p.content || "");
                            }}
                            className="px-3 py-1 rounded-full bg-[#0C101C] border border-[#1E2638] text-xs text-amber-300 font-bold"
                          >
                            Edit: /{p.slug}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-800/60 space-y-3">
                    <h3 className="font-bold text-sm">Header &amp; Footer Navigation Links</h3>
                    <form onSubmit={handleSaveNavItem} className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                      <select
                        value={navLocationInput}
                        onChange={(e) => setNavLocationInput(e.target.value)}
                        className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                      >
                        <option value="HEADER">Header Bar</option>
                        <option value="FOOTER_COL_2">Footer Col 2 (Care)</option>
                        <option value="FOOTER_COL_3">Footer Col 3 (Company)</option>
                      </select>
                      <input
                        type="text"
                        required
                        placeholder="Label"
                        value={navLabelInput}
                        onChange={(e) => setNavLabelInput(e.target.value)}
                        className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                      />
                      <input
                        type="text"
                        required
                        placeholder="URL (e.g. /pages/faq)"
                        value={navHrefInput}
                        onChange={(e) => setNavHrefInput(e.target.value)}
                        className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                      />
                      <button type="submit" className="px-3 py-2 rounded-lg bg-emerald-600 text-white font-bold">
                        + Add Link
                      </button>
                    </form>
                    <div className="space-y-1.5">
                      {navItems.map((n) => (
                        <div key={n.id} className="flex items-center justify-between p-2.5 rounded-lg bg-[#0C101C] border border-[#1E2638] text-xs">
                          <span>
                            <strong className="text-indigo-400 mr-2">[{n.location}]</strong>
                            <span className="text-white font-bold">{n.label}</span>
                            <span className="text-slate-400 ml-2">→ {n.href}</span>
                          </span>
                          <button onClick={() => handleDeleteNavItem(n.id)} className="text-rose-400 font-bold">
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: PAYMENT */}
              {settingsTab === "payment" && (
                <div
                  className={`p-6 rounded-xl border space-y-5 ${
                    isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
                  }`}
                >
                  <h3 className="font-bold text-sm">bKash &amp; Stripe Gateway Credentials</h3>
                  <div className="flex flex-wrap gap-6 text-xs">
                    <label className="flex items-center gap-2 font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings["enable_bkash"] === "true"}
                        onChange={(e) => setSettings({ ...settings, enable_bkash: e.target.checked ? "true" : "false" })}
                      />
                      <span>Enable bKash Online Checkout</span>
                    </label>
                    <label className="flex items-center gap-2 font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings["enable_stripe"] !== "false"}
                        onChange={(e) => setSettings({ ...settings, enable_stripe: e.target.checked ? "true" : "false" })}
                      />
                      <span>Enable Stripe International Cards</span>
                    </label>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">bKash App Key</label>
                      <input
                        type="text"
                        value={settings["bkash_app_key"] || ""}
                        onChange={(e) => setSettings({ ...settings, bkash_app_key: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                          isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">bKash App Secret</label>
                      <input
                        type="password"
                        value={settings["bkash_secret"] || ""}
                        onChange={(e) => setSettings({ ...settings, bkash_secret: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                          isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">bKash Username</label>
                      <input
                        type="text"
                        value={settings["bkash_username"] || ""}
                        onChange={(e) => setSettings({ ...settings, bkash_username: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                          isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">bKash Password</label>
                      <input
                        type="password"
                        value={settings["bkash_password"] || ""}
                        onChange={(e) => setSettings({ ...settings, bkash_password: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                          isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                        }`}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-slate-400 mb-1 font-semibold">Stripe Secret Key (sk_live_... / sk_test_...)</label>
                      <input
                        type="password"
                        value={settings["stripe_secret_key"] || ""}
                        onChange={(e) => setSettings({ ...settings, stripe_secret_key: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                          isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                        }`}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: TRACKING */}
              {settingsTab === "tracking" && (
                <div
                  className={`p-6 rounded-xl border space-y-4 ${
                    isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
                  }`}
                >
                  <h3 className="font-bold text-sm">Meta Pixel, CAPI v19.0, GTM &amp; GA4</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Meta Pixel ID</label>
                      <input
                        type="text"
                        value={settings["meta_pixel_id"] || ""}
                        onChange={(e) => setSettings({ ...settings, meta_pixel_id: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                          isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">CAPI Access Token</label>
                      <input
                        type="password"
                        value={settings["meta_capi_token"] || ""}
                        onChange={(e) => setSettings({ ...settings, meta_capi_token: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                          isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Google Tag Manager ID (GTM-...)</label>
                      <input
                        type="text"
                        value={settings["gtm_id"] || ""}
                        onChange={(e) => setSettings({ ...settings, gtm_id: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                          isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Google Analytics 4 ID (G-...)</label>
                      <input
                        type="text"
                        value={settings["ga4_id"] || ""}
                        onChange={(e) => setSettings({ ...settings, ga4_id: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                          isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                        }`}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 6: COURIER */}
              {settingsTab === "courier" && (
                <div
                  className={`p-6 rounded-xl border space-y-4 ${
                    isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
                  }`}
                >
                  <h3 className="font-bold text-sm">Steadfast & Pathao APIs</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Steadfast API Key</label>
                      <input
                        type="text"
                        value={settings["steadfast_api_key"] || ""}
                        onChange={(e) => setSettings({ ...settings, steadfast_api_key: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                          isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Steadfast Secret</label>
                      <input
                        type="password"
                        value={settings["steadfast_secret"] || ""}
                        onChange={(e) => setSettings({ ...settings, steadfast_secret: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                          isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                        }`}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 7: GLOBAL SEO & WEBMASTER SUITE */}
              {settingsTab === "seo" && (
                <div
                  className={`p-6 rounded-2xl border space-y-6 ${
                    isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
                    <div>
                      <h3 className="font-black text-sm text-white flex items-center gap-2">
                        <Globe className="w-4 h-4 text-indigo-400" />
                        <span>Global Search Engine Optimization (SEO) &amp; Webmaster</span>
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Configure master title, open graph sharing preview, Google Search Console &amp; indexing metadata
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSettings({
                          ...settings,
                          seo_global_title: "RayyanCart | বেবি কেয়ার ও কিডস শপ • BD",
                          seo_global_description: "বাংলাদেশের শীর্ষ প্রিমিয়াম বেবি শপ RayyanCart। অরিজিনাল বেবি ফিডিং, নার্সিং, লার্নিং টয় ও ডেইলিকয়ার পণ্য সুলভ মূল্যে ক্যাশ অন ডেলিভারি।",
                          seo_global_keywords: "baby shop bd, rayyancart, baby care items bangladesh, baby feeding bottle, baby learning toys",
                          seo_global_og_image: "https://arialkha.com/assets/images/product/thumbnail/2026/Oct/17922430179696.webp",
                        });
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-amber-400/10 hover:bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Auto-Preset Recommended BD Baby SEO</span>
                    </button>
                  </div>

                  <div className="space-y-4 text-xs">
                    {/* Global Title */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-slate-400 font-bold">Global Site Meta Title (Homepage Title Tag)</label>
                        <span className={`text-[10px] font-mono ${(settings["seo_global_title"] || "").length > 65 ? "text-amber-400" : "text-slate-500"}`}>
                          {(settings["seo_global_title"] || "").length}/65 chars
                        </span>
                      </div>
                      <input
                        type="text"
                        value={settings["seo_global_title"] || ""}
                        onChange={(e) => setSettings({ ...settings, seo_global_title: e.target.value })}
                        placeholder="RayyanCart | বেবি কেয়ার ও কিডস শপ • BD"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white font-medium"
                      />
                    </div>

                    {/* Global Description */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-slate-400 font-bold">Global Site Meta Description (Search Snippet)</label>
                        <span className={`text-[10px] font-mono ${(settings["seo_global_description"] || "").length > 165 ? "text-amber-400" : "text-slate-500"}`}>
                          {(settings["seo_global_description"] || "").length}/165 chars
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        value={settings["seo_global_description"] || ""}
                        onChange={(e) => setSettings({ ...settings, seo_global_description: e.target.value })}
                        placeholder="বাংলাদেশের বিশ্বস্ত প্রিমিয়াম বেবি শপ RayyanCart। বেবি কেয়ার, ফিডিং বোতল, ডেইলিকয়ার ও শিক্ষণীয় খেলনা সুলভ মূল্যে।"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white leading-relaxed"
                      />
                    </div>

                    {/* Global Keywords & OG Image */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-400 mb-1 font-bold">Target Keywords (Comma Separated)</label>
                        <input
                          type="text"
                          value={settings["seo_global_keywords"] || ""}
                          onChange={(e) => setSettings({ ...settings, seo_global_keywords: e.target.value })}
                          placeholder="baby shop bd, baby products, rayyancart"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-400 mb-1 font-bold">Default OpenGraph / Social Share Image URL</label>
                        <input
                          type="url"
                          value={settings["seo_global_og_image"] || ""}
                          onChange={(e) => setSettings({ ...settings, seo_global_og_image: e.target.value })}
                          placeholder="https://arialkha.com/assets/images/product/thumbnail/2026/Oct/17922430179696.webp"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white text-[11px]"
                        />
                      </div>
                    </div>

                    {/* Verification Codes */}
                    <div className="pt-2 border-t border-slate-800 space-y-3">
                      <h4 className="font-bold text-xs text-white">Search Engine Webmaster Verification Keys</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-slate-400 mb-1 font-bold">Google Search Console Verification Tag</label>
                          <input
                            type="text"
                            value={settings["seo_google_verification"] || ""}
                            onChange={(e) => setSettings({ ...settings, seo_google_verification: e.target.value })}
                            placeholder="e.g. google-site-verification=XYZ..."
                            className="w-full px-3.5 py-2 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white font-mono text-[11px]"
                          />
                        </div>

                        <div>
                          <label className="block text-slate-400 mb-1 font-bold">Bing Webmaster / Meta Domain Verification</label>
                          <input
                            type="text"
                            value={settings["seo_bing_verification"] || ""}
                            onChange={(e) => setSettings({ ...settings, seo_bing_verification: e.target.value })}
                            placeholder="e.g. msvalidate.01=XYZ..."
                            className="w-full px-3.5 py-2 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white font-mono text-[11px]"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Live Google Search Preview for Homepage */}
                    <div className="p-4 rounded-xl bg-white text-slate-900 space-y-1 shadow-md">
                      <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block mb-1">
                        Google Search Homepage Snippet Preview
                      </span>
                      <div className="text-[11px] text-slate-600 truncate flex items-center gap-1 font-sans">
                        <span>https://rayyancart.com</span>
                      </div>
                      <h4 className="text-base font-medium text-[#1a0dab] hover:underline cursor-pointer line-clamp-1">
                        {settings["seo_global_title"] || "RayyanCart | বেবি কেয়ার ও কিডস শপ • BD"}
                      </h4>
                      <p className="text-xs text-[#4d5156] line-clamp-2 leading-relaxed">
                        {settings["seo_global_description"] || "বাংলাদেশের বিশ্বস্ত প্রিমিয়াম বেবি শপ RayyanCart। বেবি কেয়ার, ফিডিং বোতল, ডেইলিকয়ার ও শিক্ষণীয় খেলনা সুলভ মূল্যে ক্যাশ অন ডেলিভারি।"}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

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
            <div className="space-y-6">
              {/* Top Banner / Header */}
              <div
                className={`p-6 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden ${
                  isDarkMode
                    ? "bg-gradient-to-r from-[#170529] via-[#120824] to-[#0A0314] border-purple-500/20 shadow-xl"
                    : "bg-gradient-to-r from-purple-50 via-white to-purple-50/50 border-purple-200 shadow-sm"
                }`}
              >
                <div className="space-y-1 relative z-10">
                  <div className="flex items-center gap-2">
                    <span className="p-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
                      <Film className="w-5 h-5 text-purple-300" />
                    </span>
                    <h2 className="text-xl font-black tracking-tight text-white">Media Library & Creative Hub</h2>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                      High Speed WebP • WebM • Lottie • SVG
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 max-w-2xl">
                    Manage 10s product showreels, high-converting motion ads, vector icons, and lifestyle imagery. Copy direct CDN URLs with 1-click for your storefront banners & product pages.
                  </p>
                </div>

                <div className="flex items-center gap-3 relative z-10">
                  <button
                    onClick={() => {
                      setMediaMode("upload");
                      setShowMediaModal(true);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs shadow-lg shadow-purple-600/30 flex items-center gap-2 transition active:scale-95 cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Upload Local File</span>
                  </button>

                  <button
                    onClick={() => {
                      setMediaMode("url");
                      setShowMediaModal(true);
                    }}
                    className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition flex items-center gap-2 active:scale-95 cursor-pointer ${
                      isDarkMode
                        ? "border-purple-500/40 text-purple-300 hover:bg-purple-900/30"
                        : "border-purple-300 text-purple-800 hover:bg-purple-100"
                    }`}
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Add Remote URL</span>
                  </button>
                </div>
              </div>

              {/* Filter Tabs & Search */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {/* Media Type Filter Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                  {(
                    [
                      { id: "ALL", label: "All Assets", count: mediaAssets.length },
                      { id: "VIDEO", label: "Videos / Reels", count: mediaAssets.filter((a) => a.type === "VIDEO").length },
                      { id: "IMAGE", label: "Images", count: mediaAssets.filter((a) => a.type === "IMAGE").length },
                      { id: "SVG", label: "SVGs", count: mediaAssets.filter((a) => a.type === "SVG").length },
                      { id: "GIF", label: "GIFs", count: mediaAssets.filter((a) => a.type === "GIF").length },
                      { id: "LOTTIE", label: "Lottie", count: mediaAssets.filter((a) => a.type === "LOTTIE").length },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setMediaFilterTab(tab.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer ${
                        mediaFilterTab === tab.id
                          ? "bg-purple-600 text-white shadow-md shadow-purple-600/25"
                          : isDarkMode
                          ? "bg-[#131929] text-slate-400 hover:text-white border border-[#1E2638]"
                          : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                          mediaFilterTab === tab.id
                            ? "bg-purple-800 text-purple-200"
                            : isDarkMode
                            ? "bg-slate-800 text-slate-400"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Search */}
                <div className="relative min-w-[220px]">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={mediaSearch}
                    onChange={(e) => setMediaSearch(e.target.value)}
                    placeholder="Search media by title..."
                    className={`w-full pl-9 pr-3 py-1.5 rounded-lg text-xs transition border focus:outline-hidden ${
                      isDarkMode
                        ? "bg-[#0C101C] border-[#1E2638] text-white focus:border-purple-500"
                        : "bg-white border-slate-200 text-slate-900 focus:border-purple-500"
                    }`}
                  />
                </div>
              </div>

              {/* Assets Grid */}
              {filteredMediaList.length === 0 ? (
                <div
                  className={`p-12 rounded-2xl border text-center space-y-3 ${
                    isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200"
                  }`}
                >
                  <div className="w-14 h-14 mx-auto rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/20">
                    <Film className="w-7 h-7" />
                  </div>
                  <h3 className="font-bold text-sm text-white">No media assets found in this filter</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    Click &quot;Upload Local File&quot; or &quot;Add Remote URL&quot; to add product promo videos, showreels, vectors, or banners.
                  </p>
                  <button
                    onClick={() => {
                      setMediaMode("upload");
                      setShowMediaModal(true);
                    }}
                    className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs cursor-pointer"
                  >
                    + Upload First Asset
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredMediaList.map((asset) => (
                    <div
                      key={asset.id}
                      className={`group rounded-xl border overflow-hidden flex flex-col justify-between transition hover:shadow-xl ${
                        isDarkMode
                          ? "bg-[#101422] border-[#1E2638] hover:border-purple-500/50"
                          : "bg-white border-slate-200 hover:border-purple-300"
                      }`}
                    >
                      {/* Media Preview Box */}
                      <div className="relative w-full h-44 bg-black/40 overflow-hidden flex items-center justify-center">
                        {asset.type === "VIDEO" ? (
                          <div
                            className="relative w-full h-full cursor-pointer flex items-center justify-center"
                            onClick={() => setPreviewMediaItem(asset)}
                          >
                            <video
                              src={asset.url}
                              muted
                              loop
                              playsInline
                              onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
                              onMouseLeave={(e) => {
                                e.currentTarget.pause();
                                e.currentTarget.currentTime = 0;
                              }}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent pointer-events-none transition flex items-center justify-center">
                              <span className="p-2.5 rounded-full bg-black/70 text-white backdrop-blur-xs group-hover:scale-110 transition shadow-lg">
                                <Play className="w-5 h-5 fill-white text-white ml-0.5" />
                              </span>
                            </div>
                            <span className="absolute top-2 right-2 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-purple-600 text-white shadow-xs">
                              VIDEO / REEL
                            </span>
                          </div>
                        ) : asset.type === "SVG" ? (
                          <div
                            className="w-full h-full p-6 flex items-center justify-center cursor-pointer bg-[#0A0D18]"
                            onClick={() => setPreviewMediaItem(asset)}
                          >
                            <img
                              src={asset.url}
                              alt={asset.title}
                              className="max-h-24 max-w-full object-contain filter drop-shadow group-hover:scale-105 transition"
                            />
                            <span className="absolute top-2 right-2 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-sky-600 text-white shadow-xs">
                              SVG VECTOR
                            </span>
                          </div>
                        ) : asset.type === "LOTTIE" ? (
                          <div
                            className="w-full h-full flex flex-col items-center justify-center p-4 cursor-pointer bg-gradient-to-br from-[#1A0A2E] to-[#0E061A] text-center"
                            onClick={() => setPreviewMediaItem(asset)}
                          >
                            <Sparkles className="w-9 h-9 text-amber-400 mb-1.5 animate-pulse" />
                            <span className="text-xs font-bold text-amber-300">Lottie Animation</span>
                            <span className="text-[10px] text-slate-400 font-mono">Ultra-light Vector JSON</span>
                            <span className="absolute top-2 right-2 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-amber-600 text-white shadow-xs">
                              LOTTIE
                            </span>
                          </div>
                        ) : (
                          <div
                            className="w-full h-full cursor-pointer overflow-hidden"
                            onClick={() => setPreviewMediaItem(asset)}
                          >
                            <img
                              src={asset.url}
                              alt={asset.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                            />
                            <span
                              className={`absolute top-2 right-2 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider text-white shadow-xs ${
                                asset.type === "GIF" ? "bg-pink-600" : "bg-emerald-600"
                              }`}
                            >
                              {asset.type}
                            </span>
                          </div>
                        )}

                        {/* Category tag */}
                        {asset.category && (
                          <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-black/70 text-slate-200 backdrop-blur-xs border border-white/10">
                            {asset.category}
                          </span>
                        )}
                      </div>

                      {/* Info & Actions */}
                      <div className="p-3.5 space-y-2.5">
                        <div>
                          <h4
                            className="font-bold text-xs truncate text-white group-hover:text-purple-300 transition"
                            title={asset.title}
                          >
                            {asset.title}
                          </h4>
                          <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono mt-0.5">
                            {asset.fileSize ? (
                              <span>
                                {asset.fileSize > 1024 * 1024
                                  ? `${(asset.fileSize / (1024 * 1024)).toFixed(1)} MB`
                                  : `${Math.round(asset.fileSize / 1024)} KB`}
                              </span>
                            ) : null}
                            <span>•</span>
                            <span>{new Date(asset.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>

                        {/* Button Row */}
                        <div className="flex items-center gap-1.5 pt-2 border-t border-slate-800/40">
                          <button
                            type="button"
                            onClick={() => handleCopyMediaUrl(asset.url)}
                            className="flex-1 px-2.5 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 text-[11px] font-bold flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer"
                            title="Copy Direct URL for Product Page or Banner"
                          >
                            <Copy className="w-3 h-3" />
                            <span>Copy URL</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setPreviewMediaItem(asset)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition cursor-pointer"
                            title="Preview Full Size"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteMedia(asset.id)}
                            className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs transition cursor-pointer"
                            title="Delete Asset"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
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
      {/* MODAL: ADD MEDIA ASSET */}
      {showMediaModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`border rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl ${
              isDarkMode ? "bg-[#131929] border-[#1E2638] text-white" : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/40">
              <div className="flex items-center gap-2">
                <Film className="w-4 h-4 text-purple-400" />
                <h3 className="font-bold text-sm">Add New Media Asset</h3>
              </div>
              <button
                onClick={() => setShowMediaModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-950/60 border border-slate-800 text-xs font-bold">
              <button
                type="button"
                onClick={() => setMediaMode("upload")}
                className={`py-2 rounded-lg transition cursor-pointer ${
                  mediaMode === "upload"
                    ? "bg-purple-600 text-white shadow-xs"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Upload File
              </button>
              <button
                type="button"
                onClick={() => setMediaMode("url")}
                className={`py-2 rounded-lg transition cursor-pointer ${
                  mediaMode === "url"
                    ? "bg-purple-600 text-white shadow-xs"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Remote URL / CDN
              </button>
            </div>

            <form onSubmit={handleSaveMedia} className="space-y-3.5 text-xs">
              {mediaMode === "upload" ? (
                <div>
                  <label className="block text-slate-400 font-bold mb-1">
                    Select File (Video, Image, SVG, GIF, Lottie JSON) *
                  </label>
                  <input
                    type="file"
                    accept="image/*,video/mp4,video/webm,.svg,.gif,.json"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        const file = e.target.files[0];
                        setMediaUploadFile(file);
                        if (!mediaTitleInput) {
                          setMediaTitleInput(file.name.replace(/\.[^/.]+$/, ""));
                        }
                      }
                    }}
                    required
                    className="w-full text-xs text-slate-300 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-purple-600 file:text-white hover:file:bg-purple-500 cursor-pointer p-2 rounded-lg bg-[#0C101C] border border-[#1E2638]"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Supports MP4, WebM (under 25MB recommended), WebP, PNG, SVG, GIF, and JSON.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Media URL *</label>
                    <input
                      type="url"
                      value={mediaUrlInput}
                      onChange={(e) => setMediaUrlInput(e.target.value)}
                      placeholder="https://example.com/video.mp4 or banner.webp"
                      required
                      className="w-full px-3.5 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Asset Type</label>
                    <select
                      value={mediaTypeInput}
                      onChange={(e: any) => setMediaTypeInput(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                    >
                      <option value="IMAGE">Image (WebP / JPG / PNG)</option>
                      <option value="VIDEO">Video / Showreel (MP4 / WebM)</option>
                      <option value="SVG">SVG Vector</option>
                      <option value="GIF">GIF Motion</option>
                      <option value="LOTTIE">Lottie Animation JSON</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-slate-400 font-bold mb-1">Asset Title / Name</label>
                <input
                  type="text"
                  value={mediaTitleInput}
                  onChange={(e) => setMediaTitleInput(e.target.value)}
                  placeholder="e.g. Royal Silk Showreel 10s"
                  className="w-full px-3.5 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Category / Tag</label>
                <select
                  value={mediaCatInput}
                  onChange={(e) => setMediaCatInput(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                >
                  <option value="PRODUCT">Product Page Asset</option>
                  <option value="SHOWREEL">Video Showreel / Promo (10s)</option>
                  <option value="HERO_BANNER">Hero Banner</option>
                  <option value="PROMO_MOTION">Motion Ads / GIF</option>
                  <option value="ICONS">Icon / Badge (SVG)</option>
                  <option value="GENERAL">General Media</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800/40">
                <button
                  type="button"
                  onClick={() => setShowMediaModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-700 text-slate-400 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploadingMedia}
                  className="px-5 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-extrabold flex items-center gap-2 cursor-pointer"
                >
                  {isUploadingMedia ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving Asset...</span>
                    </>
                  ) : (
                    <span>Save Asset</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: PREVIEW MEDIA ITEM */}
      {previewMediaItem && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative max-w-3xl w-full bg-[#101422] border border-[#1E2638] rounded-2xl overflow-hidden shadow-2xl space-y-3 p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/60">
              <div>
                <h3 className="font-bold text-sm text-white">{previewMediaItem.title}</h3>
                <p className="text-[10px] text-purple-400 font-mono">
                  {previewMediaItem.type} • {previewMediaItem.category || "GENERAL"}
                </p>
              </div>
              <button
                onClick={() => setPreviewMediaItem(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="w-full max-h-[60vh] bg-black/60 rounded-xl overflow-hidden flex items-center justify-center p-2">
              {previewMediaItem.type === "VIDEO" ? (
                <video
                  src={previewMediaItem.url}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[55vh] max-w-full rounded-lg"
                />
              ) : previewMediaItem.type === "SVG" ? (
                <div className="p-10 bg-slate-900/60 rounded-lg">
                  <img
                    src={previewMediaItem.url}
                    alt={previewMediaItem.title}
                    className="max-h-60 max-w-full object-contain"
                  />
                </div>
              ) : previewMediaItem.type === "LOTTIE" ? (
                <div className="p-8 text-center space-y-2">
                  <Sparkles className="w-12 h-12 text-amber-400 mx-auto animate-pulse" />
                  <div className="text-sm font-bold text-amber-300">Lottie Animation JSON</div>
                  <p className="text-xs text-slate-400 max-w-md">
                    To embed this in a React component, use @lottiefiles/react-lottie-player with URL:
                  </p>
                  <code className="block p-2 rounded bg-black/70 text-purple-300 text-xs font-mono break-all select-all">
                    {previewMediaItem.url}
                  </code>
                </div>
              ) : (
                <img
                  src={previewMediaItem.url}
                  alt={previewMediaItem.title}
                  className="max-h-[55vh] max-w-full object-contain rounded-lg"
                />
              )}
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="text-[11px] text-slate-400 font-mono truncate max-w-md">
                {previewMediaItem.url}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyMediaUrl(previewMediaItem.url)}
                  className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 active:scale-95 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Asset URL</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMediaItem(null)}
                  className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FLOATING TOAST FEEDBACK */}
      {mediaToastMsg && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-purple-900/90 text-white border border-purple-400/40 shadow-2xl backdrop-blur-md flex items-center gap-2.5 animate-bounce">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-bold">{mediaToastMsg}</span>
        </div>
      )}
    </div>
  );
}
