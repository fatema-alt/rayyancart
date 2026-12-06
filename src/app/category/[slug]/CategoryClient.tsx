"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { addToCart } from "@/lib/cartStore";
import { useCurrency } from "@/lib/currencyStore";
import { useTranslation } from "@/lib/i18n";
import { ShoppingBag, ShoppingCart, ArrowUpDown, ChevronRight, Check } from "lucide-react";
import StoreImage from "@/components/StoreImage";

export default function CategoryClient({
  slug,
  categoryInfo,
  initialProducts = [],
}: {
  slug: string;
  categoryInfo: {
    name: string;
    headline: string;
    tagline: string;
    bannerImage: string;
    accentColor: string;
  };
  initialProducts: any[];
}) {
  const { format, formatAdvance, isBD } = useCurrency();
  const { t } = useTranslation();
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">("featured");
  const [addedId, setAddedId] = useState<string | null>(null);

  const englishCategoryMetas: Record<string, { headline: string; tagline: string }> = {
    "learning-toys": {
      headline: "Learning Toys & Early Development Books",
      tagline: "Montessori wooden puzzles, talking flashcards, LCD writing tablets & interactive sound books.",
    },
    "baby-clothing": {
      headline: "Premium Baby Clothing & Swaddles",
      tagline: "100% organic soft cotton rompers, swaddle blankets & cozy sleepsuits for sensitive baby skin.",
    },
    "feeding-nursing": {
      headline: "Baby Feeding Essentials & Mother Care",
      tagline: "Anti-colic feeding bottles, food-grade silicone tableware, breast pumps & diaper bags.",
    },
    "bath-skincare": {
      headline: "Baby Bath, Skincare & Grooming Kits",
      tagline: "Electric baby nail trimmers, bamboo hooded towels, and tear-free infant essentials.",
    },
    "sleep-bedding": {
      headline: "Nursery Bedding, Kantha & Kids Home",
      tagline: "Pure cotton handcrafted swaddles, anti-flat baby pillows, and mosquito-net bedding sets.",
    },
    baby: {
      headline: "Complete Baby Care & Kids Collection",
      tagline: "Learning toys, organic clothing, feeding essentials, bedding & comprehensive baby care.",
    },
  };

  const currentHeadline = isBD
    ? categoryInfo.headline
    : (englishCategoryMetas[slug.toLowerCase()]?.headline || `${categoryInfo.name} Collection`);

  const currentTagline = isBD
    ? categoryInfo.tagline
    : (englishCategoryMetas[slug.toLowerCase()]?.tagline || `Explore premium ${categoryInfo.name} with verified quality.`);

  const getEnglishProductDesc = (p: any): string => {
    if (p.metaDesc && !/[\u0980-\u09FF]/.test(p.metaDesc)) return p.metaDesc;
    const name = (p.name || "").toLowerCase();
    const cat = (p.category || "").toLowerCase();
    if (cat.includes("toy") || name.includes("toy") || name.includes("flashcard") || name.includes("puzzle")) {
      return "Montessori early learning and cognitive sensory development essential.";
    }
    if (cat.includes("cloth") || name.includes("romper") || name.includes("cotton") || name.includes("swaddle")) {
      return "100% organic ultra-soft breathable cotton designed for delicate baby skin.";
    }
    if (cat.includes("feed") || name.includes("feeder") || name.includes("bottle") || name.includes("food")) {
      return "BPA-free food-grade certified safe baby feeding and weaning essential.";
    }
    if (cat.includes("bath") || name.includes("towel") || name.includes("trimmer") || name.includes("wash")) {
      return "Gentle hypoallergenic baby bath, grooming and infant daily care.";
    }
    if (cat.includes("sleep") || name.includes("bed") || name.includes("kantha") || name.includes("pillow")) {
      return "Handcrafted pure soft breathable cotton nursery bedding and swaddle.";
    }
    return "Certified infant-safe premium essential with verified pediatric quality.";
  };

  // Extract unique subcategories
  const subCategories = useMemo(() => {
    const set = new Set<string>();
    initialProducts.forEach((p) => {
      if (p.subCategory) set.add(p.subCategory);
    });
    return ["ALL", ...Array.from(set)];
  }, [initialProducts]);

  // Filter & Sort
  const filteredProducts = useMemo(() => {
    let result = [...initialProducts];

    if (selectedSubCategory !== "ALL") {
      result = result.filter((p) => p.subCategory === selectedSubCategory);
    }

    if (sortBy === "price-asc") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      result.sort((a, b) => b.price - a.price);
    }

    return result;
  }, [initialProducts, selectedSubCategory, sortBy]);

  const handleQuickAdd = (p: any, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    let primaryImg = "/placeholder-product.svg";
    try {
      const parsed = typeof p.images === "string" ? JSON.parse(p.images) : p.images;
      if (Array.isArray(parsed) && parsed[0]) primaryImg = parsed[0];
      else if (typeof parsed === "string") primaryImg = parsed;
    } catch {
      // ignore
    }

    const sizes = p.sizes ? p.sizes.split(",") : ["M"];

    addToCart(
      {
        id: p.id,
        name: p.name,
        price: p.price,
        image: primaryImg,
        category: p.category,
        size: sizes[0]?.trim() || "M",
      },
      1
    );

    setAddedId(p.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  return (
    <div className="min-h-screen bg-[#FAF7FD] dark:bg-[#120220] text-slate-900 dark:text-slate-100 pb-24 sm:pb-20 transition-colors duration-300">
      {/* Category Hero Banner */}
      <div className={`relative bg-gradient-to-r ${categoryInfo.accentColor} text-white py-12 sm:py-20 px-4 sm:px-6 lg:px-8 overflow-hidden border-b border-purple-900/40`}>
        <div className="absolute inset-0 opacity-20 mix-blend-overlay">
          <StoreImage
            src={categoryInfo.bannerImage}
            alt={categoryInfo.name}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>

        <div className="max-w-7xl mx-auto relative z-10 space-y-3 sm:space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-purple-200">
            <Link href="/" className="hover:text-amber-300 transition">{isBD ? "হোম" : "Home"}</Link>
            <ChevronRight className="w-3.5 h-3.5 text-purple-400" />
            <span className="text-amber-300 font-bold">{categoryInfo.name}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white break-words">
            {currentHeadline}
          </h1>

          <p className="text-xs sm:text-sm text-purple-200/90 max-w-2xl leading-relaxed">
            {currentTagline}
          </p>

          <div className="pt-1 sm:pt-2 flex items-center gap-2 text-[11px] font-bold text-amber-300 flex-wrap">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse flex-shrink-0"></span>
            <span>
              {isBD
                ? "জিরো-রিস্ক পলিসি: মাত্র ৳৭০ অগ্রিম ডেলিভারি চার্জ দিয়ে কনফার্ম করুন, বাকি ক্যাশে!"
                : `Zero-Risk Policy: Confirm order with ${formatAdvance()} advance delivery fee, rest upon delivery!`}
            </span>
          </div>
        </div>
      </div>

      {/* Main Catalog Viewport */}
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {/* Controls: Subcategory filter & Sorting */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-purple-200 dark:border-purple-900/40">
          {/* Subcategory Horizontal Scrollable Pills */}
          <div className="flex items-center gap-1.5 text-xs font-bold overflow-x-auto whitespace-nowrap scrollbar-none py-1 max-w-full">
            {subCategories.map((sub) => (
              <button
                key={sub}
                onClick={() => setSelectedSubCategory(sub)}
                className={`px-3.5 py-1.5 rounded-full transition cursor-pointer flex-shrink-0 ${
                  selectedSubCategory === sub
                    ? "bg-amber-400 text-slate-950 font-black shadow-lg shadow-amber-400/20"
                    : "bg-purple-100 dark:bg-[#240046] text-purple-900 dark:text-purple-200 border border-purple-200 dark:border-purple-500/30 hover:border-amber-400"
                }`}
              >
                {sub === "ALL" ? (isBD ? "সব প্রোডাক্ট" : "All Items") : sub}
              </button>
            ))}
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2 text-xs flex-shrink-0">
            <span className="text-purple-700 dark:text-purple-300 font-semibold flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              <span>{isBD ? "সর্ট:" : "Sort:"}</span>
            </span>
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-[#240046] border border-purple-200 dark:border-purple-500/30 text-slate-900 dark:text-white font-semibold focus:outline-none focus:border-amber-400 cursor-pointer"
            >
              <option value="featured">{isBD ? "ফিচার্ড পণ্য" : "Featured First"}</option>
              <option value="price-asc">{isBD ? "দাম: কম থেকে বেশি" : "Price: Low to High"}</option>
              <option value="price-desc">{isBD ? "দাম: বেশি থেকে কম" : "Price: High to Low"}</option>
            </select>
          </div>
        </div>

        {/* Product Count Header */}
        <div className="text-xs text-purple-700 dark:text-purple-300 font-semibold">
          {isBD ? (
            <>মোট <strong className="text-amber-600 dark:text-amber-300 font-black">{filteredProducts.length}</strong> টি পণ্য প্রদর্শিত হচ্ছে</>
          ) : (
            <>Showing <strong className="text-amber-600 dark:text-amber-300 font-black">{filteredProducts.length}</strong> curated {categoryInfo.name} pieces</>
          )}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white dark:bg-[#1D0332] rounded-3xl border border-purple-200 dark:border-purple-500/30 p-10 sm:p-16 text-center space-y-3 shadow-xs dark:shadow-md">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              {isBD ? "এই সাব-ক্যাটাগরিতে বর্তমানে কোনো প্রোডাক্ট নেই" : "No products found in this collection"}
            </h3>
            <p className="text-xs text-purple-700/80 dark:text-purple-300">
              {isBD ? "শীঘ্রই নতুন ড্রপ আসছে। অন্যান্য কালেকশন দেখুন।" : "New arrivals coming soon. Browse other collections."}
            </p>
            <button
              onClick={() => setSelectedSubCategory("ALL")}
              className="mt-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-xs hover:brightness-110 shadow-lg shadow-amber-400/20 cursor-pointer"
            >
              {isBD ? `সব ${categoryInfo.name} পণ্য দেখুন` : `Show All ${categoryInfo.name} Items`}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-6">
            {filteredProducts.map((p) => {
              let primaryImg = "/placeholder-product.svg";
              try {
                const parsed = typeof p.images === "string" ? JSON.parse(p.images) : p.images;
                if (Array.isArray(parsed) && parsed[0]) primaryImg = parsed[0];
                else if (typeof parsed === "string") primaryImg = parsed;
              } catch {
                // ignore
              }

              return (
                <div
                  key={p.id}
                  className="group bg-white dark:bg-[#1A032F] rounded-2xl overflow-hidden border border-purple-200 dark:border-purple-900/60 hover:border-amber-400 dark:hover:border-purple-500/80 shadow-xs dark:shadow-md hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
                >
                  <Link href={`/product/${p.slug}`} className="block relative aspect-square overflow-hidden bg-purple-50 dark:bg-[#150226]">
                    <StoreImage
                      src={primaryImg}
                      alt={p.name}
                      fill
                      sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Anti Fraud Advance Badge */}
                    <span className="absolute top-2 right-2 bg-[#120220]/90 text-amber-300 text-[9px] sm:text-[10px] font-black px-2 py-0.5 rounded shadow-sm border border-purple-500/40 backdrop-blur-xs">
                      {isBD ? `অগ্রিম: ${formatAdvance()}` : `Advance: ${formatAdvance()}`}
                    </span>

                    {p.subCategory && (
                      <span className="absolute top-2 left-2 bg-[#240046]/90 text-amber-300 text-[9px] sm:text-[10px] font-bold px-2 py-0.5 rounded border border-purple-500/30 backdrop-blur-xs max-w-[80%] truncate">
                        {p.subCategory}
                      </span>
                    )}
                  </Link>

                  <div className="p-2.5 sm:p-3.5 space-y-2 sm:space-y-3 flex-1 flex flex-col justify-between">
                    <div>
                      <Link href={`/product/${p.slug}`}>
                        <h3 className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition line-clamp-1">
                          {p.name}
                        </h3>
                      </Link>
                      <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-purple-300/70 line-clamp-2 mt-0.5">
                        {isBD ? p.description : getEnglishProductDesc(p)}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-purple-100 dark:border-purple-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-black text-xs sm:text-sm md:text-base text-slate-900 dark:text-amber-300 leading-tight">
                          {format(p.price)}
                        </div>
                        {p.compareAtPrice && (
                          <span className="text-[10px] sm:text-xs text-slate-400 dark:text-purple-400/60 line-through block leading-tight mt-0.5">
                            {format(p.compareAtPrice)}
                          </span>
                        )}
                      </div>

                      <button
                        onClick={(e) => handleQuickAdd(p, e)}
                        className={`w-full sm:w-auto px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 text-[11px] sm:text-xs font-black whitespace-nowrap shadow-md ${
                          addedId === p.id
                            ? "bg-emerald-500 text-white"
                            : "bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 active:scale-95"
                        }`}
                        title="Make it Yours"
                      >
                        {addedId === p.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-white shrink-0" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="w-3.5 h-3.5 text-slate-950 shrink-0" />
                            <span>Make it Yours</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
