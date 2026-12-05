"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCart, addToCart, openCartDrawer } from "@/lib/cartStore";
import { useCurrency } from "@/lib/currencyStore";
import { useTranslation } from "@/lib/i18n";
import { DEFAULT_CATEGORIES, StoreCategory } from "@/lib/categoriesStore";
import type { PublicStorefrontBootstrap } from "@/lib/settingsStore";
import { useStoreConfig } from "@/context/StoreConfigContext";
import {
  ShoppingCart,
  ArrowRight,
  Search,
  Star,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  ShieldCheck,
  Truck,
  Clock,
  RefreshCw,
  Headphones,
  X,
  Layers,
  Folder,
  Sparkles,
  ArrowUpDown,
} from "lucide-react";
import {
  DEFAULT_THEME_CONFIG,
  StorefrontThemeConfig,
  CampaignSlideConfig,
} from "@/lib/themeConfig";

const ICON_MAP: Record<string, any> = {
  ShieldCheck,
  Truck,
  Clock,
  RefreshCw,
  Headphones,
};

export default function ProductCatalogClient({
  initialProducts,
  initialBootstrap,
  initialSearch = "",
}: {
  initialProducts: any[];
  initialBootstrap?: PublicStorefrontBootstrap;
  initialSearch?: string;
}) {
  const searchParams = useSearchParams();
  const { format, formatAdvance } = useCurrency();
  const { t, isBD } = useTranslation();
  const { totalCount } = useCart();
  const { config: contextConfig } = useStoreConfig();

  const liveConfig = contextConfig || initialBootstrap;
  const themeConfig: StorefrontThemeConfig = liveConfig?.themeConfig || DEFAULT_THEME_CONFIG;
  const categories: StoreCategory[] =
    liveConfig?.categories?.length ? liveConfig.categories : DEFAULT_CATEGORIES;
  const whatsappNumber = (
    liveConfig?.contact?.whatsapp ||
    themeConfig.global.whatsappNumber ||
    "8801570243305"
  ).replace(/\D/g, "");
  const advanceDhaka = liveConfig?.pricing?.advanceDhaka || 70;
  const showWhatsAppFloat = liveConfig?.settings?.["enable_whatsapp_float"] !== "false";

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState(initialSearch || "");
  const [sortBy, setSortBy] = useState<"featured" | "newest" | "price-asc" | "price-desc" | "rating">("featured");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const q = searchParams?.get("search");
    if (typeof q === "string") {
      setSearchQuery(q);
      if (q.trim()) {
        setSelectedCategory("all");
        setTimeout(() => {
          const el = document.getElementById("catalogue");
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }, 150);
      }
    }
  }, [searchParams]);

  const campaignSlides: CampaignSlideConfig[] =
    themeConfig.hero?.slides && themeConfig.hero.slides.length > 0
      ? themeConfig.hero.slides
      : DEFAULT_THEME_CONFIG.hero.slides;

  useEffect(() => {
    if (currentSlide >= campaignSlides.length) {
      setCurrentSlide(0);
    }
  }, [campaignSlides.length, currentSlide]);

  useEffect(() => {
    if (themeConfig.hero?.autoplay === false || campaignSlides.length <= 1) return;
    const interval = (themeConfig.hero?.autoplayIntervalSec || 6) * 1000;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % campaignSlides.length);
    }, interval);
    return () => clearInterval(timer);
  }, [campaignSlides.length, themeConfig.hero?.autoplay, themeConfig.hero?.autoplayIntervalSec]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % campaignSlides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + campaignSlides.length) % campaignSlides.length);

  const getEnglishProductDesc = (p: any): string => {
    if (p.metaDesc && !/[\u0980-\u09FF]/.test(p.metaDesc)) return p.metaDesc;
    if (p.description && !/[\u0980-\u09FF]/.test(p.description)) return p.description;
    return `${p.name} — Verified quality essential with cash on delivery & express shipping.`;
  };

  const filteredProducts = useMemo(() => {
    let list = initialProducts.filter((p) => {
      if (p.status === "DRAFT" || p.status === "ARCHIVED") return false;
      const matchesCat =
        selectedCategory === "all" ||
        (selectedCategory === "baby"
          ? ["baby", "learning-toys", "baby-clothing", "feeding-nursing", "bath-skincare", "sleep-bedding"].includes(
              (p.category || "").toLowerCase()
            )
          : (p.category || "").toLowerCase() === selectedCategory.toLowerCase());
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        (p.name || "").toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q) ||
        (p.category || "").toLowerCase().includes(q) ||
        (p.tags || "").toLowerCase().includes(q);
      const matchesStock = !inStockOnly || (Number(p.stock) || 0) > 0;
      return matchesCat && matchesSearch && matchesStock;
    });

    if (sortBy === "price-asc") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      list = [...list].sort((a, b) => (b.ratingAvg || 0) - (a.ratingAvg || 0));
    } else if (sortBy === "newest") {
      list = [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return list;
  }, [initialProducts, selectedCategory, searchQuery, sortBy, inStockOnly]);

  const handleQuickAdd = (e: React.MouseEvent, product: any) => {
    e.preventDefault();
    e.stopPropagation();

    if ((Number(product.stock) || 0) <= 0) return;

    let image = "https://arialkha.com/assets/images/product/thumbnail/2026/Oct/17922430179696.webp";
    try {
      const parsed = typeof product.images === "string" ? JSON.parse(product.images) : product.images;
      if (Array.isArray(parsed) && parsed.length > 0) image = parsed[0];
      else if (typeof parsed === "string") image = parsed;
    } catch {}

    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      category: product.category,
      image,
      size: product.sizes ? product.sizes.split(",")[0]?.trim() : undefined,
      color: product.colors ? product.colors.split(",")[0]?.trim() : undefined,
    });

    setToastMessage(isBD ? `${product.name} ব্যাগে যোগ করা হয়েছে` : `${product.name} added to your bag`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const layoutSections =
    themeConfig.layoutSections && themeConfig.layoutSections.length > 0
      ? themeConfig.layoutSections
      : DEFAULT_THEME_CONFIG.layoutSections!;

  const activeSlide = campaignSlides[currentSlide] || campaignSlides[0];

  const renderHeroSection = () => (
    <section key="hero" className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 sm:pt-6">
      <div
        className={`relative rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-br ${
          activeSlide?.bgGradient || "from-[#2A0845] via-[#3B0764] to-[#120220]"
        } border border-purple-500/30 p-5 sm:p-8 lg:p-10 shadow-2xl transition-all duration-500`}
      >
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 left-1/3 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3 sm:space-y-4 text-left">
            <div className="flex flex-wrap items-center gap-2">
              {activeSlide?.badge && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>{activeSlide.badge}</span>
                </span>
              )}
              {activeSlide?.pillTitle && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-purple-100 text-[11px] font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{activeSlide.pillTitle}</span>
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight">
              {activeSlide?.mainTitle}{" "}
              <span className={activeSlide?.accentColor || "text-amber-300"}>
                {activeSlide?.titleItalic}
              </span>{" "}
              {activeSlide?.titleNumber}
            </h1>

            <p className="text-xs sm:text-sm text-purple-200/90 max-w-2xl leading-relaxed">
              {activeSlide?.taglineDesc}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {activeSlide?.discountValue && (
                <div className="inline-flex items-baseline gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-amber-400/30 text-white">
                  <span className="text-[10px] uppercase tracking-wider text-purple-200">{activeSlide.discountTitle}</span>
                  <span className="text-base font-black text-amber-300">{activeSlide.discountValue}</span>
                  <span className="text-[10px] font-bold text-purple-200">{activeSlide.discountSub}</span>
                </div>
              )}
              {activeSlide?.shippingOffer && (
                <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-300/90">
                  <Truck className="w-3.5 h-3.5 text-amber-400" />
                  <span>{activeSlide.shippingOffer}</span>
                </span>
              )}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href={activeSlide?.ctaLink || "#catalogue"}
                className={`px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl sm:rounded-2xl shadow-xl transition transform active:scale-95 inline-flex items-center gap-2 text-xs sm:text-sm ${
                  activeSlide?.ctaBg ||
                  "bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black"
                }`}
              >
                <span>{activeSlide?.ctaText || t.hero.ctaBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/category"
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition"
              >
                {isBD ? "সব ক্যাটাগরি" : "All Categories"}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 hidden lg:flex items-center justify-center relative">
            <div className="flex items-center gap-3">
              {activeSlide?.productsCluster?.slice(0, 3).map((item, idx) => (
                <img
                  key={idx}
                  src={item.img}
                  alt={item.alt}
                  className={item.style || "w-16 h-24 object-cover rounded-xl shadow-lg border border-white/20"}
                />
              ))}
              {activeSlide?.prizeImg && (
                <div className="relative rounded-2xl overflow-hidden border-2 border-amber-400/50 shadow-2xl w-44 h-48 bg-purple-950/50">
                  <img
                    src={activeSlide.prizeImg}
                    alt={activeSlide.prizeLabel || "Featured"}
                    className="w-full h-full object-cover"
                  />
                  {activeSlide.prizeLabel && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-2.5">
                      <p className="text-[11px] font-black text-amber-300 truncate">{activeSlide.prizeLabel}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Slider Controls */}
        {campaignSlides.length > 1 && (
          <>
            <button
              onClick={prevSlide}
              aria-label="Previous slide"
              className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/30 hover:bg-black/60 text-white items-center justify-center border border-white/15 transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={nextSlide}
              aria-label="Next slide"
              className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/30 hover:bg-black/60 text-white items-center justify-center border border-white/15 transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <div className="relative z-20 flex items-center justify-center gap-2 mt-4">
              {campaignSlides.map((s, idx) => (
                <button
                  key={s.id || idx}
                  onClick={() => setCurrentSlide(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === currentSlide ? "w-6 bg-amber-400" : "w-2 bg-white/30 hover:bg-white/60"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );

  const renderCategoriesSection = () => {
    if (!categories || categories.length === 0) return null;
    return (
      <section key="categories" className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-6">
        <div className="flex items-center justify-between mb-3 px-1">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-500" />
              <span>{isBD ? "কালেকশন ও ক্যাটাগরি" : "Featured Collections"}</span>
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-purple-300">
              {isBD ? "সরাসরি ক্যাটাগরি অনুযায়ী পণ্য দেখুন" : "Browse products by collection"}
            </p>
          </div>
          <Link
            href="/category"
            className="text-xs font-semibold text-purple-600 dark:text-amber-400 hover:underline flex items-center gap-1"
          >
            <span>{isBD ? "সবগুলো দেখুন" : "View All"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div
          className={`grid gap-2.5 sm:gap-3 ${
            categories.length === 1
              ? "grid-cols-1 sm:grid-cols-2 max-w-md"
              : categories.length === 2
              ? "grid-cols-2 max-w-lg"
              : categories.length === 3
              ? "grid-cols-3 max-w-2xl"
              : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
          }`}
        >
          {categories.map((cat) => (
            <Link
              key={cat.id || cat.slug}
              href={`/category/${cat.slug}`}
              className="bg-white dark:bg-[#160429] hover:bg-purple-50 dark:hover:bg-[#20053a] p-3 rounded-xl border border-purple-100 dark:border-purple-800/40 hover:border-amber-400/60 shadow-xs dark:shadow-md flex items-center gap-3 transition group active:scale-95"
            >
              {cat.image ? (
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-12 h-12 rounded-lg object-cover bg-purple-50 dark:bg-purple-900/40 flex-shrink-0 group-hover:scale-105 transition"
                />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-purple-50 dark:bg-purple-900/50 text-purple-700 dark:text-amber-400 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition">
                  <Folder className="w-5 h-5" />
                </div>
              )}
              <div className="min-w-0">
                <span className="text-xs font-bold text-slate-800 dark:text-purple-100 group-hover:text-amber-600 dark:group-hover:text-amber-300 block truncate">
                  {isBD && cat.nameBn ? cat.nameBn : cat.name}
                </span>
                <span className="text-[10px] text-slate-400 dark:text-purple-300/70 block mt-0.5">
                  {isBD ? "কালেকশন দেখুন →" : "View Collection →"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    );
  };

  const renderTrustSection = () => {
    if (themeConfig.trustBar?.enabled === false) return null;
    const pillars = themeConfig.trustBar?.pillars || DEFAULT_THEME_CONFIG.trustBar.pillars;
    return (
      <section key="trust" className="max-w-7xl mx-auto px-4 lg:px-8 pt-6">
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#160429] border border-purple-100 dark:border-purple-800/30 grid grid-cols-2 lg:grid-cols-4 gap-4 text-center shadow-xs">
          {pillars.map((pillar) => {
            const IconComp = ICON_MAP[pillar.icon] || ShieldCheck;
            return (
              <div key={pillar.id} className="flex flex-col items-center">
                <IconComp className="w-6 h-6 text-amber-500 mb-1.5" />
                <h4 className="text-xs font-bold text-slate-800 dark:text-purple-100">
                  {pillar.title}
                </h4>
                <p className="text-[10px] text-slate-500 dark:text-purple-300/70 mt-0.5">
                  {pillar.subtitle}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  const renderPromoSection = () => {
    if (!themeConfig.promoCards?.enabled) return null;
    const cards = [themeConfig.promoCards.card1, themeConfig.promoCards.card2].filter(Boolean);
    return (
      <section key="promo" className="max-w-7xl mx-auto px-4 lg:px-8 pt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {cards.map((card, idx) => (
            <Link
              key={idx}
              href={card.link || "/#catalogue"}
              className={`rounded-2xl p-6 bg-gradient-to-br ${card.bgGradient || "from-purple-950 to-[#1E0836]"} border border-purple-500/30 flex items-center justify-between gap-4 hover:border-amber-400/60 transition shadow-lg group`}
            >
              <div className="space-y-2 flex-1 min-w-0">
                <span className="inline-block text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  {card.badge}
                </span>
                <h3 className="text-base sm:text-lg font-black text-white group-hover:text-amber-300 transition">
                  {card.title}
                </h3>
                <p className="text-xs text-purple-200/80 line-clamp-2">{card.subtitle}</p>
                <span className="inline-flex items-center gap-1 text-xs font-black text-amber-300 pt-1">
                  <span>{card.btnText}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
              {card.img && (
                <img
                  src={card.img}
                  alt={card.title}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl object-cover border border-white/20 flex-shrink-0 group-hover:scale-105 transition"
                />
              )}
            </Link>
          ))}
        </div>
      </section>
    );
  };

  const renderCatalogSection = () => (
    <section key="catalog" id="catalogue" className="max-w-7xl mx-auto px-4 lg:px-8 pt-6">
      <div className="bg-white dark:bg-[#1D0332] border border-purple-200 dark:border-purple-500/20 rounded-2xl p-4 shadow-sm dark:shadow-xl space-y-4 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
              {isBD ? themeConfig.productCatalog.sectionTitle || t.catalog.title : t.catalog.title}
            </h2>
            <p className="text-xs text-purple-700/80 dark:text-purple-300/80">
              {isBD ? themeConfig.productCatalog.sectionSubtitle || t.catalog.subtitle : t.catalog.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                placeholder={t.navbar.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-2 rounded-xl bg-purple-50 dark:bg-purple-950/70 border border-purple-200 dark:border-purple-500/30 text-xs text-slate-900 dark:text-white placeholder-purple-400 dark:placeholder-purple-300/50 focus:outline-none focus:border-amber-400 transition"
              />
              <Search className="w-4 h-4 text-purple-400 dark:text-purple-300/70 absolute left-3 top-2.5 pointer-events-none" />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-2.5 text-purple-400 dark:text-purple-300 hover:text-slate-900 dark:hover:text-white transition p-0.5 rounded-full"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 bg-purple-50 dark:bg-purple-950/70 border border-purple-200 dark:border-purple-500/30 rounded-xl px-2.5 py-1.5 text-xs">
              <ArrowUpDown className="w-3.5 h-3.5 text-amber-500" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent text-xs font-bold text-slate-900 dark:text-white focus:outline-none cursor-pointer"
              >
                <option value="featured" className="bg-[#1D0332]">{t.category.sortFeatured}</option>
                <option value="newest" className="bg-[#1D0332]">{isBD ? "সর্বশেষ পণ্য" : "Newest First"}</option>
                <option value="price-asc" className="bg-[#1D0332]">{t.category.sortLowHigh}</option>
                <option value="price-desc" className="bg-[#1D0332]">{t.category.sortHighLow}</option>
                <option value="rating" className="bg-[#1D0332]">{isBD ? "সেরা রেটিং" : "Top Rated"}</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-bold scrollbar-none flex-1">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition ${
                selectedCategory === "all"
                  ? "bg-amber-400 text-slate-950 font-black shadow-md shadow-amber-500/20"
                  : "bg-purple-100/70 dark:bg-purple-950/70 hover:bg-purple-200 dark:hover:bg-purple-900 border border-purple-200 dark:border-purple-500/30 text-purple-900 dark:text-purple-200"
              }`}
            >
              {t.catalog.allProducts}
            </button>

            {categories.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-4 py-2 rounded-full whitespace-nowrap transition ${
                  selectedCategory === cat.slug
                    ? "bg-amber-400 text-slate-950 font-black shadow-md shadow-amber-500/20"
                    : "bg-purple-100/70 dark:bg-purple-950/70 hover:bg-purple-200 dark:hover:bg-purple-900 border border-purple-200 dark:border-purple-500/30 text-purple-900 dark:text-purple-200"
                }`}
              >
                {isBD && cat.nameBn ? cat.nameBn : cat.name}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-1.5 text-xs font-bold text-purple-700 dark:text-purple-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="accent-amber-400 rounded"
            />
            <span>{isBD ? "শুধু স্টকে আছে" : "In Stock Only"}</span>
          </label>
        </div>
      </div>

      <div className="mt-6">
        {searchQuery.trim() && (
          <div className="mb-4 p-3 rounded-xl bg-purple-100 dark:bg-purple-950/90 border border-purple-300 dark:border-amber-400/40 flex items-center justify-between text-xs animate-in fade-in">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-purple-950 dark:text-purple-200">{t.catalog.searchFor}</span>
              <span className="font-black text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-400/15 px-2.5 py-0.5 rounded-lg border border-amber-300 dark:border-amber-400/30">
                &ldquo;{searchQuery}&rdquo;
              </span>
              <span className="text-purple-700/80 dark:text-purple-300/80">
                ({filteredProducts.length} {t.catalog.pieces})
              </span>
            </div>
            <button
              onClick={() => setSearchQuery("")}
              className="text-xs font-black text-amber-600 dark:text-amber-300 hover:text-amber-500 underline flex items-center gap-1 cursor-pointer ml-2"
            >
              <span>{t.catalog.clearSearch}</span>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-bold text-purple-700 dark:text-purple-300">
            {t.catalog.showing} <span className="text-amber-600 dark:text-amber-400 font-black">{filteredProducts.length}</span> {t.catalog.pieces}
          </span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-[#1D0332] rounded-2xl border border-purple-200 dark:border-purple-500/20 p-8 space-y-3 shadow-xs dark:shadow-md">
            <p className="text-sm font-bold text-slate-900 dark:text-white">{t.catalog.noProducts}</p>
            <p className="text-xs text-purple-700/80 dark:text-purple-300/70">{t.catalog.noProductsDesc}</p>
            <button
              onClick={() => {
                setSelectedCategory("all");
                setSearchQuery("");
                setInStockOnly(false);
              }}
              className="px-5 py-2.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-black shadow-md hover:bg-amber-300 transition"
            >
              {t.catalog.browseAll}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-6">
            {filteredProducts.map((p) => {
              let image = "https://arialkha.com/assets/images/product/thumbnail/2026/Oct/17922430179696.webp";
              try {
                const parsed = typeof p.images === "string" ? JSON.parse(p.images) : p.images;
                if (Array.isArray(parsed) && parsed.length > 0) image = parsed[0];
                else if (typeof parsed === "string") image = parsed;
              } catch {}

              const isOutOfStock = (Number(p.stock) || 0) <= 0;
              const discountPct =
                p.compareAtPrice && p.compareAtPrice > p.price
                  ? Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100)
                  : 0;
              const reviewCount = Number(p.reviewCount) || 0;
              const ratingAvg = Number(p.ratingAvg) || 0;

              return (
                <Link
                  key={p.id}
                  href={`/product/${p.slug}`}
                  className="group bg-white dark:bg-[#1A032F] rounded-2xl border border-purple-200 dark:border-purple-900/60 overflow-hidden hover:border-amber-400 dark:hover:border-purple-500/80 shadow-xs dark:shadow-md hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
                >
                  <div className="relative aspect-square bg-purple-50 dark:bg-[#150226] overflow-hidden">
                    <img
                      src={image}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <span className="absolute top-2 left-2 bg-[#2D0A4E]/90 backdrop-blur-xs text-amber-300 border border-purple-500/40 text-[9px] sm:text-[10px] font-black px-2 sm:px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
                      {p.category}
                    </span>
                    {themeConfig.productCatalog?.showDiscountBadge && discountPct > 0 ? (
                      <span className="absolute top-2 right-2 bg-rose-600 text-white text-[9px] sm:text-[10px] font-black px-2 py-0.5 rounded-full shadow-xs">
                        -{discountPct}%
                      </span>
                    ) : (
                      <span className="absolute top-2 right-2 bg-[#120220]/90 backdrop-blur-xs text-amber-300 border border-purple-500/40 text-[9px] sm:text-[10px] font-black px-2 sm:px-2.5 py-0.5 rounded-full shadow-xs">
                        {isBD ? `অগ্রিম: ${formatAdvance(advanceDhaka)}` : `Advance: ${formatAdvance(advanceDhaka)}`}
                      </span>
                    )}
                    {isOutOfStock && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <span className="px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-black uppercase">
                          {isBD ? "স্টক শেষ" : "Out of Stock"}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-2.5 sm:p-3.5 flex flex-col flex-1 justify-between space-y-2 sm:space-y-3">
                    <div>
                      <div className="flex items-center justify-between gap-1 text-xs">
                        {reviewCount > 0 ? (
                          <div className="flex items-center gap-1 text-amber-500 dark:text-amber-400">
                            <Star className="w-3.5 h-3.5 fill-current" />
                            <span className="text-[10px] sm:text-[11px] font-bold text-slate-600 dark:text-purple-200">
                              {ratingAvg.toFixed(1)} ({reviewCount})
                            </span>
                          </div>
                        ) : (
                          <span className="text-[10px] font-bold text-emerald-500">
                            {isBD ? "ভেরিফায়েড পণ্য" : "Verified"}
                          </span>
                        )}
                        {themeConfig.productCatalog?.showStockBadge && !isOutOfStock && p.stock <= 10 && (
                          <span className="text-[9px] font-bold text-amber-500">
                            {isBD ? `মাত্র ${p.stock}টি` : `${p.stock} left`}
                          </span>
                        )}
                      </div>
                      <h3 className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-300 transition mt-1 line-clamp-1">
                        {isBD ? p.name : p.nameBn || p.name}
                      </h3>
                      <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-purple-300/80 mt-0.5 line-clamp-2">
                        {isBD ? p.description : getEnglishProductDesc(p)}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-purple-100 dark:border-purple-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm sm:text-base font-black text-slate-900 dark:text-amber-300 leading-tight">
                          {format(p.price)}
                        </div>
                        {p.compareAtPrice && p.compareAtPrice > p.price && (
                          <span className="text-[10px] sm:text-xs text-slate-400 dark:text-purple-400/60 line-through block leading-tight mt-0.5">
                            {format(p.compareAtPrice)}
                          </span>
                        )}
                      </div>

                      <button
                        onClick={(e) => handleQuickAdd(e, p)}
                        disabled={isOutOfStock}
                        className="w-full sm:w-auto px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 active:scale-95 transition shadow-md flex items-center justify-center gap-1.5 text-[11px] sm:text-xs font-black cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
                        title={themeConfig.productCatalog?.quickBuyBtnText || t.catalog.quickBuy}
                      >
                        <ShoppingCart className="w-3.5 h-3.5 text-slate-950 shrink-0" />
                        <span>{isOutOfStock ? (isBD ? "স্টক নেই" : "Sold Out") : t.catalog.quickBuy}</span>
                      </button>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );

  const hasCatalogInLayout = layoutSections.some((s) => s.id === "catalog");

  return (
    <div className="min-h-screen bg-[#FAF7FD] dark:bg-[#120220] text-slate-900 dark:text-slate-100 pb-24 sm:pb-20 transition-colors duration-300">
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1D0332] text-white text-xs px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 border border-purple-500/40 animate-slideUp">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Floating Action Buttons - Desktop */}
      <div className="hidden sm:flex fixed right-0 top-1/2 -translate-y-1/2 z-40 flex-col gap-2">
        <button
          onClick={openCartDrawer}
          className="bg-[#1D0332] hover:bg-[#240046] text-white p-3 rounded-l-2xl shadow-2xl flex flex-col items-center gap-1 transition active:scale-95 group border-y border-l border-purple-500/40"
          title="Shopping Cart"
        >
          <ShoppingCart className="w-5 h-5 text-amber-300 group-hover:scale-110 transition" />
          <span className="text-[10px] font-black uppercase tracking-wider text-purple-200">Cart</span>
          <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black flex items-center justify-center">
            {totalCount}
          </span>
        </button>

        {showWhatsAppFloat && (
          <Link
            href={`https://wa.me/${whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#25D366] hover:bg-[#20BD5A] text-white p-3 rounded-l-2xl shadow-2xl flex flex-col items-center gap-1 transition active:scale-95 group"
            title={`WhatsApp Support (+${whatsappNumber})`}
          >
            <MessageCircle className="w-5 h-5 group-hover:scale-110 transition" />
            <span className="text-[9px] font-black uppercase">Help</span>
          </Link>
        )}
      </div>

      {/* Mobile WhatsApp Button */}
      {showWhatsAppFloat && (
        <div className="sm:hidden fixed bottom-20 right-3.5 z-30">
          <Link
            href={`https://wa.me/${whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-12 h-12 rounded-full bg-[#25D366] text-white shadow-2xl flex items-center justify-center active:scale-90 transition border-2 border-white/80"
            title="WhatsApp Support"
          >
            <MessageCircle className="w-6 h-6" />
          </Link>
        </div>
      )}

      {/* Dynamic Layout Sections in Admin-Defined Order */}
      {layoutSections.map((section) => {
        if (section.enabled === false) return null;
        if (section.id === "hero") return renderHeroSection();
        if (section.id === "categories") return renderCategoriesSection();
        if (section.id === "trust") return renderTrustSection();
        if (section.id === "promo") return renderPromoSection();
        if (section.id === "catalog") return renderCatalogSection();
        return null;
      })}

      {!hasCatalogInLayout && renderCatalogSection()}
    </div>
  );
}
