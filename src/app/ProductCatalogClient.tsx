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
import StoreImage from "@/components/StoreImage";
import {
  ShoppingBag,
  ArrowRight,
  ArrowUpRight,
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
  Check,
  ArrowUpDown,
  ChevronDown,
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

function upgradeUnsplashResolution(url?: string | null): string {
  if (!url) {
    return "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1600&q=85";
  }
  if (url.includes("images.unsplash.com")) {
    return url.replace(/([?&])w=\d+/g, "$1w=1600").replace(/([?&])q=\d+/g, "$1q=85");
  }
  return url;
}

function hasBengaliChars(text?: string | null): boolean {
  return Boolean(text && /[\u0980-\u09FF]/.test(text));
}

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
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [addedProductId, setAddedProductId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const q = searchParams?.get("search");
    if (typeof q === "string") {
      setSearchQuery(q);
      if (q.trim()) {
        setSelectedCategory("all");
        setShowAllProducts(true);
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

  // Compute real product counts per category slug
  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of initialProducts) {
      if (p.status === "DRAFT" || p.status === "ARCHIVED") continue;
      const key = (p.category || "").toLowerCase();
      map[key] = (map[key] || 0) + 1;
    }
    return map;
  }, [initialProducts]);

  // Map category slug -> readable name
  const categoryNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of categories) {
      map[c.slug.toLowerCase()] = isBD && c.nameBn ? c.nameBn : c.name;
    }
    return map;
  }, [categories, isBD]);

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

  const INITIAL_VISIBLE = 16;
  const isFiltering = selectedCategory !== "all" || Boolean(searchQuery.trim()) || inStockOnly;
  const displayedProducts =
    showAllProducts || isFiltering ? filteredProducts : filteredProducts.slice(0, INITIAL_VISIBLE);

  const handleQuickAdd = (e: React.MouseEvent, product: any) => {
    e.preventDefault();
    e.stopPropagation();

    if ((Number(product.stock) || 0) <= 0) return;

    let image = "/placeholder-product.svg";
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

    setAddedProductId(product.id);
    setTimeout(() => setAddedProductId((curr) => (curr === product.id ? null : curr)), 1400);

    setToastMessage(isBD ? `${product.name} ব্যাগে যোগ করা হয়েছে` : `${product.name} added to your bag`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const layoutSections =
    themeConfig.layoutSections && themeConfig.layoutSections.length > 0
      ? themeConfig.layoutSections
      : DEFAULT_THEME_CONFIG.layoutSections!;

  const activeSlide = campaignSlides[currentSlide] || campaignSlides[0];
  const heroImageSrc = upgradeUnsplashResolution(activeSlide?.prizeImg);

  const renderHeroSection = () => {
    const eyebrowText = isBD
      ? activeSlide?.badge || activeSlide?.pillTitle
      : !hasBengaliChars(activeSlide?.pillTitle)
      ? activeSlide?.pillTitle
      : t.hero.pillTitle;

    const headlinePrefix = activeSlide?.mainTitle || t.hero.title;
    const headlineEmphasis = activeSlide?.titleItalic || t.hero.titleItalic;
    const headlineSuffix = activeSlide?.titleNumber || "";

    const subtitleText = isBD
      ? activeSlide?.taglineDesc || t.hero.taglineDesc
      : !hasBengaliChars(activeSlide?.taglineDesc)
      ? activeSlide?.taglineDesc
      : t.hero.taglineDesc;

    const primaryCtaText = isBD
      ? activeSlide?.ctaText || t.hero.ctaBtn
      : !hasBengaliChars(activeSlide?.ctaText)
      ? activeSlide?.ctaText
      : t.hero.ctaBtn;

    const shippingNote = isBD
      ? activeSlide?.shippingOffer || `ঢাকার ভেতরে ৳${advanceDhaka} অগ্রিম • বাকি ক্যাশ অন ডেলিভারি`
      : !hasBengaliChars(activeSlide?.shippingOffer)
      ? activeSlide?.shippingOffer
      : `Confirm with ${formatAdvance(advanceDhaka)} advance delivery fee • Balance on delivery`;

    return (
      <section
        key="hero"
        className="relative w-full min-h-[84svh] lg:min-h-[calc(100svh-98px)] flex flex-col justify-between overflow-hidden bg-[#120220] text-white"
      >
        {/* Full-bleed Background Editorial Visual with Royal Purple Atmospheric Scrim */}
        <div className="absolute inset-0">
          <StoreImage
            key={heroImageSrc}
            src={heroImageSrc}
            alt={activeSlide?.prizeLabel || activeSlide?.mainTitle || "RayyanCart Curated Collection"}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center transition-opacity duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#120220]/95 via-[#240046]/72 to-[#120220]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#120220]/90 via-transparent to-[#120220]/40" />
        </div>

        {/* Center Hero Copy */}
        <div className="relative z-10 flex-1 flex items-center">
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div className="max-w-2xl space-y-6">
              {eyebrowText && (
                <div className="flex items-center gap-3">
                  <span className="w-6 h-px bg-amber-400" />
                  <span className="text-xs sm:text-sm font-medium text-amber-300 tracking-wide">
                    {eyebrowText}
                  </span>
                </div>
              )}

              <h1 className="font-display text-4xl sm:text-6xl lg:text-[4.25rem] font-normal tracking-[-0.02em] leading-[1.06] text-white">
                {headlinePrefix}{" "}
                {headlineEmphasis && <span className="text-amber-300">{headlineEmphasis}</span>}{" "}
                {headlineSuffix}
              </h1>

              <p className="text-base sm:text-lg text-purple-100/90 max-w-xl leading-relaxed font-normal">
                {subtitleText}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <Link
                  href={activeSlide?.ctaLink || "#catalogue"}
                  className="h-12 px-7 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm inline-flex items-center gap-2 transition-colors active:scale-[0.98]"
                >
                  <span>{primaryCtaText}</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </Link>

                <Link
                  href="#categories"
                  className="h-12 px-6 rounded-xl border border-purple-300/30 bg-[#240046]/50 hover:bg-[#240046]/80 text-white font-medium text-sm inline-flex items-center gap-2 backdrop-blur-xs transition-colors"
                >
                  <span>{isBD ? "সব ক্যাটাগরি" : "Browse Categories"}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Editorial Strip */}
        <div className="relative z-10 border-t border-purple-500/25 bg-[#120220]/55 backdrop-blur-xs">
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm text-purple-100/90">
              <Truck className="w-4 h-4 text-amber-400 shrink-0" strokeWidth={1.5} />
              <span>{shippingNote}</span>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-5">
              {campaignSlides.length > 1 && (
                <div className="flex items-center gap-3">
                  <span className="text-xs font-medium tabular-nums text-purple-200">
                    {String(currentSlide + 1).padStart(2, "0")} / {String(campaignSlides.length).padStart(2, "0")}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {campaignSlides.map((s, idx) => (
                      <button
                        key={s.id || idx}
                        onClick={() => setCurrentSlide(idx)}
                        aria-label={`Slide ${idx + 1}`}
                        className={`h-1 rounded-full transition-all duration-300 cursor-pointer ${
                          idx === currentSlide ? "w-6 bg-amber-400" : "w-2 bg-purple-300/35 hover:bg-purple-200/60"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={prevSlide}
                      aria-label="Previous slide"
                      className="w-8 h-8 rounded-lg border border-purple-400/25 bg-[#240046]/60 hover:bg-[#240046] text-purple-100 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                    <button
                      onClick={nextSlide}
                      aria-label="Next slide"
                      className="w-8 h-8 rounded-lg border border-purple-400/25 bg-[#240046]/60 hover:bg-[#240046] text-purple-100 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              )}

              <a
                href="#categories"
                className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-amber-300 hover:text-amber-200 transition-colors"
              >
                <span>{isBD ? "নিচে দেখুন" : "Explore"}</span>
                <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.5} />
              </a>
            </div>
          </div>
        </div>
      </section>
    );
  };

  const renderCategoriesSection = () => {
    if (!categories || categories.length === 0) return null;
    return (
      <section key="categories" id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-purple-700 dark:text-amber-400">
              {isBD ? "কালেকশনসমূহ" : "Curated Departments"}
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-normal tracking-tight text-slate-900 dark:text-white mt-1">
              {isBD ? "ক্যাটাগরি অনুযায়ী কেনাকাটা করুন" : "Shop by Category"}
            </h2>
            <p className="text-sm text-slate-600 dark:text-purple-200/75 mt-1.5 max-w-xl">
              {isBD
                ? "শিশুদের প্রতিটি বয়সের প্রয়োজন অনুযায়ী সাজানো কালেকশন"
                : "Thoughtfully organized essentials for every stage of early childhood."}
            </p>
          </div>
          <Link
            href="/category"
            className="text-sm font-medium text-purple-800 dark:text-amber-300 hover:text-amber-600 dark:hover:text-amber-200 inline-flex items-center gap-1.5 transition-colors shrink-0"
          >
            <span>{isBD ? "সব ক্যাটাগরি দেখুন" : "View all categories"}</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>

        <div
          className={`grid gap-4 sm:gap-5 ${
            categories.length === 1
              ? "grid-cols-1 sm:grid-cols-2 max-w-xl"
              : categories.length === 2
              ? "grid-cols-2 max-w-2xl"
              : categories.length === 3
              ? "grid-cols-1 sm:grid-cols-3"
              : categories.length === 4
              ? "grid-cols-2 lg:grid-cols-4"
              : "grid-cols-2 md:grid-cols-3 lg:grid-cols-5"
          }`}
        >
          {categories.map((cat) => {
            const count = categoryCounts[cat.slug.toLowerCase()] || 0;
            const catTitle = isBD && cat.nameBn ? cat.nameBn : cat.name;
            return (
              <Link
                key={cat.id || cat.slug}
                href={`/category/${cat.slug}`}
                className="group bg-white dark:bg-[#1A032F] rounded-2xl border border-purple-200/80 dark:border-purple-500/20 hover:border-amber-500/60 dark:hover:border-amber-400/50 overflow-hidden transition-colors duration-200 flex flex-col"
              >
                <div className="relative aspect-[4/3] bg-purple-50 dark:bg-[#140224] overflow-hidden">
                  {cat.image ? (
                    <StoreImage
                      src={cat.image}
                      alt={catTitle}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                      className="object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-purple-400 text-xs">
                      {catTitle}
                    </div>
                  )}
                </div>

                <div className="p-4 flex items-end justify-between gap-2 flex-1">
                  <div className="min-w-0">
                    <h3 className="text-sm font-medium text-slate-900 dark:text-purple-50 group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors line-clamp-2 leading-snug">
                      {catTitle}
                    </h3>
                    {count > 0 && (
                      <p className="text-xs text-slate-500 dark:text-purple-300/70 mt-1 tabular-nums">
                        {isBD ? `${count}টি পণ্য` : `${count} ${count === 1 ? "item" : "items"}`}
                      </p>
                    )}
                  </div>
                  <ArrowUpRight
                    className="w-4 h-4 text-purple-400 group-hover:text-amber-600 dark:group-hover:text-amber-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-[transform,color] shrink-0"
                    strokeWidth={1.5}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    );
  };

  const renderTrustSection = () => {
    if (themeConfig.trustBar?.enabled === false) return null;
    const pillars = themeConfig.trustBar?.pillars || DEFAULT_THEME_CONFIG.trustBar.pillars;
    return (
      <section key="trust" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        <div className="rounded-2xl bg-white dark:bg-[#1A032F] border border-purple-200/80 dark:border-purple-500/20 p-6 sm:p-8 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {pillars.map((pillar) => {
            const IconComp = ICON_MAP[pillar.icon] || ShieldCheck;
            return (
              <div key={pillar.id} className="flex flex-col items-start gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-[#240046] border border-purple-200/80 dark:border-purple-500/25 flex items-center justify-center text-amber-600 dark:text-amber-400">
                  <IconComp className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-slate-900 dark:text-white">
                    {pillar.title}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-purple-200/75 mt-1 leading-relaxed">
                    {pillar.subtitle}
                  </p>
                </div>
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
      <section key="promo" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {cards.map((card, idx) => (
            <Link
              key={idx}
              href={card.link || "/#catalogue"}
              className="group rounded-2xl p-6 sm:p-8 bg-white dark:bg-[#1A032F] border border-purple-200/80 dark:border-purple-500/25 hover:border-amber-500/60 dark:hover:border-amber-400/50 flex items-center justify-between gap-6 transition-colors"
            >
              <div className="space-y-2.5 flex-1 min-w-0">
                <span className="text-xs font-medium text-amber-600 dark:text-amber-300">
                  {card.badge}
                </span>
                <h3 className="font-display text-xl sm:text-2xl font-normal text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors">
                  {card.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/75 line-clamp-2 leading-relaxed">
                  {card.subtitle}
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-purple-800 dark:text-amber-300 pt-1">
                  <span>{card.btnText}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" strokeWidth={1.5} />
                </span>
              </div>
              {card.img && (
                <StoreImage
                  src={card.img}
                  alt={card.title}
                  width={120}
                  height={120}
                  sizes="120px"
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl object-cover border border-purple-200/70 dark:border-purple-500/25 shrink-0"
                />
              )}
            </Link>
          ))}
        </div>
      </section>
    );
  };

  const renderCatalogSection = () => {
    const catalogTitle = isBD
      ? themeConfig.productCatalog.sectionTitle || t.catalog.title
      : t.catalog.title;
    const catalogSubtitle = isBD
      ? themeConfig.productCatalog.sectionSubtitle || t.catalog.subtitle
      : t.catalog.subtitle;

    return (
      <section key="catalog" id="catalogue" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        {/* Section Header + Search & Sort */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-purple-200/80 dark:border-purple-800/50">
          <div>
            <p className="text-xs font-medium text-purple-700 dark:text-amber-400">
              {isBD ? "সম্পূর্ণ ক্যাটালগ" : "The Collection"}
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-normal tracking-tight text-slate-900 dark:text-white mt-1">
              {catalogTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-purple-200/75 mt-1.5 max-w-xl">
              {catalogSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                placeholder={isBD ? "পণ্য খুঁজুন" : "Search products"}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-10 pl-9 pr-8 rounded-xl bg-white dark:bg-[#1A032F] border border-purple-200 dark:border-purple-500/25 text-sm text-slate-900 dark:text-white placeholder-purple-400/70 dark:placeholder-purple-300/50 focus:outline-none focus:border-amber-500 dark:focus:border-amber-400 transition-colors"
              />
              <Search
                className="w-4 h-4 text-purple-400 dark:text-purple-300/70 absolute left-3 top-3 pointer-events-none"
                strokeWidth={1.5}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-3 text-purple-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                  title="Clear search"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              )}
            </div>

            <div className="h-10 flex items-center gap-2 bg-white dark:bg-[#1A032F] border border-purple-200 dark:border-purple-500/25 rounded-xl px-3 text-xs">
              <ArrowUpDown className="w-3.5 h-3.5 text-amber-500" strokeWidth={1.5} />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent text-xs font-medium text-slate-900 dark:text-white focus:outline-none cursor-pointer"
              >
                <option value="featured" className="bg-white dark:bg-[#1A032F]">{t.category.sortFeatured}</option>
                <option value="newest" className="bg-white dark:bg-[#1A032F]">{isBD ? "সর্বশেষ পণ্য" : "Newest First"}</option>
                <option value="price-asc" className="bg-white dark:bg-[#1A032F]">{t.category.sortLowHigh}</option>
                <option value="price-desc" className="bg-white dark:bg-[#1A032F]">{t.category.sortHighLow}</option>
                <option value="rating" className="bg-white dark:bg-[#1A032F]">{isBD ? "সেরা রেটিং" : "Top Rated"}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs + Stock Toggle */}
        <div className="py-5 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none flex-1">
            <button
              onClick={() => {
                setSelectedCategory("all");
                setShowAllProducts(false);
              }}
              className={`h-9 px-4 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === "all"
                  ? "bg-amber-400 text-slate-950 font-semibold"
                  : "bg-white dark:bg-[#1A032F] border border-purple-200 dark:border-purple-500/25 text-purple-900 dark:text-purple-200 hover:border-amber-400/60"
              }`}
            >
              {t.catalog.allProducts}
            </button>

            {categories.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`h-9 px-4 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat.slug
                    ? "bg-amber-400 text-slate-950 font-semibold"
                    : "bg-white dark:bg-[#1A032F] border border-purple-200 dark:border-purple-500/25 text-purple-900 dark:text-purple-200 hover:border-amber-400/60"
                }`}
              >
                {isBD && cat.nameBn ? cat.nameBn : cat.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 text-xs text-purple-800 dark:text-purple-300 shrink-0">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="w-3.5 h-3.5 rounded border-purple-300 dark:border-purple-500/40 accent-amber-400"
              />
              <span>{isBD ? "শুধু স্টকে আছে" : "In stock only"}</span>
            </label>
            <span className="tabular-nums text-purple-700/80 dark:text-purple-300/80">
              {filteredProducts.length} {isBD ? "টি পণ্য" : filteredProducts.length === 1 ? "item" : "items"}
            </span>
          </div>
        </div>

        {/* Active Search Banner */}
        {searchQuery.trim() && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-white dark:bg-[#1A032F] border border-purple-200 dark:border-amber-400/35 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-purple-800 dark:text-purple-200">{t.catalog.searchFor}</span>
              <span className="font-semibold text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-400/15 px-2.5 py-1 rounded-md">
                &ldquo;{searchQuery}&rdquo;
              </span>
              <span className="text-purple-700/80 dark:text-purple-300/80 tabular-nums">
                ({filteredProducts.length} {t.catalog.pieces})
              </span>
            </div>
            <button
              onClick={() => setSearchQuery("")}
              className="text-xs font-medium text-amber-600 dark:text-amber-300 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>{t.catalog.clearSearch}</span>
              <X className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          </div>
        )}

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-[#1A032F] rounded-2xl border border-purple-200/80 dark:border-purple-500/20 p-8 space-y-3">
            <p className="text-base font-medium text-slate-900 dark:text-white">{t.catalog.noProducts}</p>
            <p className="text-sm text-purple-700/80 dark:text-purple-300/75">{t.catalog.noProductsDesc}</p>
            <button
              onClick={() => {
                setSelectedCategory("all");
                setSearchQuery("");
                setInStockOnly(false);
              }}
              className="mt-2 h-10 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-semibold transition-colors cursor-pointer"
            >
              {t.catalog.browseAll}
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {displayedProducts.map((p) => {
                let image = "/placeholder-product.svg";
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
                const categoryLabel =
                  categoryNameMap[(p.category || "").toLowerCase()] ||
                  (p.category || "").replace(/-/g, " ");
                const isJustAdded = addedProductId === p.id;

                return (
                  <Link
                    key={p.id}
                    href={`/product/${p.slug}`}
                    className="group bg-white dark:bg-[#1A032F] rounded-2xl border border-purple-200/80 dark:border-purple-500/20 hover:border-amber-500/60 dark:hover:border-amber-400/50 overflow-hidden transition-colors duration-200 flex flex-col"
                  >
                    {/* Studio Image Frame */}
                    <div className="relative aspect-[4/5] bg-purple-50/70 dark:bg-[#140224] overflow-hidden">
                      <StoreImage
                        src={image}
                        alt={p.name}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className="object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                      />

                      {themeConfig.productCatalog?.showDiscountBadge && discountPct > 0 && !isOutOfStock && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#240046]/90 text-amber-300 border border-amber-400/30 text-[11px] font-medium tabular-nums">
                          -{discountPct}%
                        </span>
                      )}

                      {isOutOfStock && (
                        <div className="absolute inset-0 bg-[#120220]/65 backdrop-blur-[1px] flex items-center justify-center">
                          <span className="px-3 py-1.5 rounded-md bg-white/90 text-slate-900 text-xs font-medium">
                            {isBD ? "স্টক শেষ" : "Sold Out"}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Sophisticated Card Body */}
                    <div className="p-4 flex flex-col flex-1">
                      <div className="flex items-center justify-between gap-2 text-xs text-purple-700/75 dark:text-purple-300/75">
                        <span className="truncate capitalize">{categoryLabel}</span>
                        {reviewCount > 0 ? (
                          <span className="inline-flex items-center gap-1 tabular-nums text-slate-700 dark:text-amber-300 shrink-0">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            <span>{ratingAvg.toFixed(1)}</span>
                          </span>
                        ) : themeConfig.productCatalog?.showStockBadge && !isOutOfStock && p.stock <= 10 ? (
                          <span className="text-[11px] text-amber-600 dark:text-amber-300 shrink-0 tabular-nums">
                            {isBD ? `মাত্র ${p.stock}টি` : `${p.stock} left`}
                          </span>
                        ) : null}
                      </div>

                      <h3 className="mt-1.5 text-sm font-medium text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors line-clamp-2 leading-snug">
                        {isBD ? p.name : p.nameBn || p.name}
                      </h3>

                      <div className="mt-auto pt-4 flex items-center justify-between gap-2">
                        <div className="flex items-baseline gap-2 flex-wrap min-w-0 tabular-nums">
                          <span className="text-base font-semibold text-slate-900 dark:text-amber-300 leading-none">
                            {format(p.price)}
                          </span>
                          {p.compareAtPrice && p.compareAtPrice > p.price && (
                            <span className="text-xs text-slate-400 dark:text-purple-400/60 line-through leading-none">
                              {format(p.compareAtPrice)}
                            </span>
                          )}
                        </div>

                        <button
                          onClick={(e) => handleQuickAdd(e, p)}
                          disabled={isOutOfStock}
                          className={`h-9 px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.97] ${
                            isJustAdded
                              ? "bg-emerald-600 text-white"
                              : "bg-purple-100 hover:bg-[#240046] text-[#240046] hover:text-amber-300 dark:bg-amber-400 dark:hover:bg-amber-300 dark:text-slate-950"
                          }`}
                          title={themeConfig.productCatalog?.quickBuyBtnText || t.catalog.quickBuy}
                        >
                          {isJustAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                              <span className="hidden sm:inline">{isBD ? "যুক্ত" : "Added"}</span>
                            </>
                          ) : (
                            <>
                              <ShoppingBag className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                              <span className="hidden sm:inline">
                                {isOutOfStock ? (isBD ? "স্টক নেই" : "Sold Out") : isBD ? "ব্যাগে নিন" : "Add"}
                              </span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {!isFiltering && !showAllProducts && filteredProducts.length > INITIAL_VISIBLE && (
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllProducts(true)}
                  className="h-11 px-7 rounded-xl border border-purple-300 dark:border-purple-500/35 bg-white dark:bg-[#1A032F] hover:border-amber-400 text-slate-900 dark:text-amber-300 text-sm font-medium transition-colors cursor-pointer"
                >
                  {isBD
                    ? `আরও পণ্য দেখুন (মোট ${filteredProducts.length}টি)`
                    : `View all ${filteredProducts.length} products`}
                </button>
              </div>
            )}
          </>
        )}
      </section>
    );
  };

  const hasCategoriesInLayout = layoutSections.some((s) => s.id === "categories" && s.enabled !== false);
  const hasCatalogInLayout = layoutSections.some((s) => s.id === "catalog" && s.enabled !== false);

  return (
    <div className="min-h-screen bg-[#FAF7FD] dark:bg-[#120220] text-slate-900 dark:text-slate-100 pb-24 sm:pb-20 transition-colors duration-200">
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#240046] text-white text-xs font-medium px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 border border-purple-500/35">
          <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Subtle Floating Cart & WhatsApp Utility - Desktop */}
      <div className="hidden sm:flex fixed right-4 bottom-6 z-30 flex-col gap-2.5">
        <button
          onClick={openCartDrawer}
          className="h-11 px-4 rounded-xl bg-[#240046] hover:bg-[#33085A] text-white shadow-lg border border-purple-500/35 flex items-center gap-2 text-xs font-semibold transition-colors cursor-pointer"
          title="Shopping Bag"
        >
          <ShoppingBag className="w-4 h-4 text-amber-300" strokeWidth={1.5} />
          <span className="tabular-nums text-amber-300">{totalCount}</span>
        </button>

        {showWhatsAppFloat && (
          <Link
            href={`https://wa.me/${whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="h-11 w-11 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white shadow-lg flex items-center justify-center transition-colors"
            title={`WhatsApp Support (+${whatsappNumber})`}
            aria-label="WhatsApp Support"
          >
            <MessageCircle className="w-5 h-5" strokeWidth={1.5} />
          </Link>
        )}
      </div>

      {/* Mobile WhatsApp Button */}
      {showWhatsAppFloat && (
        <div className="sm:hidden fixed bottom-20 right-4 z-30">
          <Link
            href={`https://wa.me/${whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-11 h-11 rounded-full bg-[#16A34A] text-white shadow-lg flex items-center justify-center border border-white/20"
            title="WhatsApp Support"
            aria-label="WhatsApp Support"
          >
            <MessageCircle className="w-5 h-5" strokeWidth={1.5} />
          </Link>
        </div>
      )}

      {/* Dynamic Layout Sections in Configured Order */}
      {layoutSections.map((section) => {
        if (section.enabled === false) return null;
        if (section.id === "hero") return renderHeroSection();
        if (section.id === "categories") return renderCategoriesSection();
        if (section.id === "trust") return renderTrustSection();
        if (section.id === "promo") return renderPromoSection();
        if (section.id === "catalog") return renderCatalogSection();
        return null;
      })}

      {/* Ensure Categories and Catalog are always present on the homepage */}
      {!hasCategoriesInLayout && renderCategoriesSection()}
      {!hasCatalogInLayout && renderCatalogSection()}
    </div>
  );
}
