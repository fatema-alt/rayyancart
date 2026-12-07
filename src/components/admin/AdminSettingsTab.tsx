"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Check, CheckCircle, Globe, Sparkles, Layers, Plus, ExternalLink, AlertCircle } from "lucide-react";
import { parseThemeConfig, StorefrontThemeConfig } from "@/lib/themeConfig";

const ThemeStudio = dynamic(() => import("@/components/admin/ThemeStudio"), {
  ssr: false,
  loading: () => (
    <div className="p-8 rounded-xl border border-slate-800 bg-[#131929] text-xs text-slate-400 text-center">
      Loading Theme Customizer...
    </div>
  ),
});

export type AdminSettingsTabId =
  | "general"
  | "delivery"
  | "payment"
  | "tracking"
  | "courier"
  | "customizer"
  | "seo"
  | "coupons"
  | "cms";

export default function AdminSettingsTab({
  isDarkMode,
  settings,
  setSettings,
  settingsTab,
  setSettingsTab,
  themeStudioTab,
  savingSettings,
  saveSuccessMsg,
  onSaveSettings,
  onSaveThemeConfig,
  initialCoupons,
  initialShippingZones,
  initialCmsPages,
  initialNavItems,
  onSuccessToast,
}: {
  isDarkMode: boolean;
  settings: Record<string, string>;
  setSettings: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  settingsTab: AdminSettingsTabId;
  setSettingsTab: (tab: AdminSettingsTabId) => void;
  themeStudioTab: string;
  savingSettings: boolean;
  saveSuccessMsg: string;
  onSaveSettings: () => void;
  onSaveThemeConfig: (newConfig: StorefrontThemeConfig) => Promise<void>;
  initialCoupons: any[];
  initialShippingZones: any[];
  initialCmsPages: any[];
  initialNavItems: any[];
  onSuccessToast: (msg: string) => void;
}) {
  const [couponsList, setCouponsList] = useState<any[]>(initialCoupons || []);
  const [shippingZones, setShippingZones] = useState<any[]>(initialShippingZones || []);
  const [cmsPages] = useState<any[]>(initialCmsPages || []);
  const [navItems, setNavItems] = useState<any[]>(initialNavItems || []);
  const [inlineError, setInlineError] = useState("");

  const showError = (msg: string) => {
    setInlineError(msg);
    setTimeout(() => setInlineError(""), 4000);
  };

  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponType, setNewCouponType] = useState<"PERCENTAGE" | "FIXED">("PERCENTAGE");
  const [newCouponValue, setNewCouponValue] = useState("10");
  const [newCouponMinOrder, setNewCouponMinOrder] = useState("0");

  const [newZoneCode, setNewZoneCode] = useState("");
  const [newZoneName, setNewZoneName] = useState("");
  const [newZoneFee, setNewZoneFee] = useState("70");
  const [newZoneDays, setNewZoneDays] = useState("24-48 Hours");

  const [navLocationInput, setNavLocationInput] = useState("HEADER");
  const [navLabelInput, setNavLabelInput] = useState("");
  const [navHrefInput, setNavHrefInput] = useState("");

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: newCouponCode,
        discountType: newCouponType,
        discountValue: Number(newCouponValue),
        minOrderAmount: Number(newCouponMinOrder) || 0,
      }),
    });
    const data = await res.json();
    if (res.ok && data.coupon) {
      setCouponsList([data.coupon, ...couponsList]);
      setNewCouponCode("");
      onSuccessToast(`Coupon ${data.coupon.code} created!`);
    } else {
      showError(data.error || "Failed to create coupon");
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    const res = await fetch(`/api/admin/coupons?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      setCouponsList((prev) => prev.filter((c) => c.id !== id));
      onSuccessToast("Coupon deleted.");
    } else {
      showError("Failed to delete coupon");
    }
  };

  const handleSaveShippingZone = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/shipping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: newZoneCode,
        name: newZoneName,
        countryCode: "BGD",
        deliveryFeeBdt: Number(newZoneFee) || 0,
        advanceFeeValue: Number(newZoneFee) || 0,
        estimatedDays: newZoneDays,
      }),
    });
    const data = await res.json();
    if (res.ok && data.zone) {
      setShippingZones((prev) => {
        const exists = prev.some((z) => z.id === data.zone.id);
        return exists ? prev.map((z) => (z.id === data.zone.id ? data.zone : z)) : [...prev, data.zone];
      });
      setNewZoneCode("");
      setNewZoneName("");
      onSuccessToast(`Shipping zone ${data.zone.code} saved!`);
    } else {
      showError(data.error || "Failed to save shipping zone");
    }
  };

  const handleDeleteShippingZone = async (id: string) => {
    const res = await fetch(`/api/admin/shipping?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      setShippingZones((prev) => prev.filter((z) => z.id !== id));
      onSuccessToast("Shipping zone removed.");
    } else {
      showError("Failed to remove shipping zone");
    }
  };

  const handleSaveNavItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "navigation",
        location: navLocationInput,
        label: navLabelInput,
        href: navHrefInput,
      }),
    });
    const data = await res.json();
    if (res.ok && data.navItem) {
      setNavItems([...navItems, data.navItem]);
      setNavLabelInput("");
      setNavHrefInput("");
      onSuccessToast("Navigation link added!");
    } else {
      showError(data.error || "Failed to add navigation link");
    }
  };

  const handleDeleteNavItem = async (id: string) => {
    const res = await fetch(`/api/admin/cms?kind=navigation&id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      setNavItems((prev) => prev.filter((n) => n.id !== id));
      onSuccessToast("Navigation link removed.");
    } else {
      showError("Failed to remove navigation link");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black">Settings &amp; Store Configuration</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Live production customizer, delivery charges, bKash credentials, and courier APIs
          </p>
        </div>

        <button
          onClick={onSaveSettings}
          disabled={savingSettings}
          className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs flex items-center gap-2 transition shadow-sm shadow-indigo-600/30"
        >
          <Check className="w-4 h-4" />
          <span>{savingSettings ? "Saving..." : "Save All Changes"}</span>
        </button>
      </div>

      {saveSuccessMsg && (
        <div className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      {inlineError && (
        <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{inlineError}</span>
        </div>
      )}

      <div
        className={`flex flex-wrap items-center gap-1.5 p-1 rounded-xl border ${
          isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-100 border-slate-200"
        }`}
      >
        {[
          { id: "general", label: "General Profile" },
          { id: "customizer", label: "Storefront & Theme Customizer" },
          { id: "delivery", label: "Delivery & Shipping Zones" },
          { id: "coupons", label: "Coupons & Discounts" },
          { id: "cms", label: "CMS Pages & Navigation" },
          { id: "payment", label: "bKash & Stripe Gateways" },
          { id: "tracking", label: "Meta Pixel, CAPI & GTM" },
          { id: "courier", label: "Steadfast & Pathao APIs" },
          { id: "seo", label: "Global SEO & Webmaster" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSettingsTab(t.id as AdminSettingsTabId)}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              settingsTab === t.id ? "bg-indigo-600 text-white shadow-xs" : "text-slate-400 hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {settingsTab === "general" && (
        <div
          className={`p-6 rounded-xl border space-y-5 ${
            isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
          }`}
        >
          <h3 className="font-bold text-sm">General Branding &amp; Contact</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">Store Brand Name</label>
              <input
                type="text"
                value={settings["store_name"] || "RAYYAN"}
                onChange={(e) => setSettings({ ...settings, store_name: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-lg border focus:outline-none ${
                  isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                }`}
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">Brand Highlight Word</label>
              <input
                type="text"
                value={settings["store_name_highlight"] ?? "CART"}
                onChange={(e) => setSettings({ ...settings, store_name_highlight: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-lg border focus:outline-none ${
                  isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                }`}
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">Store Tagline</label>
              <input
                type="text"
                value={settings["store_tagline"] || ""}
                onChange={(e) => setSettings({ ...settings, store_tagline: e.target.value })}
                placeholder="বেবি কেয়ার ও কিডস শপ"
                className={`w-full px-3.5 py-2.5 rounded-lg border focus:outline-none ${
                  isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                }`}
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">Support WhatsApp</label>
              <input
                type="text"
                value={settings["contact_whatsapp"] || "+8801570243305"}
                onChange={(e) => setSettings({ ...settings, contact_whatsapp: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-lg border focus:outline-none ${
                  isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                }`}
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">Support Email</label>
              <input
                type="email"
                value={settings["contact_email"] || "support@rayyancart.com"}
                onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-lg border focus:outline-none ${
                  isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                }`}
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">Store Address</label>
              <input
                type="text"
                value={settings["contact_address"] || ""}
                onChange={(e) => setSettings({ ...settings, contact_address: e.target.value })}
                placeholder="Road 12, Banani DOHS, Dhaka"
                className={`w-full px-3.5 py-2.5 rounded-lg border focus:outline-none ${
                  isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                }`}
              />
            </div>
          </div>
        </div>
      )}

      {settingsTab === "customizer" && (
        <ThemeStudio
          initialConfig={parseThemeConfig(settings["storefront_theme_config"])}
          initialTab={themeStudioTab}
          onSave={onSaveThemeConfig}
          saving={savingSettings}
          saveSuccessMsg={saveSuccessMsg}
        />
      )}

      {settingsTab === "delivery" && (
        <div
          className={`p-6 rounded-xl border space-y-6 ${
            isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
          }`}
        >
          <div>
            <h3 className="font-bold text-sm mb-3">Anti-Fraud Advance &amp; Discount Rules</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Advance Charge (Inside Dhaka)</label>
                <input
                  type="number"
                  value={settings["advance_charge_dhaka"] || "70"}
                  onChange={(e) => setSettings({ ...settings, advance_charge_dhaka: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-lg border ${
                    isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                  }`}
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Advance Charge (Outside Dhaka)</label>
                <input
                  type="number"
                  value={settings["advance_charge_outside"] || "130"}
                  onChange={(e) => setSettings({ ...settings, advance_charge_outside: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-lg border ${
                    isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                  }`}
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Full Payment Discount (%)</label>
                <input
                  type="number"
                  value={settings["full_payment_discount_pct"] || "5"}
                  onChange={(e) => setSettings({ ...settings, full_payment_discount_pct: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-lg border ${
                    isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                  }`}
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/60 space-y-3">
            <h3 className="font-bold text-sm">Dynamic Shipping Zones ({shippingZones.length})</h3>
            <form onSubmit={handleSaveShippingZone} className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
              <input
                type="text"
                required
                placeholder="Zone Code (e.g. CHITTAGONG)"
                value={newZoneCode}
                onChange={(e) => setNewZoneCode(e.target.value.toUpperCase())}
                className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
              />
              <input
                type="text"
                required
                placeholder="Zone Label"
                value={newZoneName}
                onChange={(e) => setNewZoneName(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
              />
              <input
                type="number"
                required
                placeholder="Fee (BDT)"
                value={newZoneFee}
                onChange={(e) => setNewZoneFee(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
              />
              <input
                type="text"
                placeholder="Est. Days"
                value={newZoneDays}
                onChange={(e) => setNewZoneDays(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
              />
              <button type="submit" className="px-3 py-2 rounded-lg bg-indigo-600 text-white font-bold">
                + Add / Update Zone
              </button>
            </form>
            <div className="space-y-2">
              {shippingZones.map((z) => (
                <div key={z.id} className="flex items-center justify-between p-3 rounded-lg bg-[#0C101C] border border-[#1E2638] text-xs">
                  <div>
                    <span className="font-mono font-bold text-indigo-400 mr-2">{z.code}</span>
                    <span className="font-bold text-white">{z.name}</span>
                    <span className="text-slate-400 ml-2">
                      • ৳{z.deliveryFeeBdt} ({z.estimatedDays})
                    </span>
                  </div>
                  <button onClick={() => handleDeleteShippingZone(z.id)} className="text-rose-400 hover:underline font-bold">
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {settingsTab === "coupons" && (
        <div className={`p-6 rounded-xl border space-y-5 ${isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200"}`}>
          <h3 className="font-bold text-sm">Dynamic Promo &amp; Coupon Codes ({couponsList.length})</h3>
          <form onSubmit={handleCreateCoupon} className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
            <input
              type="text"
              required
              placeholder="Code (e.g. WELCOME10)"
              value={newCouponCode}
              onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
              className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white font-mono"
            />
            <select
              value={newCouponType}
              onChange={(e) => setNewCouponType(e.target.value as any)}
              className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
            >
              <option value="PERCENTAGE">Percentage (%)</option>
              <option value="FIXED">Fixed Amount (৳)</option>
            </select>
            <input
              type="number"
              required
              placeholder="Value"
              value={newCouponValue}
              onChange={(e) => setNewCouponValue(e.target.value)}
              className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
            />
            <input
              type="number"
              placeholder="Min Order (৳)"
              value={newCouponMinOrder}
              onChange={(e) => setNewCouponMinOrder(e.target.value)}
              className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
            />
            <button type="submit" className="px-3 py-2 rounded-lg bg-emerald-600 text-white font-bold">
              + Create Coupon
            </button>
          </form>

          <div className="space-y-2">
            {couponsList.map((c) => (
              <div key={c.id} className="flex items-center justify-between p-3 rounded-lg bg-[#0C101C] border border-[#1E2638] text-xs">
                <div>
                  <span className="font-mono font-black text-amber-300 mr-2">{c.code}</span>
                  <span className="text-white font-bold">
                    {c.discountType === "PERCENTAGE" ? `${c.discountValue}% OFF` : `৳${c.discountValue} OFF`}
                  </span>
                  <span className="text-slate-400 ml-2">
                    • Min: ৳{c.minOrderAmount} • Used: {c.usedCount}
                  </span>
                </div>
                <button onClick={() => handleDeleteCoupon(c.id)} className="text-rose-400 hover:underline font-bold">
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {settingsTab === "cms" && (
        <div className={`p-6 rounded-xl border space-y-6 ${isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200"}`}>
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-sm">Store &amp; Landing Pages (Managed in Visual Page Builder)</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  All storefront, policy, and landing pages use Visual Page Builder blocks so layouts stay safe and never break from raw text edits.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href="/admin/builder?new=1"
                  className="px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs inline-flex items-center gap-1.5 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add New Page</span>
                </Link>
                <Link
                  href="/admin/builder"
                  className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs inline-flex items-center gap-1.5 transition"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Open Visual Builder</span>
                </Link>
              </div>
            </div>

            {cmsPages.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                {cmsPages.map((p) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-xl bg-[#0C101C] border border-[#1E2638] flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate">{p.title || p.slug}</p>
                      <p className="text-[11px] font-mono text-amber-300/90 truncate">/{p.slug}</p>
                    </div>
                    <Link
                      href={`/admin/builder?page=${encodeURIComponent(p.slug)}`}
                      className="px-2.5 py-1 rounded-lg bg-purple-600/20 hover:bg-purple-600/40 border border-purple-500/30 text-purple-200 font-bold text-[11px] inline-flex items-center gap-1 shrink-0"
                    >
                      <span>Edit</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-800/60 space-y-3">
            <h3 className="font-bold text-sm">Header &amp; Footer Navigation Links</h3>
            <form onSubmit={handleSaveNavItem} className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
              <select
                value={navLocationInput}
                onChange={(e) => setNavLocationInput(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
              >
                <option value="HEADER">Header Bar</option>
                <option value="FOOTER_COL_2">Footer Col 2 (Care)</option>
                <option value="FOOTER_COL_3">Footer Col 3 (Company)</option>
              </select>
              <input
                type="text"
                required
                placeholder="Label"
                value={navLabelInput}
                onChange={(e) => setNavLabelInput(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
              />
              <input
                type="text"
                required
                placeholder="URL (e.g. /pages/faq)"
                value={navHrefInput}
                onChange={(e) => setNavHrefInput(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
              />
              <button type="submit" className="px-3 py-2 rounded-lg bg-emerald-600 text-white font-bold">
                + Add Link
              </button>
            </form>
            <div className="space-y-1.5">
              {navItems.map((n) => (
                <div key={n.id} className="flex items-center justify-between p-2.5 rounded-lg bg-[#0C101C] border border-[#1E2638] text-xs">
                  <span>
                    <strong className="text-indigo-400 mr-2">[{n.location}]</strong>
                    <span className="text-white font-bold">{n.label}</span>
                    <span className="text-slate-400 ml-2">→ {n.href}</span>
                  </span>
                  <button onClick={() => handleDeleteNavItem(n.id)} className="text-rose-400 font-bold">
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {settingsTab === "payment" && (
        <div
          className={`p-6 rounded-xl border space-y-5 ${
            isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
          }`}
        >
          <h3 className="font-bold text-sm">bKash &amp; Stripe Gateway Credentials</h3>
          <div className="flex flex-wrap gap-6 text-xs">
            <label className="flex items-center gap-2 font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={settings["enable_bkash"] === "true"}
                onChange={(e) => setSettings({ ...settings, enable_bkash: e.target.checked ? "true" : "false" })}
              />
              <span>Enable bKash Online Checkout</span>
            </label>
            <label className="flex items-center gap-2 font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={settings["enable_stripe"] !== "false"}
                onChange={(e) => setSettings({ ...settings, enable_stripe: e.target.checked ? "true" : "false" })}
              />
              <span>Enable Stripe International Cards</span>
            </label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">bKash App Key</label>
              <input
                type="text"
                value={settings["bkash_app_key"] || ""}
                onChange={(e) => setSettings({ ...settings, bkash_app_key: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                  isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                }`}
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">bKash App Secret</label>
              <input
                type="password"
                value={settings["bkash_secret"] || ""}
                onChange={(e) => setSettings({ ...settings, bkash_secret: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                  isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                }`}
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">bKash Username</label>
              <input
                type="text"
                value={settings["bkash_username"] || ""}
                onChange={(e) => setSettings({ ...settings, bkash_username: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                  isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                }`}
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">bKash Password</label>
              <input
                type="password"
                value={settings["bkash_password"] || ""}
                onChange={(e) => setSettings({ ...settings, bkash_password: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                  isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                }`}
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">Stripe Secret Key (sk_live_... / sk_test_...)</label>
              <input
                type="password"
                value={settings["stripe_secret_key"] || ""}
                onChange={(e) => setSettings({ ...settings, stripe_secret_key: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                  isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                }`}
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">Stripe Webhook Signing Secret (whsec_...)</label>
              <input
                type="password"
                value={settings["stripe_webhook_secret"] || ""}
                onChange={(e) => setSettings({ ...settings, stripe_webhook_secret: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                  isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                }`}
              />
            </div>
          </div>
        </div>
      )}

      {settingsTab === "tracking" && (
        <div
          className={`p-6 rounded-xl border space-y-4 ${
            isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
          }`}
        >
          <h3 className="font-bold text-sm">Meta Pixel, CAPI v19.0, GTM &amp; GA4</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">Meta Pixel ID</label>
              <input
                type="text"
                value={settings["meta_pixel_id"] || ""}
                onChange={(e) => setSettings({ ...settings, meta_pixel_id: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                  isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                }`}
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">CAPI Access Token</label>
              <input
                type="password"
                value={settings["meta_capi_token"] || ""}
                onChange={(e) => setSettings({ ...settings, meta_capi_token: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                  isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                }`}
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">Google Tag Manager ID (GTM-...)</label>
              <input
                type="text"
                value={settings["gtm_id"] || ""}
                onChange={(e) => setSettings({ ...settings, gtm_id: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                  isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                }`}
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">Google Analytics 4 ID (G-...)</label>
              <input
                type="text"
                value={settings["ga4_id"] || ""}
                onChange={(e) => setSettings({ ...settings, ga4_id: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                  isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                }`}
              />
            </div>
          </div>
        </div>
      )}

      {settingsTab === "courier" && (
        <div
          className={`p-6 rounded-xl border space-y-6 ${
            isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
          }`}
        >
          <div className="space-y-4">
            <h3 className="font-bold text-sm">Steadfast Courier API</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Steadfast API Key</label>
                <input
                  type="text"
                  value={settings["steadfast_api_key"] || ""}
                  onChange={(e) => setSettings({ ...settings, steadfast_api_key: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                    isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                  }`}
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Steadfast Secret</label>
                <input
                  type="password"
                  value={settings["steadfast_secret"] || ""}
                  onChange={(e) => setSettings({ ...settings, steadfast_secret: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                    isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                  }`}
                />
              </div>
            </div>
          </div>

          <div className="pt-5 border-t border-slate-800/60 space-y-4">
            <div>
              <h3 className="font-bold text-sm">Pathao Merchant Courier API</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Configure your Pathao Aladdin Merchant API credentials for 1-click Pathao parcel booking.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Pathao Client ID</label>
                <input
                  type="text"
                  value={settings["pathao_client_id"] || ""}
                  onChange={(e) => setSettings({ ...settings, pathao_client_id: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                    isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                  }`}
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Pathao Client Secret</label>
                <input
                  type="password"
                  value={settings["pathao_client_secret"] || ""}
                  onChange={(e) => setSettings({ ...settings, pathao_client_secret: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                    isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                  }`}
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Pathao Merchant Email / Username</label>
                <input
                  type="text"
                  value={settings["pathao_username"] || ""}
                  onChange={(e) => setSettings({ ...settings, pathao_username: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                    isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                  }`}
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Pathao Merchant Password</label>
                <input
                  type="password"
                  value={settings["pathao_password"] || ""}
                  onChange={(e) => setSettings({ ...settings, pathao_password: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                    isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                  }`}
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Pathao Store ID (Optional)</label>
                <input
                  type="text"
                  placeholder="Auto-detects default store if blank"
                  value={settings["pathao_store_id"] || ""}
                  onChange={(e) => setSettings({ ...settings, pathao_store_id: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                    isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                  }`}
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Pathao API Base URL</label>
                <input
                  type="url"
                  placeholder="https://api-hermes.pathao.com"
                  value={settings["pathao_base_url"] || ""}
                  onChange={(e) => setSettings({ ...settings, pathao_base_url: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-lg border font-mono ${
                    isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200"
                  }`}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {settingsTab === "seo" && (
        <div
          className={`p-6 rounded-2xl border space-y-6 ${
            isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <h3 className="font-black text-sm text-white flex items-center gap-2">
                <Globe className="w-4 h-4 text-indigo-400" />
                <span>Global Search Engine Optimization (SEO) &amp; Webmaster</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Configure master title, open graph sharing preview, Google Search Console &amp; indexing metadata
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setSettings({
                  ...settings,
                  seo_global_title: "RayyanCart | বেবি কেয়ার ও কিডস শপ • BD",
                  seo_global_description:
                    "বাংলাদেশের শীর্ষ প্রিমিয়াম বেবি শপ RayyanCart। অরিজিনাল বেবি ফিডিং, নার্সিং, লার্নিং টয় ও ডেইলিকয়ার পণ্য সুলভ মূল্যে ক্যাশ অন ডেলিভারি।",
                  seo_global_keywords: "baby shop bd, rayyancart, baby care items bangladesh, baby feeding bottle, baby learning toys",
                  seo_global_og_image: "/rayyancart-logo.svg",
                });
              }}
              className="px-3.5 py-1.5 rounded-xl bg-amber-400/10 hover:bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Auto-Preset Recommended BD Baby SEO</span>
            </button>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-slate-400 font-bold">Global Site Meta Title (Homepage Title Tag)</label>
                <span className={`text-[10px] font-mono ${(settings["seo_global_title"] || "").length > 65 ? "text-amber-400" : "text-slate-500"}`}>
                  {(settings["seo_global_title"] || "").length}/65 chars
                </span>
              </div>
              <input
                type="text"
                value={settings["seo_global_title"] || ""}
                onChange={(e) => setSettings({ ...settings, seo_global_title: e.target.value })}
                placeholder="RayyanCart | বেবি কেয়ার ও কিডস শপ • BD"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white font-medium"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-slate-400 font-bold">Global Site Meta Description (Search Snippet)</label>
                <span className={`text-[10px] font-mono ${(settings["seo_global_description"] || "").length > 165 ? "text-amber-400" : "text-slate-500"}`}>
                  {(settings["seo_global_description"] || "").length}/165 chars
                </span>
              </div>
              <textarea
                rows={3}
                value={settings["seo_global_description"] || ""}
                onChange={(e) => setSettings({ ...settings, seo_global_description: e.target.value })}
                placeholder="বাংলাদেশের বিশ্বস্ত প্রিমিয়াম বেবি শপ RayyanCart। বেবি কেয়ার, ফিডিং বোতল, ডেইলিকয়ার ও শিক্ষণীয় খেলনা সুলভ মূল্যে।"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-400 mb-1 font-bold">Target Keywords (Comma Separated)</label>
                <input
                  type="text"
                  value={settings["seo_global_keywords"] || ""}
                  onChange={(e) => setSettings({ ...settings, seo_global_keywords: e.target.value })}
                  placeholder="baby shop bd, baby products, rayyancart"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-bold">Default OpenGraph / Social Share Image URL</label>
                <input
                  type="url"
                  value={settings["seo_global_og_image"] || ""}
                  onChange={(e) => setSettings({ ...settings, seo_global_og_image: e.target.value })}
                  placeholder="https://rayyancart.com/rayyancart-logo.svg"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white text-[11px]"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 space-y-3">
              <h4 className="font-bold text-xs text-white">Search Engine Webmaster Verification Keys</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1 font-bold">Google Search Console Verification Tag</label>
                  <input
                    type="text"
                    value={settings["seo_google_verification"] || ""}
                    onChange={(e) => setSettings({ ...settings, seo_google_verification: e.target.value })}
                    placeholder="e.g. google-site-verification=XYZ..."
                    className="w-full px-3.5 py-2 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white font-mono text-[11px]"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-bold">Bing Webmaster / Meta Domain Verification</label>
                  <input
                    type="text"
                    value={settings["seo_bing_verification"] || ""}
                    onChange={(e) => setSettings({ ...settings, seo_bing_verification: e.target.value })}
                    placeholder="e.g. msvalidate.01=XYZ..."
                    className="w-full px-3.5 py-2 rounded-xl bg-[#0C101C] border border-[#1E2638] text-white font-mono text-[11px]"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white text-slate-900 space-y-1 shadow-md">
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block mb-1">
                Google Search Homepage Snippet Preview
              </span>
              <div className="text-[11px] text-slate-600 truncate flex items-center gap-1 font-sans">
                <span>https://rayyancart.com</span>
              </div>
              <h4 className="text-base font-medium text-[#1a0dab] hover:underline cursor-pointer line-clamp-1">
                {settings["seo_global_title"] || "RayyanCart | বেবি কেয়ার ও কিডস শপ • BD"}
              </h4>
              <p className="text-xs text-[#4d5156] line-clamp-2 leading-relaxed">
                {settings["seo_global_description"] ||
                  "বাংলাদেশের বিশ্বস্ত প্রিমিয়াম বেবি শপ RayyanCart। বেবি কেয়ার, ফিডিং বোতল, ডেইলিকয়ার ও শিক্ষণীয় খেলনা সুলভ মূল্যে ক্যাশ অন ডেলিভারি।"}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
