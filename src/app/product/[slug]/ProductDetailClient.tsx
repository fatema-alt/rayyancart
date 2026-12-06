"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { addToCart } from "@/lib/cartStore";
import { useCurrency } from "@/lib/currencyStore";
import { useTranslation } from "@/lib/i18n";
import { trackViewItem } from "@/lib/gtm";
import { useStoreConfig } from "@/context/StoreConfigContext";
import type { PublicStorefrontBootstrap } from "@/lib/settingsStore";
import { DEFAULT_THEME_CONFIG } from "@/lib/themeConfig";
import StoreImage from "@/components/StoreImage";
import {
  ShoppingBag,
  ShoppingCart,
  ShieldCheck,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Star,
  X,
  CheckCircle2,
  Ruler,
  MessageCircle,
} from "lucide-react";

export default function ProductDetailClient({
  product,
  relatedProducts,
  initialBootstrap,
}: {
  product: any;
  relatedProducts: any[];
  initialBootstrap?: PublicStorefrontBootstrap;
}) {
  const router = useRouter();
  const { format, formatAdvance, countryConfig } = useCurrency();
  const { t, isBD } = useTranslation();
  const { config: contextConfig } = useStoreConfig();

  const liveConfig = contextConfig || initialBootstrap;
  const themeConfig = liveConfig?.themeConfig || DEFAULT_THEME_CONFIG;
  const advanceDhaka = liveConfig?.pricing?.advanceDhaka || 70;
  const advanceOutside = liveConfig?.pricing?.advanceOutside || 130;
  const whatsappNumber = (liveConfig?.contact?.whatsapp || themeConfig.global.whatsappNumber || "8801570243305").replace(/\D/g, "");

  let images: string[] = [];
  try {
    const parsed = typeof product.images === "string" ? JSON.parse(product.images) : product.images;
    if (Array.isArray(parsed)) images = parsed.filter(Boolean);
    else if (typeof parsed === "string") images = [parsed];
  } catch {
    images = [product.images || "/placeholder-product.svg"];
  }
  if (!images || images.length === 0) {
    images = ["/placeholder-product.svg"];
  }

  const [activeImage, setActiveImage] = useState(images[0]);

  const variants: any[] = Array.isArray(product.variants) ? product.variants : [];

  const availableSizes = useMemo(() => {
    if (variants.length > 0) {
      const set = Array.from(new Set(variants.map((v) => v.size).filter(Boolean))) as string[];
      if (set.length > 0) return set;
    }
    return product.sizes ? product.sizes.split(",").map((s: string) => s.trim()).filter(Boolean) : ["Standard"];
  }, [product.sizes, variants]);

  const availableColors = useMemo(() => {
    if (variants.length > 0) {
      const set = Array.from(new Set(variants.map((v) => v.color).filter(Boolean))) as string[];
      if (set.length > 0) return set;
    }
    return product.colors ? product.colors.split(",").map((c: string) => c.trim()).filter(Boolean) : ["Default"];
  }, [product.colors, variants]);

  const [selectedSize, setSelectedSize] = useState(availableSizes[0]);
  const [selectedColor, setSelectedColor] = useState(availableColors[0]);
  const [quantity, setQuantity] = useState(1);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [openAccordion, setOpenAccordion] = useState<string | null>("fabric");
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  // Reviews State
  const [reviews, setReviews] = useState<any[]>(Array.isArray(product.reviews) ? product.reviews : []);
  const [ratingAvg, setRatingAvg] = useState<number>(Number(product.ratingAvg) || 0);
  const [reviewCount, setReviewCount] = useState<number>(Number(product.reviewCount) || 0);
  const [revName, setRevName] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState("");
  const [revComment, setRevComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewNotice, setReviewNotice] = useState("");

  const activeVariant = useMemo(() => {
    return variants.find(
      (v) => (!v.size || v.size === selectedSize) && (!v.color || v.color === selectedColor)
    );
  }, [variants, selectedSize, selectedColor]);

  const activePrice =
    activeVariant && activeVariant.priceOverride !== null ? activeVariant.priceOverride : product.price;
  const activeComparePrice =
    activeVariant && activeVariant.compareAtPriceOverride !== null
      ? activeVariant.compareAtPriceOverride
      : product.compareAtPrice;
  const activeStock = activeVariant ? Number(activeVariant.stock) : Number(product.stock) || 0;
  const isOutOfStock = activeStock <= 0;

  useEffect(() => {
    if (activeVariant?.image) {
      setActiveImage(activeVariant.image);
    }
  }, [activeVariant]);

  useEffect(() => {
    trackViewItem({
      id: product.id,
      name: product.name,
      price: activePrice,
      category: product.category,
    });
  }, [product.id, product.name, product.category, activePrice]);

  const handleAddToBag = () => {
    if (isOutOfStock) return;
    addToCart(
      {
        id: product.id,
        name: product.name,
        price: activePrice,
        image: activeImage,
        category: product.category,
        size: selectedSize,
        color: selectedColor,
      },
      quantity
    );
    setToastMessage(isBD ? `${product.name} শপিং ব্যাগে যোগ করা হয়েছে` : `${product.name} added to your bag`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    handleAddToBag();
    router.push("/checkout");
  };

  const handleQuickAdd = (e: React.MouseEvent, p: any) => {
    e.preventDefault();
    e.stopPropagation();
    if ((Number(p.stock) || 0) <= 0) return;

    let image = "/placeholder-product.svg";
    try {
      const parsed = typeof p.images === "string" ? JSON.parse(p.images) : p.images;
      if (Array.isArray(parsed) && parsed.length > 0) image = parsed[0];
      else if (typeof parsed === "string") image = parsed;
    } catch {}

    addToCart(
      {
        id: p.id,
        name: p.name,
        price: p.price,
        image,
        category: p.category,
        size: p.sizes ? p.sizes.split(",")[0]?.trim() : undefined,
        color: p.colors ? p.colors.split(",")[0]?.trim() : undefined,
      },
      1
    );

    setToastMessage(isBD ? `${p.name} ব্যাগে যোগ করা হয়েছে` : `${p.name} added to your bag`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) return;
    setSubmittingReview(true);
    setReviewNotice("");

    try {
      const res = await fetch(`/api/products/${product.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: revName.trim(),
          rating: revRating,
          title: revTitle.trim(),
          comment: revComment.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setReviews((prev) => [data.review, ...prev]);
        setRatingAvg(data.ratingAvg);
        setReviewCount(data.reviewCount);
        setRevName("");
        setRevTitle("");
        setRevComment("");
        setReviewNotice(isBD ? "ধন্যবাদ! আপনার রিভিউ প্রকাশিত হয়েছে।" : "Thank you! Your review has been published.");
      } else {
        setReviewNotice(data.message || "Failed to submit review.");
      }
    } catch {
      setReviewNotice("Network error submitting review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 sm:py-10 space-y-12 sm:space-y-16 pb-24 sm:pb-16">
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1D0332] text-white text-xs px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 border border-purple-500/40 animate-slideUp">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Size Guide Modal */}
      {showSizeGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="bg-[#1D0332] border border-purple-500/40 rounded-2xl max-w-md w-full p-6 text-white space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-purple-900/60 pb-3">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <Ruler className="w-4 h-4 text-amber-400" />
                <span>{t.product.sizeGuide} — {product.name}</span>
              </h3>
              <button onClick={() => setShowSizeGuide(false)} className="text-purple-300 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            {product.sizeGuide ? (
              <div className="text-xs text-purple-200 whitespace-pre-line leading-relaxed">{product.sizeGuide}</div>
            ) : (
              <div className="text-xs text-purple-200 space-y-3">
                <p>Standard sizing &amp; age-group reference:</p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-purple-700/50 text-amber-300">
                        <th className="py-1.5">Size / Label</th>
                        <th className="py-1.5">Age / Fit</th>
                        <th className="py-1.5">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-purple-900/50">
                      <tr><td className="py-1.5 font-bold">0-6M / S</td><td>0–6 Months</td><td>Newborn &amp; Infant</td></tr>
                      <tr><td className="py-1.5 font-bold">6-12M / M</td><td>6–12 Months</td><td>Crawling Stage</td></tr>
                      <tr><td className="py-1.5 font-bold">1-2Y / L</td><td>1–2 Years</td><td>Toddler Fit</td></tr>
                      <tr><td className="py-1.5 font-bold">2-4Y / XL</td><td>2–4 Years</td><td>Pre-school Fit</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Breadcrumb */}
      <nav className="text-xs text-purple-700 dark:text-purple-300 flex items-center gap-2 flex-wrap">
        <Link href="/" className="hover:text-amber-500 dark:hover:text-amber-300 transition">{isBD ? "হোম" : "Home"}</Link>
        <span className="text-purple-400 dark:text-purple-500">/</span>
        <Link href={`/category/${product.category}`} className="hover:text-amber-500 dark:hover:text-amber-300 uppercase font-semibold transition">
          {product.category}
        </Link>
        <span className="text-purple-400 dark:text-purple-500">/</span>
        <span className="text-slate-900 dark:text-white font-bold truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Main Product Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">
        <div className="lg:col-span-7 space-y-3 sm:space-y-4">
          <div className="relative aspect-[4/5] bg-purple-50 dark:bg-[#1A032F] rounded-2xl overflow-hidden border border-purple-200 dark:border-purple-500/30 shadow-xs dark:shadow-md">
            <StoreImage
              src={activeImage}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover transition-all duration-300"
            />
            <span className="absolute top-3 left-3 sm:top-4 sm:left-4 bg-[#240046]/90 text-amber-300 border border-purple-500/40 text-[10px] font-black uppercase px-2.5 py-1 rounded tracking-wider backdrop-blur-xs">
              {product.category}
            </span>
            <span className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-purple-900/90 text-amber-300 border border-purple-500/40 text-[10px] sm:text-xs font-black px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full shadow-md backdrop-blur-xs">
              {isBD ? `অগ্রিম: ${formatAdvance(advanceDhaka)}` : `Advance: ${formatAdvance(advanceDhaka)}`}
            </span>
          </div>

          {images.length > 1 && (
            <div className="flex items-center gap-2.5 sm:gap-3 overflow-x-auto pb-2 scrollbar-none">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`w-16 h-20 sm:w-20 sm:h-24 rounded-xl overflow-hidden border-2 shrink-0 transition bg-purple-50 dark:bg-[#1A032F] cursor-pointer ${
                    activeImage === img ? "border-amber-400 scale-102 shadow-lg shadow-amber-400/20" : "border-purple-200 dark:border-purple-500/30 opacity-70 hover:opacity-100"
                  }`}
                >
                  <StoreImage src={img} alt={`Thumb ${idx + 1}`} width={80} height={96} sizes="80px" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-5 sm:space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest">
                {product.subCategory || liveConfig?.brand?.name || "RayyanCart"}
              </span>
              <span className="text-purple-400 dark:text-purple-500">•</span>
              {reviewCount > 0 ? (
                <a href="#reviews" className="flex items-center text-amber-500 dark:text-amber-400 text-xs hover:underline">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span className="ml-1 font-bold text-slate-900 dark:text-white">{ratingAvg.toFixed(1)}</span>
                  <span className="text-purple-700/80 dark:text-purple-300 ml-1">({reviewCount} reviews)</span>
                </a>
              ) : (
                <a href="#reviews" className="text-xs font-bold text-emerald-500 hover:underline">
                  {isBD ? "প্রথম রিভিউ লিখুন" : "Be the first to review"}
                </a>
              )}
            </div>

            <h1 className="serif-title text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 dark:text-white leading-tight">
              {isBD ? product.name : product.nameBn || product.name}
            </h1>

            <div className="mt-3 flex items-baseline gap-3 flex-wrap">
              <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-amber-300">
                {format(activePrice)}
              </span>
              {activeComparePrice && activeComparePrice > activePrice && (
                <span className="text-xs sm:text-sm text-purple-400/60 line-through">
                  {format(activeComparePrice)}
                </span>
              )}
              <span
                className={`text-[11px] sm:text-xs font-bold px-2.5 py-0.5 rounded border ${
                  isOutOfStock
                    ? "bg-rose-950/60 text-rose-300 border-rose-500/40"
                    : "text-purple-200 bg-purple-900/60 border-purple-500/30"
                }`}
              >
                {isOutOfStock
                  ? isBD ? "স্টক শেষ" : "Out of Stock"
                  : isBD ? `স্টকে আছে (${activeStock} টি উপলব্ধ)` : `In Stock (${activeStock} available)`}
              </span>
            </div>
          </div>

          <div className="p-3.5 sm:p-4 rounded-xl bg-white dark:bg-[#1D0332] border border-purple-200 dark:border-purple-500/30 text-xs space-y-1.5 shadow-sm dark:shadow-md">
            <div className="flex items-center gap-1.5 font-bold text-amber-600 dark:text-amber-400">
              <ShieldCheck className="w-4 h-4 text-amber-500 dark:text-amber-400 flex-shrink-0" />
              <span>{t.product.antiFraudTitle}</span>
            </div>
            <p className="text-purple-900/80 dark:text-purple-200/90 leading-relaxed text-[11px]">
              {isBD
                ? themeConfig.productDetails?.advanceNoticeText ||
                  `অর্ডার নিশ্চিত করতে শুধু ডেলিভারি চার্জ ৳${advanceDhaka} (ঢাকার ভেতরে) বা ৳${advanceOutside} (ঢাকার বাইরে) অগ্রিম দিন। বাকি ${format(activePrice)} প্রোডাক্ট হাতে পেয়ে ক্যাশে দিন।`
                : `Pay only dispatch fee of ${formatAdvance(advanceDhaka)} to confirm shipping to ${countryConfig?.name || "your location"}. Remaining balance payable upon delivery.`}
            </p>
          </div>

          {/* Size Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-purple-900 dark:text-purple-200 uppercase tracking-wider">{t.product.selectSize}</span>
              <button
                type="button"
                onClick={() => setShowSizeGuide(true)}
                className="text-amber-600 dark:text-amber-400 hover:underline font-semibold cursor-pointer"
              >
                {t.product.sizeGuide}
              </button>
            </div>
            <div className="flex flex-wrap gap-2 sm:gap-2.5">
              {availableSizes.map((size: string) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    selectedSize === size
                      ? "bg-amber-400 text-slate-950 font-black shadow-lg shadow-amber-400/20"
                      : "bg-purple-100 dark:bg-[#240046] border border-purple-200 dark:border-purple-500/30 text-purple-900 dark:text-purple-200 hover:border-amber-400"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Color Selector */}
          {availableColors.length > 0 && availableColors[0] !== "Default" && (
            <div className="space-y-2">
              <span className="block text-xs font-bold text-purple-900 dark:text-purple-200 uppercase tracking-wider">
                {t.product.selectColor} <span className="text-amber-600 dark:text-amber-300 font-extrabold">{selectedColor}</span>
              </span>
              <div className="flex flex-wrap gap-2">
                {availableColors.map((col: string) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setSelectedColor(col)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      selectedColor === col
                        ? "bg-amber-400 text-slate-950 font-bold ring-1 ring-amber-400 shadow-sm"
                        : "bg-purple-100 dark:bg-[#240046] text-purple-900 dark:text-purple-200 border border-purple-200 dark:border-purple-500/30 hover:border-amber-400"
                    }`}
                  >
                    {col}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity Counter */}
          <div className="flex items-center gap-4 pt-1 sm:pt-2">
            <span className="text-xs font-bold text-purple-900 dark:text-purple-200 uppercase tracking-wider">{t.product.quantity}</span>
            <div className="flex items-center border border-purple-200 dark:border-purple-500/30 rounded-xl bg-purple-50 dark:bg-[#240046] px-2 py-1">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-7 h-7 flex items-center justify-center font-bold text-purple-700 dark:text-purple-300 hover:text-purple-950 dark:hover:text-white cursor-pointer"
              >
                -
              </button>
              <span className="w-8 text-center text-xs font-bold text-slate-900 dark:text-white">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(Math.min(Math.max(1, activeStock), quantity + 1))}
                className="w-7 h-7 flex items-center justify-center font-bold text-purple-700 dark:text-purple-300 hover:text-purple-950 dark:hover:text-white cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="space-y-2.5 sm:space-y-3 pt-2 sm:pt-3">
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={isOutOfStock}
              className="w-full py-3.5 sm:py-4 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:brightness-110 active:scale-98 text-slate-950 font-black text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-lg shadow-amber-400/20 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span>
                {isOutOfStock
                  ? isBD ? "স্টক আউট" : "Currently Out of Stock"
                  : isBD
                  ? themeConfig.productDetails?.ctaButtonText || t.product.buyNow
                  : `Buy Now — Pay ${formatAdvance(advanceDhaka)} Advance to Confirm`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleAddToBag}
              disabled={isOutOfStock}
              className="w-full py-3 sm:py-3.5 rounded-xl border-2 border-purple-400/50 bg-purple-900/40 text-purple-200 hover:bg-purple-900/80 hover:text-white active:scale-98 font-bold text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{t.product.addToBag}</span>
            </button>

            {themeConfig.productDetails?.showWhatsAppConcierge !== false && (
              <a
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hello! I want to inquire about: ${product.name}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 rounded-xl border border-emerald-500/40 bg-emerald-950/30 text-emerald-300 hover:bg-emerald-900/40 font-bold text-xs flex items-center justify-center gap-2 transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{isBD ? "হোয়াটসঅ্যাপে অর্ডার / প্রশ্ন করুন" : "Ask or Order on WhatsApp"}</span>
              </a>
            )}
          </div>

          {/* Accordions */}
          <div className="border-t border-purple-200 dark:border-purple-900/40 pt-4 space-y-2 text-xs">
            <div className="border-b border-purple-200 dark:border-purple-900/40 pb-2">
              <button
                type="button"
                onClick={() => setOpenAccordion(openAccordion === "fabric" ? null : "fabric")}
                className="w-full flex items-center justify-between py-2 text-left font-bold text-slate-900 dark:text-white cursor-pointer"
              >
                <span>{t.product.specifications}</span>
                {openAccordion === "fabric" ? <ChevronUp className="w-4 h-4 text-amber-500" /> : <ChevronDown className="w-4 h-4 text-purple-500" />}
              </button>
              {openAccordion === "fabric" && (
                <div className="pt-1 pb-3 text-purple-900/80 dark:text-purple-200/80 leading-relaxed space-y-1 text-[11px]">
                  <p>{isBD ? product.description : product.descriptionBn || product.description}</p>
                  <p>• {t.product.specDesc1}</p>
                  <p>• {t.product.specDesc2}</p>
                  <p>• {t.product.specDesc3}</p>
                </div>
              )}
            </div>

            <div className="border-b border-purple-200 dark:border-purple-900/40 pb-2">
              <button
                type="button"
                onClick={() => setOpenAccordion(openAccordion === "delivery" ? null : "delivery")}
                className="w-full flex items-center justify-between py-2 text-left font-bold text-slate-900 dark:text-white cursor-pointer"
              >
                <span>{t.product.deliveryTimeline}</span>
                {openAccordion === "delivery" ? <ChevronUp className="w-4 h-4 text-amber-500" /> : <ChevronDown className="w-4 h-4 text-purple-500" />}
              </button>
              {openAccordion === "delivery" && (
                <div className="pt-1 pb-3 text-purple-900/80 dark:text-purple-200/80 leading-relaxed text-[11px] space-y-1">
                  <p>• {themeConfig.productDetails?.deliveryGuaranteeText || t.product.deliveryDetails}</p>
                  <p>• Inside Dhaka: ৳{advanceDhaka} | Outside Dhaka: ৳{advanceOutside}</p>
                </div>
              )}
            </div>

            <div className="border-b border-purple-200 dark:border-purple-900/40 pb-2">
              <button
                type="button"
                onClick={() => setOpenAccordion(openAccordion === "exchange" ? null : "exchange")}
                className="w-full flex items-center justify-between py-2 text-left font-bold text-slate-900 dark:text-white cursor-pointer"
              >
                <span>{t.product.exchange}</span>
                {openAccordion === "exchange" ? <ChevronUp className="w-4 h-4 text-amber-500" /> : <ChevronDown className="w-4 h-4 text-purple-500" />}
              </button>
              {openAccordion === "exchange" && (
                <div className="pt-1 pb-3 text-purple-900/80 dark:text-purple-200/80 leading-relaxed text-[11px]">
                  {themeConfig.productDetails?.returnGuaranteeText || t.product.exchangeDesc}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Real Dynamic Customer Reviews Section */}
      <section id="reviews" className="pt-8 border-t border-purple-200 dark:border-purple-900/40 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-white dark:bg-[#1D0332] rounded-2xl border border-purple-200 dark:border-purple-500/30 p-6 space-y-4 shadow-sm">
          <h2 className="text-lg font-black text-slate-900 dark:text-white">
            {isBD ? "রিভিউ লিখুন" : "Write a Customer Review"}
          </h2>
          {reviewNotice && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
              {reviewNotice}
            </div>
          )}
          <form onSubmit={handleReviewSubmit} className="space-y-3 text-xs">
            <div>
              <label className="block font-bold mb-1">{isBD ? "রেটিং" : "Rating"}</label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRevRating(star)}
                    className="p-1 cursor-pointer"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= revRating ? "text-amber-400 fill-current" : "text-purple-400/40"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block font-bold mb-1">{isBD ? "আপনার নাম *" : "Your Name *"}</label>
              <input
                type="text"
                required
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                placeholder={isBD ? "আপনার নাম" : "Full name"}
                className="w-full px-3 py-2 rounded-xl bg-purple-50 dark:bg-[#120220] border border-purple-200 dark:border-purple-500/30 focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">{isBD ? "শিরোনাম (ঐচ্ছিক)" : "Review Title"}</label>
              <input
                type="text"
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
                placeholder={isBD ? "যেমন: অসাধারণ কোয়ালিটি" : "e.g. Great quality"}
                className="w-full px-3 py-2 rounded-xl bg-purple-50 dark:bg-[#120220] border border-purple-200 dark:border-purple-500/30 focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">{isBD ? "মতামত *" : "Your Review *"}</label>
              <textarea
                rows={3}
                required
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder={isBD ? "পণ্যটি কেমন লেগেছে লিখুন..." : "Share your experience..."}
                className="w-full px-3 py-2 rounded-xl bg-purple-50 dark:bg-[#120220] border border-purple-200 dark:border-purple-500/30 focus:outline-none focus:border-amber-400"
              />
            </div>
            <button
              type="submit"
              disabled={submittingReview}
              className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider transition disabled:opacity-50"
            >
              {submittingReview ? "..." : isBD ? "রিভিউ সাবমিট করুন" : "Submit Review"}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              {isBD ? `ক্রেতাদের মতামত (${reviewCount})` : `Customer Reviews (${reviewCount})`}
            </h2>
            {reviewCount > 0 && (
              <div className="flex items-center gap-1.5 text-amber-400 font-black text-sm">
                <Star className="w-4 h-4 fill-current" />
                <span>{ratingAvg.toFixed(1)} / 5.0</span>
              </div>
            )}
          </div>

          {reviews.length === 0 ? (
            <div className="bg-white dark:bg-[#1D0332] rounded-2xl border border-purple-200 dark:border-purple-500/20 p-8 text-center text-xs text-purple-700/70 dark:text-purple-300/70">
              {isBD ? "এখনো কোনো রিভিউ নেই। আপনিই প্রথম রিভিউ দিন!" : "No reviews yet. Be the first to review this product!"}
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white dark:bg-[#1D0332] rounded-2xl border border-purple-200 dark:border-purple-500/25 p-4 space-y-1.5 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900 dark:text-white">{rev.customerName}</span>
                      {rev.isVerifiedPurchase && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" /> Verified Buyer
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: rev.rating || 5 }).map((_, idx) => (
                        <Star key={idx} className="w-3 h-3 fill-current" />
                      ))}
                    </div>
                  </div>
                  {rev.title && <p className="text-xs font-bold text-amber-500">{rev.title}</p>}
                  <p className="text-xs text-purple-900/80 dark:text-purple-200/85 leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 sm:pt-12 border-t border-purple-200 dark:border-purple-900/40">
          <h2 className="serif-title text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-6">
            {t.product.relatedTitle}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((p) => {
              let img = "/placeholder-product.svg";
              try {
                const parsed = typeof p.images === "string" ? JSON.parse(p.images) : p.images;
                if (Array.isArray(parsed) && parsed[0]) img = parsed[0];
                else if (typeof parsed === "string") img = parsed;
              } catch {}

              return (
                <Link
                  key={p.id}
                  href={`/product/${p.slug}`}
                  className="group bg-white dark:bg-[#1A032F] rounded-2xl border border-purple-200 dark:border-purple-500/30 overflow-hidden hover:border-amber-400 shadow-xs hover:shadow-lg transition flex flex-col justify-between"
                >
                  <div className="aspect-square bg-purple-50 dark:bg-[#150226] overflow-hidden relative">
                    <StoreImage
                      src={img}
                      alt={p.name}
                      fill
                      sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-cover group-hover:scale-105 transition duration-500"
                    />
                    <span className="absolute top-2 right-2 bg-[#120220]/90 text-amber-300 text-[9px] sm:text-[10px] font-black px-2 py-0.5 rounded shadow-sm border border-purple-500/40 backdrop-blur-xs">
                      {isBD ? `অগ্রিম: ${formatAdvance(advanceDhaka)}` : `Advance: ${formatAdvance(advanceDhaka)}`}
                    </span>
                  </div>
                  <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between space-y-2">
                    <div>
                      <div className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">{p.category}</div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate mt-1 group-hover:text-amber-600 transition">
                        {p.name}
                      </h4>
                    </div>

                    <div className="pt-2 border-t border-purple-100 dark:border-purple-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-amber-300 leading-tight">
                          {format(p.price)}
                        </div>
                        {p.compareAtPrice && (
                          <span className="text-[10px] text-slate-400 dark:text-purple-400/60 line-through block leading-tight mt-0.5">
                            {format(p.compareAtPrice)}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleQuickAdd(e, p)}
                        className="w-full sm:w-auto px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 active:scale-95 transition shadow-md flex items-center justify-center gap-1.5 text-[11px] font-black cursor-pointer whitespace-nowrap"
                      >
                        <ShoppingCart className="w-3.5 h-3.5 text-slate-950 shrink-0" />
                        <span>{t.catalog.quickBuy}</span>
                      </button>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
