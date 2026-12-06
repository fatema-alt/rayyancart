"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cartStore";
import { useCurrency } from "@/lib/currencyStore";
import { X, Trash2, Plus, Minus, ArrowRight, ShieldCheck, ShoppingBag } from "lucide-react";
import StoreImage from "@/components/StoreImage";

export default function CartDrawer() {
  const pathname = usePathname();
  const { items, totalAmount, totalCount, isOpen, updateQty, removeFromCart, closeCartDrawer } = useCart();
  const { format, formatAdvance, countryConfig } = useCurrency();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCartDrawer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, closeCartDrawer]);

  if (pathname && pathname.startsWith("/admin")) {
    return null;
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-label="Shopping Bag">
      {/* Backdrop */}
      <div
        onClick={closeCartDrawer}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <aside className="w-screen max-w-md bg-[#18042B] text-slate-100 border-l border-purple-500/30 shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-4 bg-[#240046] border-b border-purple-500/30 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm text-white">Your Bag</span>
              <span className="text-xs bg-purple-900/80 text-purple-200 border border-purple-500/30 px-2.5 py-0.5 rounded-full font-bold">
                {totalCount} {totalCount === 1 ? "item" : "items"}
              </span>
            </div>
            <button
              onClick={closeCartDrawer}
              className="p-1.5 rounded-lg text-purple-300 hover:text-white hover:bg-purple-800/40 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                <div className="w-16 h-16 rounded-full bg-purple-950/60 border border-purple-500/30 flex items-center justify-center text-amber-300">
                  <ShoppingBag className="w-8 h-8 text-amber-300" />
                </div>
                <h3 className="font-bold text-white text-base">Your shopping bag is empty</h3>
                <p className="text-xs text-purple-300/80 max-w-xs">
                  Discover curated silhouettes across Men, Women, Baby, and Gen-Z streetwear.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    closeCartDrawer();
                    setTimeout(() => {
                      if (typeof window !== "undefined") {
                        if (window.location.pathname === "/") {
                          const el = document.getElementById("catalogue");
                          if (el) {
                            el.scrollIntoView({ behavior: "smooth" });
                            return;
                          }
                        }
                        window.location.href = "/#catalogue";
                      }
                    }, 80);
                  }}
                  className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 text-xs font-black uppercase tracking-wider hover:brightness-110 shadow-lg shadow-amber-400/20 transition inline-block text-center cursor-pointer active:scale-95 select-none"
                >
                  Explore Collection
                </button>
              </div>
            ) : (
              items.map((item) => (
                <div key={`${item.id}-${item.size || ""}-${item.color || ""}`} className="flex gap-3.5 pb-4 border-b border-purple-900/40">
                  <StoreImage
                    src={item.image}
                    alt={item.name}
                    width={64}
                    height={80}
                    sizes="64px"
                    className="w-16 h-20 rounded-lg object-cover bg-[#120220] border border-purple-500/30 shrink-0"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                        {item.category}
                      </div>
                      <h4 className="text-xs font-bold text-white truncate mt-0.5">{item.name}</h4>
                      {(item.size || item.color) && (
                        <p className="text-[11px] text-purple-300/80 mt-0.5">
                          {item.size ? `Size: ${item.size}` : ""}
                          {item.size && item.color ? " • " : ""}
                          {item.color ? item.color : ""}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <div className="text-xs font-black text-amber-300">
                        {format(item.price * item.quantity)}
                      </div>

                      <div className="flex items-center gap-2 border border-purple-500/30 rounded-md px-1.5 py-0.5 bg-[#120220]">
                        <button
                          onClick={() => updateQty(item.id, item.quantity - 1, item.size, item.color)}
                          className="text-purple-300 hover:text-white p-0.5"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold text-white px-1">{item.quantity}</span>
                        <button
                          onClick={() => updateQty(item.id, item.quantity + 1, item.size, item.color)}
                          className="text-purple-300 hover:text-white p-0.5"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.id, item.size, item.color)}
                        className="text-purple-400 hover:text-rose-400 p-1 transition"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & Partial Payment Summary */}
          {items.length > 0 && (
            <div className="p-4 border-t border-purple-500/30 bg-[#120220] space-y-3">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-purple-300">
                  <span>Product Subtotal</span>
                  <span className="font-bold text-white">{format(totalAmount)}</span>
                </div>
                <div className="flex justify-between text-amber-300 font-black bg-purple-900/40 border border-purple-500/40 p-2.5 rounded-lg">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-amber-400" />
                    <span>Advance to Confirm ({countryConfig.code}):</span>
                  </span>
                  <span>{formatAdvance()}</span>
                </div>
              </div>

              <Link
                href="/checkout"
                onClick={closeCartDrawer}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-lg shadow-amber-400/20 transition flex items-center justify-center gap-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <p className="text-[10px] text-center text-purple-400/70">
                Delivering to: {countryConfig.flag} {countryConfig.name} ({countryConfig.code}) • {countryConfig.deliveryCourier}
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
