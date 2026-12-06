"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cartStore";
import { useCurrency } from "@/lib/currencyStore";
import { useStoreConfig } from "@/context/StoreConfigContext";
import { trackBeginCheckout } from "@/lib/gtm";
import StoreImage from "@/components/StoreImage";
import {
  ShieldCheck,
  CheckCircle,
  ArrowRight,
  Globe,
  MapPin,
  Plane,
  Tag,
  X,
} from "lucide-react";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalAmount } = useCart();
  const { country, countryConfig, countries, setCountry, format, formatAdvance } = useCurrency();
  const { config } = useStoreConfig();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [destinationBgd, setDestinationBgd] = useState<string>("INSIDE_DHAKA");
  const [addressBgd, setAddressBgd] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [city, setCity] = useState("");
  const [stateProvince, setStateProvince] = useState("");
  const [postalCode, setPostalCode] = useState("");

  const [paymentMode, setPaymentMode] = useState<"PARTIAL_ADVANCE" | "FULL_PAYMENT" | "STRIPE" | "BKASH">("PARTIAL_ADVANCE");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Coupon State
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountAmount: number; message: string } | null>(null);
  const [couponError, setCouponError] = useState("");
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const isBgd = country === "BGD";
  const advanceDhaka = config?.pricing?.advanceDhaka || 70;
  const advanceOutside = config?.pricing?.advanceOutside || 130;
  const fullPayDiscountPct = config?.pricing?.fullPaymentDiscountPct ?? 5;

  const bdZones = (config?.shippingZones || []).filter((z) => z.countryCode === "BGD");
  const selectedBdZone = bdZones.find((z) => z.code === destinationBgd);

  let deliveryChargeBdt = isBgd
    ? selectedBdZone
      ? selectedBdZone.freeShippingMinBdt && totalAmount >= selectedBdZone.freeShippingMinBdt
        ? 0
        : selectedBdZone.deliveryFeeBdt
      : destinationBgd === "INSIDE_DHAKA"
      ? advanceDhaka
      : advanceOutside
    : countryConfig.deliveryFeeBdt;

  const couponDiscount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const discountedSubtotal = Math.max(0, totalAmount - couponDiscount);
  const grandTotal = discountedSubtotal + deliveryChargeBdt;

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("payment_failed") === "1") {
        setErrorMsg("Payment failed or was not completed. Please try again or choose another payment method.");
      } else if (params.get("cancelled") === "1") {
        setErrorMsg("Payment was cancelled. Your bag items are still saved—you can complete your order anytime.");
      } else if (params.get("error")) {
        setErrorMsg("Unable to verify payment session. Please try again.");
      }
    }
  }, []);

  useEffect(() => {
    if (items.length > 0) {
      trackBeginCheckout(grandTotal, items);
    }
  }, [items.length]);

  useEffect(() => {
    if (!isBgd && paymentMode === "PARTIAL_ADVANCE") {
      setPaymentMode("STRIPE");
    }
  }, [country]);

  useEffect(() => {
    fetch("/api/customer/auth")
      .then((res) => res.json())
      .then((data) => {
        if (data.loggedIn && data.customer) {
          if (data.customer.name) setFullName(data.customer.name);
          if (data.customer.email) setEmail(data.customer.email);
          if (data.customer.phone) {
            setPhone(data.customer.phone.replace(/^(\+880|\+88|\+1|\+44|\+61|\+49|\+65|\+971)/, ""));
          }
          if (isBgd && data.customer.address) setAddressBgd(data.customer.address);
          if (isBgd && data.customer.city && data.customer.city !== "Dhaka") setDestinationBgd("OUTSIDE_DHAKA");
        }
      })
      .catch(() => {});
  }, [isBgd]);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCheckingCoupon(true);
    setCouponError("");
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput.trim(), subtotal: totalAmount }),
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        setAppliedCoupon({
          code: data.code,
          discountAmount: data.discountAmount,
          message: data.message,
        });
      } else {
        setAppliedCoupon(null);
        setCouponError(data.message || "Invalid coupon code");
      }
    } catch {
      setCouponError("Could not verify coupon");
    } finally {
      setCheckingCoupon(false);
    }
  };

  const captureLead = (capturedPhone?: string) => {
    const rawPhone = capturedPhone || phone;
    if (!rawPhone || rawPhone.trim().length < 8 || items.length === 0) return;

    let finalPhone = rawPhone.trim();
    if (isBgd) {
      const digits = finalPhone.replace(/[^0-9]/g, "");
      finalPhone = digits.startsWith("880") ? "0" + digits.slice(3) : digits.length === 10 ? "0" + digits : digits;
    } else {
      finalPhone = `${countryConfig.phonePrefix}${finalPhone.replace(/^\+/, "")}`;
    }

    const finalAddress = isBgd
      ? addressBgd.trim()
      : `${streetAddress.trim()}, ${city.trim()} ${postalCode.trim()}`.trim();

    fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: fullName.trim() || undefined,
        customerPhone: finalPhone,
        customerEmail: email.trim() || undefined,
        destination: isBgd ? destinationBgd : `INTERNATIONAL_${country}`,
        address: finalAddress || undefined,
        cartItems: items.map((i) => ({
          id: i.id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          size: i.size,
          color: i.color,
          image: i.image,
        })),
        subtotal: totalAmount,
      }),
    }).catch(() => {});
  };

  useEffect(() => {
    const digits = phone.replace(/[^0-9]/g, "");
    if (digits.length >= 10 && items.length > 0) {
      const timer = setTimeout(() => {
        captureLead(phone);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [phone, fullName, addressBgd, items.length]);

  const dueOnDelivery = paymentMode === "PARTIAL_ADVANCE" ? discountedSubtotal : 0;
  const fullDiscountAmt =
    paymentMode === "FULL_PAYMENT" && fullPayDiscountPct > 0
      ? Math.round(grandTotal * (fullPayDiscountPct / 100))
      : 0;
  const fullPayable = Math.max(0, grandTotal - fullDiscountAmt);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName.trim() || !phone.trim()) {
      setErrorMsg("Please enter your full name and contact number.");
      return;
    }
    if (isBgd && !addressBgd.trim()) {
      setErrorMsg("অনুগ্রহ করে আপনার সম্পূর্ণ ডেলিভারি ঠিকানা প্রদান করুন।");
      return;
    }
    if (!isBgd && (!streetAddress.trim() || !city.trim() || !postalCode.trim())) {
      setErrorMsg("Please fill in your street address, city, and postal code for international shipping.");
      return;
    }
    if (items.length === 0) {
      setErrorMsg(isBgd ? "আপনার কার্টে কোনো প্রোডাক্ট নেই!" : "Your shopping bag is empty!");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    const finalAddress = isBgd
      ? addressBgd
      : `${streetAddress}, ${city}, ${stateProvince || ""} ${postalCode}, ${countryConfig.name}`;

    let finalPhone = phone.trim();
    if (isBgd) {
      const digits = finalPhone.replace(/[^0-9]/g, "");
      finalPhone = digits.startsWith("880") ? "0" + digits.slice(3) : digits.length === 10 ? "0" + digits : digits;
    } else {
      finalPhone = `${countryConfig.phonePrefix}${finalPhone.replace(/^\+/, "")}`;
    }

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: fullName.trim(),
          customerPhone: finalPhone,
          customerEmail: email.trim() || undefined,
          destination: isBgd ? destinationBgd : `INTERNATIONAL_${country}`,
          countryCode: country,
          address: finalAddress,
          paymentMode,
          couponCode: appliedCoupon?.code || undefined,
          courierName: isBgd ? selectedBdZone?.courierName || "STEADFAST" : countryConfig.deliveryCourier,
          items,
        }),
      });

      const data = await res.json();
      if (res.ok && data.orderId) {
        const isOnlineGateway = paymentMode === "STRIPE" || paymentMode === "BKASH";
        if (isOnlineGateway) {
          if (data.redirectUrl) {
            window.location.href = data.redirectUrl;
          } else {
            setErrorMsg(data.message || "Payment gateway did not return a checkout URL.");
          }
        } else {
          localStorage.removeItem("rayyancart_items");
          window.dispatchEvent(new Event("cart-updated"));
          router.push(`/order-success/${data.orderId}?token=${data.publicToken || ""}`);
        }
      } else {
        setErrorMsg(data.message || (isBgd ? "অর্ডার প্লেস করতে সমস্যা হয়েছে।" : "Failed to place order."));
      }
    } catch {
      setErrorMsg(isBgd ? "সার্ভারে কানেক্ট করতে সমস্যা হচ্ছে।" : "Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-10">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-900/60 text-amber-300 border border-purple-500/30 text-xs font-black mb-2">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>Anti-Fraud Verified Checkout</span>
          </div>
          <h1 className="serif-title text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            {isBgd ? "Secure Order Confirmation" : `Worldwide Checkout (${countryConfig.code})`}
          </h1>
          <p className="text-purple-800/80 dark:text-purple-200/90 text-xs sm:text-sm mt-1">
            {isBgd ? (
              <>Pay only <strong className="text-amber-500 dark:text-amber-300">advance delivery charge (৳{deliveryChargeBdt})</strong> to secure your order. Remaining bill is paid in Cash on delivery!</>
            ) : (
              <>Delivering directly to <strong className="text-amber-400">{countryConfig.name}</strong> via <strong>{countryConfig.deliveryCourier}</strong>.</>
            )}
          </p>
        </div>

        <div className="bg-[#1D0332] p-1.5 rounded-2xl flex items-center gap-1 overflow-x-auto border border-purple-500/30">
          <span className="text-[10px] font-black uppercase tracking-wider text-purple-300/80 px-2 flex items-center gap-1">
            <Globe className="w-3.5 h-3.5 text-amber-400" />
            <span>Market:</span>
          </span>
          {countries.map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => setCountry(c.code)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition ${
                country === c.code
                  ? "bg-amber-400 text-slate-950 font-black shadow-md shadow-amber-400/20"
                  : "bg-[#240046] text-purple-200 hover:bg-purple-800"
              }`}
            >
              <span>{c.code}</span>
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-200 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6 bg-[#1D0332] p-6 rounded-2xl border border-purple-500/25 shadow-xl text-white">
          <div className="flex items-center justify-between pb-3 border-b border-purple-900/40">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-white flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 text-[10px] flex items-center justify-center font-black">1</span>
              Shipping &amp; Contact Details
            </h2>
            <div className="flex items-center gap-1.5 text-xs font-bold text-purple-200 bg-[#240046] px-2.5 py-1 rounded-lg border border-purple-500/30">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              <span>{countryConfig.name} ({countryConfig.code})</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-purple-200 mb-1">
                {isBgd ? "আপনার পূর্ণ নাম *" : "Full Name *"}
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                onBlur={() => captureLead()}
                placeholder={isBgd ? "যেমন: তানভীর আহমেদ" : "e.g. John Smith"}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white placeholder-purple-300/40 text-xs focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-purple-200 mb-1">
                {isBgd ? "মোবাইল নম্বর (SMS ট্র্যাকিংয়ের জন্য) *" : "Phone Number *"}
              </label>
              <div className="relative">
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  onBlur={() => captureLead()}
                  placeholder={isBgd ? "01XXXXXXXXX" : "Phone number"}
                  className="w-full pl-14 pr-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white placeholder-purple-300/40 text-xs focus:outline-none focus:border-amber-400"
                />
                <span className="absolute left-3 top-2.5 text-xs font-black text-amber-400">
                  {countryConfig.phonePrefix}
                </span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-purple-200 mb-1">
              {isBgd ? "ইমেইল (ঐচ্ছিক - ইনভয়েস ও ট্র্যাকিং)" : "Email (Optional - Order Receipt)"}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white placeholder-purple-300/40 text-xs focus:outline-none focus:border-amber-400"
            />
          </div>

          {isBgd ? (
            <div>
              <label className="block text-xs font-bold text-purple-200 mb-1.5">ডেলিভারি এরিয়া সিলেক্ট করুন *</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(bdZones.length > 0
                  ? bdZones
                  : [
                      { code: "INSIDE_DHAKA", nameBn: "ঢাকার ভেতরে", deliveryFeeBdt: advanceDhaka, estimatedDays: "২৪-৪৮ ঘণ্টা" },
                      { code: "OUTSIDE_DHAKA", nameBn: "ঢাকার বাইরে", deliveryFeeBdt: advanceOutside, estimatedDays: "৪৮-৭২ ঘণ্টা" },
                    ]
                ).map((z: any) => (
                  <label
                    key={z.code}
                    onClick={() => setDestinationBgd(z.code)}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition ${
                      destinationBgd === z.code
                        ? "border-amber-400 bg-purple-950/80 ring-1 ring-amber-400"
                        : "border-purple-500/30 bg-[#150226] hover:border-purple-400"
                    }`}
                  >
                    <input
                      type="radio"
                      name="destination"
                      checked={destinationBgd === z.code}
                      onChange={() => setDestinationBgd(z.code)}
                      className="accent-amber-400"
                    />
                    <div>
                      <div className="text-xs font-bold text-white">{z.nameBn || z.name}</div>
                      <div className="text-[11px] text-amber-300 font-semibold">
                        চার্জ: ৳{z.deliveryFeeBdt} ({z.estimatedDays})
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-[#150226] border border-purple-500/30 space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Plane className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-black text-white">Worldwide Air Express Shipping</span>
                </div>
                <span className="text-xs font-black text-amber-300">
                  {format(deliveryChargeBdt)}
                </span>
              </div>
              <p className="text-[11px] text-purple-200/80">
                Dispatched via <strong>{countryConfig.deliveryCourier}</strong>. Estimated: <strong>{countryConfig.deliveryTime}</strong>.
              </p>
            </div>
          )}

          {isBgd ? (
            <div>
              <label className="block text-xs font-bold text-purple-200 mb-1">সম্পূর্ণ ডেলিভারি ঠিকানা *</label>
              <textarea
                required
                rows={2}
                value={addressBgd}
                onChange={(e) => setAddressBgd(e.target.value)}
                placeholder="বাড়ি নং, রোড নং, এলাকা, থানা ও জেলা উল্লেখ করুন..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white placeholder-purple-300/40 text-xs focus:outline-none focus:border-amber-400"
              />
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-purple-200 mb-1">Street Address, Apt / Suite *</label>
                <input
                  type="text"
                  required
                  value={streetAddress}
                  onChange={(e) => setStreetAddress(e.target.value)}
                  placeholder="e.g. 123 Main Street, Apt 4B"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white placeholder-purple-300/40 text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-purple-200 mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City / Suburb"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white placeholder-purple-300/40 text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-purple-200 mb-1">State / Province</label>
                  <input
                    type="text"
                    value={stateProvince}
                    onChange={(e) => setStateProvince(e.target.value)}
                    placeholder="State / Region"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white placeholder-purple-300/40 text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-purple-200 mb-1">ZIP / Postal Code *</label>
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="Postal code"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white placeholder-purple-300/40 text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            </div>
          )}

          {/* PAYMENT METHOD SELECTION */}
          <div className="pt-4 border-t border-purple-900/40">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-white flex items-center gap-2 mb-3">
              <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 text-[10px] flex items-center justify-center font-black">2</span>
              Payment Model
            </h2>

            <div className="space-y-3">
              {(config?.paymentMethods?.enablePartialAdvance ?? true) && (
                <label
                  onClick={() => setPaymentMode("PARTIAL_ADVANCE")}
                  className={`relative flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition ${
                    paymentMode === "PARTIAL_ADVANCE"
                      ? "border-amber-400 bg-purple-950/80 ring-1 ring-amber-400"
                      : "border-purple-500/30 bg-[#150226] hover:border-purple-400"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMode === "PARTIAL_ADVANCE"}
                    onChange={() => setPaymentMode("PARTIAL_ADVANCE")}
                    className="mt-1 accent-amber-400"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-amber-300">
                        {isBgd
                          ? `অ্যাডভান্স ডেলিভারি চার্জ মাত্র ${format(deliveryChargeBdt)} দিন (জনপ্রিয়)`
                          : `Pay ${format(deliveryChargeBdt)} Advance Shipping to Confirm Dispatch`}
                      </span>
                      {isBgd && (
                        <span className="bg-amber-400 text-slate-950 text-[9px] font-black px-2 py-0.5 rounded tracking-wide">
                          RECOMMENDED
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-purple-200/90 mt-1">
                      {isBgd ? (
                        <>অর্ডার নিশ্চিত করতে শুধু ডেলিভারি চার্জ <strong className="text-amber-300">{format(deliveryChargeBdt)}</strong> দিন। বাকি <strong className="text-amber-300">{format(discountedSubtotal)}</strong> প্রোডাক্ট হাতে পেয়ে ক্যাশ পরিশোধ করবেন।</>
                      ) : (
                        <>Pay <strong className="text-amber-300">{format(deliveryChargeBdt)}</strong> advance deposit. Remaining <strong className="text-amber-300">{format(discountedSubtotal)}</strong> due on delivery.</>
                      )}
                    </p>
                  </div>
                </label>
              )}

              {(config?.paymentMethods?.enableBkash ?? false) && isBgd && (
                <label
                  onClick={() => setPaymentMode("BKASH")}
                  className={`relative flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition ${
                    paymentMode === "BKASH"
                      ? "border-amber-400 bg-purple-950/80 ring-1 ring-amber-400"
                      : "border-purple-500/30 bg-[#150226] hover:border-purple-400"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMode === "BKASH"}
                    onChange={() => setPaymentMode("BKASH")}
                    className="mt-1 accent-amber-400"
                  />
                  <div className="flex-1">
                    <span className="text-xs font-black text-pink-300">bKash Online Checkout (Instant Verification)</span>
                    <p className="text-xs text-purple-300/80 mt-0.5">Pay directly via secure bKash merchant gateway.</p>
                  </div>
                </label>
              )}

              {(config?.paymentMethods?.enableStripe ?? true) && (
                <label
                  onClick={() => setPaymentMode("STRIPE")}
                  className={`relative flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition ${
                    paymentMode === "STRIPE"
                      ? "border-amber-400 bg-purple-950/80 ring-1 ring-amber-400"
                      : "border-purple-500/30 bg-[#150226] hover:border-purple-400"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMode === "STRIPE"}
                    onChange={() => setPaymentMode("STRIPE")}
                    className="mt-1 accent-amber-400"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-white">International Cards / Stripe Checkout</span>
                      {!isBgd && (
                        <span className="bg-amber-400 text-slate-950 text-[9px] font-black px-2 py-0.5 rounded">
                          RECOMMENDED
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-purple-300/80 mt-0.5">
                      Pay securely in <strong className="text-amber-300">{countryConfig.currency}</strong> via Visa / MasterCard / Amex.
                    </p>
                  </div>
                </label>
              )}

              <label
                onClick={() => setPaymentMode("FULL_PAYMENT")}
                className={`relative flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition ${
                  paymentMode === "FULL_PAYMENT"
                    ? "border-amber-400 bg-purple-950/80 ring-1 ring-amber-400"
                    : "border-purple-500/30 bg-[#150226] hover:border-purple-400"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMode === "FULL_PAYMENT"}
                  onChange={() => setPaymentMode("FULL_PAYMENT")}
                  className="mt-1 accent-amber-400"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">
                      {isBgd
                        ? `সম্পূর্ণ বিল একসাথে পরিশোধ (${fullPayDiscountPct}% ইনস্ট্যান্ট ছাড়)`
                        : `Pay Full Amount (${fullPayDiscountPct}% Instant Discount)`}
                    </span>
                    {fullPayDiscountPct > 0 && (
                      <span className="text-xs font-black text-amber-300">-{fullPayDiscountPct}% OFF</span>
                    )}
                  </div>
                  <p className="text-xs text-purple-300/80 mt-0.5">
                    {isBgd
                      ? `মোট ${format(Math.round(grandTotal * (1 - fullPayDiscountPct / 100)))} — ডেলিভারির সময় কোনো ক্যাশ পেমেন্ট থাকবে না।`
                      : `Pay ${format(Math.round(grandTotal * (1 - fullPayDiscountPct / 100)))} in full with zero balance on delivery.`}
                  </p>
                </div>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-lg shadow-amber-400/20 disabled:opacity-50"
          >
            {isSubmitting ? (
              <span>Processing Order...</span>
            ) : (
              <>
                <span>
                  {paymentMode === "PARTIAL_ADVANCE"
                    ? `Pay ${format(deliveryChargeBdt)} Advance & Confirm Order`
                    : `Pay ${format(fullPayable)} & Confirm Order`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {/* Right Order Summary Column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#1D0332] p-6 rounded-2xl border border-purple-500/25 shadow-xl text-white">
            <h3 className="font-bold text-sm text-white mb-4 pb-3 border-b border-purple-900/40 flex items-center justify-between">
              <span>Order Summary</span>
              <span className="text-xs font-black text-amber-300">
                {countryConfig.flag} {countryConfig.code} ({countryConfig.currency})
              </span>
            </h3>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={`${item.id}-${item.size}-${item.color}`} className="flex gap-3 items-center">
                  <StoreImage
                    src={item.image}
                    alt={item.name}
                    width={48}
                    height={56}
                    sizes="48px"
                    className="w-12 h-14 rounded-lg object-cover bg-[#120220] border border-purple-500/30 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-white truncate">{item.name}</h4>
                    <p className="text-[11px] text-purple-300/80">
                      Qty: {item.quantity} {item.size && `• Size: ${item.size}`} {item.color && `• ${item.color}`}
                    </p>
                    <div className="text-xs font-black text-amber-300 mt-0.5">
                      {format(item.price * item.quantity)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Coupon Code Box */}
            <div className="mt-4 pt-4 border-t border-purple-900/40 space-y-2">
              <label className="text-[11px] font-bold text-purple-200 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-amber-400" />
                <span>{isBDApplyLabel(isBgd)}</span>
              </label>
              {appliedCoupon ? (
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs">
                  <span className="font-bold text-emerald-300">{appliedCoupon.message}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedCoupon(null);
                      setCouponInput("");
                    }}
                    className="text-rose-300 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="e.g. WELCOME10"
                    className="flex-1 px-3 py-2 rounded-xl bg-[#120220] border border-purple-500/30 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    disabled={checkingCoupon}
                    className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs transition"
                  >
                    {checkingCoupon ? "..." : "Apply"}
                  </button>
                </div>
              )}
              {couponError && <p className="text-[11px] text-rose-300 font-semibold">{couponError}</p>}
            </div>

            <div className="space-y-2 pt-4 mt-4 border-t border-purple-900/40 text-xs">
              <div className="flex justify-between text-purple-300">
                <span>{isBgd ? "প্রোডাক্ট সাবটোটাল" : "Products Subtotal"}</span>
                <span className="font-bold text-white">{format(totalAmount)}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-400 font-bold">
                  <span>Coupon ({appliedCoupon?.code})</span>
                  <span>-{format(couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-purple-300">
                <span>{isBgd ? "ডেলিভারি চার্জ" : `Delivery (${countryConfig.code})`}</span>
                <span className="font-bold text-white">{format(deliveryChargeBdt)}</span>
              </div>
              {fullDiscountAmt > 0 && (
                <div className="flex justify-between text-amber-300 font-bold">
                  <span>Full Payment Discount ({fullPayDiscountPct}%)</span>
                  <span>-{format(fullDiscountAmt)}</span>
                </div>
              )}
              <div className="flex justify-between text-white pt-2 border-t border-purple-900/40 font-black">
                <span>{isBgd ? "মোট পণ্যের মূল্য" : "Grand Total"}</span>
                <span className="text-amber-300 text-base">{format(fullPayable)}</span>
              </div>
            </div>

            <div className="mt-4 p-3.5 rounded-xl bg-[#150226] border border-purple-500/30 space-y-2">
              <div className="flex justify-between text-xs text-amber-300 font-black">
                <span>{isBgd ? "এখন অগ্রিম পরিশোধ করবেন:" : "Advance Payable Now:"}</span>
                <span className="text-sm">
                  {paymentMode === "PARTIAL_ADVANCE" ? format(deliveryChargeBdt) : format(fullPayable)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-purple-200 font-semibold">
                <span>{isBgd ? "ক্যাশ অন ডেলিভারিতে বাকি থাকবে:" : "Balance Due on Delivery:"}</span>
                <span>
                  {paymentMode === "PARTIAL_ADVANCE" ? format(dueOnDelivery) : `${countryConfig.symbol}0 (Full)`}
                </span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#1D0332] border border-purple-500/25 text-xs text-purple-200/90 space-y-1">
            <div className="font-bold text-amber-300 flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-amber-400" />
              <span>100% Safe Transaction</span>
            </div>
            <p className="text-[11px] text-purple-300/70">
              {isBgd
                ? "অর্ডার কনফার্ম করার পর আপনার মোবাইলে ট্র্যাকিং আপডেট পাঠানো হবে।"
                : `Orders to ${countryConfig.name} are tracked via ${countryConfig.deliveryCourier}.`}
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}

function isBDApplyLabel(isBgd: boolean) {
  return isBgd ? "কুপন / প্রোমো কোড আছে?" : "Have a Promo / Coupon Code?";
}
