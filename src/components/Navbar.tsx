"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCart, openCartDrawer } from "@/lib/cartStore";
import { useCurrency, formatPrice } from "@/lib/currencyStore";
import { DEFAULT_CATEGORIES } from "@/lib/categoriesStore";
import { DEFAULT_THEME_CONFIG } from "@/lib/themeConfig";
import { RayyanCartIcon } from "@/components/RayyanLogo";
import { useTranslation } from "@/lib/i18n";
import { useTheme } from "@/context/ThemeContext";
import { useStoreConfig } from "@/context/StoreConfigContext";
import {
  Search,
  ShoppingCart,
  Menu,
  X,
  MapPin,
  ChevronDown,
  User,
  Loader2,
  ArrowRight,
  Home,
  Sun,
  Moon,
  Languages,
} from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalCount, totalAmount } = useCart();
  const { country, countryConfig, countries, setCountry, formatAdvance, format } = useCurrency();
  const { t, locale, setLocale, isBD } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const { config } = useStoreConfig();

  const [mounted, setMounted] = useState(false);
  const [searchVal, setSearchVal] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);

  const countryDropdownRef = useRef<HTMLDivElement>(null);
  const searchDropdownRef = useRef<HTMLDivElement>(null);

  const categories = config?.categories?.length ? config.categories : DEFAULT_CATEGORIES;
  const themeConfig = config?.themeConfig || DEFAULT_THEME_CONFIG;
  const brandName = config?.brand?.name || "RAYYAN";
  const brandHighlight = config?.brand?.nameHighlight ?? "CART";
  const brandTagline = config?.brand?.tagline || t.navbar.tagline;
  const advanceDhaka = config?.pricing?.advanceDhaka || 70;
  const headerNavItems = (config?.navigation || []).filter((n) => n.location === "HEADER");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (countryDropdownRef.current && !countryDropdownRef.current.contains(event.target as Node)) {
        setCountryDropdownOpen(false);
      }
      if (searchDropdownRef.current && !searchDropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!searchVal.trim() || searchVal.trim().length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(() => {
      fetch(`/api/products/search?q=${encodeURIComponent(searchVal.trim())}`)
        .then((res) => res.json())
        .then((data) => {
          if (data && Array.isArray(data.products)) {
            setSearchResults(data.products);
          } else {
            setSearchResults([]);
          }
        })
        .catch(() => setSearchResults([]))
        .finally(() => setIsSearching(false));
    }, 250);

    return () => clearTimeout(timer);
  }, [searchVal]);

  if (pathname && pathname.startsWith("/admin")) {
    return null;
  }

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (searchVal.trim()) {
      setShowDropdown(false);
      router.push(`/?search=${encodeURIComponent(searchVal.trim())}#catalogue`);
    }
  };

  const getCartButtonText = () => {
    if (!mounted || totalCount <= 0) {
      return `0 ${t.navbar.cartCount}`;
    }
    const formattedPrice = format ? format(totalAmount) : formatPrice(totalAmount, country);
    return `${totalCount} ${t.navbar.cartCount} (${formattedPrice})`;
  };

  const announcementText = isBD
    ? themeConfig.announcement.text
    : `Zero Return Risk: Pay only ${formatAdvance ? formatAdvance(advanceDhaka) : `৳${advanceDhaka}`} advance dispatch fee. Rest upon delivery!`;

  return (
    <>
      <header className="sticky top-0 z-40 select-none shadow-md">
        {themeConfig.announcement?.enabled && !announcementDismissed && (
          <div className="bg-gradient-to-r from-[#1A032F] via-[#33085A] to-[#1A032F] text-amber-300 border-b border-purple-500/30 text-xs py-1.5 px-3 relative z-50">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
              <div className="flex-1 text-center font-bold text-[11px] sm:text-xs truncate flex items-center justify-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse flex-shrink-0" />
                {themeConfig.announcement.link ? (
                  <Link href={themeConfig.announcement.link} className="hover:underline flex items-center gap-1 truncate text-amber-300 hover:text-amber-200">
                    <span className="truncate">{announcementText}</span>
                    <ArrowRight className="w-3 h-3 inline flex-shrink-0" />
                  </Link>
                ) : (
                  <span className="truncate">{announcementText}</span>
                )}
              </div>
              <button
                onClick={() => setAnnouncementDismissed(true)}
                className="text-purple-300 hover:text-white p-0.5 rounded transition cursor-pointer flex-shrink-0"
                title="Dismiss announcement"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        <div className="bg-[#240046] border-b border-purple-800/40 text-white" style={{ backgroundColor: themeConfig.global.primaryColor || "#240046" }}>
          <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="p-1 text-purple-200 hover:text-white md:hidden rounded-lg focus:outline-none transition"
                aria-label="Open Menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <Link href="/" className="flex items-center gap-2 group">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white text-[#240046] p-1.5 flex items-center justify-center shadow-md group-hover:scale-105 transition flex-shrink-0">
                  <RayyanCartIcon
                    className="w-full h-full text-[#240046]"
                    sparkleColor={themeConfig.global.accentColor || "#F59E0B"}
                    wheelColor="#240046"
                    wheelBorder={themeConfig.global.accentColor || "#F59E0B"}
                  />
                </div>

                <div className="flex flex-col text-left leading-none">
                  <div className="text-base sm:text-lg font-black tracking-tight text-white flex items-center leading-none">
                    <span>{brandName}</span>
                    {brandHighlight && <span className="text-amber-400 ml-1 font-black">{brandHighlight}</span>}
                  </div>
                  <span className="text-[9px] font-bold text-amber-300/80 tracking-wider mt-1 hidden sm:block">
                    {brandTagline}
                  </span>
                </div>
              </Link>
            </div>

            <div className="flex-1 max-w-md mx-2 sm:mx-4 relative" ref={searchDropdownRef}>
              <form onSubmit={handleSearchSubmit} className="relative w-full">
                <input
                  type="text"
                  placeholder={t.navbar.searchPlaceholder}
                  value={searchVal}
                  onChange={(e) => {
                    setSearchVal(e.target.value);
                    setShowDropdown(true);
                  }}
                  onFocus={() => setShowDropdown(true)}
                  className="w-full pl-8 pr-8 py-1.5 rounded-xl bg-purple-950/70 border border-purple-500/30 text-white placeholder-purple-300/50 text-xs focus:outline-none focus:border-amber-400 transition"
                />
                <button
                  type="submit"
                  className="w-4 h-4 text-purple-300/70 hover:text-amber-400 absolute left-2.5 top-2 transition flex items-center justify-center cursor-pointer"
                  title="Search"
                >
                  <Search className="w-3.5 h-3.5" />
                </button>
                {isSearching ? (
                  <Loader2 className="w-3.5 h-3.5 text-amber-400 animate-spin absolute right-2.5 top-2 pointer-events-none" />
                ) : searchVal ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchVal("");
                      setSearchResults([]);
                      setShowDropdown(false);
                    }}
                    className="w-4 h-4 text-purple-300/70 hover:text-white absolute right-2.5 top-2 transition flex items-center justify-center cursor-pointer"
                    title="Clear search"
                  >
                    <X className="w-3 h-3" />
                  </button>
                ) : null}
              </form>

              {showDropdown && searchVal.trim().length >= 2 && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-[#18042B] border border-purple-500/40 rounded-2xl shadow-2xl overflow-hidden z-50 text-white animate-in fade-in slide-in-from-top-1">
                  {isSearching ? (
                    <div className="p-4 text-center text-xs text-purple-300 flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                      <span>Searching catalog...</span>
                    </div>
                  ) : searchResults.length > 0 ? (
                    <div>
                      <div className="px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-amber-400/80 border-b border-purple-900/60 flex items-center justify-between bg-purple-950/50">
                        <span>{searchResults.length} Products Found</span>
                        <span className="text-purple-400 text-[9px]">Instant Preview</span>
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-purple-900/40">
                        {searchResults.map((item) => {
                          let img = "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=200&q=80";
                          try {
                            const parsed = JSON.parse(item.images);
                            if (Array.isArray(parsed) && parsed[0]) img = parsed[0];
                          } catch {}

                          return (
                            <Link
                              key={item.id}
                              href={`/product/${item.slug}`}
                              onClick={() => setShowDropdown(false)}
                              className="flex items-center gap-3 px-3.5 py-2 hover:bg-purple-900/50 transition group"
                            >
                              <div className="w-9 h-9 rounded-lg overflow-hidden bg-purple-950 flex-shrink-0 border border-purple-500/30">
                                <img src={img} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition duration-200" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold text-white truncate group-hover:text-amber-300 transition">
                                  {item.name}
                                </p>
                                <span className="text-[10px] text-purple-300/80 uppercase font-medium">
                                  {item.category}
                                </span>
                              </div>
                              <div className="text-right flex-shrink-0">
                                <span className="text-xs font-black text-amber-300">
                                  {format ? format(item.price) : `৳${item.price}`}
                                </span>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                      <button
                        onClick={() => handleSearchSubmit()}
                        className="w-full p-2.5 text-center text-xs font-black text-amber-400 hover:text-amber-300 bg-purple-950 hover:bg-purple-900/80 border-t border-purple-900/60 flex items-center justify-center gap-1.5 transition cursor-pointer"
                      >
                        <span>View all results for &ldquo;{searchVal}&rdquo;</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="p-4 text-center text-xs text-purple-300 space-y-1">
                      <p className="font-bold text-white">No products found</p>
                      <p className="text-[11px] text-purple-400/80">Try searching with a different keyword</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center flex-shrink-0">
              <button
                onClick={openCartDrawer}
                className="px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md transition"
                title="View Shopping Cart"
              >
                <ShoppingCart className="w-4 h-4 text-slate-950 flex-shrink-0" />
                <span className="hidden sm:inline">{getCartButtonText()}</span>
                <span className="sm:hidden text-xs font-black">{totalCount}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="bg-[#18042B] text-slate-200 border-t border-purple-900/60 shadow-xs">
          <div className="max-w-7xl mx-auto px-2.5 sm:px-6 py-1.5 flex items-center justify-between text-xs font-bold gap-2">
            <div className="flex-1 min-w-0 flex items-center gap-3 sm:gap-4 overflow-x-auto whitespace-nowrap scrollbar-none py-0.5">
              <Link
                href="/"
                onClick={(e) => {
                  if (pathname === "/") {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
                className="text-amber-400 hover:text-amber-300 flex items-center gap-1.5 font-extrabold cursor-pointer transition py-0.5 tracking-wide hover:underline underline-offset-4 flex-shrink-0"
              >
                <Home className="w-3.5 h-3.5 text-amber-400" />
                <span>{isBD ? "হোম" : "Home"}</span>
              </Link>

              {categories.slice(0, 7).map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  className={`transition cursor-pointer flex-shrink-0 ${
                    pathname === `/category/${cat.slug}`
                      ? "text-white font-black"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  {isBD && cat.nameBn ? cat.nameBn : cat.name}
                </Link>
              ))}

              {headerNavItems.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  target={item.openInNewTab ? "_blank" : undefined}
                  className="transition cursor-pointer flex-shrink-0 text-slate-300 hover:text-amber-300"
                >
                  {isBD && item.labelBn ? item.labelBn : item.label}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0 ml-1.5">
              <div className="hidden lg:flex items-center gap-1 text-amber-300 text-xs font-bold whitespace-nowrap">
                <span>
                  {country === "BGD" ? (
                    <>Advance ৳{advanceDhaka} COD</>
                  ) : (
                    <>Advance {formatAdvance ? formatAdvance(advanceDhaka) : `৳${advanceDhaka}`}</>
                  )}
                </span>
              </div>

              {/* Language Switcher (BN / EN) */}
              <button
                onClick={() => setLocale(locale === "bn" ? "en" : "bn")}
                className="flex items-center gap-1 px-2 py-0.5 sm:py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-purple-400/30 text-white transition text-[11px] font-black cursor-pointer"
                title="Switch Language (বাংলা / English)"
              >
                <Languages className="w-3 h-3 text-amber-300" />
                <span>{locale === "bn" ? "EN" : "বাং"}</span>
              </button>

              {/* Location / Country Selector */}
              <div className="relative" ref={countryDropdownRef}>
                <button
                  onClick={() => setCountryDropdownOpen(!countryDropdownOpen)}
                  className="flex items-center gap-1 px-2 py-0.5 sm:py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-purple-400/30 text-white transition text-[11px] font-black cursor-pointer group"
                  title="Select Delivery Destination & Currency"
                >
                  <MapPin className="w-3 h-3 text-amber-300 flex-shrink-0" />
                  <span>{countryConfig?.code || "BGD"}</span>
                  <span className="text-amber-300">{countryConfig?.symbol || "৳"}</span>
                  <ChevronDown className="w-2.5 h-2.5 text-purple-300 group-hover:text-white" />
                </button>

                {countryDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-[#140224] rounded-xl shadow-2xl border border-purple-500/40 py-2 z-50 animate-in fade-in slide-in-from-top-1 text-slate-100">
                    <div className="px-3.5 py-1.5 text-[10px] font-black uppercase tracking-widest text-purple-300 border-b border-purple-900/60 flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-amber-300" />
                        <span>Select Destination</span>
                      </span>
                      <span className="text-amber-300 font-bold">Currency</span>
                    </div>
                    <div className="py-1 max-h-72 overflow-y-auto divide-y divide-purple-950/40">
                      {countries.map((c) => (
                        <button
                          key={c.code}
                          onClick={() => {
                            setCountry(c.code);
                            setCountryDropdownOpen(false);
                          }}
                          className={`w-full px-3.5 py-2 text-left flex items-center justify-between transition ${
                            country === c.code
                              ? "bg-purple-900/60 text-amber-300 font-black border-l-2 border-amber-400"
                              : "text-slate-200 hover:bg-white/5 font-bold text-xs"
                          }`}
                        >
                          <span className="flex items-center gap-1.5">
                            <span className="w-8 text-xs font-black text-white">{c.code}</span>
                            <span className="text-purple-400">•</span>
                            <span className="text-[11px] font-medium text-slate-300 truncate max-w-[100px]">{c.name}</span>
                          </span>
                          <span className="text-[11px] font-black text-amber-300">
                            {c.symbol} {c.currency}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={toggleTheme}
                className="flex items-center gap-1 px-2 py-0.5 sm:py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-purple-400/30 text-amber-300 transition text-[11px] font-black cursor-pointer group active:scale-95"
                title={theme === "dark" ? "Light Mode" : "Dark Mode"}
                aria-label="Toggle Light / Dark Theme"
              >
                {theme === "dark" ? (
                  <>
                    <Sun className="w-3 h-3 text-amber-300 group-hover:rotate-45 transition duration-300" />
                    <span className="hidden md:inline text-[10px] text-slate-200 font-bold">{isBD ? "লাইট" : "Light"}</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3 h-3 text-purple-200 group-hover:-rotate-12 transition duration-300" />
                    <span className="hidden md:inline text-[10px] text-slate-200 font-bold">{isBD ? "ডার্ক" : "Dark"}</span>
                  </>
                )}
              </button>

              <Link
                href="/account"
                className="hidden md:flex items-center gap-1 text-slate-300 hover:text-white transition text-xs font-semibold px-1"
                title="Account"
              >
                <User className="w-3 h-3 text-purple-300" />
                <span>{t.navbar.login}</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden overflow-hidden">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
          />

          <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-[#18042B] border-r border-purple-900/60 shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-300 text-white">
            <div className="p-3.5 border-b border-purple-900/60 flex items-center justify-between bg-[#240046]">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2"
              >
                <div className="w-7 h-7 rounded-lg bg-white p-1 flex items-center justify-center">
                  <RayyanCartIcon className="w-full h-full text-[#240046]" sparkleColor="#F59E0B" />
                </div>
                <div className="text-base font-black tracking-tight text-white flex items-center leading-none">
                  <span>{brandName}</span>
                  {brandHighlight && <span className="text-amber-400 ml-1">{brandHighlight}</span>}
                </div>
              </Link>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 rounded-lg text-purple-200 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 border-b border-purple-900/60 bg-[#140224]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (searchVal.trim()) {
                    setMobileMenuOpen(false);
                    router.push(`/?search=${encodeURIComponent(searchVal.trim())}#catalogue`);
                  }
                }}
                className="relative w-full"
              >
                <input
                  type="text"
                  placeholder={t.navbar.searchPlaceholder}
                  value={searchVal}
                  onChange={(e) => setSearchVal(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-purple-950/80 border border-purple-500/30 text-white placeholder-purple-300/50 text-xs focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  className="absolute left-2.5 top-2.5 text-purple-300/70 hover:text-amber-400"
                  title="Search"
                >
                  <Search className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div>
                <p className="text-[10px] font-extrabold text-amber-400 uppercase tracking-widest mb-2">
                  {isBD ? "ক্যাটাগরি কালেকশন" : "Categories"}
                </p>
                <div className="space-y-1">
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block p-2 rounded-lg font-bold text-xs hover:bg-white/10 text-white"
                  >
                    {isBD ? "হোম" : "Home"}
                  </Link>
                  <Link
                    href="/category"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block p-2 rounded-lg font-bold text-xs hover:bg-white/10 text-slate-200"
                  >
                    {isBD ? "সব ক্যাটাগরি" : "All Categories"}
                  </Link>
                  {categories.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/category/${cat.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block p-2 rounded-lg font-bold text-xs hover:bg-white/10 text-slate-200 hover:text-white"
                    >
                      {isBD && cat.nameBn ? cat.nameBn : cat.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-purple-900/60">
                <p className="text-[10px] font-extrabold text-purple-300 uppercase tracking-widest mb-2 flex items-center justify-between">
                  <span>Destination / Currency</span>
                  <span className="text-amber-300 font-bold">{countryConfig?.code || "BGD"} ({countryConfig?.symbol || "৳"})</span>
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                  {countries.map((c) => (
                    <button
                      key={c.code}
                      onClick={() => {
                        setCountry(c.code);
                        setMobileMenuOpen(false);
                      }}
                      className={`p-2 rounded-lg border text-left flex items-center justify-between transition ${
                        country === c.code
                          ? "bg-amber-400 text-slate-950 border-transparent font-black"
                          : "bg-white/5 text-slate-200 hover:bg-white/10 border-white/10"
                      }`}
                    >
                      <span className="font-black text-xs">{c.code}</span>
                      <span className="text-[10px] opacity-80">{c.currency}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-400/10 border border-amber-400/20 text-xs text-amber-300">
                🚚 Advance Delivery Fee: <strong>{country === "BGD" ? `৳${advanceDhaka}` : (formatAdvance ? formatAdvance(advanceDhaka) : `৳${advanceDhaka}`)}</strong>. Rest in Cash on Delivery!
              </div>

              <div className="pt-3 border-t border-purple-900/60 flex items-center justify-between gap-2">
                <button
                  onClick={() => setLocale(locale === "bn" ? "en" : "bn")}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-900/60 border border-purple-500/40 text-white text-xs font-black"
                >
                  <Languages className="w-3.5 h-3.5 text-amber-300" />
                  <span>{locale === "bn" ? "English" : "বাংলা"}</span>
                </button>
                <button
                  onClick={toggleTheme}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-900/60 border border-purple-500/40 text-amber-300 text-xs font-black"
                >
                  {theme === "dark" ? (
                    <>
                      <Sun className="w-3.5 h-3.5 text-amber-300" />
                      <span>{isBD ? "লাইট" : "Light"}</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5 text-purple-200" />
                      <span>{isBD ? "ডার্ক" : "Dark"}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="pt-3 border-t border-purple-900/60">
                <Link
                  href="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 p-2 rounded-lg bg-white/10 text-white font-bold text-xs"
                >
                  <User className="w-4 h-4 text-amber-400" />
                  <span>My Account / Login</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
