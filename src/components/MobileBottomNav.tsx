"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart, openCartDrawer } from "@/lib/cartStore";
import { useTranslation } from "@/lib/i18n";
import { Home, Grid, ShoppingBag, Truck, User } from "lucide-react";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { totalCount } = useCart();
  const { isBD } = useTranslation();

  // Hide on admin routes
  if (pathname && pathname.startsWith("/admin")) {
    return null;
  }

  const scrollToCatalog = () => {
    if (pathname === "/") {
      const el = document.getElementById("catalogue");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
  };

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0D0A10]/95 backdrop-blur-md border-t border-stone-200 dark:border-white/10 px-2 py-1.5 select-none transition-colors duration-200"
      aria-label="Mobile Bottom Navigation"
    >
      <div className="max-w-md mx-auto flex items-center justify-between relative">
        
        {/* Tab 1: Home */}
        <Link
          href="/"
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
            pathname === "/"
              ? "text-stone-900 dark:text-[#E5A93C] font-medium"
              : "text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white"
          }`}
        >
          <Home className="w-5 h-5 mb-0.5" strokeWidth={1.5} />
          <span className="text-[11px] leading-none">{isBD ? "হোম" : "Home"}</span>
        </Link>

        {/* Tab 2: Category */}
        <Link
          href="/#categories"
          onClick={scrollToCatalog}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
            pathname.startsWith("/category")
              ? "text-stone-900 dark:text-[#E5A93C] font-medium"
              : "text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white"
          }`}
        >
          <Grid className="w-5 h-5 mb-0.5" strokeWidth={1.5} />
          <span className="text-[11px] leading-none">{isBD ? "ক্যাটাগরি" : "Categories"}</span>
        </Link>

        {/* Center Bag Button */}
        <div className="relative -top-3 flex flex-col items-center flex-1">
          <button
            onClick={openCartDrawer}
            className="w-12 h-12 rounded-full bg-stone-900 dark:bg-[#E5A93C] text-white dark:text-stone-950 flex items-center justify-center shadow-lg border-4 border-[#FAF8F5] dark:border-[#0D0A10] transition-transform active:scale-95 relative"
            title="Open Shopping Bag"
            aria-label="Open Shopping Bag"
          >
            <ShoppingBag className="w-5 h-5" strokeWidth={1.5} />
            {totalCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-600 text-white font-semibold text-[10px] min-w-5 h-5 px-1 rounded-full flex items-center justify-center tabular-nums">
                {totalCount}
              </span>
            )}
          </button>
          <span className="text-[11px] font-medium text-stone-700 dark:text-stone-300 mt-0.5 leading-none">
            {isBD ? "ব্যাগ" : "Bag"}
          </span>
        </div>

        {/* Tab 4: Live Order Tracking */}
        <Link
          href="/account"
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
            pathname === "/account"
              ? "text-stone-900 dark:text-[#E5A93C] font-medium"
              : "text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white"
          }`}
        >
          <Truck className="w-5 h-5 mb-0.5" strokeWidth={1.5} />
          <span className="text-[11px] leading-none">{isBD ? "ট্র্যাক" : "Track"}</span>
        </Link>

        {/* Tab 5: Profile */}
        <Link
          href="/account"
          className="flex flex-col items-center justify-center flex-1 py-1 text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white transition-colors"
        >
          <User className="w-5 h-5 mb-0.5" strokeWidth={1.5} />
          <span className="text-[11px] leading-none">{isBD ? "প্রোফাইল" : "Profile"}</span>
        </Link>

      </div>
    </nav>
  );
}
