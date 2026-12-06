"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Truck,
  LogOut,
  ArrowRight,
  Phone,
  Mail,
  Lock,
  Search,
  KeyRound,
  Save,
  CheckCircle2,
} from "lucide-react";
import RayyanLogo from "@/components/RayyanLogo";
import StoreImage from "@/components/StoreImage";
import { useCurrency } from "@/lib/currencyStore";
import { useTranslation } from "@/lib/i18n";

export default function CustomerAccountPage() {
  const { format } = useCurrency();
  const { isBD } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [customer, setCustomer] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);

  const [authMode, setAuthMode] = useState<"login" | "otp" | "register" | "track">("otp");

  // Password Login
  const [loginPhone, setLoginPhone] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // OTP Login
  const [otpPhone, setOtpPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [devOtpPreview, setDevOtpPreview] = useState<string | null>(null);

  // Register
  const [regName, setRegName] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regAddress, setRegAddress] = useState("");

  // Quick Order Status Track
  const [trackOrderNumber, setTrackOrderNumber] = useState("");
  const [trackPhone, setTrackPhone] = useState("");
  const [trackedOrder, setTrackedOrder] = useState<any>(null);

  // Profile Edit
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const checkSession = async () => {
    try {
      const res = await fetch("/api/customer/auth");
      const data = await res.json();
      if (data.loggedIn && data.customer) {
        setCustomer(data.customer);
        setOrders(data.orders || []);
        setEditName(data.customer.name || "");
        setEditEmail(data.customer.email || "");
        setEditAddress(data.customer.address || "");
      } else {
        setCustomer(null);
        setOrders([]);
      }
    } catch (err) {
      console.error("Session check error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkSession();
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get("tab");
      if (tab === "track" || tab === "quick-track") setAuthMode("track");
      else if (tab === "register") setAuthMode("register");
      else if (tab === "password") setAuthMode("login");
    }
  }, []);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");
    setStatusMsg("");
    setDevOtpPreview(null);
    try {
      const res = await fetch("/api/customer/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send", phone: otpPhone, purpose: "LOGIN" }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setOtpSent(true);
        setStatusMsg(data.message);
        if (data.devOtp) setDevOtpPreview(data.devOtp);
      } else {
        setErrorMsg(data.message || "Could not send OTP.");
      }
    } catch {
      setErrorMsg("Network error sending OTP.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const res = await fetch("/api/customer/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", phone: otpPhone, code: otpCode, purpose: "LOGIN" }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatusMsg(isBD ? "ভেরিফিকেশন সফল হয়েছে!" : "Verified successfully!");
        await checkSession();
      } else {
        setErrorMsg(data.message || "Invalid OTP.");
      }
    } catch {
      setErrorMsg("Server error verifying OTP.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const res = await fetch("/api/customer/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "login",
          phone: loginPhone,
          password: loginPassword,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatusMsg(isBD ? "লগইন সফল হয়েছে!" : "Logged in successfully!");
        await checkSession();
      } else {
        setErrorMsg(data.message || "Login failed.");
      }
    } catch {
      setErrorMsg("Server error.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const res = await fetch("/api/customer/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "register",
          name: regName,
          phone: regPhone,
          email: regEmail,
          password: regPassword,
          address: regAddress,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatusMsg(isBD ? "অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে!" : "Account created successfully!");
        await checkSession();
      } else {
        setErrorMsg(data.message || "Failed to create account.");
      }
    } catch {
      setErrorMsg("Server error.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");
    setTrackedOrder(null);
    try {
      const url = `/api/customer/auth?orderNumber=${encodeURIComponent(trackOrderNumber.trim())}&phone=${encodeURIComponent(trackPhone.trim())}`;
      const res = await fetch(url);
      const data = await res.json();
      if (res.ok && data.trackedOrder) {
        setTrackedOrder(data.trackedOrder);
      } else {
        setErrorMsg(data.message || "অর্ডার পাওয়া যায়নি।");
      }
    } catch {
      setErrorMsg("Could not search order.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setStatusMsg("");
    setErrorMsg("");
    try {
      const res = await fetch("/api/customer/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_profile",
          name: editName,
          email: editEmail,
          address: editAddress,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCustomer(data.customer);
        setStatusMsg(isBD ? "প্রোফাইল আপডেট হয়েছে!" : "Profile updated!");
      } else {
        setErrorMsg(data.message || "Failed to update profile");
      }
    } catch {
      setErrorMsg("Network error");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/customer/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setCustomer(null);
    setOrders([]);
    setAuthMode("otp");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#120220]">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-3 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-purple-300 font-medium">{isBD ? "লোড হচ্ছে..." : "Loading..."}</p>
        </div>
      </div>
    );
  }

  if (customer) {
    const totalSpent = orders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

    return (
      <div className="min-h-screen bg-[#120220] text-slate-100 py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8">
          <div className="bg-[#1D0332] rounded-3xl p-5 sm:p-8 border border-purple-500/30 shadow-xl flex flex-wrap items-center justify-between gap-4 sm:gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-purple-700 to-indigo-900 text-amber-300 border border-purple-500/40 flex items-center justify-center font-black text-lg sm:text-xl shadow-lg flex-shrink-0">
                {customer.name ? customer.name.charAt(0).toUpperCase() : "U"}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-lg sm:text-2xl font-black text-white tracking-tight truncate">
                    {customer.name || (isBD ? "কাস্টমার প্রোফাইল" : "Customer Profile")}
                  </h1>
                  <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40">
                    Verified Customer
                  </span>
                </div>
                <div className="text-xs text-purple-300 mt-1 flex items-center gap-3 flex-wrap">
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-amber-400" />
                    <span>{customer.phone}</span>
                  </span>
                  {customer.email && (
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-amber-400" />
                      <span>{customer.email}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-xl border border-purple-500/40 bg-purple-900/40 text-purple-200 hover:text-rose-300 hover:border-rose-400/40 text-xs font-bold flex items-center gap-2 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>{isBD ? "লগ আউট" : "Log Out"}</span>
            </button>
          </div>

          {statusMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>{statusMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
            <div className="bg-[#1D0332] p-4 sm:p-5 rounded-2xl border border-purple-500/30 shadow-md">
              <span className="text-xs text-purple-300 font-bold uppercase tracking-wider block">
                {isBD ? "মোট অর্ডার" : "Total Orders"}
              </span>
              <span className="text-2xl font-black text-white mt-1 block">{orders.length}</span>
            </div>
            <div className="bg-[#1D0332] p-4 sm:p-5 rounded-2xl border border-purple-500/30 shadow-md">
              <span className="text-xs text-purple-300 font-bold uppercase tracking-wider block">
                {isBD ? "মোট ক্রয়মূল্য (LTV)" : "Lifetime Spent (LTV)"}
              </span>
              <span className="text-2xl font-black text-amber-300 mt-1 block">{format(totalSpent)}</span>
            </div>
            <div className="bg-[#1D0332] p-4 sm:p-5 rounded-2xl border border-purple-500/30 shadow-md">
              <span className="text-xs text-purple-300 font-bold uppercase tracking-wider block">
                {isBD ? "ডেলিভারি শহর" : "Default City"}
              </span>
              <span className="text-2xl font-black text-white mt-1 block">{customer.city || "Dhaka"}</span>
            </div>
          </div>

          {/* Saved Delivery Profile Editor */}
          <form
            onSubmit={handleUpdateProfile}
            className="bg-[#1D0332] rounded-3xl border border-purple-500/30 p-5 sm:p-6 space-y-4 shadow-xl"
          >
            <h2 className="text-sm font-black text-white">
              {isBD ? "আমার ডেলিভারি প্রোফাইল আপডেট করুন" : "Saved Delivery Profile"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Full Name"
                className="px-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white focus:outline-none focus:border-amber-400"
              />
              <input
                type="email"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                placeholder="Email"
                className="px-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white focus:outline-none focus:border-amber-400"
              />
              <input
                type="text"
                value={editAddress}
                onChange={(e) => setEditAddress(e.target.value)}
                placeholder="Saved Delivery Address"
                className="px-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white focus:outline-none focus:border-amber-400"
              />
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs inline-flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savingProfile ? "Saving..." : isBD ? "প্রোফাইল সেভ করুন" : "Save Profile"}</span>
            </button>
          </form>

          {/* Order History */}
          <div className="bg-[#1D0332] rounded-3xl border border-purple-500/30 shadow-xl overflow-hidden">
            <div className="p-4 sm:p-6 border-b border-purple-900/40 flex items-center justify-between flex-wrap gap-2">
              <div>
                <h2 className="text-base sm:text-lg font-black text-white">
                  {isBD ? "আমার অর্ডার ও লাইভ ট্র্যাকিং" : "My Orders & Live Tracking"}
                </h2>
              </div>
              <Link
                href="/#catalogue"
                className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 transition"
              >
                <span>{isBD ? "শপিং চালিয়ে যান" : "Continue Shopping"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-purple-900/40">
              {orders.length === 0 ? (
                <div className="p-10 text-center space-y-3">
                  <ShoppingBag className="w-8 h-8 text-amber-300 mx-auto" />
                  <h3 className="font-bold text-white text-sm">{isBD ? "আপনার কোনো অর্ডার নেই" : "No orders yet"}</h3>
                  <Link href="/" className="inline-flex px-5 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-black text-xs">
                    {isBD ? "শপিং শুরু করুন" : "Start Shopping"}
                  </Link>
                </div>
              ) : (
                orders.map((order) => (
                  <div key={order.id} className="p-4 sm:p-6 space-y-4 hover:bg-purple-950/30 transition">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-black text-sm text-white">{order.orderNumber}</span>
                          <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40">
                            {order.orderStatus}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-900/60 text-purple-200">
                            {order.paymentStatus}
                          </span>
                        </div>
                        <span className="text-[11px] text-purple-400/70 block mt-1">
                          {new Date(order.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                        </span>
                      </div>

                      {order.courierTrackingCode && (
                        <div className="flex items-center gap-2 bg-[#150226] px-3 py-1.5 rounded-xl border border-purple-500/30 text-xs">
                          <Truck className="w-3.5 h-3.5 text-amber-400" />
                          <span className="font-bold text-purple-200">{order.courierName || "Courier"}:</span>
                          <span className="font-mono font-black text-amber-300">{order.courierTrackingCode}</span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      {order.items?.map((item: any) => (
                        <div key={item.id} className="flex items-center gap-3 text-xs">
                          {item.productImage && (
                            <StoreImage src={item.productImage} alt={item.productName} width={48} height={56} sizes="48px" className="w-12 h-14 object-cover rounded-lg border border-purple-500/30 shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-white truncate">{item.productName}</h4>
                            <p className="text-[11px] text-purple-300/80">
                              {item.size ? `Size: ${item.size}` : ""} {item.color ? `• ${item.color}` : ""} × {item.quantity}
                            </p>
                          </div>
                          <span className="font-black text-amber-300">{format(item.price * item.quantity)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="bg-[#150226] p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs border border-purple-500/20">
                      <span className="text-purple-200">{order.address}</span>
                      <div className="flex items-center gap-4 ml-auto">
                        <span className="text-amber-300 font-bold">Advance: {format(order.advanceAmount)}</span>
                        <span className="text-white font-bold">COD Due: {format(order.dueAmount)}</span>
                        <span className="text-amber-300 font-black">Total: {format(order.totalAmount)}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#120220] text-slate-100 py-8 sm:py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
      <div className="max-w-md w-full mx-auto space-y-5">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-2">
            <RayyanLogo variant="dark" size="md" showTagline={true} />
          </div>
          <h1 className="text-lg sm:text-xl font-black text-white">
            {authMode === "otp" && (isBD ? "OTP ভেরিফায়েড লগইন" : "OTP Verified Sign In")}
            {authMode === "login" && (isBD ? "পাসওয়ার্ড লগইন" : "Password Sign In")}
            {authMode === "register" && (isBD ? "নতুন কাস্টমার অ্যাকাউন্ট" : "Create Account")}
            {authMode === "track" && (isBD ? "অর্ডার ট্র্যাকিং" : "Track Your Order")}
          </h1>
        </div>

        <div className="bg-[#1D0332] p-1 rounded-2xl grid grid-cols-4 text-[11px] font-bold border border-purple-500/30">
          {[
            { id: "otp", label: "OTP" },
            { id: "login", label: isBD ? "পাসওয়ার্ড" : "Password" },
            { id: "register", label: isBD ? "রেজিস্টার" : "Register" },
            { id: "track", label: isBD ? "ট্র্যাক" : "Track" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setAuthMode(tab.id as any);
                setErrorMsg("");
                setStatusMsg("");
              }}
              className={`py-2 rounded-xl transition cursor-pointer ${
                authMode === tab.id ? "bg-amber-400 text-slate-950 font-black" : "text-purple-300 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs font-bold">
            {errorMsg}
          </div>
        )}
        {statusMsg && (
          <div className="p-3.5 rounded-xl bg-purple-900/60 border border-purple-500/40 text-amber-300 text-xs font-bold">
            {statusMsg}
          </div>
        )}

        {/* OTP LOGIN */}
        {authMode === "otp" && (
          <div className="bg-[#1D0332] p-6 rounded-3xl border border-purple-500/30 shadow-xl space-y-4 text-xs">
            <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="space-y-4">
              <div>
                <label className="block font-bold text-purple-200 mb-1.5">
                  {isBD ? "মোবাইল নম্বর *" : "Mobile Number *"}
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    disabled={otpSent}
                    placeholder="017XXXXXXXX"
                    value={otpPhone}
                    onChange={(e) => setOtpPhone(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white focus:outline-none focus:border-amber-400"
                  />
                  <Phone className="w-4 h-4 text-amber-400 absolute left-3 top-3" />
                </div>
              </div>

              {otpSent && (
                <div>
                  <label className="block font-bold text-purple-200 mb-1.5">
                    {isBD ? "৬ ডিজিটের OTP কোড *" : "6-Digit OTP Code *"}
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      maxLength={6}
                      placeholder="123456"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white tracking-widest font-mono focus:outline-none focus:border-amber-400"
                    />
                    <KeyRound className="w-4 h-4 text-amber-400 absolute left-3 top-3" />
                  </div>
                  {devOtpPreview && (
                    <p className="text-[11px] text-emerald-300 mt-1.5 font-mono">
                      Dev Test OTP: <strong>{devOtpPreview}</strong>
                    </p>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black uppercase tracking-wider transition"
              >
                {submitting
                  ? "..."
                  : otpSent
                  ? isBD ? "OTP ভেরিফাই ও লগইন" : "Verify & Sign In"
                  : isBD ? "ভেরিফিকেশন কোড পাঠান" : "Send Verification Code"}
              </button>

              {otpSent && (
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtpCode("");
                    setDevOtpPreview(null);
                  }}
                  className="w-full text-center text-[11px] text-purple-300 hover:text-amber-300 underline"
                >
                  Change phone number
                </button>
              )}
            </form>
          </div>
        )}

        {/* PASSWORD LOGIN */}
        {authMode === "login" && (
          <div className="bg-[#1D0332] p-6 rounded-3xl border border-purple-500/30 shadow-xl">
            <form onSubmit={handleLogin} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-purple-200 mb-1.5">{isBD ? "মোবাইল নম্বর *" : "Mobile Number *"}</label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    placeholder="017XXXXXXXX"
                    value={loginPhone}
                    onChange={(e) => setLoginPhone(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white focus:outline-none focus:border-amber-400"
                  />
                  <Phone className="w-4 h-4 text-amber-400 absolute left-3 top-3" />
                </div>
              </div>
              <div>
                <label className="block font-bold text-purple-200 mb-1.5">{isBD ? "পাসওয়ার্ড *" : "Password *"}</label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white focus:outline-none focus:border-amber-400"
                  />
                  <Lock className="w-4 h-4 text-amber-400 absolute left-3 top-3" />
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black uppercase tracking-wider transition"
              >
                {submitting ? "..." : isBD ? "লগইন করুন" : "Sign In"}
              </button>
            </form>
          </div>
        )}

        {/* REGISTER */}
        {authMode === "register" && (
          <div className="bg-[#1D0332] p-6 rounded-3xl border border-purple-500/30 shadow-xl">
            <form onSubmit={handleRegister} className="space-y-3 text-xs">
              <input
                type="text"
                required
                placeholder={isBD ? "পূর্ণ নাম *" : "Full Name *"}
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white focus:outline-none focus:border-amber-400"
              />
              <input
                type="tel"
                required
                placeholder={isBD ? "মোবাইল নম্বর *" : "Mobile Number *"}
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white focus:outline-none focus:border-amber-400"
              />
              <input
                type="email"
                required
                placeholder={isBD ? "ইমেইল *" : "Email *"}
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white focus:outline-none focus:border-amber-400"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder={isBD ? "পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) *" : "Password (min 6 chars) *"}
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white focus:outline-none focus:border-amber-400"
              />
              <input
                type="text"
                placeholder={isBD ? "ডেলিভারি ঠিকানা (ঐচ্ছিক)" : "Delivery Address (Optional)"}
                value={regAddress}
                onChange={(e) => setRegAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white focus:outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black uppercase tracking-wider transition"
              >
                {submitting ? "..." : isBD ? "ফ্রি অ্যাকাউন্ট তৈরি করুন" : "Create Account"}
              </button>
            </form>
          </div>
        )}

        {/* TRACK ORDER */}
        {authMode === "track" && (
          <div className="bg-[#1D0332] p-6 rounded-3xl border border-purple-500/30 shadow-xl space-y-4 text-xs">
            <form onSubmit={handleTrackOrder} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Order Number (e.g. RC-123456)"
                value={trackOrderNumber}
                onChange={(e) => setTrackOrderNumber(e.target.value.toUpperCase())}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white font-mono focus:outline-none focus:border-amber-400"
              />
              <input
                type="tel"
                required
                placeholder="Mobile Number used in order"
                value={trackPhone}
                onChange={(e) => setTrackPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white focus:outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black uppercase tracking-wider transition flex items-center justify-center gap-1.5"
              >
                <Search className="w-4 h-4" />
                <span>{submitting ? "Searching..." : isBD ? "অর্ডার স্ট্যাটাস দেখুন" : "Check Order Status"}</span>
              </button>
            </form>

            {trackedOrder && (
              <div className="p-4 rounded-2xl bg-[#150226] border border-purple-500/30 space-y-2">
                <div className="flex justify-between font-bold">
                  <span className="font-mono text-amber-300">{trackedOrder.orderNumber}</span>
                  <span className="text-emerald-400">{trackedOrder.orderStatus}</span>
                </div>
                <div className="flex justify-between text-purple-300">
                  <span>Payment:</span>
                  <span>{trackedOrder.paymentStatus}</span>
                </div>
                {trackedOrder.courierTrackingCode && (
                  <div className="flex justify-between text-purple-300">
                    <span>Tracking ({trackedOrder.courierName}):</span>
                    <span className="font-mono text-white">{trackedOrder.courierTrackingCode}</span>
                  </div>
                )}
                <div className="flex justify-between text-purple-200 font-bold border-t border-purple-900/50 pt-2">
                  <span>Total:</span>
                  <span>{format(trackedOrder.totalAmount)}</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
