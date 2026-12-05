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
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#18042B]/95 backdrop-blur-md border-t border-purple-200 dark:border-purple-900/80 px-2 py-1.5 shadow-[0_-5px_20px_rgba(0,0,0,0.1)] dark:shadow-[0_-5px_20px_rgba(0,0,0,0.5)] select-none transition-colors duration-300"
      aria-label="Mobile Bottom Navigation"
    >
      <div className="max-w-md mx-auto flex items-center justify-between relative">
        
        {/* Tab 1: Home */}
        <Link
          href="/"
          className={`flex flex-col items-center justify-center flex-1 py-1 transition active:scale-95 ${
            pathname === "/"
              ? "text-amber-500 dark:text-amber-400 font-black"
              : "text-purple-900/70 dark:text-purple-300 hover:text-purple-950 dark:hover:text-white font-medium"
          }`}
        >
          <Home className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] leading-none">{isBD ? "হোম" : "Home"}</span>
        </Link>

        {/* Tab 2: Category */}
        <Link
          href="/#catalogue"
          onClick={scrollToCatalog}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition active:scale-95 ${
            pathname.startsWith("/category")
              ? "text-amber-500 dark:text-amber-400 font-black"
              : "text-purple-900/70 dark:text-purple-300 hover:text-purple-950 dark:hover:text-white font-medium"
          }`}
        >
          <Grid className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] leading-none">{isBD ? "ক্যাটাগরি" : "Categories"}</span>
        </Link>

        {/* Center Floating Elevated Cart Button (Exact Nagad Center Elevated Action Style) */}
        <div className="relative -top-4 flex flex-col items-center flex-1">
          <button
            onClick={openCartDrawer}
            className="w-13 h-13 rounded-full bg-gradient-to-tr from-amber-400 to-amber-500 text-slate-950 flex items-center justify-center shadow-xl border-4 border-[#FAF7FD] dark:border-[#120220] transition active:scale-90 relative"
            title="Open Shopping Bag"
            aria-label="Open Shopping Bag"
          >
            <ShoppingBag className="w-6 h-6 text-slate-950" />
            {totalCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-600 text-white font-black text-[10px] min-w-5 h-5 px-1 rounded-full flex items-center justify-center shadow-md animate-pulse">
                {totalCount}
              </span>
            )}
          </button>
          <span className="text-[10px] font-black text-amber-600 dark:text-amber-300 mt-0.5 leading-none">
            {isBD ? "কার্ট" : "Bag"}
          </span>
        </div>

        {/* Tab 4: Live Order Tracking */}
        <Link
          href="/account"
          className={`flex flex-col items-center justify-center flex-1 py-1 transition active:scale-95 ${
            pathname === "/account"
              ? "text-amber-500 dark:text-amber-400 font-black"
              : "text-purple-900/70 dark:text-purple-300 hover:text-purple-950 dark:hover:text-white font-medium"
          }`}
        >
          <Truck className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] leading-none">{isBD ? "ট্র্যাক" : "Track"}</span>
        </Link>

        {/* Tab 5: Profile / Care */}
        <Link
          href="/account"
          className="flex flex-col items-center justify-center flex-1 py-1 text-purple-900/70 dark:text-purple-300 hover:text-purple-950 dark:hover:text-white font-medium transition active:scale-95"
        >
          <User className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] leading-none">{isBD ? "প্রোফাইল" : "Profile"}</span>
        </Link>

      </div>
    </nav>
  );
}
