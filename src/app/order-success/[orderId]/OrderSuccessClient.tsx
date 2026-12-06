"use client";

import { useEffect } from "react";
import Link from "next/link";
import { trackPurchase } from "@/lib/gtm";
import { CheckCircle, ArrowRight, MessageCircle, User } from "lucide-react";

export default function OrderSuccessClient({
  order,
  whatsapp = "8801570243305",
  brandName = "RayyanCart",
}: {
  order: any;
  whatsapp?: string;
  brandName?: string;
}) {
  useEffect(() => {
    try {
      localStorage.removeItem("rayyancart_items");
      window.dispatchEvent(new Event("cart-updated"));
    } catch {}
    trackPurchase({
      orderNumber: order.orderNumber,
      totalAmount: order.totalAmount,
      advanceAmount: order.advanceAmount,
      items: order.items || [],
    });
  }, [order]);

  const cleanWa = whatsapp.replace(/\D/g, "");

  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <div className="bg-[#1D0332] rounded-3xl border border-purple-500/30 p-8 shadow-2xl text-center space-y-6 text-white">
        <div className="w-16 h-16 rounded-full bg-purple-950/80 border border-amber-400/50 text-amber-300 mx-auto flex items-center justify-center shadow-lg shadow-purple-950/60">
          <CheckCircle className="w-10 h-10 text-amber-400" />
        </div>

        <div>
          <span className="text-xs font-black uppercase tracking-widest text-amber-300 bg-purple-900/80 px-3 py-1 rounded-full border border-purple-500/40">
            Order Confirmed &amp; Secured
          </span>
          <h1 className="serif-title text-3xl font-bold text-white mt-3">
            ধন্যবাদ, {order.customerName}!
          </h1>
          <p className="text-xs text-purple-300/80 mt-1">
            আপনার অর্ডার সফলভাবে গৃহীত হয়েছে। অর্ডার ট্র্যাকিং নম্বর:{" "}
            <strong className="font-mono text-amber-300">{order.orderNumber}</strong>
          </p>
        </div>

        <div className="bg-[#150226] rounded-2xl p-5 border border-purple-500/30 text-left space-y-3 text-xs">
          <div className="flex justify-between text-purple-300">
            <span>ডেলিভারি ঠিকানা:</span>
            <span className="font-medium text-white text-right max-w-xs">{order.address}</span>
          </div>
          {order.couponCode && (
            <div className="flex justify-between text-emerald-400 font-bold">
              <span>প্রয়োগকৃত কুপন ({order.couponCode}):</span>
              <span>-৳{Math.round(order.discountAmount).toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between text-purple-300">
            <span>মোট অর্ডার মূল্য:</span>
            <span className="font-black text-amber-300">৳{Math.round(order.totalAmount).toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-amber-400 font-bold border-t border-purple-900/40 pt-2">
            <span>অগ্রিম / পেমেন্ট স্টেটাস:</span>
            <span>৳{Math.round(order.advanceAmount).toLocaleString()} ({order.paymentStatus})</span>
          </div>
          <div className="flex justify-between text-white font-black">
            <span>ক্যাশ অন ডেলিভারিতে বাকি:</span>
            <span className="text-sm text-amber-300">৳{Math.round(order.dueAmount).toLocaleString()}</span>
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-lg shadow-amber-400/20 transition flex items-center justify-center gap-2"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            href="/account"
            className="px-6 py-3 rounded-xl border border-purple-500/40 bg-purple-900/40 text-purple-200 font-bold text-xs uppercase tracking-wider hover:bg-purple-900/70 hover:text-white transition flex items-center justify-center gap-2"
          >
            <User className="w-4 h-4 text-amber-400" />
            <span>Track in My Account</span>
          </Link>

          <a
            href={`https://wa.me/${cleanWa}?text=Hello%20${encodeURIComponent(brandName)},%20I%20placed%20order%20${encodeURIComponent(order.orderNumber)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 rounded-xl border border-emerald-500/40 bg-emerald-950/40 text-emerald-300 font-bold text-xs uppercase tracking-wider hover:bg-emerald-900/50 transition flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4 text-emerald-400" />
            <span>WhatsApp Support</span>
          </a>
        </div>
      </div>
    </div>
  );
}
