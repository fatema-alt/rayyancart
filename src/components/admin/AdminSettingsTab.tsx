"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Check,
  CheckCircle,
  Globe,
  Sparkles,
  Layers,
  Plus,
  ExternalLink,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  Edit3,
  Trash2,
  RefreshCw,
} from "lucide-react";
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
  const [newCouponMaxDiscount, setNewCouponMaxDiscount] = useState("");
  const [newCouponUsageLimit, setNewCouponUsageLimit] = useState("");
  const [newCouponExpiresAt, setNewCouponExpiresAt] = useState("");
  const [newCouponIsActive, setNewCouponIsActive] = useState(true);

  const [newZoneCode, setNewZoneCode] = useState("");
  const [newZoneName, setNewZoneName] = useState("");
  const [newZoneCountryCode, setNewZoneCountryCode] = useState("BGD");
  const [newZoneFee, setNewZoneFee] = useState("70");
  const [newZoneFreeMin, setNewZoneFreeMin] = useState("");
  const [newZoneAdvanceType, setNewZoneAdvanceType] = useState<"DELIVERY_FEE" | "FIXED" | "PERCENTAGE" | "FULL">("DELIVERY_FEE");
  const [newZoneAdvanceVal, setNewZoneAdvanceVal] = useState("70");
  const [newZoneDays, setNewZoneDays] = useState("24-48 Hours");
  const [newZoneCourier, setNewZoneCourier] = useState("Steadfast & Pathao");
  const [newZoneActive, setNewZoneActive] = useState(true);

  const [currencyRates, setCurrencyRates] = useState<any[]>([]);
  const [loadingCurrencies, setLoadingCurrencies] = useState(false);
  const [currCountryCode, setCurrCountryCode] = useState("");
  const [currCountryName, setCurrCountryName] = useState("");
  const [currCode, setCurrCode] = useState("");
  const [currSymbol, setCurrSymbol] = useState("");
  const [currFlag, setCurrFlag] = useState("🌐");
  const [currPhonePrefix, setCurrPhonePrefix] = useState("+1");
  const [currRateAgainstBdt, setCurrRateAgainstBdt] = useState("1");
  const [currIsActive, setCurrIsActive] = useState(true);

  const [editingNavId, setEditingNavId] = useState<string | null>(null);
  const [navLocationInput, setNavLocationInput] = useState("HEADER");
  const [navLabelInput, setNavLabelInput] = useState("");
  const [navLabelBnInput, setNavLabelBnInput] = useState("");
  const [navHrefInput, setNavHrefInput] = useState("");
  const [navIsActiveInput, setNavIsActiveInput] = useState(true);
  const [navOpenInNewTabInput, setNavOpenInNewTabInput] = useState(false);

  const fetchShippingAndCurrencies = async () => {
    setLoadingCurrencies(true);
    try {
      const res = await fetch("/api/admin/shipping");
      const data = await res.json();
      if (res.ok) {
        if (Array.isArray(data.currencies)) setCurrencyRates(data.currencies);
        if (Array.isArray(data.zones)) setShippingZones(data.zones);
      }
    } catch {
      // ignore network error
    } finally {
      setLoadingCurrencies(false);
    }
  };

  useEffect(() => {
    if (settingsTab === "delivery") {
      fetchShippingAndCurrencies();
    }
  }, [settingsTab]);

  const handleSaveCurrencyRate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/shipping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "currency",
        countryCode: currCountryCode,
        countryName: currCountryName,
        currencyCode: currCode,
        symbol: currSymbol,
        flag: currFlag || "🌐",
        phonePrefix: currPhonePrefix || "+1",
        rateAgainstBdt: Number(currRateAgainstBdt) || 1,
        isActive: currIsActive,
      }),
    });
    const data = await res.json();
    if (res.ok && data.currency) {
      setCurrencyRates((prev) => {
        const exists = prev.some((c) => c.id === data.currency.id);
        return exists ? prev.map((c) => (c.id === data.currency.id ? data.currency : c)) : [...prev, data.currency];
      });
      setCurrCountryCode("");
      setCurrCountryName("");
      setCurrCode("");
      setCurrSymbol("");
      setCurrFlag("🌐");
      setCurrPhonePrefix("+1");
      setCurrRateAgainstBdt("1");
      setCurrIsActive(true);
      onSuccessToast(`Currency rate ${data.currency.currencyCode} (${data.currency.countryCode}) saved!`);
    } else {
      showError(data.error || "Failed to save currency rate");
    }
  };

  const handleEditCurrencyRate = (c: any) => {
    setCurrCountryCode(c.countryCode || "");
    setCurrCountryName(c.countryName || "");
    setCurrCode(c.currencyCode || "");
    setCurrSymbol(c.symbol || "");
    setCurrFlag(c.flag || "🌐");
    setCurrPhonePrefix(c.phonePrefix || "+1");
    setCurrRateAgainstBdt(String(c.rateAgainstBdt ?? 1));
    setCurrIsActive(c.isActive !== false);
  };

  const handleToggleCurrencyActive = async (c: any) => {
    const res = await fetch("/api/admin/shipping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "currency",
        countryCode: c.countryCode,
        countryName: c.countryName,
        currencyCode: c.currencyCode,
        symbol: c.symbol,
        flag: c.flag,
        phonePrefix: c.phonePrefix,
        rateAgainstBdt: c.rateAgainstBdt,
        isActive: !c.isActive,
      }),
    });
    const data = await res.json();
    if (res.ok && data.currency) {
      setCurrencyRates((prev) => prev.map((item) => (item.id === data.currency.id ? data.currency : item)));
      onSuccessToast(`${data.currency.currencyCode} ${data.currency.isActive ? "enabled" : "paused"}.`);
    } else {
      showError(data.error || "Failed to update currency");
    }
  };

  const handleDeleteCurrencyRate = async (id: string) => {
    const res = await fetch(`/api/admin/shipping?kind=currency&id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      setCurrencyRates((prev) => prev.filter((c) => c.id !== id));
      onSuccessToast("Currency rate removed.");
    } else {
      showError("Failed to remove currency rate");
    }
  };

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
        maxDiscountAmount: newCouponMaxDiscount ? Number(newCouponMaxDiscount) : null,
        usageLimit: newCouponUsageLimit ? Number(newCouponUsageLimit) : null,
        expiresAt: newCouponExpiresAt || null,
        isActive: newCouponIsActive,
      }),
    });
    const data = await res.json();
    if (res.ok && data.coupon) {
      setCouponsList([data.coupon, ...couponsList]);
      setNewCouponCode("");
      setNewCouponMaxDiscount("");
      setNewCouponUsageLimit("");
      setNewCouponExpiresAt("");
      setNewCouponIsActive(true);
      onSuccessToast(`Coupon ${data.coupon.code} created!`);
    } else {
      showError(data.error || "Failed to create coupon");
    }
  };

  const handleToggleCouponActive = async (coupon: any) => {
    const res = await fetch("/api/admin/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: coupon.id, isActive: !coupon.isActive }),
    });
    const data = await res.json();
    if (res.ok && data.coupon) {
      setCouponsList((prev) => prev.map((c) => (c.id === data.coupon.id ? data.coupon : c)));
      onSuccessToast(`Coupon ${data.coupon.code} ${data.coupon.isActive ? "activated" : "paused"}.`);
    } else {
      showError(data.error || "Failed to update coupon status");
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
        countryCode: newZoneCountryCode || "BGD",
        deliveryFeeBdt: Number(newZoneFee) || 0,
        freeShippingMinBdt: newZoneFreeMin !== "" ? Number(newZoneFreeMin) : null,
        advanceFeeType: newZoneAdvanceType,
        advanceFeeValue:
          newZoneAdvanceType === "DELIVERY_FEE"
            ? Number(newZoneFee) || 0
            : newZoneAdvanceType === "FULL"
            ? 100
            : Number(newZoneAdvanceVal) || 0,
        estimatedDays: newZoneDays,
        courierName: newZoneCourier || "Steadfast & Pathao",
        isActive: newZoneActive,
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
      setNewZoneCountryCode("BGD");
      setNewZoneFee("70");
      setNewZoneFreeMin("");
      setNewZoneAdvanceType("DELIVERY_FEE");
      setNewZoneAdvanceVal("70");
      setNewZoneDays("24-48 Hours");
      setNewZoneCourier("Steadfast & Pathao");
      setNewZoneActive(true);
      onSuccessToast(`Shipping zone ${data.zone.code} saved!`);
    } else {
      showError(data.error || "Failed to save shipping zone");
    }
  };

  const handleEditShippingZone = (z: any) => {
    setNewZoneCode(z.code || "");
    setNewZoneName(z.name || "");
    setNewZoneCountryCode(z.countryCode || "BGD");
    setNewZoneFee(String(z.deliveryFeeBdt ?? 0));
    setNewZoneFreeMin(z.freeShippingMinBdt !== null && z.freeShippingMinBdt !== undefined ? String(z.freeShippingMinBdt) : "");
    setNewZoneAdvanceType((z.advanceFeeType as any) || "DELIVERY_FEE");
    setNewZoneAdvanceVal(String(z.advanceFeeValue ?? z.deliveryFeeBdt ?? 0));
    setNewZoneDays(z.estimatedDays || "24-48 Hours");
    setNewZoneCourier(z.courierName || "Steadfast & Pathao");
    setNewZoneActive(z.isActive !== false);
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
    const editingItem = editingNavId ? navItems.find((n) => n.id === editingNavId) : null;
    const sameLocationItems = navItems.filter((n) => n.location === navLocationInput);
    const nextSortOrder = editingItem
      ? editingItem.sortOrder ?? 0
      : sameLocationItems.length > 0
      ? Math.max(...sameLocationItems.map((n) => Number(n.sortOrder) || 0)) + 1
      : 0;

    const res = await fetch("/api/admin/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "navigation",
        ...(editingNavId ? { id: editingNavId } : {}),
        location: navLocationInput,
        label: navLabelInput,
        labelBn: navLabelBnInput.trim() || null,
        href: navHrefInput,
        sortOrder: nextSortOrder,
        isActive: navIsActiveInput,
        openInNewTab: navOpenInNewTabInput,
      }),
    });
    const data = await res.json();
    if (res.ok && data.navItem) {
      if (editingNavId) {
        setNavItems((prev) => prev.map((n) => (n.id === data.navItem.id ? data.navItem : n)));
        onSuccessToast("Navigation link updated!");
      } else {
        setNavItems((prev) => [...prev, data.navItem]);
        onSuccessToast("Navigation link added!");
      }
      setEditingNavId(null);
      setNavLabelInput("");
      setNavLabelBnInput("");
      setNavHrefInput("");
      setNavIsActiveInput(true);
      setNavOpenInNewTabInput(false);
    } else {
      showError(data.error || "Failed to save navigation link");
    }
  };

  const handleEditNavItem = (item: any) => {
    setEditingNavId(item.id);
    setNavLocationInput(item.location || "HEADER");
    setNavLabelInput(item.label || "");
    setNavLabelBnInput(item.labelBn || "");
    setNavHrefInput(item.href || "");
    setNavIsActiveInput(item.isActive !== false);
    setNavOpenInNewTabInput(Boolean(item.openInNewTab));
  };

  const handleCancelEditNav = () => {
    setEditingNavId(null);
    setNavLabelInput("");
    setNavLabelBnInput("");
    setNavHrefInput("");
    setNavIsActiveInput(true);
    setNavOpenInNewTabInput(false);
  };

  const handleMoveNavItem = async (item: any, direction: -1 | 1) => {
    const group = navItems
      .filter((n) => n.location === item.location)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    const idx = group.findIndex((n) => n.id === item.id);
    const targetIdx = idx + direction;
    if (idx === -1 || targetIdx < 0 || targetIdx >= group.length) return;

    const reordered = [...group];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(targetIdx, 0, moved);

    const updatedOrders = reordered.map((n, orderIdx) => ({ id: n.id, sortOrder: orderIdx }));
    const orderMap = new Map(updatedOrders.map((u) => [u.id, u.sortOrder]));

    setNavItems((prev) =>
      prev.map((n) => (orderMap.has(n.id) ? { ...n, sortOrder: orderMap.get(n.id) } : n))
    );

    const res = await fetch("/api/admin/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "navigation_reorder", items: updatedOrders }),
    });
    if (res.ok) {
      onSuccessToast("Navigation order updated!");
    } else {
      showError("Failed to reorder navigation links");
    }
  };

  const handleDeleteNavItem = async (id: string) => {
    const res = await fetch(`/api/admin/cms?kind=navigation&id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      setNavItems((prev) => prev.filter((n) => n.id !== id));
      if (editingNavId === id) handleCancelEditNav();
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
            <form onSubmit={handleSaveShippingZone} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
              <div>
                <label className="block text-[10px] text-slate-400 mb-1 font-semibold">Zone Code *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. INSIDE_DHAKA"
                  value={newZoneCode}
                  onChange={(e) => setNewZoneCode(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1 font-semibold">Zone Label *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Inside Dhaka"
                  value={newZoneName}
                  onChange={(e) => setNewZoneName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1 font-semibold">Country Code</label>
                <input
                  type="text"
                  placeholder="BGD"
                  value={newZoneCountryCode}
                  onChange={(e) => setNewZoneCountryCode(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1 font-semibold">Delivery Fee (৳ BDT) *</label>
                <input
                  type="number"
                  required
                  min={0}
                  placeholder="70"
                  value={newZoneFee}
                  onChange={(e) => setNewZoneFee(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1 font-semibold">Free Shipping Min (৳ BDT)</label>
                <input
                  type="number"
                  min={0}
                  placeholder="Optional (e.g. 2000)"
                  value={newZoneFreeMin}
                  onChange={(e) => setNewZoneFreeMin(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1 font-semibold">Advance Charge Rule</label>
                <select
                  value={newZoneAdvanceType}
                  onChange={(e) => setNewZoneAdvanceType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                >
                  <option value="DELIVERY_FEE">Match Delivery Fee</option>
                  <option value="FIXED">Fixed Amount (৳ BDT)</option>
                  <option value="PERCENTAGE">Percentage of Order (%)</option>
                  <option value="FULL">100% Full Advance</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1 font-semibold">
                  {newZoneAdvanceType === "PERCENTAGE"
                    ? "Advance (%)"
                    : newZoneAdvanceType === "FIXED"
                    ? "Advance Amount (৳)"
                    : "Advance Value"}
                </label>
                <input
                  type="number"
                  min={0}
                  disabled={newZoneAdvanceType === "DELIVERY_FEE" || newZoneAdvanceType === "FULL"}
                  value={
                    newZoneAdvanceType === "DELIVERY_FEE"
                      ? newZoneFee
                      : newZoneAdvanceType === "FULL"
                      ? "100"
                      : newZoneAdvanceVal
                  }
                  onChange={(e) => setNewZoneAdvanceVal(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1 font-semibold">Est. Delivery Time</label>
                <input
                  type="text"
                  placeholder="24-48 Hours"
                  value={newZoneDays}
                  onChange={(e) => setNewZoneDays(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[10px] text-slate-400 mb-1 font-semibold">Courier Name</label>
                <input
                  type="text"
                  placeholder="Steadfast & Pathao"
                  value={newZoneCourier}
                  onChange={(e) => setNewZoneCourier(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                />
              </div>
              <div className="flex items-end pb-1.5">
                <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-200">
                  <input
                    type="checkbox"
                    checked={newZoneActive}
                    onChange={(e) => setNewZoneActive(e.target.checked)}
                    className="rounded accent-indigo-500"
                  />
                  <span>Zone Active</span>
                </label>
              </div>
              <div className="flex items-end">
                <button type="submit" className="w-full px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold cursor-pointer">
                  + Add / Update Zone
                </button>
              </div>
            </form>
            <div className="space-y-2">
              {shippingZones.map((z) => (
                <div key={z.id} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-[#0C101C] border border-[#1E2638] text-xs">
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-indigo-400">{z.code}</span>
                      <span className="font-bold text-white">{z.name}</span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-slate-300">
                        {z.countryCode || "BGD"}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${z.isActive !== false ? "bg-emerald-500/15 text-emerald-400" : "bg-slate-700 text-slate-400"}`}>
                        {z.isActive !== false ? "Active" : "Paused"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Fee: ৳{z.deliveryFeeBdt} • Free Min:{" "}
                      {z.freeShippingMinBdt ? `৳${z.freeShippingMinBdt}` : "None"} • Advance:{" "}
                      {z.advanceFeeType === "PERCENTAGE"
                        ? `${z.advanceFeeValue}%`
                        : z.advanceFeeType === "FULL"
                        ? "100% Full"
                        : z.advanceFeeType === "FIXED"
                        ? `৳${z.advanceFeeValue} Fixed`
                        : `৳${z.deliveryFeeBdt} (Delivery Fee)`}{" "}
                      • {z.estimatedDays}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleEditShippingZone(z)}
                      className="text-indigo-400 hover:underline font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteShippingZone(z.id)}
                      className="text-rose-400 hover:underline font-bold cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Multi-Currency Rates Editor */}
          <div className="pt-4 border-t border-slate-800/60 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-sm flex items-center gap-2">
                  <Globe className="w-4 h-4 text-indigo-400" />
                  <span>Multi-Currency Rates ({currencyRates.length})</span>
                </h3>
                <p className="text-[11px] text-slate-400">
                  Configure exchange rates against BDT (1 unit of currency = X BDT) for international checkout &amp; storefront display.
                </p>
              </div>
              <button
                type="button"
                onClick={fetchShippingAndCurrencies}
                className="px-2.5 py-1.5 rounded-lg bg-[#0C101C] border border-[#1E2638] text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingCurrencies ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
            </div>

            <form onSubmit={handleSaveCurrencyRate} className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-xs">
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Country Code *</label>
                <input
                  type="text"
                  required
                  placeholder="USA"
                  value={currCountryCode}
                  onChange={(e) => setCurrCountryCode(e.target.value.toUpperCase())}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white font-mono"
                />
              </div>
              <div className="col-span-2 sm:col-span-1 lg:col-span-2">
                <label className="block text-[10px] text-slate-400 mb-1">Country Name *</label>
                <input
                  type="text"
                  required
                  placeholder="United States"
                  value={currCountryName}
                  onChange={(e) => setCurrCountryName(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Currency *</label>
                <input
                  type="text"
                  required
                  placeholder="USD"
                  value={currCode}
                  onChange={(e) => setCurrCode(e.target.value.toUpperCase())}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Symbol *</label>
                <input
                  type="text"
                  required
                  placeholder="$"
                  value={currSymbol}
                  onChange={(e) => setCurrSymbol(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Rate (BDT) *</label>
                <input
                  type="number"
                  required
                  step="0.01"
                  min="0.01"
                  placeholder="120"
                  value={currRateAgainstBdt}
                  onChange={(e) => setCurrRateAgainstBdt(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-amber-300 font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Flag / Prefix</label>
                <div className="flex gap-1">
                  <input
                    type="text"
                    placeholder="🇺🇸"
                    value={currFlag}
                    onChange={(e) => setCurrFlag(e.target.value)}
                    className="w-11 px-2 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white text-center"
                  />
                  <input
                    type="text"
                    placeholder="+1"
                    value={currPhonePrefix}
                    onChange={(e) => setCurrPhonePrefix(e.target.value)}
                    className="w-full px-2 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white font-mono"
                  />
                </div>
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                >
                  Save Rate
                </button>
              </div>
            </form>

            {currencyRates.length === 0 ? (
              <div className="p-3 rounded-lg bg-[#0C101C] border border-[#1E2638] text-xs text-slate-400">
                No custom currency rates saved in DB yet. Add BDT, USD, GBP, etc. above to override defaults.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {currencyRates.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-2 p-3 rounded-lg bg-[#0C101C] border border-[#1E2638] text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span>{c.flag || "🌐"}</span>
                        <span className="font-mono font-bold text-indigo-400">{c.countryCode}</span>
                        <span className="font-bold text-white">{c.countryName}</span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-amber-300">
                          {c.currencyCode} ({c.symbol})
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        1 {c.currencyCode} = ৳{c.rateAgainstBdt} BDT • Prefix {c.phonePrefix}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleCurrencyActive(c)}
                        className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer ${
                          c.isActive !== false
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-slate-700 text-slate-300"
                        }`}
                      >
                        {c.isActive !== false ? "Active" : "Paused"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEditCurrencyRate(c)}
                        className="text-indigo-400 hover:underline font-bold cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCurrencyRate(c.id)}
                        className="text-rose-400 hover:underline font-bold cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {settingsTab === "coupons" && (
        <div className={`p-6 rounded-xl border space-y-5 ${isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200"}`}>
          <h3 className="font-bold text-sm">Dynamic Promo &amp; Coupon Codes ({couponsList.length})</h3>
          <form onSubmit={handleCreateCoupon} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            <div>
              <label className="block text-[10px] text-slate-400 mb-1 font-semibold">Coupon Code *</label>
              <input
                type="text"
                required
                placeholder="Code (e.g. WELCOME10)"
                value={newCouponCode}
                onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                className="w-full px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 mb-1 font-semibold">Discount Type</label>
              <select
                value={newCouponType}
                onChange={(e) => setNewCouponType(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
              >
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FIXED">Fixed Amount (৳)</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 mb-1 font-semibold">Discount Value *</label>
              <input
                type="number"
                required
                min={1}
                placeholder="Value"
                value={newCouponValue}
                onChange={(e) => setNewCouponValue(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 mb-1 font-semibold">Min Order (৳)</label>
              <input
                type="number"
                min={0}
                placeholder="0"
                value={newCouponMinOrder}
                onChange={(e) => setNewCouponMinOrder(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 mb-1 font-semibold">Max Discount Cap (৳)</label>
              <input
                type="number"
                min={0}
                placeholder="Optional (e.g. 500)"
                value={newCouponMaxDiscount}
                onChange={(e) => setNewCouponMaxDiscount(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 mb-1 font-semibold">Total Usage Limit</label>
              <input
                type="number"
                min={1}
                placeholder="Unlimited"
                value={newCouponUsageLimit}
                onChange={(e) => setNewCouponUsageLimit(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 mb-1 font-semibold">Expiry Date</label>
              <input
                type="date"
                value={newCouponExpiresAt}
                onChange={(e) => setNewCouponExpiresAt(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
              />
            </div>
            <div className="flex items-end gap-3">
              <label className="flex items-center gap-1.5 pb-2 cursor-pointer text-slate-200 font-semibold shrink-0">
                <input
                  type="checkbox"
                  checked={newCouponIsActive}
                  onChange={(e) => setNewCouponIsActive(e.target.checked)}
                  className="rounded accent-emerald-500"
                />
                <span>Active</span>
              </label>
              <button type="submit" className="flex-1 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer">
                + Create Coupon
              </button>
            </div>
          </form>

          <div className="space-y-2">
            {couponsList.map((c) => {
              const isExpired = c.expiresAt && new Date(c.expiresAt) < new Date();
              return (
                <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-[#0C101C] border border-[#1E2638] text-xs">
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-black text-amber-300">{c.code}</span>
                      <span className="text-white font-bold">
                        {c.discountType === "PERCENTAGE" ? `${c.discountValue}% OFF` : `৳${c.discountValue} OFF`}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          isExpired
                            ? "bg-rose-500/15 text-rose-400"
                            : c.isActive !== false
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-slate-700 text-slate-300"
                        }`}
                      >
                        {isExpired ? "Expired" : c.isActive !== false ? "Active" : "Paused"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Min: ৳{c.minOrderAmount}
                      {c.maxDiscountAmount ? ` • Cap: ৳${c.maxDiscountAmount}` : ""}
                      {" • "}Used: {c.usedCount}
                      {c.usageLimit ? ` / ${c.usageLimit}` : " (Unlimited)"}
                      {c.expiresAt ? ` • Expires: ${new Date(c.expiresAt).toLocaleDateString()}` : " • No Expiry"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleToggleCouponActive(c)}
                      className={`px-2.5 py-1 rounded-lg font-bold text-[11px] cursor-pointer ${
                        c.isActive !== false
                          ? "bg-amber-500/15 text-amber-300 hover:bg-amber-500/25"
                          : "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                      }`}
                    >
                      {c.isActive !== false ? "Pause" : "Activate"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCoupon(c.id)}
                      className="text-rose-400 hover:underline font-bold cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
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
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm">Header &amp; Footer Navigation Links</h3>
              {editingNavId && (
                <button
                  type="button"
                  onClick={handleCancelEditNav}
                  className="text-xs text-slate-400 hover:text-white font-bold cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>
            <form onSubmit={handleSaveNavItem} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2 text-xs">
              <select
                value={navLocationInput}
                onChange={(e) => setNavLocationInput(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
              >
                <option value="HEADER">Header Bar</option>
                <option value="FOOTER_COL_2">Footer Col 2 (Care)</option>
                <option value="FOOTER_COL_3">Footer Col 3 (Company)</option>
                <option value="MOBILE_NAV">Mobile Nav</option>
              </select>
              <input
                type="text"
                required
                placeholder="Label (EN)"
                value={navLabelInput}
                onChange={(e) => setNavLabelInput(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
              />
              <input
                type="text"
                placeholder="Label (বাংলা, optional)"
                value={navLabelBnInput}
                onChange={(e) => setNavLabelBnInput(e.target.value)}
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
              <div className="flex items-center gap-3 px-2">
                <label className="flex items-center gap-1.5 cursor-pointer text-slate-200">
                  <input
                    type="checkbox"
                    checked={navIsActiveInput}
                    onChange={(e) => setNavIsActiveInput(e.target.checked)}
                    className="rounded accent-indigo-500"
                  />
                  <span>Active</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer text-slate-200">
                  <input
                    type="checkbox"
                    checked={navOpenInNewTabInput}
                    onChange={(e) => setNavOpenInNewTabInput(e.target.checked)}
                    className="rounded accent-indigo-500"
                  />
                  <span>New Tab</span>
                </label>
              </div>
              <button type="submit" className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer">
                {editingNavId ? "Save Changes" : "+ Add Link"}
              </button>
            </form>

            <div className="space-y-3">
              {["HEADER", "FOOTER_COL_2", "FOOTER_COL_3", "MOBILE_NAV"].map((loc) => {
                const group = navItems
                  .filter((n) => n.location === loc)
                  .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
                if (group.length === 0) return null;
                return (
                  <div key={loc} className="space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {loc.replace(/_/g, " ")} ({group.length})
                    </p>
                    {group.map((n, idx) => (
                      <div
                        key={n.id}
                        className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-[#0C101C] border border-[#1E2638] text-xs"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-mono text-slate-500">#{idx + 1}</span>
                          <span className="text-white font-bold">{n.label}</span>
                          {n.labelBn && <span className="text-slate-400">({n.labelBn})</span>}
                          <span className="text-slate-400">→ {n.href}</span>
                          {n.isActive === false && (
                            <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-400">Hidden</span>
                          )}
                          {n.openInNewTab && (
                            <span className="px-1.5 py-0.5 rounded bg-indigo-500/15 text-[10px] text-indigo-300">↗ New tab</span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveNavItem(n, -1)}
                            className="p-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-200 cursor-pointer"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === group.length - 1}
                            onClick={() => handleMoveNavItem(n, 1)}
                            className="p-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-200 cursor-pointer"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEditNavItem(n)}
                            className="px-2 py-1 rounded bg-indigo-600/20 hover:bg-indigo-600/35 text-indigo-300 font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteNavItem(n.id)}
                            className="p-1 rounded text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                            title="Remove"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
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
