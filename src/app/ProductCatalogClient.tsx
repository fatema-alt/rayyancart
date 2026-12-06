"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCart, openCartDrawer } from "@/lib/cartStore";
import { DEFAULT_CATEGORIES, StoreCategory } from "@/lib/categoriesStore";
import type { PublicStorefrontBootstrap } from "@/lib/settingsStore";
import { useStoreConfig } from "@/context/StoreConfigContext";
import { DEFAULT_THEME_CONFIG, StorefrontThemeConfig } from "@/lib/themeConfig";
import { buildDefaultHomeDocument } from "@/lib/pageBuilder";
import PageBlockRenderer from "@/components/PageBlockRenderer";
import { ShoppingBag, MessageCircle } from "lucide-react";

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

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [liveSearch, setLiveSearch] = useState(initialSearch);

  useEffect(() => {
    const q = searchParams?.get("search");
    if (typeof q === "string") {
      setLiveSearch(q);
      if (q.trim()) {
        setTimeout(() => {
          const el = document.getElementById("catalogue");
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }, 150);
      }
    }
  }, [searchParams]);

  const blocks = useMemo(() => {
    if (liveConfig?.homePageDocument?.blocks && liveConfig.homePageDocument.blocks.length > 0) {
      return liveConfig.homePageDocument.blocks;
    }
    return buildDefaultHomeDocument(themeConfig).blocks;
  }, [liveConfig?.homePageDocument, themeConfig]);

  const handleToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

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

      {/* Dynamic Page Builder Blocks */}
      {blocks.map((block) => (
        <PageBlockRenderer
          key={block.id}
          block={block}
          products={initialProducts}
          categories={categories}
          whatsappNumber={whatsappNumber}
          advanceDhaka={advanceDhaka}
          initialSearch={liveSearch}
          onToast={handleToast}
        />
      ))}
    </div>
  );
}
