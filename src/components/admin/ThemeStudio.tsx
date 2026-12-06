"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  StorefrontThemeConfig,
  DEFAULT_THEME_CONFIG,
  CampaignSlideConfig,
} from "@/lib/themeConfig";
import {
  Palette,
  Sliders,
  Layout,
  Image as ImageIcon,
  Type,
  Save,
  CheckCircle2,
  ExternalLink,
  Plus,
  Trash2,
  Eye,
  Sparkles,
  MessageCircle,
  Truck,
  ShieldCheck,
  ShoppingBag,
  Bell,
  RefreshCw,
  Gift,
  ChevronUp,
  ChevronDown,
  EyeOff,
  Layers,
} from "lucide-react";

interface ThemeStudioProps {
  initialConfig: StorefrontThemeConfig;
  onSave: (config: StorefrontThemeConfig) => Promise<void>;
  saving: boolean;
  saveSuccessMsg: string;
  initialTab?: string;
}

export default function ThemeStudio({
  initialConfig,
  onSave,
  saving,
  saveSuccessMsg,
  initialTab = "hero",
}: ThemeStudioProps) {
  const [config, setConfig] = useState<StorefrontThemeConfig>(initialConfig);
  const [activeTab, setActiveTab] = useState<
    | "layout"
    | "global"
    | "announcement"
    | "hero"
    | "trust"
    | "promo"
    | "catalog"
    | "product"
    | "footer"
  >((initialTab as any) || "layout");

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab as any);
    }
  }, [initialTab]);

  const [activeSlideIdx, setActiveSlideIdx] = useState(0);

  // Brand Presets
  const applyPreset = (preset: "purple" | "wine" | "royal" | "emerald" | "cyber") => {
    if (preset === "purple") {
      setConfig((prev) => ({
        ...prev,
        global: {
          ...prev.global,
          primaryColor: "#3B0764",
          accentColor: "#F59E0B",
        },
      }));
    } else if (preset === "wine") {
      setConfig((prev) => ({
        ...prev,
        global: {
          ...prev.global,
          primaryColor: "#5C1320",
          accentColor: "#F59E0B",
        },
      }));
    } else if (preset === "royal") {
      setConfig((prev) => ({
        ...prev,
        global: {
          ...prev.global,
          primaryColor: "#1E3A8A",
          accentColor: "#38BDF8",
        },
      }));
    } else if (preset === "emerald") {
      setConfig((prev) => ({
        ...prev,
        global: {
          ...prev.global,
          primaryColor: "#064E3B",
          accentColor: "#34D399",
        },
      }));
    } else if (preset === "cyber") {
      setConfig((prev) => ({
        ...prev,
        global: {
          ...prev.global,
          primaryColor: "#0F172A",
          accentColor: "#818CF8",
        },
      }));
    }
  };

  // Slide management
  const updateCurrentSlide = (field: keyof CampaignSlideConfig, value: any) => {
    setConfig((prev) => {
      const slides = [...prev.hero.slides];
      slides[activeSlideIdx] = {
        ...slides[activeSlideIdx],
        [field]: value,
      };
      return {
        ...prev,
        hero: {
          ...prev.hero,
          slides,
        },
      };
    });
  };

  const addSlide = () => {
    const newSlide: CampaignSlideConfig = {
      id: `slide-${Date.now()}`,
      badge: "Exclusive Campaign",
      pillIcon: "GIVEAWAY",
      pillTitle: "Limited Edition Drop",
      pillSubtitle: "Exclusive bonus gifts for early shoppers",
      mainTitle: "New Season",
      titleItalic: "Edition",
      titleNumber: "2026",
      tagline: "HOT DEALS",
      taglineDesc: "সেরা কালেকশনে সীমিত সময়ের জন্য বিশেষ মেগা ছাড় ও ফ্রি ডেলিভারি!",
      discountTitle: "Up to",
      discountValue: "30%",
      discountSub: "Discount",
      shippingOffer: "Free Shipping on ৳1200+",
      ctaText: "Shop Collection",
      ctaLink: "#catalogue",
      bgGradient: "from-[#1E1B4B] via-[#312E81] to-[#4338CA]",
      accentColor: "text-amber-300",
      ctaBg: "bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-black",
      prizeImg: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=500&q=80",
      prizeLabel: "Win Luxury Bag",
      productsCluster: [
        {
          img: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=200&q=80",
          alt: "Item 1",
          style: "w-14 sm:w-16 h-24 object-cover rounded-xl shadow-md border border-white/20",
        },
        {
          img: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=200&q=80",
          alt: "Item 2",
          style: "w-14 sm:w-16 h-28 object-cover rounded-xl shadow-lg border border-white/30 -translate-y-2",
        },
        {
          img: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=200&q=80",
          alt: "Item 3",
          style: "w-14 sm:w-16 h-24 object-cover rounded-xl shadow-md border border-white/20",
        },
      ],
    };

    setConfig((prev) => ({
      ...prev,
      hero: {
        ...prev.hero,
        slides: [...prev.hero.slides, newSlide],
      },
    }));
    setActiveSlideIdx(config.hero.slides.length);
  };

  const removeSlide = (idx: number) => {
    if (config.hero.slides.length <= 1) {
      alert("কমপক্ষে একটি স্লাইড অবশ্যই থাকতে হবে!");
      return;
    }
    setConfig((prev) => ({
      ...prev,
      hero: {
        ...prev.hero,
        slides: prev.hero.slides.filter((_, i) => i !== idx),
      },
    }));
    setActiveSlideIdx(0);
  };

  const currentSlide = config.hero.slides[activeSlideIdx] || config.hero.slides[0];

  return (
    <div className="space-y-6">
      {/* Top Bar with Live Indicator & Save Button */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-amber-500 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <Palette className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black text-white tracking-tight">
                Storefront & Theme Studio
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Live Storefront Settings
              </span>
            </div>
            <p className="text-xs text-slate-400">
              ব্যানার, হেডলাইন, অফার কপি, কালার ও বাটন টেক্সট নিজের মতো কাস্টমাইজ করুন।
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="https://rayyancart.com"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition flex items-center gap-1.5 border border-slate-700"
          >
            <Eye className="w-4 h-4 text-slate-400" />
            <span>লাইভ স্টোর দেখুন</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
          </a>

          <button
            onClick={() => onSave(config)}
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-slate-950 font-black text-xs transition shadow-lg shadow-indigo-500/25 flex items-center gap-2 active:scale-95 disabled:opacity-50"
          >
            {saving ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                <span>সংরক্ষণ হচ্ছে...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4 text-slate-950" />
                <span>Save & Publish Live</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Success Notification */}
      {saveSuccessMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{saveSuccessMsg} — ওয়েবসাইটে এখনই লাইভ দৃশ্যমান!</span>
        </div>
      )}

      {/* Main Studio Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-2">
        {[
          { id: "layout", label: "Page Builder", icon: Layers },
          { id: "hero", label: "Campaign Banners", icon: ImageIcon },
          { id: "global", label: "Branding & Colors", icon: Palette },
          { id: "announcement", label: "Announcement Bar", icon: Bell },
          { id: "trust", label: "Trust Badges", icon: ShieldCheck },
          { id: "promo", label: "Promotional Deals", icon: Gift },
          { id: "catalog", label: "Product Catalog", icon: ShoppingBag },
          { id: "product", label: "Product Details Page", icon: Sliders },
          { id: "footer", label: "Footer & Contact", icon: MessageCircle },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                isActive
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "bg-slate-900/60 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800/80"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 0: HOMEPAGE PAGE BUILDER & SECTION REORDER */}
      {activeTab === "layout" && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-gradient-to-r from-purple-950/60 to-slate-900 border border-purple-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold mb-1 border border-purple-500/30">
                <Layers className="w-3.5 h-3.5 text-amber-400" />
                <span>Visual Section Manager</span>
              </div>
              <h2 className="text-lg font-bold text-white">Homepage Sections & Layout Order</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                মাউস বা বাটন দিয়ে সেকশনের অবস্থান (Order) উপরে-নিচে পরিবর্তন করুন এবং প্রয়োজনে অন/অফ করুন।
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/admin/builder"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition flex items-center gap-2"
              >
                <Layers className="w-4 h-4" />
                <span>Open Full Drag & Drop Studio</span>
              </Link>
              <button
                onClick={() => onSave(config)}
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-md transition flex items-center gap-2 self-start sm:self-auto"
              >
                <Save className="w-4 h-4" />
                <span>Save Layout</span>
              </button>
            </div>
          </div>

          {/* Sections List */}
          <div className="space-y-3">
            {(config.layoutSections || DEFAULT_THEME_CONFIG.layoutSections || []).map((section, sIdx, arr) => {
              const isEnabled = section.enabled !== false;
              return (
                <div
                  key={section.id}
                  className={`p-4 rounded-xl border transition-all flex items-center justify-between gap-4 ${
                    isEnabled
                      ? "bg-slate-900/80 border-purple-500/30 shadow-sm"
                      : "bg-slate-950/40 border-slate-800 opacity-60"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex flex-col gap-1">
                      <button
                        onClick={() => {
                          if (sIdx === 0) return;
                          const next = [...(config.layoutSections || DEFAULT_THEME_CONFIG.layoutSections || [])];
                          const temp = next[sIdx - 1];
                          next[sIdx - 1] = next[sIdx];
                          next[sIdx] = temp;
                          setConfig({ ...config, layoutSections: next });
                        }}
                        disabled={sIdx === 0}
                        className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-20 text-slate-300 flex items-center justify-center transition cursor-pointer"
                        title="Move Up"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (sIdx === arr.length - 1) return;
                          const next = [...(config.layoutSections || DEFAULT_THEME_CONFIG.layoutSections || [])];
                          const temp = next[sIdx + 1];
                          next[sIdx + 1] = next[sIdx];
                          next[sIdx] = temp;
                          setConfig({ ...config, layoutSections: next });
                        }}
                        disabled={sIdx === arr.length - 1}
                        className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-20 text-slate-300 flex items-center justify-center transition cursor-pointer"
                        title="Move Down"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="w-8 h-8 rounded-lg bg-purple-900/40 border border-purple-500/30 text-amber-400 flex items-center justify-center font-bold text-xs shrink-0">
                      #{sIdx + 1}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">{section.title}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          isEnabled
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            : "bg-slate-800 text-slate-400"
                        }`}>
                          {isEnabled ? "Visible" : "Hidden"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 truncate mt-0.5">
                        {section.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => {
                        const next = [...(config.layoutSections || DEFAULT_THEME_CONFIG.layoutSections || [])];
                        next[sIdx] = { ...next[sIdx], enabled: !isEnabled };
                        setConfig({ ...config, layoutSections: next });
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 border cursor-pointer ${
                        isEnabled
                          ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20"
                          : "bg-slate-800 text-slate-400 border-slate-700 hover:text-white"
                      }`}
                    >
                      {isEnabled ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Visible</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Hidden</span>
                        </>
                      )}
                    </button>

                    {section.id !== "categories" && section.id !== "catalog" && (
                      <button
                        onClick={() => setActiveTab(section.id as any)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition cursor-pointer"
                        title="Configure this section"
                      >
                        Configure →
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 1: HERO MEGA CAMPAIGN BANNER SLIDER */}
      {activeTab === "hero" && (
        <div className="space-y-6">
          {/* Slide selector pills */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400 mr-1">স্লাইড নির্বাচন করুন:</span>
              {config.hero.slides.map((s, idx) => (
                <button
                  key={s.id || idx}
                  onClick={() => setActiveSlideIdx(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    activeSlideIdx === idx
                      ? "bg-amber-400 text-slate-950 shadow-sm"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  স্লাইড #{idx + 1}: {s.badge || `Slide ${idx + 1}`}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={addSlide}
                className="px-3 py-1.5 rounded-lg bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600 hover:text-white text-xs font-bold transition flex items-center gap-1.5 border border-indigo-500/30"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>নতুন স্লাইড যোগ করুন</span>
              </button>

              {config.hero.slides.length > 1 && (
                <button
                  onClick={() => removeSlide(activeSlideIdx)}
                  className="px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white text-xs font-bold transition flex items-center gap-1 border border-rose-500/20"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>মুছুন</span>
                </button>
              )}
            </div>
          </div>

          {/* Current Slide Editor Form */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="border-b border-slate-800 pb-4">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <span>স্লাইড #{activeSlideIdx + 1} কনটেন্ট ও টাইপোগ্রাফি</span>
                <span className="text-xs text-amber-400 font-normal">
                  ({currentSlide?.badge || "Campaign"})
                </span>
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
              {/* Badge & Pill */}
              <div>
                <label className="block text-slate-400 mb-1 font-bold">
                  ক্যাম্পেইন ব্যাজ (Small Badge)
                </label>
                <input
                  type="text"
                  value={currentSlide?.badge || ""}
                  onChange={(e) => updateCurrentSlide("badge", e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-400"
                  placeholder="e.g. Mega Campaign 4.0"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-bold">
                  টপ গিভঅ্যাওয়ে ব্যাজ ট্যাগ
                </label>
                <input
                  type="text"
                  value={currentSlide?.pillIcon || ""}
                  onChange={(e) => updateCurrentSlide("pillIcon", e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-400"
                  placeholder="e.g. GIVEAWAY or SPECIAL"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-bold">
                  টপ গিভঅ্যাওয়ে টাইটেল (Pill Title)
                </label>
                <input
                  type="text"
                  value={currentSlide?.pillTitle || ""}
                  onChange={(e) => updateCurrentSlide("pillTitle", e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-400"
                  placeholder="e.g. Win Yadea Mia Scooty"
                />
              </div>

              <div className="md:col-span-3">
                <label className="block text-slate-400 mb-1 font-bold">
                  গিভঅ্যাওয়ে সাবটাইটেল (Criteria)
                </label>
                <input
                  type="text"
                  value={currentSlide?.pillSubtitle || ""}
                  onChange={(e) => updateCurrentSlide("pillSubtitle", e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-400"
                  placeholder="e.g. Highest Purchaser from the campaign wins Scooty"
                />
              </div>

              {/* Main Headline Parts */}
              <div>
                <label className="block text-slate-400 mb-1 font-bold">
                  মেইন টাইটেল ১ম অংশ
                </label>
                <input
                  type="text"
                  value={currentSlide?.mainTitle || ""}
                  onChange={(e) => updateCurrentSlide("mainTitle", e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-400"
                  placeholder="e.g. Festive & Beauty"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-bold">
                  টাইটেল ২য় অংশ (Italic Emphasis)
                </label>
                <input
                  type="text"
                  value={currentSlide?.titleItalic || ""}
                  onChange={(e) => updateCurrentSlide("titleItalic", e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-400"
                  placeholder="e.g. Bargain"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-bold">
                  টাইটেল সংস্করণ (Number / Text)
                </label>
                <input
                  type="text"
                  value={currentSlide?.titleNumber || ""}
                  onChange={(e) => updateCurrentSlide("titleNumber", e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-400"
                  placeholder="e.g. 4.0 or Royale"
                />
              </div>

              {/* Taglines */}
              <div>
                <label className="block text-slate-400 mb-1 font-bold">
                  অফার ট্যাগলাইন (Offer Tag)
                </label>
                <input
                  type="text"
                  value={currentSlide?.tagline || ""}
                  onChange={(e) => updateCurrentSlide("tagline", e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-400"
                  placeholder="e.g. WIN A SCOOTY"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-slate-400 mb-1 font-bold">
                  ক্যাম্পেইনের বর্ণনা (Bangla or English Copy)
                </label>
                <input
                  type="text"
                  value={currentSlide?.taglineDesc || ""}
                  onChange={(e) => updateCurrentSlide("taglineDesc", e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-400"
                  placeholder="e.g. ক্যাম্পেইনের শীর্ষ ক্রেতা জিতে নিন ব্র্যান্ড নিউ আকর্ষণীয় স্কুটার!"
                />
              </div>

              {/* Discount Box Callout */}
              <div>
                <label className="block text-slate-400 mb-1 font-bold">
                  ডিসকাউন্ট বক্স টাইটেল
                </label>
                <input
                  type="text"
                  value={currentSlide?.discountTitle || "Up to"}
                  onChange={(e) => updateCurrentSlide("discountTitle", e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  placeholder="Up to or Flat"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-bold">
                  ডিসকাউন্ট শতকরা হার (%)
                </label>
                <input
                  type="text"
                  value={currentSlide?.discountValue || "35%"}
                  onChange={(e) => updateCurrentSlide("discountValue", e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-black text-amber-400"
                  placeholder="35% or 50%"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-bold">
                  ফ্রি শিপিং অফার টেক্সট
                </label>
                <input
                  type="text"
                  value={currentSlide?.shippingOffer || ""}
                  onChange={(e) => updateCurrentSlide("shippingOffer", e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  placeholder="Free Shipping on ৳1500+"
                />
              </div>

              {/* CTA Button */}
              <div>
                <label className="block text-slate-400 mb-1 font-bold">
                  বাটন টেক্সট (CTA Text)
                </label>
                <input
                  type="text"
                  value={currentSlide?.ctaText || "Shop Campaign"}
                  onChange={(e) => updateCurrentSlide("ctaText", e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-bold">
                  বাটন লিংক (CTA Link)
                </label>
                <input
                  type="text"
                  value={currentSlide?.ctaLink || "#catalogue"}
                  onChange={(e) => updateCurrentSlide("ctaLink", e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-bold">
                  ব্যাকগ্রাউন্ড কালার গ্রেডিয়েন্ট (Tailwind Classes)
                </label>
                <input
                  type="text"
                  value={currentSlide?.bgGradient || "from-[#3B0764] via-[#581C87] to-[#1E1B4B]"}
                  onChange={(e) => updateCurrentSlide("bgGradient", e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                  placeholder="e.g. from-[#2B060D] via-[#5C1320] to-[#8A1D30]"
                />
              </div>

              {/* Prize Details & Image */}
              <div className="md:col-span-2">
                <label className="block text-slate-400 mb-1 font-bold">
                  গিভঅ্যাওয়ে প্রাইজ ছবি লিঙ্ক (Prize Image URL)
                </label>
                <input
                  type="text"
                  value={currentSlide?.prizeImg || ""}
                  onChange={(e) => updateCurrentSlide("prizeImg", e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  placeholder="https://images.unsplash.com/..."
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-bold">
                  গিভঅ্যাওয়ে প্রাইজ লেবেল
                </label>
                <input
                  type="text"
                  value={currentSlide?.prizeLabel || ""}
                  onChange={(e) => updateCurrentSlide("prizeLabel", e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  placeholder="e.g. Win Brand New Scooty"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: GLOBAL COLORS & BRANDING */}
      {activeTab === "global" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="text-sm font-black text-white">ব্র্যান্ড কালার ও গ্লোবাল স্টাইলিং</h3>
            <p className="text-xs text-slate-400">
              ১-ক্লিকে পুরো ওয়েবসাইটের কালার থিম পরিবর্তন করুন
            </p>
          </div>

          {/* Quick Presets */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-400">
              রেডিমেড প্রিমিয়াম কালার প্যালেট (1-Click Presets):
            </label>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => applyPreset("purple")}
                className="px-4 py-2 rounded-xl bg-[#3B0764] hover:brightness-110 text-white text-xs font-bold flex items-center gap-2 border border-purple-400/40 shadow-sm"
              >
                <span className="w-3 h-3 rounded-full bg-amber-400" />
                <span>Royal Purple & Gold</span>
              </button>

              <button
                onClick={() => applyPreset("wine")}
                className="px-4 py-2 rounded-xl bg-[#5C1320] hover:brightness-110 text-white text-xs font-bold flex items-center gap-2 border border-amber-400/30"
              >
                <span className="w-3 h-3 rounded-full bg-amber-400" />
                <span>Royal Wine & Gold</span>
              </button>

              <button
                onClick={() => applyPreset("royal")}
                className="px-4 py-2 rounded-xl bg-[#1E3A8A] hover:brightness-110 text-white text-xs font-bold flex items-center gap-2 border border-sky-400/30"
              >
                <span className="w-3 h-3 rounded-full bg-sky-400" />
                <span>Royal Blue & Sky</span>
              </button>

              <button
                onClick={() => applyPreset("emerald")}
                className="px-4 py-2 rounded-xl bg-[#064E3B] hover:brightness-110 text-white text-xs font-bold flex items-center gap-2 border border-emerald-400/30"
              >
                <span className="w-3 h-3 rounded-full bg-emerald-400" />
                <span>Midnight Emerald</span>
              </button>

              <button
                onClick={() => applyPreset("cyber")}
                className="px-4 py-2 rounded-xl bg-[#0F172A] hover:brightness-110 text-white text-xs font-bold flex items-center gap-2 border border-indigo-400/30"
              >
                <span className="w-3 h-3 rounded-full bg-indigo-400" />
                <span>Minimalist Slate</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs pt-4 border-t border-slate-800">
            <div>
              <label className="block text-slate-400 mb-1 font-bold">Primary Brand Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={config.global.primaryColor}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      global: { ...prev.global, primaryColor: e.target.value },
                    }))
                  }
                  className="w-10 h-10 rounded-xl bg-transparent border border-slate-700 cursor-pointer"
                />
                <input
                  type="text"
                  value={config.global.primaryColor}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      global: { ...prev.global, primaryColor: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono uppercase"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-bold">Accent Highlight Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={config.global.accentColor}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      global: { ...prev.global, accentColor: e.target.value },
                    }))
                  }
                  className="w-10 h-10 rounded-xl bg-transparent border border-slate-700 cursor-pointer"
                />
                <input
                  type="text"
                  value={config.global.accentColor}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      global: { ...prev.global, accentColor: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono uppercase"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-bold">হোয়াটসঅ্যাপ কনসিয়ার্জ নম্বর</label>
              <input
                type="text"
                value={config.global.whatsappNumber}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    global: { ...prev.global, whatsappNumber: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
                placeholder="8801570243305"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-bold">ওয়েবসাইট লোগো টেক্সট</label>
              <input
                type="text"
                value={config.global.siteLogoText}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    global: { ...prev.global, siteLogoText: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-bold">বাটন বর্ডার রাউন্ডনেস</label>
              <select
                value={config.global.buttonRadius}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    global: { ...prev.global, buttonRadius: e.target.value as any },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              >
                <option value="rounded-xl">স্মুথ রাউন্ডেড (12px Modern)</option>
                <option value="rounded-full">পিল শেপ (Pill Rounded)</option>
                <option value="rounded-md">ক্লাসিক রাউন্ডেড (6px Classic)</option>
                <option value="rounded-none">শার্প কর্নার (Streetwear Sharp)</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ANNOUNCEMENT BAR */}
      {activeTab === "announcement" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-sm font-black text-white">টপ অ্যানাউন্সমেন্ট বার সেটিংস</h3>
              <p className="text-xs text-slate-400">ওয়েবসাইটের একদম শীর্ষে অফার ও ডেলিভারি মেসেজ</p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <span className="text-xs font-bold text-slate-400">বার চালু রাখুন:</span>
              <input
                type="checkbox"
                checked={config.announcement.enabled}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    announcement: { ...prev.announcement, enabled: e.target.checked },
                  }))
                }
                className="w-5 h-5 rounded accent-amber-400 cursor-pointer"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            <div className="md:col-span-2">
              <label className="block text-slate-400 mb-1 font-bold">অ্যানাউন্সমেন্ট মেসেজ টেক্সট</label>
              <input
                type="text"
                value={config.announcement.text}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    announcement: { ...prev.announcement, text: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-medium"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-bold">ক্লিক লিংক URL</label>
              <input
                type="text"
                value={config.announcement.link}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    announcement: { ...prev.announcement, link: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: TRUST BADGES (4 PILLARS) */}
      {activeTab === "trust" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-sm font-black text-white">৪-পিলার ট্রাস্ট বার কাস্টমাইজার</h3>
              <p className="text-xs text-slate-400">ব্যানারের ঠিক নিচে গ্রাহকের আস্থা বাড়ানোর গ্যারান্টি বক্স</p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <span className="text-xs font-bold text-slate-400">ট্রাস্ট বার দৃশ্যমান:</span>
              <input
                type="checkbox"
                checked={config.trustBar.enabled}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    trustBar: { ...prev.trustBar, enabled: e.target.checked },
                  }))
                }
                className="w-5 h-5 rounded accent-amber-400 cursor-pointer"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            {config.trustBar.pillars.map((p, idx) => (
              <div
                key={p.id || idx}
                className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3"
              >
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-amber-400/20 text-amber-400 flex items-center justify-center font-black text-xs">
                    #{idx + 1}
                  </span>
                  <span className="font-bold text-white">পিলার #{idx + 1}</span>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">শিরোনাম (Title)</label>
                  <input
                    type="text"
                    value={p.title}
                    onChange={(e) => {
                      const updated = [...config.trustBar.pillars];
                      updated[idx].title = e.target.value;
                      setConfig((prev) => ({
                        ...prev,
                        trustBar: { ...prev.trustBar, pillars: updated },
                      }));
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">সাব-টাইটেল (Subtitle)</label>
                  <input
                    type="text"
                    value={p.subtitle}
                    onChange={(e) => {
                      const updated = [...config.trustBar.pillars];
                      updated[idx].subtitle = e.target.value;
                      setConfig((prev) => ({
                        ...prev,
                        trustBar: { ...prev.trustBar, pillars: updated },
                      }));
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white text-xs"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: PROMOTIONAL DEAL CARDS */}
      {activeTab === "promo" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-sm font-black text-white">২-কলাম প্রমোশনাল অফার কার্ডস</h3>
              <p className="text-xs text-slate-400">ট্রাস্ট বারের নিচে পাশাপাশি থাকা আকর্ষণীয় ডিল কার্ড</p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <span className="text-xs font-bold text-slate-400">কার্ড দৃশ্যমান:</span>
              <input
                type="checkbox"
                checked={config.promoCards.enabled}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    promoCards: { ...prev.promoCards, enabled: e.target.checked },
                  }))
                }
                className="w-5 h-5 rounded accent-amber-400 cursor-pointer"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            {/* Card 1 */}
            <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
              <span className="font-black text-white block border-b border-slate-800 pb-2">
                বাম পাশের অফার কার্ড (Card #1)
              </span>

              <div>
                <label className="block text-slate-400 mb-1 font-bold">ব্যাজ টেক্সট</label>
                <input
                  type="text"
                  value={config.promoCards.card1.badge}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      promoCards: {
                        ...prev.promoCards,
                        card1: { ...prev.promoCards.card1, badge: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-bold">হেডলাইন</label>
                <input
                  type="text"
                  value={config.promoCards.card1.title}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      promoCards: {
                        ...prev.promoCards,
                        card1: { ...prev.promoCards.card1, title: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-bold">বর্ণনা / সাব-টাইটেল</label>
                <input
                  type="text"
                  value={config.promoCards.card1.subtitle}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      promoCards: {
                        ...prev.promoCards,
                        card1: { ...prev.promoCards.card1, subtitle: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-bold">ছবির লিঙ্ক (Image URL)</label>
                <input
                  type="text"
                  value={config.promoCards.card1.img}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      promoCards: {
                        ...prev.promoCards,
                        card1: { ...prev.promoCards.card1, img: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-bold">বাটন টেক্সট</label>
                <input
                  type="text"
                  value={config.promoCards.card1.btnText}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      promoCards: {
                        ...prev.promoCards,
                        card1: { ...prev.promoCards.card1, btnText: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white"
                />
              </div>
            </div>

            {/* Card 2 */}
            <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
              <span className="font-black text-white block border-b border-slate-800 pb-2">
                ডান পাশের অফার কার্ড (Card #2)
              </span>

              <div>
                <label className="block text-slate-400 mb-1 font-bold">ব্যাজ টেক্সট</label>
                <input
                  type="text"
                  value={config.promoCards.card2.badge}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      promoCards: {
                        ...prev.promoCards,
                        card2: { ...prev.promoCards.card2, badge: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-bold">হেডলাইন</label>
                <input
                  type="text"
                  value={config.promoCards.card2.title}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      promoCards: {
                        ...prev.promoCards,
                        card2: { ...prev.promoCards.card2, title: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-bold">বর্ণনা / সাব-টাইটেল</label>
                <input
                  type="text"
                  value={config.promoCards.card2.subtitle}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      promoCards: {
                        ...prev.promoCards,
                        card2: { ...prev.promoCards.card2, subtitle: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-bold">ছবির লিঙ্ক (Image URL)</label>
                <input
                  type="text"
                  value={config.promoCards.card2.img}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      promoCards: {
                        ...prev.promoCards,
                        card2: { ...prev.promoCards.card2, img: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-bold">বাটন টেক্সট</label>
                <input
                  type="text"
                  value={config.promoCards.card2.btnText}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      promoCards: {
                        ...prev.promoCards,
                        card2: { ...prev.promoCards.card2, btnText: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: HOMEPAGE CATALOG CARDS */}
      {activeTab === "catalog" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="text-sm font-black text-white">হোমপেজ প্রোডাক্ট ক্যাটালগ ও কার্ডস</h3>
            <p className="text-xs text-slate-400">প্রোডাক্ট গ্রিডের সেকশন শিরোনাম ও বাটন কাস্টমাইজার</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            <div>
              <label className="block text-slate-400 mb-1 font-bold">ক্যাটালগ সেকশন শিরোনাম</label>
              <input
                type="text"
                value={config.productCatalog.sectionTitle}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    productCatalog: {
                      ...prev.productCatalog,
                      sectionTitle: e.target.value,
                    },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-bold">ক্যাটালগ সাব-টাইটেল</label>
              <input
                type="text"
                value={config.productCatalog.sectionSubtitle}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    productCatalog: {
                      ...prev.productCatalog,
                      sectionSubtitle: e.target.value,
                    },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-bold">
                ইনস্ট্যান্ট অর্ডার বাটন টেক্সট (Card Buy Button)
              </label>
              <input
                type="text"
                value={config.productCatalog.quickBuyBtnText}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    productCatalog: {
                      ...prev.productCatalog,
                      quickBuyBtnText: e.target.value,
                    },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold text-amber-400"
                placeholder="e.g. অর্ডার করুন or Buy Now"
              />
            </div>

            <div className="flex items-center gap-6 pt-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.productCatalog.showDiscountBadge}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      productCatalog: {
                        ...prev.productCatalog,
                        showDiscountBadge: e.target.checked,
                      },
                    }))
                  }
                  className="w-4 h-4 rounded accent-amber-400"
                />
                <span className="text-xs font-bold text-slate-300">ডিসকাউন্ট % ব্যাজ শো করুন</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.productCatalog.showStockBadge}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      productCatalog: {
                        ...prev.productCatalog,
                        showStockBadge: e.target.checked,
                      },
                    }))
                  }
                  className="w-4 h-4 rounded accent-amber-400"
                />
                <span className="text-xs font-bold text-slate-300">স্টক স্ট্যাটাস শো করুন</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: SINGLE PRODUCT DETAILS PAGE */}
      {activeTab === "product" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="text-sm font-black text-white">প্রোডাক্ট বিস্তারিত পেজ (`/product/[slug]`)</h3>
            <p className="text-xs text-slate-400">
              অর্ডার বাটন কপি, ডেলিভারি নোটিশ ও আস্থার মেসেজ কাস্টমাইজ করুন
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            <div className="md:col-span-2">
              <label className="block text-slate-400 mb-1 font-bold">
                মেইন অর্ডার বাটন টেক্সট (Primary CTA)
              </label>
              <input
                type="text"
                value={config.productDetails.ctaButtonText}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    productDetails: {
                      ...prev.productDetails,
                      ctaButtonText: e.target.value,
                    },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold text-amber-400"
                placeholder="সরাসরি ক্যাশ অন ডেলিভারিতে অর্ডার করুন"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-slate-400 mb-1 font-bold">
                অ্যান্টি-ফ্রড ও অ্যাডভান্স চার্জ মেসেজ
              </label>
              <input
                type="text"
                value={config.productDetails.advanceNoticeText}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    productDetails: {
                      ...prev.productDetails,
                      advanceNoticeText: e.target.value,
                    },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-bold">
                ডেলিভারি গ্যারান্টি টেক্সট
              </label>
              <input
                type="text"
                value={config.productDetails.deliveryGuaranteeText}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    productDetails: {
                      ...prev.productDetails,
                      deliveryGuaranteeText: e.target.value,
                    },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-bold">
                ৭-দিনের রিটার্ন গ্যারান্টি টেক্সট
              </label>
              <input
                type="text"
                value={config.productDetails.returnGuaranteeText}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    productDetails: {
                      ...prev.productDetails,
                      returnGuaranteeText: e.target.value,
                    },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              />
            </div>

            <div className="flex items-center gap-6 pt-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.productDetails.showStickyBuyBar}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      productDetails: {
                        ...prev.productDetails,
                        showStickyBuyBar: e.target.checked,
                      },
                    }))
                  }
                  className="w-4 h-4 rounded accent-amber-400"
                />
                <span className="text-xs font-bold text-slate-300">
                  মোবাইলে ফিক্সড স্টিকি অর্ডার বাটন
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.productDetails.showWhatsAppConcierge}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      productDetails: {
                        ...prev.productDetails,
                        showWhatsAppConcierge: e.target.checked,
                      },
                    }))
                  }
                  className="w-4 h-4 rounded accent-amber-400"
                />
                <span className="text-xs font-bold text-slate-300">
                  হোয়াটসঅ্যাপ হেল্প বাটন
                </span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: FOOTER */}
      {activeTab === "footer" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="text-sm font-black text-white">ফুটার ও হেল্পলাইন টেক্সট</h3>
            <p className="text-xs text-slate-400">ওয়েবসাইটের নিচে প্রদর্শিত তথ্য</p>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1 font-bold">কোম্পানি পরিচিতি টেক্সট</label>
              <textarea
                rows={3}
                value={config.footer.aboutText}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    footer: { ...prev.footer, aboutText: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-bold">সাপোর্ট হটলাইন টেক্সট</label>
              <input
                type="text"
                value={config.footer.hotlineText}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    footer: { ...prev.footer, hotlineText: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-bold">কপিরাইট টেক্সট</label>
              <input
                type="text"
                value={config.footer.copyrightText}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    footer: { ...prev.footer, copyrightText: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
