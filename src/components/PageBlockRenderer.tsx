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
  categories = [],
  products = [],
  advanceDhaka = 70,
  isPreview,
}: {
  block: PageBlock;
  categories?: StoreCategory[];
  products?: any[];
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

  const statsCount = block.props?.statsCount || "25K+";
  const statsLabel =
    block.props?.statsLabel ||
    (isBD ? "সন্তুষ্ট পরিবার ও ক্রেতা" : "Happy Customers and Growing");
  const statsRatingText =
    block.props?.statsRatingText ||
    `4.9★ ${isBD ? "ভেরিফাইড রিভিউ" : "Verified Reviews"}`;
  const statsLink = block.props?.statsLink || "#catalogue";

  const customQuickLinks: Array<{ label: string; href: string }> = Array.isArray(block.props?.quickLinks)
    ? block.props.quickLinks.filter((q: any) => q && q.label)
    : [];

  const quickLinks =
    customQuickLinks.length > 0
      ? customQuickLinks.slice(0, 4)
      : categories.length > 0
      ? categories.slice(0, 4).map((cat) => ({
          label: isBD ? cat.nameBn || cat.name : cat.name,
          href: `/category/${cat.slug}`,
        }))
      : [
          { label: isBD ? "বেবি কেয়ার" : "Baby Care", href: "#catalogue" },
          { label: isBD ? "ফিডিং" : "Feeding", href: "#catalogue" },
          { label: isBD ? "খেলনা" : "Toys", href: "#catalogue" },
          { label: isBD ? "অফার" : "Offers", href: "#catalogue" },
        ];

  const getProductThumb = (idx: number, fallbackUrl: string) => {
    const p = products[idx];
    if (p) {
      try {
        const imgs = typeof p.images === "string" ? JSON.parse(p.images) : p.images;
        if (Array.isArray(imgs) && imgs[0]) return upgradeUnsplashResolution(imgs[0]);
      } catch {}
    }
    return fallbackUrl;
  };

  const defaultBentoCards = [
    {
      id: "bento-1",
      eyebrow: isBD ? "সেরা মানের সংগ্রহ" : "Premium Quality",
      title: isBD
        ? categories[0]?.nameBn || categories[0]?.name || "বেবি এসেনশিয়ালস"
        : categories[0]?.name || "Baby Essentials",
      subtitle: "",
      cta: isBD ? "এখনই দেখুন" : "Explore Now",
      href: categories[0]?.slug ? `/category/${categories[0].slug}` : "#catalogue",
      img:
        upgradeUnsplashResolution(categories[0]?.image) ||
        getProductThumb(0, heroImageSrc),
      bgClass: "bg-[#EAE2D8] dark:bg-[#1D0936] text-slate-900 dark:text-white",
    },
    {
      id: "bento-2",
      eyebrow: isBD ? "নতুন কালেকশন" : "New Arrivals",
      title: isBD
        ? categories[1]?.nameBn || categories[1]?.name || "টিমলেস এসেনশিয়ালস"
        : categories[1]?.name || "Curated Favorites",
      subtitle: "",
      cta: isBD ? "শপ করুন" : "Shop Now",
      href: categories[1]?.slug ? `/category/${categories[1].slug}` : "#catalogue",
      img:
        upgradeUnsplashResolution(categories[1]?.image) ||
        getProductThumb(1, heroImageSrc),
      bgClass: "bg-[#DCE1D8] dark:bg-[#161F2D] text-slate-900 dark:text-white",
    },
    {
      id: "bento-3",
      eyebrow: isBD ? "সেরা ডিল" : "Top Deals",
      title: isBD ? "৩৫% পর্যন্ত ছাড়" : "Up to 35% Off",
      subtitle: isBD
        ? `৳${advanceDhaka} অগ্রিম ক্যাশ অন ডেলিভারি`
        : `On bestsellers • ${formatAdvance(advanceDhaka)} advance COD`,
      cta: isBD ? "অফার দেখুন" : "Grab Deals",
      href: "#catalogue",
      img: getProductThumb(2, heroImageSrc),
      bgClass: "bg-[#E5E7EE] dark:bg-[#1B1830] text-slate-900 dark:text-white",
    },
  ];

  const customBentoCards = Array.isArray(block.props?.bentoCards) ? block.props.bentoCards : [];
  const bentoCards = defaultBentoCards.map((def, idx) => {
    const custom = customBentoCards[idx];
    if (!custom) return def;
    return {
      ...def,
      eyebrow: custom.eyebrow || def.eyebrow,
      title: custom.title || def.title,
      subtitle: custom.subtitle !== undefined ? custom.subtitle : def.subtitle,
      cta: custom.cta || def.cta,
      href: custom.href || def.href,
      img: custom.img ? upgradeUnsplashResolution(custom.img) : def.img,
    };
  });

  return (
    <section
      className={`w-full ${
        isCompact ? "pt-3 pb-4" : "pt-4 sm:pt-6 pb-6"
      } bg-[#FAF7FD] dark:bg-[#120220]`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        {/* Main Editorial Hero Card */}
        <div
          className={`relative rounded-3xl overflow-hidden border border-black/5 dark:border-purple-500/20 bg-[#F3ECE6] dark:bg-[#1B0730] text-slate-900 dark:text-white ${
            isCompact ? "p-6 sm:p-8" : "p-6 sm:p-10 lg:p-12"
          }`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
            {/* Left Copy & CTA */}
            <div className="lg:col-span-5 space-y-5 z-10">
              {eyebrowText && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#E7D8C9] text-[#5C4433] dark:bg-amber-400/15 dark:text-amber-300 dark:border dark:border-amber-400/25">
                  {eyebrowText}
                </span>
              )}

              <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-semibold tracking-[-0.025em] leading-[1.06]">
                {headlinePrefix}{" "}
                {headlineEmphasis && (
                  <span className="text-[#4A2574] dark:text-amber-300">{headlineEmphasis}</span>
                )}{" "}
                {headlineSuffix}
              </h1>

              {subtitleText && (
                <p className="text-sm sm:text-base text-slate-600 dark:text-purple-100/80 max-w-md leading-relaxed">
                  {subtitleText}
                </p>
              )}

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <Link
                  href={activeSlide?.ctaLink || "#catalogue"}
                  onClick={(e) => isPreview && e.preventDefault()}
                  className="h-11 px-6 rounded-full bg-slate-900 hover:bg-slate-800 text-white dark:bg-amber-400 dark:hover:bg-amber-300 dark:text-slate-950 font-semibold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors shadow-sm"
                >
                  <span>{primaryCtaText}</span>
                  <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
                </Link>

                {slides.length > 1 && (
                  <div className="flex items-center gap-1.5 ml-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
                      }}
                      aria-label="Previous slide"
                      className="w-9 h-9 rounded-full border border-slate-300 dark:border-purple-400/30 bg-white/70 dark:bg-[#260B42] hover:bg-white dark:hover:bg-[#311054] flex items-center justify-center transition-colors cursor-pointer"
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
                      className="w-9 h-9 rounded-full border border-slate-300 dark:border-purple-400/30 bg-white/70 dark:bg-[#260B42] hover:bg-white dark:hover:bg-[#311054] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 text-[11px] sm:text-xs text-slate-500 dark:text-purple-200/75 pt-1">
                <Truck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" strokeWidth={1.75} />
                <span>{shippingNote}</span>
              </div>
            </div>

            {/* Center Focal Product/Lifestyle Image */}
            <div className="lg:col-span-4 flex items-center justify-center">
              <div className="relative w-full max-w-[340px] aspect-square rounded-2xl overflow-hidden shadow-lg border border-black/5 dark:border-purple-500/20 bg-white/50 dark:bg-[#260B42]/50">
                <StoreImage
                  key={heroImageSrc}
                  src={heroImageSrc}
                  alt={activeSlide?.prizeLabel || activeSlide?.mainTitle || "RayyanCart Hero"}
                  fill
                  priority={!isPreview}
                  sizes="(max-width: 1024px) 90vw, 340px"
                  className="object-cover object-center transition-opacity duration-500"
                />
              </div>
            </div>

            {/* Right Social Proof Card & 2x2 Category Quick Links */}
            <div className="lg:col-span-3 flex flex-col gap-3">
              <div className="rounded-2xl bg-white dark:bg-[#260B42] p-4 sm:p-5 border border-black/5 dark:border-purple-500/20 shadow-xs space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                      {statsCount}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-purple-200/80 mt-0.5 leading-snug">
                      {statsLabel}
                    </p>
                  </div>
                  <Link
                    href={statsLink}
                    onClick={(e) => isPreview && e.preventDefault()}
                    aria-label="Explore products"
                    className="w-7 h-7 rounded-full border border-slate-200 dark:border-purple-400/30 flex items-center justify-center text-slate-600 dark:text-purple-200 hover:bg-slate-100 dark:hover:bg-[#311054] transition-colors shrink-0"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="flex items-center gap-2 pt-0.5">
                  <div className="flex -space-x-2">
                    {["RA", "NS", "TF"].map((initials, idx) => (
                      <span
                        key={initials}
                        className={`w-7 h-7 rounded-full border-2 border-white dark:border-[#260B42] flex items-center justify-center text-[10px] font-bold text-white ${
                          idx === 0 ? "bg-amber-500" : idx === 1 ? "bg-indigo-600" : "bg-emerald-600"
                        }`}
                      >
                        {initials}
                      </span>
                    ))}
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-purple-200/75">
                    {statsRatingText}
                  </span>
                </div>
              </div>

              {/* 2x2 Quick Category Pills */}
              <div className="grid grid-cols-2 gap-2">
                {quickLinks.map((item, idx) => (
                  <Link
                    key={`${item.label}-${idx}`}
                    href={item.href || "#catalogue"}
                    onClick={(e) => isPreview && e.preventDefault()}
                    className="rounded-full bg-white/85 dark:bg-[#260B42] hover:bg-white dark:hover:bg-[#311054] border border-black/5 dark:border-purple-500/20 px-3.5 py-2 text-xs font-medium flex items-center justify-between gap-1.5 transition-colors"
                  >
                    <span className="truncate">{item.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-65" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 3-Card Bento Highlight Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {bentoCards.map((card) => (
            <Link
              key={card.id}
              href={card.href}
              onClick={(e) => isPreview && e.preventDefault()}
              className={`group rounded-2xl p-5 border border-black/5 dark:border-purple-500/20 flex items-center justify-between gap-4 overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 ${card.bgClass}`}
            >
              <div className="space-y-2.5 min-w-0 flex-1">
                <span className="text-[11px] font-medium opacity-75 block">{card.eyebrow}</span>
                <div>
                  <h3 className="text-lg sm:text-xl font-semibold leading-tight tracking-tight truncate">
                    {card.title}
                  </h3>
                  {card.subtitle && (
                    <p className="text-[11px] opacity-75 mt-1 leading-snug">{card.subtitle}</p>
                  )}
                </div>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-current/20 bg-white/60 dark:bg-white/10 text-[11px] font-semibold group-hover:bg-white dark:group-hover:bg-white/20 transition-colors">
                  <span>{card.cta}</span>
                  <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>

              <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden shrink-0 bg-white/40 dark:bg-black/20">
                <StoreImage
                  src={card.img}
                  alt={card.title}
                  fill
                  sizes="112px"
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            </Link>
          ))}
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
      return (
        <HeroBlockView
          block={block}
          categories={categories}
          products={products}
          advanceDhaka={advanceDhaka}
          isPreview={isPreview}
        />
      );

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
