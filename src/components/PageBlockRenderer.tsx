"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { addToCart } from "@/lib/cartStore";
import { useCurrency } from "@/lib/currencyStore";
import { useTranslation } from "@/lib/i18n";
import { DEFAULT_CATEGORIES, StoreCategory } from "@/lib/categoriesStore";
import StoreImage from "@/components/StoreImage";
import type { PageBlock } from "@/lib/pageBuilder";
import {
  ShoppingBag,
  ArrowRight,
  ArrowUpRight,
  Search,
  Star,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  MessageCircle,
  ShieldCheck,
  Truck,
  Clock,
  RefreshCw,
  Headphones,
  X,
  Check,
  ArrowUpDown,
  Play,
  Sparkles,
} from "lucide-react";

const ICON_MAP: Record<string, any> = {
  ShieldCheck,
  Truck,
  Clock,
  RefreshCw,
  Headphones,
  Sparkles,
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

function getEmbedVideoUrl(url?: string): string | null {
  if (!url) return null;
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  return null;
}

function getPaddingClass(paddingY?: string, defaultPad = "py-14 sm:py-16"): string {
  if (paddingY === "none") return "py-0";
  if (paddingY === "sm") return "py-8 sm:py-10";
  if (paddingY === "md") return defaultPad;
  if (paddingY === "lg") return "py-20 sm:py-24";
  return defaultPad;
}

function getBackgroundProps(style?: PageBlock["style"]): {
  className: string;
  inlineStyle?: React.CSSProperties;
} {
  if (!style || style.background === "default") return { className: "" };
  if (style.background === "purple-deep") {
    return { className: "bg-[#120220] text-white" };
  }
  if (style.background === "purple-surface") {
    return { className: "bg-[#1D0332] text-white border-y border-purple-500/20" };
  }
  if (style.background === "light-soft") {
    return { className: "bg-purple-50/80 dark:bg-[#18042B] border-y border-purple-200/60 dark:border-purple-500/20" };
  }
  if (style.background === "custom" && style.customBg) {
    return { className: "", inlineStyle: { backgroundColor: style.customBg } };
  }
  return { className: "" };
}

export interface PageBlockRendererProps {
  block: PageBlock;
  products?: any[];
  categories?: StoreCategory[];
  whatsappNumber?: string;
  advanceDhaka?: number;
  initialSearch?: string;
  isPreview?: boolean;
  onToast?: (msg: string) => void;
}

/* ---------- Individual Block Subcomponents ---------- */

function HeroBlockView({
  block,
  advanceDhaka = 70,
  isPreview,
}: {
  block: PageBlock;
  advanceDhaka?: number;
  isPreview?: boolean;
}) {
  const { formatAdvance } = useCurrency();
  const { t, isBD } = useTranslation();
  const slides: any[] = Array.isArray(block.props?.slides) && block.props.slides.length > 0
    ? block.props.slides
    : [
        {
          id: "fallback",
          badge: "Curated Collection",
          pillTitle: "Premium Baby Essentials",
          mainTitle: "Baby Care &",
          titleItalic: "Essentials",
          titleNumber: "Atelier",
          taglineDesc: "Safe, verified essentials delivered to your doorstep.",
          ctaText: "Shop Collection",
          ctaLink: "/#catalogue",
          secondaryCtaText: "Browse Categories",
          secondaryCtaLink: "#categories",
          prizeImg: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1600&q=85",
        },
      ];

  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    if (currentSlide >= slides.length) setCurrentSlide(0);
  }, [slides.length, currentSlide]);

  useEffect(() => {
    if (block.props?.autoplay === false || slides.length <= 1 || isPreview) return;
    const sec = Number(block.props?.autoplayIntervalSec) || 6;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, sec * 1000);
    return () => clearInterval(timer);
  }, [block.props?.autoplay, block.props?.autoplayIntervalSec, slides.length, isPreview]);

  const activeSlide = slides[currentSlide] || slides[0];
  const heroImageSrc = upgradeUnsplashResolution(activeSlide?.prizeImg);
  const isCompact = block.props?.heightMode === "compact";
  const overlayOpacity = Math.min(95, Math.max(20, Number(block.props?.overlayOpacity ?? 78)));

  const eyebrowText = isBD
    ? activeSlide?.badge || activeSlide?.pillTitle
    : !hasBengaliChars(activeSlide?.pillTitle)
    ? activeSlide?.pillTitle
    : !hasBengaliChars(activeSlide?.badge)
    ? activeSlide?.badge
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

  const secondaryCtaText = activeSlide?.secondaryCtaText || (isBD ? "সব ক্যাটাগরি" : "Browse Categories");
  const secondaryCtaLink = activeSlide?.secondaryCtaLink || "#categories";

  const shippingNote = isBD
    ? activeSlide?.shippingOffer || `ঢাকার ভেতরে ৳${advanceDhaka} অগ্রিম • বাকি ক্যাশ অন ডেলিভারি`
    : !hasBengaliChars(activeSlide?.shippingOffer)
    ? activeSlide?.shippingOffer
    : `Confirm with ${formatAdvance(advanceDhaka)} advance delivery fee • Balance on delivery`;

  return (
    <section
      className={`relative w-full ${
        isCompact
          ? "min-h-[460px] sm:min-h-[540px]"
          : isPreview
          ? "min-h-[540px]"
          : "min-h-[84svh] lg:min-h-[calc(100svh-98px)]"
      } flex flex-col justify-between overflow-hidden bg-[#120220] text-white`}
    >
      <div className="absolute inset-0">
        <StoreImage
          key={heroImageSrc}
          src={heroImageSrc}
          alt={activeSlide?.prizeLabel || activeSlide?.mainTitle || "RayyanCart Hero"}
          fill
          priority={!isPreview}
          sizes="100vw"
          className="object-cover object-center transition-opacity duration-700"
        />
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(90deg, rgba(18,2,32,${overlayOpacity / 100}) 0%, rgba(36,0,70,${
              Math.max(0.25, overlayOpacity / 115)
            }) 55%, rgba(18,2,32,0.28) 100%)`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#120220]/90 via-transparent to-[#120220]/40" />
      </div>

      <div className="relative z-10 flex-1 flex items-center">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="max-w-2xl space-y-5">
            {eyebrowText && (
              <div className="flex items-center gap-3">
                <span className="w-6 h-px bg-amber-400" />
                <span className="text-xs sm:text-sm font-medium text-amber-300 tracking-wide">
                  {eyebrowText}
                </span>
              </div>
            )}

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[4rem] font-normal tracking-[-0.02em] leading-[1.06] text-white">
              {headlinePrefix}{" "}
              {headlineEmphasis && <span className="text-amber-300">{headlineEmphasis}</span>}{" "}
              {headlineSuffix}
            </h1>

            {subtitleText && (
              <p className="text-base sm:text-lg text-purple-100/90 max-w-xl leading-relaxed font-normal">
                {subtitleText}
              </p>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <Link
                href={activeSlide?.ctaLink || "#catalogue"}
                onClick={(e) => isPreview && e.preventDefault()}
                className="h-12 px-7 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm inline-flex items-center gap-2 transition-colors"
              >
                <span>{primaryCtaText}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </Link>

              {secondaryCtaText && (
                <Link
                  href={secondaryCtaLink}
                  onClick={(e) => isPreview && e.preventDefault()}
                  className="h-12 px-6 rounded-xl border border-purple-300/30 bg-[#240046]/50 hover:bg-[#240046]/80 text-white font-medium text-sm inline-flex items-center gap-2 backdrop-blur-xs transition-colors"
                >
                  <span>{secondaryCtaText}</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 border-t border-purple-500/25 bg-[#120220]/55 backdrop-blur-xs">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-purple-100/90">
            <Truck className="w-4 h-4 text-amber-400 shrink-0" strokeWidth={1.5} />
            <span>{shippingNote}</span>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-5">
            {slides.length > 1 && (
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium tabular-nums text-purple-200">
                  {String(currentSlide + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
                </span>
                <div className="flex items-center gap-1.5">
                  {slides.map((s: any, idx: number) => (
                    <button
                      key={s.id || idx}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentSlide(idx);
                      }}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-1 rounded-full transition-all duration-300 cursor-pointer ${
                        idx === currentSlide ? "w-6 bg-amber-400" : "w-2 bg-purple-300/35 hover:bg-purple-200/60"
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
                    }}
                    aria-label="Previous slide"
                    className="w-8 h-8 rounded-lg border border-purple-400/25 bg-[#240046]/60 hover:bg-[#240046] text-purple-100 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentSlide((prev) => (prev + 1) % slides.length);
                    }}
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
              onClick={(e) => isPreview && e.preventDefault()}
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
}

function CategoriesBlockView({
  block,
  categories,
  products,
  isPreview,
}: {
  block: PageBlock;
  categories: StoreCategory[];
  products: any[];
  isPreview?: boolean;
}) {
  const { isBD } = useTranslation();

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of products) {
      if (p.status === "DRAFT" || p.status === "ARCHIVED") continue;
      const key = (p.category || "").toLowerCase();
      map[key] = (map[key] || 0) + 1;
    }
    return map;
  }, [products]);

  if (!categories || categories.length === 0) return null;

  const eyebrow = isBD ? block.props?.eyebrowBn || block.props?.eyebrow : block.props?.eyebrow;
  const title = isBD ? block.props?.titleBn || block.props?.title : block.props?.title;
  const subtitle = isBD ? block.props?.subtitleBn || block.props?.subtitle : block.props?.subtitle;
  const cols = Number(block.props?.columns) || 5;
  const gridColsClass =
    cols === 3
      ? "grid-cols-1 sm:grid-cols-3"
      : cols === 4
      ? "grid-cols-2 lg:grid-cols-4"
      : categories.length === 1
      ? "grid-cols-1 sm:grid-cols-2 max-w-xl"
      : categories.length === 2
      ? "grid-cols-2 max-w-2xl"
      : categories.length === 3
      ? "grid-cols-1 sm:grid-cols-3"
      : categories.length === 4
      ? "grid-cols-2 lg:grid-cols-4"
      : "grid-cols-2 md:grid-cols-3 lg:grid-cols-5";

  const bg = getBackgroundProps(block.style);
  const pad = getPaddingClass(block.style?.paddingY, "py-14 sm:py-16");

  return (
    <section id="categories" className={`${bg.className} ${pad}`} style={bg.inlineStyle}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            {eyebrow && (
              <p className="text-xs font-medium text-purple-700 dark:text-amber-400">{eyebrow}</p>
            )}
            {title && (
              <h2 className="font-display text-2xl sm:text-4xl font-normal tracking-tight text-slate-900 dark:text-white mt-1">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-sm text-slate-600 dark:text-purple-200/75 mt-1.5 max-w-xl">
                {subtitle}
              </p>
            )}
          </div>
          {block.props?.showViewAll !== false && (
            <Link
              href="/category"
              onClick={(e) => isPreview && e.preventDefault()}
              className="text-sm font-medium text-purple-800 dark:text-amber-300 hover:text-amber-600 dark:hover:text-amber-200 inline-flex items-center gap-1.5 transition-colors shrink-0"
            >
              <span>{isBD ? "সব ক্যাটাগরি দেখুন" : "View all categories"}</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          )}
        </div>

        <div className={`grid gap-4 sm:gap-5 ${gridColsClass}`}>
          {categories.map((cat) => {
            const count = categoryCounts[cat.slug.toLowerCase()] || 0;
            const catTitle = isBD && cat.nameBn ? cat.nameBn : cat.name;
            return (
              <Link
                key={cat.id || cat.slug}
                href={`/category/${cat.slug}`}
                onClick={(e) => isPreview && e.preventDefault()}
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
                    {block.props?.showCounts !== false && count > 0 && (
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
      </div>
    </section>
  );
}

function CatalogBlockView({
  block,
  products,
  categories,
  initialSearch = "",
  isPreview,
  onToast,
}: {
  block: PageBlock;
  products: any[];
  categories: StoreCategory[];
  initialSearch?: string;
  isPreview?: boolean;
  onToast?: (msg: string) => void;
}) {
  const { format } = useCurrency();
  const { t, isBD } = useTranslation();

  const [selectedCategory, setSelectedCategory] = useState<string>(block.props?.defaultCategory || "all");
  const [searchQuery, setSearchQuery] = useState(initialSearch || "");
  const [sortBy, setSortBy] = useState<"featured" | "newest" | "price-asc" | "price-desc" | "rating">("featured");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [addedProductId, setAddedProductId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedCategory(block.props?.defaultCategory || "all");
  }, [block.props?.defaultCategory]);

  useEffect(() => {
    if (initialSearch) {
      setSearchQuery(initialSearch);
      setSelectedCategory("all");
      setShowAllProducts(true);
    }
  }, [initialSearch]);

  const categoryNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of categories) {
      map[c.slug.toLowerCase()] = isBD && c.nameBn ? c.nameBn : c.name;
    }
    return map;
  }, [categories, isBD]);

  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => {
      if (p.status === "DRAFT" || p.status === "ARCHIVED") return false;
      if (block.props?.featuredOnly && !p.isFeatured) return false;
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
  }, [products, selectedCategory, searchQuery, sortBy, inStockOnly, block.props?.featuredOnly]);

  const initialVisible = Math.max(4, Number(block.props?.initialVisible) || 16);
  const isFiltering = selectedCategory !== (block.props?.defaultCategory || "all") || Boolean(searchQuery.trim()) || inStockOnly;
  const displayedProducts =
    showAllProducts || isFiltering ? filteredProducts : filteredProducts.slice(0, initialVisible);

  const handleQuickAdd = (e: React.MouseEvent, product: any) => {
    e.preventDefault();
    e.stopPropagation();
    if (isPreview || (Number(product.stock) || 0) <= 0) return;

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
    onToast?.(isBD ? `${product.name} ব্যাগে যোগ করা হয়েছে` : `${product.name} added to your bag`);
  };

  const eyebrow = isBD ? block.props?.eyebrowBn || block.props?.eyebrow : block.props?.eyebrow;
  const title = isBD ? block.props?.titleBn || block.props?.title || t.catalog.title : block.props?.title || t.catalog.title;
  const subtitle = isBD ? block.props?.subtitleBn || block.props?.subtitle || t.catalog.subtitle : block.props?.subtitle || t.catalog.subtitle;
  const cols = Number(block.props?.columns) || 4;
  const gridColsClass =
    cols === 2
      ? "grid-cols-2"
      : cols === 3
      ? "grid-cols-2 lg:grid-cols-3"
      : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4";

  const bg = getBackgroundProps(block.style);
  const pad = getPaddingClass(block.style?.paddingY, "py-14 sm:py-16");

  return (
    <section id="catalogue" className={`${bg.className} ${pad}`} style={bg.inlineStyle}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-purple-200/80 dark:border-purple-800/50">
          <div>
            {eyebrow && (
              <p className="text-xs font-medium text-purple-700 dark:text-amber-400">{eyebrow}</p>
            )}
            <h2 className="font-display text-2xl sm:text-4xl font-normal tracking-tight text-slate-900 dark:text-white mt-1">
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm text-slate-600 dark:text-purple-200/75 mt-1.5 max-w-xl">{subtitle}</p>
            )}
          </div>

          {(block.props?.showSearch !== false || block.props?.showSort !== false) && (
            <div className="flex flex-wrap items-center gap-2.5">
              {block.props?.showSearch !== false && (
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
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-3 text-purple-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                      title="Clear search"
                    >
                      <X className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  )}
                </div>
              )}

              {block.props?.showSort !== false && (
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
              )}
            </div>
          )}
        </div>

        {(block.props?.showCategoryTabs !== false || block.props?.showStockFilter !== false) && (
          <div className="py-5 flex items-center justify-between gap-4 flex-wrap">
            {block.props?.showCategoryTabs !== false && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none flex-1">
                <button
                  type="button"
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
                    type="button"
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
            )}

            <div className="flex items-center gap-4 text-xs text-purple-800 dark:text-purple-300 shrink-0">
              {block.props?.showStockFilter !== false && (
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-purple-300 dark:border-purple-500/40 accent-amber-400"
                  />
                  <span>{isBD ? "শুধু স্টকে আছে" : "In stock only"}</span>
                </label>
              )}
              <span className="tabular-nums text-purple-700/80 dark:text-purple-300/80">
                {filteredProducts.length} {isBD ? "টি পণ্য" : filteredProducts.length === 1 ? "item" : "items"}
              </span>
            </div>
          </div>
        )}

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
              type="button"
              onClick={() => setSearchQuery("")}
              className="text-xs font-medium text-amber-600 dark:text-amber-300 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>{t.catalog.clearSearch}</span>
              <X className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          </div>
        )}

        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-[#1A032F] rounded-2xl border border-purple-200/80 dark:border-purple-500/20 p-8 space-y-3">
            <p className="text-base font-medium text-slate-900 dark:text-white">{t.catalog.noProducts}</p>
            <p className="text-sm text-purple-700/80 dark:text-purple-300/75">{t.catalog.noProductsDesc}</p>
            <button
              type="button"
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
            <div className={`grid gap-4 sm:gap-6 ${gridColsClass}`}>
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
                    onClick={(e) => isPreview && e.preventDefault()}
                    className="group bg-white dark:bg-[#1A032F] rounded-2xl border border-purple-200/80 dark:border-purple-500/20 hover:border-amber-500/60 dark:hover:border-amber-400/50 overflow-hidden transition-colors duration-200 flex flex-col"
                  >
                    <div className="relative aspect-[4/5] bg-purple-50/70 dark:bg-[#140224] overflow-hidden">
                      <StoreImage
                        src={image}
                        alt={p.name}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className="object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                      />

                      {block.props?.showDiscountBadge !== false && discountPct > 0 && !isOutOfStock && (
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

                    <div className="p-4 flex flex-col flex-1">
                      <div className="flex items-center justify-between gap-2 text-xs text-purple-700/75 dark:text-purple-300/75">
                        <span className="truncate capitalize">{categoryLabel}</span>
                        {reviewCount > 0 ? (
                          <span className="inline-flex items-center gap-1 tabular-nums text-slate-700 dark:text-amber-300 shrink-0">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            <span>{ratingAvg.toFixed(1)}</span>
                          </span>
                        ) : block.props?.showStockBadge !== false && !isOutOfStock && p.stock <= 10 ? (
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
                          type="button"
                          onClick={(e) => handleQuickAdd(e, p)}
                          disabled={isOutOfStock}
                          className={`h-9 px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.97] ${
                            isJustAdded
                              ? "bg-emerald-600 text-white"
                              : "bg-purple-100 hover:bg-[#240046] text-[#240046] hover:text-amber-300 dark:bg-amber-400 dark:hover:bg-amber-300 dark:text-slate-950"
                          }`}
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

            {!isFiltering && !showAllProducts && filteredProducts.length > initialVisible && (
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
      </div>
    </section>
  );
}

function FaqBlockView({ block }: { block: PageBlock }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const items: Array<{ question: string; answer: string }> = Array.isArray(block.props?.items)
    ? block.props.items
    : [];
  const bg = getBackgroundProps(block.style);
  const pad = getPaddingClass(block.style?.paddingY, "py-14 sm:py-16");

  return (
    <section className={`${bg.className} ${pad}`} style={bg.inlineStyle}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          {block.props?.eyebrow && (
            <p className="text-xs font-medium text-purple-700 dark:text-amber-400">{block.props.eyebrow}</p>
          )}
          {block.props?.heading && (
            <h2 className="font-display text-2xl sm:text-4xl font-normal text-slate-900 dark:text-white mt-1">
              {block.props.heading}
            </h2>
          )}
        </div>

        <div className="space-y-3">
          {items.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-white dark:bg-[#1A032F] border border-purple-200/80 dark:border-purple-500/20 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 text-sm font-medium text-slate-900 dark:text-white hover:text-amber-600 dark:hover:text-amber-300 transition-colors cursor-pointer"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-amber-500 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    strokeWidth={1.5}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-slate-600 dark:text-purple-200/80 leading-relaxed border-t border-purple-100 dark:border-purple-500/15 pt-3">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function CountdownBlockView({ block, isPreview }: { block: PageBlock; isPreview?: boolean }) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  useEffect(() => {
    const compute = () => {
      const target = new Date(block.props?.targetDate || "2026-12-31T23:59:59").getTime();
      const diff = Math.max(0, target - Date.now());
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        mins: Math.floor((diff / (1000 * 60)) % 60),
        secs: Math.floor((diff / 1000) % 60),
      });
    };
    compute();
    const timer = setInterval(compute, 1000);
    return () => clearInterval(timer);
  }, [block.props?.targetDate]);

  const bg = getBackgroundProps(block.style);
  const pad = getPaddingClass(block.style?.paddingY, "py-10 sm:py-12");

  return (
    <section className={`${bg.className} ${pad}`} style={bg.inlineStyle}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-gradient-to-r from-[#240046] via-[#3B0764] to-[#1A032F] border border-purple-500/35 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 text-white">
          <div className="space-y-2 max-w-xl">
            {block.props?.badge && (
              <span className="inline-block text-xs font-medium text-amber-300">
                {block.props.badge}
              </span>
            )}
            <h3 className="font-display text-2xl sm:text-3xl font-normal text-white">
              {block.props?.heading}
            </h3>
            {block.props?.subtitle && (
              <p className="text-sm text-purple-200/85 leading-relaxed">{block.props.subtitle}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2.5 tabular-nums">
              {[
                { label: "Days", val: timeLeft.days },
                { label: "Hrs", val: timeLeft.hours },
                { label: "Min", val: timeLeft.mins },
                { label: "Sec", val: timeLeft.secs },
              ].map((u) => (
                <div
                  key={u.label}
                  className="w-14 py-2.5 rounded-xl bg-[#120220]/80 border border-purple-500/30 text-center"
                >
                  <div className="text-lg font-semibold text-amber-300 leading-none">
                    {String(u.val).padStart(2, "0")}
                  </div>
                  <div className="text-[10px] text-purple-200/75 mt-1">{u.label}</div>
                </div>
              ))}
            </div>

            {block.props?.ctaText && (
              <Link
                href={block.props?.ctaLink || "/#catalogue"}
                onClick={(e) => isPreview && e.preventDefault()}
                className="h-11 px-6 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs inline-flex items-center gap-2 transition-colors"
              >
                <span>{block.props.ctaText}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Main Block Dispatcher ---------- */

export default function PageBlockRenderer({
  block,
  products = [],
  categories = DEFAULT_CATEGORIES,
  whatsappNumber = "8801570243305",
  advanceDhaka = 70,
  initialSearch = "",
  isPreview = false,
  onToast,
}: PageBlockRendererProps) {
  if (!block.visible && !isPreview) return null;

  const bg = getBackgroundProps(block.style);
  const pad = getPaddingClass(block.style?.paddingY);

  switch (block.type) {
    case "hero":
      return <HeroBlockView block={block} advanceDhaka={advanceDhaka} isPreview={isPreview} />;

    case "categories":
      return (
        <CategoriesBlockView
          block={block}
          categories={categories}
          products={products}
          isPreview={isPreview}
        />
      );

    case "catalog":
      return (
        <CatalogBlockView
          block={block}
          products={products}
          categories={categories}
          initialSearch={initialSearch}
          isPreview={isPreview}
          onToast={onToast}
        />
      );

    case "trust": {
      const pillars: any[] = Array.isArray(block.props?.pillars) ? block.props.pillars : [];
      const cols = Number(block.props?.columns) === 2 ? "lg:grid-cols-2" : "lg:grid-cols-4";
      return (
        <section className={`${bg.className} ${pad}`} style={bg.inlineStyle}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div
              className={`rounded-2xl bg-white dark:bg-[#1A032F] border border-purple-200/80 dark:border-purple-500/20 p-6 sm:p-8 grid grid-cols-2 ${cols} gap-6 sm:gap-8`}
            >
              {pillars.map((pillar, idx) => {
                const IconComp = ICON_MAP[pillar.icon] || ShieldCheck;
                return (
                  <div key={pillar.id || idx} className="flex flex-col items-start gap-2.5">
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
          </div>
        </section>
      );
    }

    case "promo": {
      const cards: any[] = Array.isArray(block.props?.cards) ? block.props.cards : [];
      return (
        <section className={`${bg.className} ${pad}`} style={bg.inlineStyle}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {cards.map((card, idx) => (
                <Link
                  key={idx}
                  href={card.link || "/#catalogue"}
                  onClick={(e) => isPreview && e.preventDefault()}
                  className="group rounded-2xl p-6 sm:p-8 bg-white dark:bg-[#1A032F] border border-purple-200/80 dark:border-purple-500/25 hover:border-amber-500/60 dark:hover:border-amber-400/50 flex items-center justify-between gap-6 transition-colors"
                >
                  <div className="space-y-2.5 flex-1 min-w-0">
                    {card.badge && (
                      <span className="text-xs font-medium text-amber-600 dark:text-amber-300">
                        {card.badge}
                      </span>
                    )}
                    <h3 className="font-display text-xl sm:text-2xl font-normal text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors">
                      {card.title}
                    </h3>
                    {card.subtitle && (
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/75 line-clamp-2 leading-relaxed">
                        {card.subtitle}
                      </p>
                    )}
                    {card.btnText && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-purple-800 dark:text-amber-300 pt-1">
                        <span>{card.btnText}</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" strokeWidth={1.5} />
                      </span>
                    )}
                  </div>
                  {card.img && (
                    <StoreImage
                      src={card.img}
                      alt={card.title || "Promo"}
                      width={120}
                      height={120}
                      sizes="120px"
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl object-cover border border-purple-200/70 dark:border-purple-500/25 shrink-0"
                    />
                  )}
                </Link>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case "rich-text": {
      const isCenter = block.props?.align === "center";
      return (
        <section className={`${bg.className} ${pad}`} style={bg.inlineStyle}>
          <div className={`max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 ${isCenter ? "text-center" : "text-left"}`}>
            <div className="rounded-2xl bg-white dark:bg-[#1A032F] border border-purple-200/80 dark:border-purple-500/25 p-6 sm:p-10 space-y-4">
              {block.props?.badge && (
                <span className="inline-block text-xs font-medium text-amber-600 dark:text-amber-300">
                  {block.props.badge}
                </span>
              )}
              {block.props?.heading && (
                <h2 className="font-display text-2xl sm:text-4xl font-normal text-slate-900 dark:text-white leading-tight">
                  {block.props.heading}
                </h2>
              )}
              {block.props?.body && (
                <div className="text-sm sm:text-base text-slate-600 dark:text-purple-200/85 leading-relaxed whitespace-pre-line">
                  {block.props.body}
                </div>
              )}
              {block.props?.ctaText && (
                <div className="pt-2">
                  <Link
                    href={block.props?.ctaLink || "/"}
                    onClick={(e) => isPreview && e.preventDefault()}
                    className="h-11 px-6 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs inline-flex items-center gap-2 transition-colors"
                  >
                    <span>{block.props.ctaText}</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      );
    }

    case "image-text": {
      const imgLeft = block.props?.imagePosition === "left";
      const bullets: string[] = Array.isArray(block.props?.bullets) ? block.props.bullets : [];
      return (
        <section className={`${bg.className} ${pad}`} style={bg.inlineStyle}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl bg-white dark:bg-[#1A032F] border border-purple-200/80 dark:border-purple-500/20 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className={`lg:col-span-6 relative aspect-[4/3] bg-purple-50 dark:bg-[#140224] ${imgLeft ? "lg:order-1" : "lg:order-2"}`}>
                <StoreImage
                  src={block.props?.imageUrl || "/placeholder-product.svg"}
                  alt={block.props?.heading || "Feature image"}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>

              <div className={`lg:col-span-6 p-6 sm:p-10 lg:p-12 space-y-5 ${imgLeft ? "lg:order-2" : "lg:order-1"}`}>
                {block.props?.eyebrow && (
                  <p className="text-xs font-medium text-amber-600 dark:text-amber-300">
                    {block.props.eyebrow}
                  </p>
                )}
                {block.props?.heading && (
                  <h2 className="font-display text-2xl sm:text-4xl font-normal text-slate-900 dark:text-white leading-tight">
                    {block.props.heading}
                  </h2>
                )}
                {block.props?.body && (
                  <p className="text-sm sm:text-base text-slate-600 dark:text-purple-200/80 leading-relaxed">
                    {block.props.body}
                  </p>
                )}
                {bullets.length > 0 && (
                  <ul className="space-y-2.5 pt-1">
                    {bullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-purple-100">
                        <Check className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" strokeWidth={2} />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {block.props?.ctaText && (
                  <div className="pt-2">
                    <Link
                      href={block.props?.ctaLink || "/#catalogue"}
                      onClick={(e) => isPreview && e.preventDefault()}
                      className="h-11 px-6 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs inline-flex items-center gap-2 transition-colors"
                    >
                      <span>{block.props.ctaText}</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      );
    }

    case "video": {
      const embedUrl = getEmbedVideoUrl(block.props?.videoUrl);
      const isDirectVideo =
        block.props?.videoUrl && /\.(mp4|webm|mov)(\?|$)/i.test(block.props.videoUrl);
      return (
        <section className={`${bg.className} ${pad}`} style={bg.inlineStyle}>
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            {(block.props?.heading || block.props?.eyebrow) && (
              <div className="text-center space-y-2">
                {block.props?.eyebrow && (
                  <p className="text-xs font-medium text-purple-700 dark:text-amber-400">{block.props.eyebrow}</p>
                )}
                {block.props?.heading && (
                  <h2 className="font-display text-2xl sm:text-4xl font-normal text-slate-900 dark:text-white">
                    {block.props.heading}
                  </h2>
                )}
                {block.props?.subtitle && (
                  <p className="text-sm text-slate-600 dark:text-purple-200/75 max-w-xl mx-auto">
                    {block.props.subtitle}
                  </p>
                )}
              </div>
            )}

            <div className="relative aspect-video rounded-2xl overflow-hidden bg-[#140224] border border-purple-500/30">
              {embedUrl ? (
                <iframe
                  src={embedUrl}
                  title={block.props?.heading || "Video showcase"}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : isDirectVideo ? (
                <video
                  src={block.props.videoUrl}
                  poster={block.props?.posterUrl || undefined}
                  controls
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="relative w-full h-full flex items-center justify-center">
                  {block.props?.posterUrl && (
                    <StoreImage
                      src={block.props.posterUrl}
                      alt={block.props?.caption || "Video poster"}
                      fill
                      sizes="100vw"
                      className="object-cover opacity-50"
                    />
                  )}
                  <div className="relative z-10 flex flex-col items-center gap-3 text-center px-4">
                    <div className="w-14 h-14 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center">
                      <Play className="w-6 h-6 ml-0.5" fill="currentColor" />
                    </div>
                    <p className="text-xs text-purple-100">
                      {block.props?.caption || "Add a YouTube, Vimeo, or MP4 video URL in the inspector"}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      );
    }

    case "testimonials": {
      const items: Array<{ quote: string; author: string; location?: string; rating?: number }> =
        Array.isArray(block.props?.items) ? block.props.items : [];
      return (
        <section className={`${bg.className} ${pad}`} style={bg.inlineStyle}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              {block.props?.eyebrow && (
                <p className="text-xs font-medium text-purple-700 dark:text-amber-400">{block.props.eyebrow}</p>
              )}
              {block.props?.heading && (
                <h2 className="font-display text-2xl sm:text-4xl font-normal text-slate-900 dark:text-white mt-1">
                  {block.props.heading}
                </h2>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-white dark:bg-[#1A032F] border border-purple-200/80 dark:border-purple-500/20 p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-1 text-amber-400">
                      {Array.from({ length: Math.min(5, Math.max(1, Number(item.rating) || 5)) }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                    <p className="text-sm text-slate-700 dark:text-purple-100/90 leading-relaxed">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>

                  <div className="pt-3 border-t border-purple-100 dark:border-purple-500/15">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">{item.author}</p>
                    {item.location && (
                      <p className="text-[11px] text-purple-600/80 dark:text-purple-300/75 mt-0.5">
                        {item.location}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case "faq":
      return <FaqBlockView block={block} />;

    case "countdown":
      return <CountdownBlockView block={block} isPreview={isPreview} />;

    case "cta-banner":
      return (
        <section className={`${bg.className} ${pad}`} style={bg.inlineStyle}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl bg-[#240046] border border-purple-500/35 p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 text-white">
              <div className="space-y-2 max-w-2xl">
                {block.props?.badge && (
                  <span className="text-xs font-medium text-amber-300">{block.props.badge}</span>
                )}
                {block.props?.heading && (
                  <h2 className="font-display text-2xl sm:text-3xl font-normal text-white">
                    {block.props.heading}
                  </h2>
                )}
                {block.props?.subtitle && (
                  <p className="text-sm text-purple-200/85 leading-relaxed">{block.props.subtitle}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {block.props?.primaryText && (
                  <Link
                    href={block.props?.primaryLink || "/#catalogue"}
                    onClick={(e) => isPreview && e.preventDefault()}
                    className="h-11 px-6 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs inline-flex items-center gap-2 transition-colors"
                  >
                    <span>{block.props.primaryText}</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </Link>
                )}
                {block.props?.showWhatsApp !== false && (
                  <a
                    href={`https://wa.me/${whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => isPreview && e.preventDefault()}
                    className="h-11 px-5 rounded-xl border border-purple-400/35 bg-white/10 hover:bg-white/15 text-white font-medium text-xs inline-flex items-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-400" strokeWidth={1.5} />
                    <span>{block.props?.whatsappText || "Chat on WhatsApp"}</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>
      );

    case "spacer": {
      const h = Math.min(160, Math.max(8, Number(block.props?.height) || 48));
      return (
        <div
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center"
          style={{ height: `${h}px` }}
        >
          {block.props?.showLine !== false && (
            <div className="w-full h-px bg-purple-200/70 dark:bg-purple-800/50" />
          )}
        </div>
      );
    }

    default:
      return null;
  }
}
