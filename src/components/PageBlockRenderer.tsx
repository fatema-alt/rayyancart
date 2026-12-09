"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  Copy,
  Loader2,
  Minus,
  Plus,
  Heart,
  Mail,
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
    return { className: "bg-[#fbf9fc] dark:bg-[#18042B] border-y border-[#eee8f2] dark:border-purple-500/20" };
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
  const slides: any[] =
    Array.isArray(block.props?.slides) && block.props.slides.length > 0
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
            prizeImg:
              "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1600&q=85",
          },
        ];

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [timerProgress, setTimerProgress] = useState(0);
  const autoplayEnabled = block.props?.autoplay !== false && slides.length > 1 && !isPreview;
  const intervalSec = Math.min(20, Math.max(2, Number(block.props?.autoplayIntervalSec) || 6));

  useEffect(() => {
    if (currentSlide >= slides.length) setCurrentSlide(0);
  }, [slides.length, currentSlide]);

  useEffect(() => {
    setTimerProgress(0);
  }, [currentSlide, intervalSec, autoplayEnabled]);

  useEffect(() => {
    if (!autoplayEnabled || isPaused) return;
    const stepMs = 50;
    const increment = (stepMs / (intervalSec * 1000)) * 100;
    const timer = setInterval(() => {
      setTimerProgress((prev) => {
        if (prev + increment >= 100) {
          setCurrentSlide((s) => (s + 1) % slides.length);
          return 0;
        }
        return prev + increment;
      });
    }, stepMs);
    return () => clearInterval(timer);
  }, [autoplayEnabled, isPaused, intervalSec, slides.length]);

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
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className={`relative w-full ${
        isCompact
          ? "min-h-[440px] sm:min-h-[470px]"
          : isPreview
          ? "min-h-[500px]"
          : "min-h-[500px] lg:min-h-[560px]"
      } flex flex-col justify-between overflow-hidden bg-[#1b0929] text-white`}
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
            background: `linear-gradient(90deg, rgba(25,7,39,${Math.min(0.98, overlayOpacity / 100 + 0.08)}) 0%, rgba(30,9,46,${
              Math.max(0.4, overlayOpacity / 105)
            }) 43%, rgba(30,9,46,0.12) 100%)`,
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: "radial-gradient(ellipse at 75% 35%, rgba(154,100,176,0.27), transparent 48%)",
          }}
        />
      </div>

      <div className="relative z-10 flex-1 flex items-center">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="max-w-xl space-y-4">
            {eyebrowText && (
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-px bg-[#f4c64e]" />
                <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#f4c64e]">
                  {eyebrowText}
                </span>
              </div>
            )}

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.85rem] font-medium tracking-[-0.03em] leading-[1.06] text-white">
              {headlinePrefix}{" "}
              {headlineEmphasis && <span className="text-[#f4c64e]">{headlineEmphasis}</span>}{" "}
              {headlineSuffix}
            </h1>

            {subtitleText && (
              <p className="text-sm sm:text-[15px] text-[#e0d6e8] max-w-md leading-[1.8] font-normal">
                {subtitleText}
              </p>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <Link
                href={activeSlide?.ctaLink || "#catalogue"}
                onClick={(e) => isPreview && e.preventDefault()}
                className="px-5 py-3 rounded-[10px] bg-[#f4c64e] hover:bg-[#ffda70] text-[#251331] font-extrabold text-xs inline-flex items-center gap-2 shadow-[0_7px_20px_rgba(244,198,78,0.18)] transition-all hover:-translate-y-0.5"
              >
                <span>{primaryCtaText}</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
              </Link>

              {secondaryCtaText && (
                <Link
                  href={secondaryCtaLink}
                  onClick={(e) => isPreview && e.preventDefault()}
                  className="px-5 py-3 rounded-[10px] border border-white/30 bg-white/10 hover:bg-white/20 text-white font-bold text-xs inline-flex items-center gap-2 transition-colors"
                >
                  <span>{secondaryCtaText}</span>
                </Link>
              )}
            </div>

            <div className="pt-3 flex flex-wrap items-center gap-4 text-[11px] text-[#d9cce2]">
              <span className="inline-flex items-center gap-1.5">
                <b className="text-[#f4c64e]">✦</b> {isBD ? "যত্নে বাছাইকৃত" : "Thoughtfully curated"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <b className="text-[#f4c64e]">✦</b> {isBD ? "সহজ শপিং অভিজ্ঞতা" : "Convenient shopping"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <b className="text-[#f4c64e]">✦</b> {shippingNote || (isBD ? "সারা বাংলাদেশে ডেলিভারি" : "Bangladesh-wide")}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Slider Dots & Controls */}
      {slides.length > 1 && (
        <div className="relative z-10 pb-5 flex items-center justify-center gap-3">
          {autoplayEnabled && (
            <div className="hidden sm:block w-16 h-0.5 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#f4c64e] transition-[width] duration-75 ease-linear"
                style={{ width: `${timerProgress}%` }}
              />
            </div>
          )}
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
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === currentSlide ? "w-6 bg-[#f4c64e]" : "w-1.5 bg-white/40 hover:bg-white/70"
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
              className="w-6 h-6 rounded-md border border-white/20 bg-[#1b0929]/60 hover:bg-[#321348] text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3 h-3" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentSlide((prev) => (prev + 1) % slides.length);
              }}
              aria-label="Next slide"
              className="w-6 h-6 rounded-md border border-white/20 bg-[#1b0929]/60 hover:bg-[#321348] text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-3 h-3" strokeWidth={2} />
            </button>
          </div>
        </div>
      )}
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
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            {eyebrow && (
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#a17a24] dark:text-[#f4c64e]">
                {eyebrow}
              </p>
            )}
            {title && (
              <h2 className="font-display text-3xl sm:text-[34px] font-medium tracking-[-0.03em] text-[#21152b] dark:text-white mt-1.5 leading-tight">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-xs sm:text-sm text-[#746b7c] dark:text-purple-200/75 mt-1.5 max-w-xl">
                {subtitle}
              </p>
            )}
          </div>
          {block.props?.showViewAll !== false && (
            <Link
              href="/category"
              onClick={(e) => isPreview && e.preventDefault()}
              className="text-xs font-extrabold text-[#68417d] dark:text-[#f4c64e] hover:text-[#a47612] dark:hover:text-amber-200 inline-flex items-center gap-1.5 transition-colors shrink-0 whitespace-nowrap"
            >
              <span>{isBD ? "সব ক্যাটাগরি দেখুন" : "View all categories"}</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
            </Link>
          )}
        </div>

        <div className={`grid gap-4 ${gridColsClass}`}>
          {categories.map((cat) => {
            const count = categoryCounts[cat.slug.toLowerCase()] || 0;
            const catTitle = isBD && cat.nameBn ? cat.nameBn : cat.name;
            return (
              <Link
                key={cat.id || cat.slug}
                href={`/category/${cat.slug}`}
                onClick={(e) => isPreview && e.preventDefault()}
                className="group relative h-[185px] sm:h-[210px] rounded-2xl overflow-hidden bg-[#e9e2ee] dark:bg-[#1A032F] shadow-[0_14px_40px_rgba(37,15,52,0.09)] border border-[#eee8f2] dark:border-purple-500/20 hover:border-[#f4c64e]/70 transition-all duration-300"
              >
                {cat.image ? (
                  <StoreImage
                    src={cat.image}
                    alt={catTitle}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover group-hover:scale-[1.06] transition-transform duration-500 ease-out"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#240046] text-purple-200 text-xs">
                    {catTitle}
                  </div>
                )}

                <div
                  className="absolute inset-0"
                  style={{
                    background: "linear-gradient(0deg, rgba(23,8,34,0.88) 0%, rgba(23,8,34,0.3) 50%, transparent 75%)",
                  }}
                />

                <div className="absolute bottom-4 left-4 right-4 z-10 text-white">
                  <span className="inline-block bg-[#f5e9b9] text-[#5b4210] px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase tracking-wider mb-2">
                    {isBD ? "কালেকশন" : "Curated"}
                  </span>
                  <h3 className="font-display text-lg sm:text-[22px] font-medium leading-tight text-white group-hover:text-[#f4c64e] transition-colors line-clamp-1">
                    {catTitle}
                  </h3>
                  <p className="text-[11px] text-[#e9dfef] mt-1 flex items-center gap-1">
                    {block.props?.showCounts !== false && count > 0
                      ? isBD
                        ? `${count}টি পণ্য দেখুন →`
                        : `Explore ${count} ${count === 1 ? "item" : "items"} →`
                      : isBD
                      ? "এখনই দেখুন →"
                      : "Explore essentials →"}
                  </p>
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
  const [wishIds, setWishIds] = useState<Record<string, boolean>>({});

  const toggleWish = (e: React.MouseEvent, p: any) => {
    e.preventDefault();
    e.stopPropagation();
    setWishIds((prev) => {
      const nextVal = !prev[p.id];
      if (onToast) {
        onToast(
          nextVal
            ? isBD
              ? `${p.name} উইশলিস্টে যোগ হয়েছে`
              : `${p.name} added to wishlist`
            : isBD
            ? "উইশলিস্ট থেকে সরানো হয়েছে"
            : "Removed from wishlist"
        );
      }
      return { ...prev, [p.id]: nextVal };
    });
  };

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
  const isFiltering =
    selectedCategory !== (block.props?.defaultCategory || "all") ||
    Boolean(searchQuery.trim()) ||
    inStockOnly;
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
  const title = isBD
    ? block.props?.titleBn || block.props?.title || t.catalog.title
    : block.props?.title || t.catalog.title;
  const subtitle = isBD
    ? block.props?.subtitleBn || block.props?.subtitle || t.catalog.subtitle
    : block.props?.subtitle || t.catalog.subtitle;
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
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            {eyebrow && (
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#a17a24] dark:text-[#f4c64e]">
                {eyebrow}
              </p>
            )}
            <h2 className="font-display text-3xl sm:text-[34px] font-medium tracking-[-0.03em] text-[#21152b] dark:text-white mt-1.5 leading-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-[#746b7c] dark:text-purple-200/75 mt-1.5 max-w-xl">
                {subtitle}
              </p>
            )}
          </div>

          <Link
            href="/category"
            onClick={(e) => isPreview && e.preventDefault()}
            className="text-xs font-extrabold text-[#68417d] dark:text-[#f4c64e] hover:text-[#a47612] dark:hover:text-amber-200 inline-flex items-center gap-1.5 transition-colors shrink-0 whitespace-nowrap"
          >
            <span>{isBD ? "সব পণ্য দেখুন" : "Shop all products"}</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
          </Link>
        </div>

        {(block.props?.showCategoryTabs !== false ||
          block.props?.showSort !== false ||
          block.props?.showSearch !== false ||
          block.props?.showStockFilter !== false) && (
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            {block.props?.showCategoryTabs !== false && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("all");
                    setShowAllProducts(false);
                  }}
                  className={`px-3.5 py-2 rounded-full text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    selectedCategory === "all"
                      ? "bg-[#1b0929] text-white dark:bg-[#f4c64e] dark:text-[#1b0929] border border-[#1b0929] dark:border-[#f4c64e]"
                      : "bg-white dark:bg-[#1A032F] border border-[#e9e1ee] dark:border-purple-500/25 text-[#675d70] dark:text-purple-200 hover:bg-[#1b0929] hover:text-white hover:border-[#1b0929] dark:hover:border-[#f4c64e]"
                  }`}
                >
                  {t.catalog.allProducts}
                </button>

                {categories.map((cat) => (
                  <button
                    type="button"
                    key={cat.slug}
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={`px-3.5 py-2 rounded-full text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                      selectedCategory === cat.slug
                        ? "bg-[#1b0929] text-white dark:bg-[#f4c64e] dark:text-[#1b0929] border border-[#1b0929] dark:border-[#f4c64e]"
                        : "bg-white dark:bg-[#1A032F] border border-[#e9e1ee] dark:border-purple-500/25 text-[#675d70] dark:text-purple-200 hover:bg-[#1b0929] hover:text-white hover:border-[#1b0929] dark:hover:border-[#f4c64e]"
                    }`}
                  >
                    {isBD && cat.nameBn ? cat.nameBn : cat.name}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 ml-auto">
              {block.props?.showSearch !== false && (
                <div className="relative w-48 sm:w-56">
                  <input
                    type="text"
                    placeholder={isBD ? "পণ্য খুঁজুন" : "Search products"}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-9 pl-8 pr-7 rounded-[9px] bg-white dark:bg-[#1A032F] border border-[#e9e1ee] dark:border-purple-500/25 text-xs text-[#21152b] dark:text-white placeholder-[#746b7c] dark:placeholder-purple-300/50 focus:outline-none focus:border-[#f4c64e] transition-colors"
                  />
                  <Search
                    className="w-3.5 h-3.5 text-[#746b7c] dark:text-purple-300/70 absolute left-2.5 top-2.5 pointer-events-none"
                    strokeWidth={1.75}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2 top-2.5 text-[#746b7c] hover:text-[#21152b] dark:hover:text-white"
                      title="Clear search"
                    >
                      <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>
                  )}
                </div>
              )}

              {block.props?.showStockFilter !== false && (
                <label className="flex items-center gap-1.5 text-[11px] text-[#62576a] dark:text-purple-200 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-purple-300 accent-[#f4c64e]"
                  />
                  <span>{isBD ? "শুধু স্টকে আছে" : "In stock"}</span>
                </label>
              )}

              {block.props?.showSort !== false && (
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  aria-label="Sort products"
                  className="h-9 px-3 rounded-[9px] bg-white dark:bg-[#1A032F] border border-[#e9e1ee] dark:border-purple-500/25 text-[11px] font-medium text-[#62576a] dark:text-purple-100 focus:outline-none focus:border-[#f4c64e] cursor-pointer"
                >
                  <option value="featured">{t.category.sortFeatured}</option>
                  <option value="newest">{isBD ? "সর্বশেষ পণ্য" : "Newest First"}</option>
                  <option value="price-asc">{t.category.sortLowHigh}</option>
                  <option value="price-desc">{t.category.sortHighLow}</option>
                  <option value="rating">{isBD ? "সেরা রেটিং" : "Top Rated"}</option>
                </select>
              )}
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

                const isWished = Boolean(wishIds[p.id]);

                return (
                  <article
                    key={p.id}
                    className="group relative bg-white dark:bg-[#1A032F] rounded-[15px] border border-[#eee8f2] dark:border-purple-500/20 hover:border-[#e3d6eb] dark:hover:border-[#f4c64e]/50 hover:-translate-y-1 hover:shadow-[0_14px_40px_rgba(37,15,52,0.09)] overflow-hidden transition-all duration-250 flex flex-col"
                  >
                    <Link
                      href={`/product/${p.slug}`}
                      onClick={(e) => isPreview && e.preventDefault()}
                      className="relative h-[200px] sm:h-[220px] bg-[#f7f4f8] dark:bg-[#140224] overflow-hidden block"
                    >
                      <StoreImage
                        src={image}
                        alt={p.name}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className="object-cover group-hover:scale-[1.05] transition-transform duration-400 ease-out"
                      />

                      {block.props?.showDiscountBadge !== false && discountPct > 0 && !isOutOfStock && (
                        <span className="absolute top-3 left-3 px-2 py-1 rounded-[6px] bg-[#8b315e] text-white text-[9px] font-extrabold uppercase tracking-wide tabular-nums">
                          {discountPct}% OFF
                        </span>
                      )}

                      {isOutOfStock && (
                        <div className="absolute inset-0 bg-[#1b0929]/65 backdrop-blur-[1px] flex items-center justify-center">
                          <span className="px-3 py-1.5 rounded-md bg-white/95 text-[#1b0929] text-xs font-bold">
                            {isBD ? "স্টক শেষ" : "Sold Out"}
                          </span>
                        </div>
                      )}
                    </Link>

                    <button
                      type="button"
                      onClick={(e) => toggleWish(e, p)}
                      aria-label={`Add ${p.name} to wishlist`}
                      className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white dark:bg-[#240046] shadow-[0_3px_12px_rgba(27,9,41,0.12)] flex items-center justify-center transition-colors cursor-pointer z-10 ${
                        isWished ? "text-[#d84d77]" : "text-[#6f6278] dark:text-purple-200 hover:text-[#d84d77]"
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isWished ? "fill-[#d84d77]" : ""}`} strokeWidth={1.75} />
                    </button>

                    <div className="p-3.5 flex flex-col flex-1">
                      <div className="text-[9px] font-extrabold uppercase tracking-[0.08em] text-[#967da3] dark:text-purple-300/80 truncate">
                        {categoryLabel}
                      </div>

                      <Link
                        href={`/product/${p.slug}`}
                        onClick={(e) => isPreview && e.preventDefault()}
                        className="mt-1.5 text-xs font-bold text-[#21152b] dark:text-white group-hover:text-[#68417d] dark:group-hover:text-[#f4c64e] transition-colors line-clamp-2 leading-[1.45] min-h-[34px]"
                      >
                        {isBD ? p.name : p.nameBn || p.name}
                      </Link>

                      <div className="mt-1.5 flex items-center gap-1.5 text-[10px] text-[#9a8d9f] dark:text-purple-300/75">
                        <span className="text-[#d59c18] tracking-wider">★★★★★</span>
                        {reviewCount > 0 ? (
                          <span className="tabular-nums">
                            {ratingAvg.toFixed(1)} ({reviewCount})
                          </span>
                        ) : block.props?.showStockBadge !== false && !isOutOfStock && p.stock <= 10 ? (
                          <span className="text-amber-600 dark:text-amber-300 tabular-nums">
                            {isBD ? `মাত্র ${p.stock}টি` : `${p.stock} left`}
                          </span>
                        ) : (
                          <span>{isBD ? "ভেরিফাইড" : "Verified"}</span>
                        )}
                      </div>

                      <div className="mt-auto pt-2.5">
                        <div className="flex items-baseline gap-2 mb-3 tabular-nums">
                          <span className="text-base font-extrabold text-[#21152b] dark:text-[#f4c64e] leading-none">
                            {format(p.price)}
                          </span>
                          {p.compareAtPrice && p.compareAtPrice > p.price && (
                            <span className="text-[10px] text-[#a69eaa] dark:text-purple-400/60 line-through leading-none">
                              {format(p.compareAtPrice)}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={(e) => handleQuickAdd(e, p)}
                          disabled={isOutOfStock}
                          className={`w-full py-2.5 px-3 rounded-[8px] text-[11px] font-extrabold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] ${
                            isJustAdded
                              ? "bg-[#26734e] text-white"
                              : "bg-[#f5c84e] hover:bg-[#ffdc75] text-[#28172e]"
                          }`}
                        >
                          {isJustAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                              <span>{isBD ? "কার্টে যুক্ত হয়েছে" : "Added to cart"}</span>
                            </>
                          ) : (
                            <>
                              <span>{isOutOfStock ? (isBD ? "স্টক নেই" : "Sold Out") : isBD ? "＋ কার্টে যোগ করুন" : "＋ Add to cart"}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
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

function CodOrderFormBlockView({
  block,
  products,
  advanceDhaka = 70,
  isPreview,
}: {
  block: PageBlock;
  products: any[];
  advanceDhaka?: number;
  isPreview?: boolean;
}) {
  const router = useRouter();
  const { format } = useCurrency();
  const product = useMemo(() => {
    if (block.props?.productId) {
      const match = products.find((p) => p.id === block.props.productId);
      if (match) return match;
    }
    return products[0] || null;
  }, [products, block.props?.productId]);

  const sizes = useMemo(
    () => (product?.sizes ? String(product.sizes).split(",").map((s: string) => s.trim()).filter(Boolean) : []),
    [product?.sizes]
  );
  const colors = useMemo(
    () => (product?.colors ? String(product.colors).split(",").map((c: string) => c.trim()).filter(Boolean) : []),
    [product?.colors]
  );

  const [size, setSize] = useState(sizes[0] || "");
  const [color, setColor] = useState(colors[0] || "");
  const [qty, setQty] = useState(1);
  const [zone, setZone] = useState<"INSIDE_DHAKA" | "OUTSIDE_DHAKA">("INSIDE_DHAKA");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [previewSuccess, setPreviewSuccess] = useState(false);

  useEffect(() => {
    setSize(sizes[0] || "");
    setColor(colors[0] || "");
  }, [sizes, colors]);

  const deliveryFee = zone === "INSIDE_DHAKA" ? advanceDhaka : 130;
  const subtotal = (product?.price || 950) * qty;
  const total = subtotal + deliveryFee;

  let prodImage = "/placeholder-product.svg";
  if (product?.images) {
    try {
      const parsed = typeof product.images === "string" ? JSON.parse(product.images) : product.images;
      if (Array.isArray(parsed) && parsed[0]) prodImage = parsed[0];
    } catch {}
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (isPreview) {
      setPreviewSuccess(true);
      setTimeout(() => setPreviewSuccess(false), 2500);
      return;
    }
    if (!product) {
      setErrorMsg("Please assign an active product to this landing form in the builder.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: fullName.trim(),
          customerPhone: phone.trim(),
          destination: zone,
          countryCode: "BGD",
          address: address.trim(),
          paymentMode: "PARTIAL_ADVANCE",
          couponCode: couponCode.trim() || undefined,
          courierName: "STEADFAST",
          items: [
            {
              id: product.id,
              name: product.name,
              price: product.price,
              quantity: qty,
              image: prodImage,
              size: size || undefined,
              color: color || undefined,
            },
          ],
        }),
      });
      const data = await res.json();
      if (res.ok && data.orderId) {
        router.push(`/order-success/${data.orderId}?token=${data.publicToken || ""}`);
      } else {
        setErrorMsg(data.message || "Could not submit order. Please check your phone and address.");
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const bg = getBackgroundProps(block.style);
  const pad = getPaddingClass(block.style?.paddingY, "py-14 sm:py-16");

  return (
    <section id="cod-order" className={`${bg.className} ${pad}`} style={bg.inlineStyle}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white dark:bg-[#1A032F] border border-purple-200 dark:border-purple-500/30 p-6 sm:p-10 shadow-xl">
          <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
            {block.props?.badge && (
              <span className="inline-block px-3 py-1 rounded-full bg-amber-400/15 text-amber-700 dark:text-amber-300 border border-amber-400/30 text-xs font-medium">
                {block.props.badge}
              </span>
            )}
            <h2 className="font-display text-2xl sm:text-4xl font-normal text-slate-900 dark:text-white">
              {block.props?.heading || "Confirm Your Order"}
            </h2>
            {block.props?.subtitle && (
              <p className="text-sm text-slate-600 dark:text-purple-200/80">{block.props.subtitle}</p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Customer & Delivery Form */}
            <div className="lg:col-span-7 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="font-medium text-slate-800 dark:text-purple-100">Full Name *</span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="আপনার নাম লিখুন"
                    className="w-full h-11 px-3.5 rounded-xl bg-purple-50/70 dark:bg-[#120220] border border-purple-200 dark:border-purple-500/30 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-400"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="font-medium text-slate-800 dark:text-purple-100">Mobile Number *</span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="w-full h-11 px-3.5 rounded-xl bg-purple-50/70 dark:bg-[#120220] border border-purple-200 dark:border-purple-500/30 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-400"
                  />
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="font-medium text-slate-800 dark:text-purple-100">Full Delivery Address *</span>
                <textarea
                  rows={3}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="বাসা/হোল্ডিং নম্বর, রোড, এলাকা ও জেলা"
                  className="w-full p-3.5 rounded-xl bg-purple-50/70 dark:bg-[#120220] border border-purple-200 dark:border-purple-500/30 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-400"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: "INSIDE_DHAKA", label: "Inside Dhaka", fee: `৳${advanceDhaka}` },
                  { id: "OUTSIDE_DHAKA", label: "Outside Dhaka", fee: "৳130" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setZone(opt.id as any)}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      zone === opt.id
                        ? "bg-amber-400/15 border-amber-400 text-slate-900 dark:text-white"
                        : "bg-purple-50/50 dark:bg-[#120220] border-purple-200 dark:border-purple-500/25 text-slate-600 dark:text-purple-200"
                    }`}
                  >
                    <span className="block font-semibold">{opt.label}</span>
                    <span className="text-[11px] text-amber-600 dark:text-amber-300">
                      Delivery: {opt.fee}
                    </span>
                  </button>
                ))}
              </div>

              {block.props?.showCouponField !== false && (
                <label className="block space-y-1.5">
                  <span className="font-medium text-slate-800 dark:text-purple-100">Coupon Code (Optional)</span>
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="e.g. WELCOME10"
                    className="w-full h-10 px-3.5 rounded-xl bg-purple-50/70 dark:bg-[#120220] border border-purple-200 dark:border-purple-500/30 text-xs text-slate-900 dark:text-white uppercase focus:outline-none focus:border-amber-400"
                  />
                </label>
              )}
            </div>

            {/* Right: Product Summary & Confirm Button */}
            <div className="lg:col-span-5 rounded-2xl bg-purple-50/80 dark:bg-[#120220] border border-purple-200 dark:border-purple-500/30 p-5 space-y-4">
              {product && (
                <div className="flex items-center gap-3.5 pb-4 border-b border-purple-200 dark:border-purple-800/50">
                  <StoreImage
                    src={prodImage}
                    alt={product.name}
                    width={64}
                    height={64}
                    sizes="64px"
                    className="w-16 h-16 rounded-xl object-cover border border-purple-200 dark:border-purple-500/30 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-2">
                      {product.name}
                    </p>
                    <p className="text-sm font-semibold text-amber-600 dark:text-amber-300 mt-1 tabular-nums">
                      {format(product.price)}
                    </p>
                  </div>
                </div>
              )}

              {(sizes.length > 0 || colors.length > 0) && (
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  {sizes.length > 0 && (
                    <label className="space-y-1">
                      <span className="text-slate-600 dark:text-purple-200">Size / Variant</span>
                      <select
                        value={size}
                        onChange={(e) => setSize(e.target.value)}
                        className="w-full h-9 px-2.5 rounded-lg bg-white dark:bg-[#1A032F] border border-purple-200 dark:border-purple-500/30 text-slate-900 dark:text-white"
                      >
                        {sizes.map((s: string) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </label>
                  )}
                  {colors.length > 0 && (
                    <label className="space-y-1">
                      <span className="text-slate-600 dark:text-purple-200">Color</span>
                      <select
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        className="w-full h-9 px-2.5 rounded-lg bg-white dark:bg-[#1A032F] border border-purple-200 dark:border-purple-500/30 text-slate-900 dark:text-white"
                      >
                        {colors.map((c: string) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </label>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-700 dark:text-purple-200 font-medium">Quantity</span>
                <div className="flex items-center gap-2 bg-white dark:bg-[#1A032F] border border-purple-200 dark:border-purple-500/30 rounded-lg px-2 py-1">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="p-1 text-slate-600 dark:text-purple-200 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-2 font-semibold tabular-nums text-slate-900 dark:text-white">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    className="p-1 text-slate-600 dark:text-purple-200 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-2 pt-3 border-t border-purple-200 dark:border-purple-800/50 text-xs tabular-nums">
                <div className="flex justify-between text-slate-600 dark:text-purple-200">
                  <span>Subtotal</span>
                  <span>{format(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-purple-200">
                  <span>Advance Delivery Fee</span>
                  <span>{format(deliveryFee)}</span>
                </div>
                <div className="flex justify-between text-sm font-semibold text-slate-900 dark:text-amber-300 pt-1">
                  <span>Total (Balance COD)</span>
                  <span>{format(total)}</span>
                </div>
              </div>

              {errorMsg && (
                <div className="p-2.5 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs">
                  {errorMsg}
                </div>
              )}

              {previewSuccess && (
                <div className="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs">
                  Preview mode: Live visitors submit real COD orders here.
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{block.props?.submitBtnText || "Confirm Order Now"}</span>
              </button>

              {block.props?.urgencyNote && (
                <p className="text-[11px] text-center text-slate-500 dark:text-purple-300/75">
                  {block.props.urgencyNote}
                </p>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

function OfferStripBlockView({ block, isPreview }: { block: PageBlock; isPreview?: boolean }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!block.props?.couponCode || typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(block.props.couponCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="py-3 bg-[#240046] border-y border-purple-500/30 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm">
        {block.props?.badge && (
          <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-semibold text-[11px]">
            {block.props.badge}
          </span>
        )}
        <span className="text-purple-100">{block.props?.message}</span>
        {block.props?.couponCode && (
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#120220] border border-amber-400/40 text-amber-300 font-mono text-xs cursor-pointer hover:bg-purple-950"
          >
            <span>{block.props.couponCode}</span>
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          </button>
        )}
        {block.props?.ctaText && (
          <Link
            href={block.props?.ctaLink || "/#catalogue"}
            onClick={(e) => isPreview && e.preventDefault()}
            className="text-amber-300 hover:underline font-medium inline-flex items-center gap-1"
          >
            <span>{block.props.ctaText}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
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
  const centered = block.props?.centered !== false;

  return (
    <section className={`${bg.className} ${pad}`} style={bg.inlineStyle}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`mb-8 ${centered ? "text-center" : ""}`}>
          {block.props?.eyebrow && (
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#a17a24] dark:text-[#f4c64e]">
              {block.props.eyebrow}
            </p>
          )}
          {block.props?.heading && (
            <h2 className="font-display text-3xl sm:text-[34px] font-medium tracking-[-0.03em] text-[#21152b] dark:text-white mt-1.5 leading-tight">
              {block.props.heading}
            </h2>
          )}
          {block.props?.subtitle && (
            <p className="text-xs sm:text-sm text-[#746b7c] dark:text-purple-200/75 mt-1.5">
              {block.props.subtitle}
            </p>
          )}
        </div>

        <div className="space-y-2.5">
          {items.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-xl bg-white dark:bg-[#1A032F] border border-[#eae2ef] dark:border-purple-500/20 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 text-xs sm:text-[13px] font-bold text-[#21152b] dark:text-white hover:text-[#68417d] dark:hover:text-[#f4c64e] transition-colors cursor-pointer"
                >
                  <span>{item.question}</span>
                  <span
                    className={`text-lg leading-none text-[#815d94] dark:text-[#f4c64e] transition-transform duration-200 shrink-0 ${
                      isOpen ? "rotate-45" : ""
                    }`}
                  >
                    ＋
                  </span>
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs text-[#746b7c] dark:text-purple-200/80 leading-[1.8]">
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

function NewsletterBlockView({
  block,
  isPreview,
  onToast,
}: {
  block: PageBlock;
  isPreview?: boolean;
  onToast?: (msg: string) => void;
}) {
  const [email, setEmail] = useState("");
  const bg = getBackgroundProps(block.style);
  const pad = getPaddingClass(block.style?.paddingY, "py-14 sm:py-16");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isPreview) return;
    if (!email.trim()) return;
    setEmail("");
    if (onToast) {
      onToast("Thanks for subscribing! We'll keep you in the loop.");
    }
  };

  return (
    <section className={`${bg.className} ${pad}`} style={bg.inlineStyle}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className="rounded-[19px] p-7 sm:p-10 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-purple-500/25 shadow-[0_14px_40px_rgba(37,15,52,0.14)]"
          style={{ background: "linear-gradient(110deg, #29103d, #481c60)" }}
        >
          <div className="space-y-1.5 max-w-xl">
            {block.props?.eyebrow && (
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#f4c64e]">
                {block.props.eyebrow}
              </p>
            )}
            {block.props?.heading && (
              <h2 className="font-display text-2xl sm:text-[29px] font-medium tracking-[-0.02em] text-white">
                {block.props.heading}
              </h2>
            )}
            {block.props?.subtitle && (
              <p className="text-xs sm:text-sm text-[#d6c5df] leading-relaxed">
                {block.props.subtitle}
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto lg:min-w-[380px]">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={block.props?.placeholder || "Your email address"}
              aria-label="Email address"
              className="flex-1 min-w-0 h-11 px-4 rounded-[9px] bg-white/10 border border-white/25 text-xs text-white placeholder-[#c8b8d1] focus:outline-none focus:border-[#f4c64e]"
            />
            <button
              type="submit"
              className="h-11 px-5 rounded-[10px] bg-[#f4c64e] hover:bg-[#ffda70] text-[#251331] font-extrabold text-xs inline-flex items-center justify-center gap-2 transition-all shrink-0 cursor-pointer"
            >
              <span>{block.props?.buttonText || "Subscribe"}</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
          </form>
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
        <section
          className={`bg-white dark:bg-[#160426] border-b border-[#eee8f2] dark:border-purple-500/20 ${
            block.style?.paddingY && block.style.paddingY !== "none" ? pad : "py-5 sm:py-6"
          }`}
          style={bg.inlineStyle}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className={`grid grid-cols-2 ${cols} gap-4 sm:gap-0 lg:divide-x divide-[#eee8f2] dark:divide-purple-500/20`}>
              {pillars.map((pillar, idx) => {
                const IconComp = ICON_MAP[pillar.icon] || ShieldCheck;
                return (
                  <div key={pillar.id || idx} className="flex items-center gap-3 sm:px-4 first:pl-0 last:pr-0">
                    <div className="w-10 h-10 sm:w-[42px] sm:h-[42px] rounded-[13px] bg-[#f8f2fc] dark:bg-[#240046] border border-[#eee8f2] dark:border-purple-500/25 flex items-center justify-center text-[#48205f] dark:text-[#f4c64e] shrink-0">
                      <IconComp className="w-5 h-5" strokeWidth={1.75} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-[#21152b] dark:text-white leading-tight">
                        {pillar.title}
                      </h4>
                      <p className="text-[10px] sm:text-[11px] text-[#746b7c] dark:text-purple-200/75 mt-0.5 leading-snug line-clamp-2">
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
        <section id="collections" className={`${bg.className} ${pad}`} style={bg.inlineStyle}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {(block.props?.eyebrow || block.props?.heading) && (
              <div className="mb-7">
                {block.props?.eyebrow && (
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#a17a24] dark:text-[#f4c64e]">
                    {block.props.eyebrow}
                  </p>
                )}
                {block.props?.heading && (
                  <h2 className="font-display text-3xl sm:text-[34px] font-medium tracking-[-0.03em] text-[#21152b] dark:text-white mt-1.5 leading-tight">
                    {block.props.heading}
                  </h2>
                )}
                {block.props?.subtitle && (
                  <p className="text-xs sm:text-sm text-[#746b7c] dark:text-purple-200/75 mt-1.5 max-w-xl">
                    {block.props.subtitle}
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {cards.map((card, idx) => (
                <article
                  key={idx}
                  className="group relative rounded-[18px] overflow-hidden min-h-[235px] bg-[#281039] text-white flex items-center shadow-[0_14px_40px_rgba(37,15,52,0.12)] border border-purple-500/20"
                >
                  {card.img && (
                    <StoreImage
                      src={card.img}
                      alt={card.title || "Promo"}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover opacity-60 group-hover:scale-[1.04] transition-transform duration-500"
                    />
                  )}
                  <div
                    className="absolute inset-0"
                    style={{
                      background: "linear-gradient(90deg, #1c092b 0%, rgba(28,9,43,0.88) 44%, rgba(28,9,43,0.15) 100%)",
                    }}
                  />
                  <div className="relative z-10 p-7 sm:p-8 max-w-sm space-y-2.5">
                    {card.badge && (
                      <small className="block text-[10px] font-extrabold uppercase tracking-[0.13em] text-[#f4c64e]">
                        {card.badge}
                      </small>
                    )}
                    <h3 className="font-display text-2xl sm:text-[27px] font-medium leading-[1.15] text-white">
                      {card.title}
                    </h3>
                    {card.subtitle && (
                      <p className="text-xs text-[#e1d6e8] leading-[1.7] line-clamp-2">
                        {card.subtitle}
                      </p>
                    )}
                    {card.btnText && (
                      <div className="pt-1.5">
                        <Link
                          href={card.link || "/#catalogue"}
                          onClick={(e) => isPreview && e.preventDefault()}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[10px] bg-[#f4c64e] hover:bg-[#ffda70] text-[#251331] font-extrabold text-xs transition-all"
                        >
                          <span>{card.btnText}</span>
                          <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                        </Link>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case "landing-hero": {
      const bullets: string[] = Array.isArray(block.props?.bullets) ? block.props.bullets : [];
      return (
        <section className={`${bg.className} py-12 sm:py-20`} style={bg.inlineStyle}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-gradient-to-br from-[#240046] via-[#1A032F] to-[#120220] border border-purple-500/30 p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center text-white">
              <div className="lg:col-span-7 space-y-5">
                {block.props?.badge && (
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/35 text-amber-300 text-xs font-medium">
                    {block.props.badge}
                  </span>
                )}
                <h1 className="font-display text-3xl sm:text-5xl font-normal leading-[1.08] text-white">
                  {block.props?.heading}{" "}
                  {block.props?.highlight && (
                    <span className="text-amber-300">{block.props.highlight}</span>
                  )}
                </h1>
                {block.props?.subtitle && (
                  <p className="text-sm sm:text-base text-purple-100/90 leading-relaxed max-w-xl">
                    {block.props.subtitle}
                  </p>
                )}

                {block.props?.priceText && (
                  <div className="flex flex-wrap items-center gap-3 pt-1 tabular-nums">
                    <span className="text-2xl sm:text-3xl font-semibold text-amber-300">
                      {block.props.priceText}
                    </span>
                    {block.props?.comparePriceText && (
                      <span className="text-base text-purple-300/60 line-through">
                        {block.props.comparePriceText}
                      </span>
                    )}
                    {block.props?.saveBadge && (
                      <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-medium">
                        {block.props.saveBadge}
                      </span>
                    )}
                  </div>
                )}

                {bullets.length > 0 && (
                  <ul className="space-y-2 pt-1">
                    {bullets.map((b, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-purple-100">
                        <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" strokeWidth={2} />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  {block.props?.primaryCtaText && (
                    <Link
                      href={block.props?.primaryCtaLink || "#cod-order"}
                      onClick={(e) => isPreview && e.preventDefault()}
                      className="h-12 px-7 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm inline-flex items-center gap-2 transition-colors"
                    >
                      <span>{block.props.primaryCtaText}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                  {block.props?.showWhatsApp !== false && (
                    <a
                      href={`https://wa.me/${whatsappNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => isPreview && e.preventDefault()}
                      className="h-12 px-5 rounded-xl border border-purple-400/35 bg-white/10 hover:bg-white/15 text-white font-medium text-sm inline-flex items-center gap-2 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-emerald-400" />
                      <span>WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 relative aspect-square rounded-2xl overflow-hidden border border-purple-400/25 bg-[#120220]">
                <StoreImage
                  src={block.props?.imageUrl || "/placeholder-product.svg"}
                  alt={block.props?.heading || "Product showcase"}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>
      );
    }

    case "cod-order-form":
      return (
        <CodOrderFormBlockView
          block={block}
          products={products}
          advanceDhaka={advanceDhaka}
          isPreview={isPreview}
        />
      );

    case "feature-grid": {
      const items: any[] = Array.isArray(block.props?.items) ? block.props.items : [];
      const cols = Number(block.props?.columns) === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3";
      return (
        <section className={`${bg.className} ${pad}`} style={bg.inlineStyle}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="max-w-2xl">
              {block.props?.eyebrow && (
                <p className="text-xs font-medium text-purple-700 dark:text-amber-400">
                  {block.props.eyebrow}
                </p>
              )}
              {block.props?.heading && (
                <h2 className="font-display text-2xl sm:text-4xl font-normal text-slate-900 dark:text-white mt-1">
                  {block.props.heading}
                </h2>
              )}
            </div>
            <div className={`grid grid-cols-1 md:grid-cols-2 ${cols} gap-5`}>
              {items.map((item, idx) => {
                const IconComp = ICON_MAP[item.icon] || Sparkles;
                return (
                  <div
                    key={idx}
                    className="rounded-2xl bg-white dark:bg-[#1A032F] border border-purple-200/80 dark:border-purple-500/20 p-6 space-y-3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-[#240046] border border-purple-200 dark:border-purple-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400">
                      <IconComp className="w-5 h-5" strokeWidth={1.5} />
                    </div>
                    <h3 className="text-base font-medium text-slate-900 dark:text-white">{item.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-purple-200/80 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      );
    }

    case "comparison": {
      const rows: any[] = Array.isArray(block.props?.rows) ? block.props.rows : [];
      return (
        <section className={`${bg.className} ${pad}`} style={bg.inlineStyle}>
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="text-center max-w-2xl mx-auto">
              {block.props?.eyebrow && (
                <p className="text-xs font-medium text-purple-700 dark:text-amber-400">
                  {block.props.eyebrow}
                </p>
              )}
              {block.props?.heading && (
                <h2 className="font-display text-2xl sm:text-4xl font-normal text-slate-900 dark:text-white mt-1">
                  {block.props.heading}
                </h2>
              )}
            </div>

            <div className="rounded-2xl overflow-hidden bg-white dark:bg-[#1A032F] border border-purple-200 dark:border-purple-500/25">
              <div className="grid grid-cols-3 bg-[#240046] text-white text-xs sm:text-sm font-medium p-4">
                <div>Feature</div>
                <div className="text-amber-300">{block.props?.leftTitle || "RayyanCart Verified"}</div>
                <div className="text-purple-300/75">{block.props?.rightTitle || "Others"}</div>
              </div>
              <div className="divide-y divide-purple-100 dark:divide-purple-500/15">
                {rows.map((r, idx) => (
                  <div key={idx} className="grid grid-cols-3 gap-3 p-4 text-xs sm:text-sm items-center">
                    <div className="font-medium text-slate-900 dark:text-white">{r.feature}</div>
                    <div className="text-emerald-700 dark:text-emerald-300 flex items-start gap-1.5">
                      <Check className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{r.ours}</span>
                    </div>
                    <div className="text-slate-500 dark:text-purple-300/60">{r.theirs}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      );
    }

    case "stats-bar": {
      const items: any[] = Array.isArray(block.props?.items) ? block.props.items : [];
      return (
        <section className={`${bg.className} py-10 sm:py-12`} style={bg.inlineStyle}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl bg-[#240046] border border-purple-500/30 p-6 sm:p-8 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center text-white">
              {items.map((stat, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="font-display text-3xl sm:text-4xl font-normal text-amber-300 tabular-nums">
                    {stat.value}
                  </div>
                  <div className="text-sm font-medium text-white">{stat.label}</div>
                  {stat.subtext && (
                    <div className="text-xs text-purple-200/75">{stat.subtext}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case "heading": {
      const align =
        block.props?.align === "center"
          ? "text-center mx-auto"
          : block.props?.align === "right"
          ? "text-right ml-auto"
          : "text-left";
      const level = block.props?.level || "h2";
      const sizeClass =
        level === "h1"
          ? "text-3xl sm:text-5xl"
          : level === "h3"
          ? "text-xl sm:text-2xl"
          : "text-2xl sm:text-4xl";
      return (
        <section className={`${bg.className} ${getPaddingClass(block.style?.paddingY, "py-6 sm:py-8")}`} style={bg.inlineStyle}>
          <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`}>
            <div className={`max-w-3xl space-y-2 ${align}`}>
              {block.props?.eyebrow && (
                <p className="text-xs font-medium text-purple-700 dark:text-amber-400">
                  {block.props.eyebrow}
                </p>
              )}
              <h2 className={`font-display ${sizeClass} font-normal text-slate-900 dark:text-white leading-tight`}>
                {block.props?.text}
              </h2>
              {block.props?.subtitle && (
                <p className="text-sm sm:text-base text-slate-600 dark:text-purple-200/80">
                  {block.props.subtitle}
                </p>
              )}
            </div>
          </div>
        </section>
      );
    }

    case "text": {
      const align =
        block.props?.align === "center"
          ? "text-center mx-auto"
          : block.props?.align === "right"
          ? "text-right ml-auto"
          : "text-left";
      const sizeClass =
        block.props?.size === "lg"
          ? "text-base sm:text-lg"
          : block.props?.size === "sm"
          ? "text-xs sm:text-sm"
          : "text-sm sm:text-base";
      return (
        <section className={`${bg.className} ${getPaddingClass(block.style?.paddingY, "py-4 sm:py-6")}`} style={bg.inlineStyle}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className={`max-w-3xl ${sizeClass} ${align} text-slate-700 dark:text-purple-100/85 leading-relaxed whitespace-pre-line`}>
              {block.props?.body}
            </p>
          </div>
        </section>
      );
    }

    case "image": {
      const maxWidthClass =
        block.props?.maxWidth === "sm"
          ? "max-w-md"
          : block.props?.maxWidth === "md"
          ? "max-w-2xl"
          : block.props?.maxWidth === "lg"
          ? "max-w-4xl"
          : "max-w-7xl";
      const aspectClass =
        block.props?.aspectRatio === "1/1"
          ? "aspect-square"
          : block.props?.aspectRatio === "4/3"
          ? "aspect-[4/3]"
          : "aspect-[16/9]";
      const radiusClass = block.props?.rounded !== false ? "rounded-2xl" : "";

      const imgEl = (
        <div className={`relative ${aspectClass} w-full overflow-hidden ${radiusClass} border border-purple-200/70 dark:border-purple-500/25 bg-purple-50 dark:bg-[#140224]`}>
          <StoreImage
            src={block.props?.imageUrl || "/placeholder-product.svg"}
            alt={block.props?.alt || "Showcase image"}
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>
      );

      return (
        <section className={`${bg.className} ${getPaddingClass(block.style?.paddingY, "py-6 sm:py-8")}`} style={bg.inlineStyle}>
          <div className={`${maxWidthClass} mx-auto px-4 sm:px-6 lg:px-8 space-y-2`}>
            {block.props?.linkUrl ? (
              <Link href={block.props.linkUrl} onClick={(e) => isPreview && e.preventDefault()} className="block">
                {imgEl}
              </Link>
            ) : (
              imgEl
            )}
            {block.props?.caption && (
              <p className="text-xs text-center text-slate-500 dark:text-purple-300/75">
                {block.props.caption}
              </p>
            )}
          </div>
        </section>
      );
    }

    case "gallery": {
      const imgs: Array<{ url: string; caption?: string }> = Array.isArray(block.props?.images)
        ? block.props.images
        : [];
      const cols = Number(block.props?.columns);
      const gridClass =
        cols === 2
          ? "grid-cols-1 sm:grid-cols-2"
          : cols === 4
          ? "grid-cols-2 lg:grid-cols-4"
          : "grid-cols-1 sm:grid-cols-3";
      return (
        <section className={`${bg.className} ${pad}`} style={bg.inlineStyle}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            {(block.props?.heading || block.props?.eyebrow) && (
              <div>
                {block.props?.eyebrow && (
                  <p className="text-xs font-medium text-purple-700 dark:text-amber-400">
                    {block.props.eyebrow}
                  </p>
                )}
                {block.props?.heading && (
                  <h2 className="font-display text-2xl sm:text-4xl font-normal text-slate-900 dark:text-white mt-1">
                    {block.props.heading}
                  </h2>
                )}
              </div>
            )}
            <div className={`grid ${gridClass} gap-4 sm:gap-5`}>
              {imgs.map((im, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl overflow-hidden bg-white dark:bg-[#1A032F] border border-purple-200/80 dark:border-purple-500/20"
                >
                  <div className="relative aspect-[4/3] bg-purple-50 dark:bg-[#140224]">
                    <StoreImage
                      src={im.url || "/placeholder-product.svg"}
                      alt={im.caption || `Gallery image ${idx + 1}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  {im.caption && (
                    <p className="p-3 text-xs font-medium text-slate-700 dark:text-purple-100">
                      {im.caption}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case "buttons": {
      const align =
        block.props?.align === "center"
          ? "justify-center"
          : block.props?.align === "right"
          ? "justify-end"
          : "justify-start";
      const btnStyle = (style?: string) =>
        style === "purple"
          ? "bg-[#240046] hover:bg-[#33085A] text-white border border-purple-500/40"
          : style === "outline"
          ? "border border-purple-300 dark:border-purple-500/40 bg-transparent hover:bg-purple-50 dark:hover:bg-white/10 text-slate-900 dark:text-white"
          : "bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold";
      return (
        <section className={`${bg.className} ${getPaddingClass(block.style?.paddingY, "py-4 sm:py-6")}`} style={bg.inlineStyle}>
          <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center gap-3 ${align}`}>
            {block.props?.primaryText && (
              <Link
                href={block.props?.primaryLink || "/#catalogue"}
                onClick={(e) => isPreview && e.preventDefault()}
                className={`h-11 px-6 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors ${btnStyle(
                  block.props?.primaryStyle
                )}`}
              >
                <span>{block.props.primaryText}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
            {block.props?.secondaryText && (
              <Link
                href={block.props?.secondaryLink || "/contact"}
                onClick={(e) => isPreview && e.preventDefault()}
                className={`h-11 px-6 rounded-xl text-xs font-medium inline-flex items-center gap-2 transition-colors ${btnStyle(
                  block.props?.secondaryStyle || "outline"
                )}`}
              >
                <span>{block.props.secondaryText}</span>
              </Link>
            )}
          </div>
        </section>
      );
    }

    case "offer-strip":
      return <OfferStripBlockView block={block} isPreview={isPreview} />;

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
              <div
                className={`lg:col-span-6 relative aspect-[4/3] bg-purple-50 dark:bg-[#140224] ${
                  imgLeft ? "lg:order-1" : "lg:order-2"
                }`}
              >
                <StoreImage
                  src={block.props?.imageUrl || "/placeholder-product.svg"}
                  alt={block.props?.heading || "Feature image"}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>

              <div
                className={`lg:col-span-6 p-6 sm:p-10 lg:p-12 space-y-5 ${
                  imgLeft ? "lg:order-2" : "lg:order-1"
                }`}
              >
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
      const getInitials = (name: string) =>
        (name || "RC")
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((w) => w[0]?.toUpperCase() || "")
          .join("") || "RC";

      return (
        <section className={`${bg.className} ${pad}`} style={bg.inlineStyle}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-7">
              {block.props?.eyebrow && (
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#a17a24] dark:text-[#f4c64e]">
                  {block.props.eyebrow}
                </p>
              )}
              {block.props?.heading && (
                <h2 className="font-display text-3xl sm:text-[34px] font-medium tracking-[-0.03em] text-[#21152b] dark:text-white mt-1.5 leading-tight">
                  {block.props.heading}
                </h2>
              )}
              {block.props?.subtitle && (
                <p className="text-xs sm:text-sm text-[#746b7c] dark:text-purple-200/75 mt-1.5 max-w-xl">
                  {block.props.subtitle}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              {items.map((item, idx) => (
                <article
                  key={idx}
                  className="rounded-[15px] bg-white dark:bg-[#1A032F] border border-[#eee8f2] dark:border-purple-500/20 p-5 sm:p-6 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="text-[#e3ad28] tracking-[2px] text-xs">
                      {"★".repeat(Math.min(5, Math.max(1, Number(item.rating) || 5)))}
                    </div>
                    <blockquote className="mt-3 font-display text-base leading-[1.55] text-[#3b2c45] dark:text-purple-100/90">
                      &ldquo;{item.quote}&rdquo;
                    </blockquote>
                  </div>

                  <div className="flex items-center gap-2.5 pt-2">
                    <div className="w-[34px] h-[34px] rounded-full bg-[#efe5f4] dark:bg-[#240046] text-[#5a3a6b] dark:text-[#f4c64e] flex items-center justify-center font-extrabold text-[11px] shrink-0">
                      {getInitials(item.author)}
                    </div>
                    <div className="min-w-0">
                      <strong className="block text-[11px] font-bold text-[#21152b] dark:text-white truncate">
                        {item.author}
                      </strong>
                      {item.location && (
                        <small className="block text-[10px] text-[#746b7c] dark:text-purple-300/75 truncate">
                          {item.location}
                        </small>
                      )}
                    </div>
                  </div>
                </article>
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

    case "collection-highlights": {
      const items: Array<{
        icon?: string;
        title: string;
        description?: string;
        linkText?: string;
        linkUrl?: string;
      }> = Array.isArray(block.props?.items) ? block.props.items : [];
      return (
        <section id="new-arrivals" className={`${bg.className} ${pad}`} style={bg.inlineStyle}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
              <div>
                {block.props?.eyebrow && (
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#a17a24] dark:text-[#f4c64e]">
                    {block.props.eyebrow}
                  </p>
                )}
                {block.props?.heading && (
                  <h2 className="font-display text-3xl sm:text-[34px] font-medium tracking-[-0.03em] text-[#21152b] dark:text-white mt-1.5 leading-tight">
                    {block.props.heading}
                  </h2>
                )}
                {block.props?.subtitle && (
                  <p className="text-xs sm:text-sm text-[#746b7c] dark:text-purple-200/75 mt-1.5 max-w-xl">
                    {block.props.subtitle}
                  </p>
                )}
              </div>
              {block.props?.viewAllText && (
                <Link
                  href={block.props?.viewAllLink || "/#catalogue"}
                  onClick={(e) => isPreview && e.preventDefault()}
                  className="text-xs font-extrabold text-[#68417d] dark:text-[#f4c64e] hover:text-[#a47612] dark:hover:text-amber-200 inline-flex items-center gap-1.5 transition-colors shrink-0 whitespace-nowrap"
                >
                  <span>{block.props.viewAllText}</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                </Link>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              {items.map((item, idx) => (
                <article
                  key={idx}
                  className="rounded-[15px] bg-white dark:bg-[#1A032F] border border-[#eee8f2] dark:border-purple-500/20 hover:border-[#e3d6eb] dark:hover:border-[#f4c64e]/40 p-5 flex items-center gap-4 transition-colors"
                >
                  <div className="w-[58px] h-[58px] rounded-[15px] bg-[#f6effa] dark:bg-[#240046] border border-[#eee8f2] dark:border-purple-500/25 flex items-center justify-center text-2xl shrink-0">
                    {item.icon || "✦"}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-medium text-[#21152b] dark:text-white leading-snug">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="text-[11px] text-[#746b7c] dark:text-purple-200/75 mt-1 leading-relaxed line-clamp-2">
                        {item.description}
                      </p>
                    )}
                    <Link
                      href={item.linkUrl || "/#catalogue"}
                      onClick={(e) => isPreview && e.preventDefault()}
                      className="inline-block mt-2 text-[11px] font-extrabold text-[#704887] dark:text-[#f4c64e] hover:text-[#a47612] dark:hover:text-amber-200 transition-colors"
                    >
                      {item.linkText || "Explore collection"} →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case "newsletter":
      return <NewsletterBlockView block={block} isPreview={isPreview} onToast={onToast} />;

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
