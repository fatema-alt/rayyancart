"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCart, openCartDrawer } from "@/lib/cartStore";
import { useCurrency } from "@/lib/currencyStore";
import { DEFAULT_CATEGORIES } from "@/lib/categoriesStore";
import { DEFAULT_THEME_CONFIG } from "@/lib/themeConfig";
import { RayyanCartIcon, splitBrandTitle } from "@/components/RayyanLogo";
import { useTranslation } from "@/lib/i18n";
import { useTheme } from "@/context/ThemeContext";
import { useStoreConfig } from "@/context/StoreConfigContext";
import StoreImage from "@/components/StoreImage";
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  User,
  Loader2,
  ArrowRight,
  Sun,
  Moon,
  Globe,
} from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalCount } = useCart();
  const { country, countryConfig, countries, setCountry, formatAdvance, format } = useCurrency();
  const { t, locale, setLocale, isBD } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const { config } = useStoreConfig();

  const [mounted, setMounted] = useState(false);
  const [searchVal, setSearchVal] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchBarOpen, setSearchBarOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const [categoriesMenuOpen, setCategoriesMenuOpen] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);

  const countryDropdownRef = useRef<HTMLDivElement>(null);
  const searchPanelRef = useRef<HTMLDivElement>(null);
  const categoriesDropdownRef = useRef<HTMLDivElement>(null);

  const categories = config?.categories?.length ? config.categories : DEFAULT_CATEGORIES;
  const themeConfig = config?.themeConfig || DEFAULT_THEME_CONFIG;
  const rawBrandName = config?.brand?.name || "RayyanCart";
  const rawBrandHighlight = config?.brand?.nameHighlight ?? "CART";
  const { base: brandBase, accent: brandAccent } = splitBrandTitle(rawBrandName, rawBrandHighlight);

  const advanceDhaka = config?.pricing?.advanceDhaka || 70;
  const headerNavItems = (config?.navigation || []).filter(
    (n) => n.location === "HEADER" && n.href && n.href !== "#"
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (countryDropdownRef.current && !countryDropdownRef.current.contains(event.target as Node)) {
        setCountryDropdownOpen(false);
      }
      if (searchPanelRef.current && !searchPanelRef.current.contains(event.target as Node)) {
        setSearchBarOpen(false);
      }
      if (categoriesDropdownRef.current && !categoriesDropdownRef.current.contains(event.target as Node)) {
        setCategoriesMenuOpen(false);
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
      setSearchBarOpen(false);
      router.push(`/?search=${encodeURIComponent(searchVal.trim())}#catalogue`);
    }
  };

  const announcementText = isBD
    ? themeConfig.announcement.text
    : `Zero Return Risk: Pay only ${formatAdvance ? formatAdvance(advanceDhaka) : `৳${advanceDhaka}`} advance delivery fee. Balance on delivery.`;

  return (
    <>
      <header className="sticky top-0 z-40 select-none shadow-md">
        {/* Slim Announcement Bar */}
        {themeConfig.announcement?.enabled && !announcementDismissed && (
          <div className="bg-[#140224] text-amber-200 border-b border-purple-700/35 text-xs py-2 px-4">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
              <div className="w-5 hidden sm:block" />
              <div className="flex-1 text-center font-normal text-xs truncate flex items-center justify-center gap-2">
                {themeConfig.announcement.link && themeConfig.announcement.link !== "#" ? (
                  <Link
                    href={themeConfig.announcement.link}
                    className="hover:text-amber-200 transition-colors inline-flex items-center gap-1.5 truncate text-amber-300"
                  >
                    <span className="truncate">{announcementText}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 text-amber-400" strokeWidth={1.5} />
                  </Link>
                ) : (
                  <span className="truncate text-amber-300">{announcementText}</span>
                )}
              </div>
              <button
                onClick={() => setAnnouncementDismissed(true)}
                className="text-purple-300 hover:text-white p-0.5 rounded transition-colors cursor-pointer shrink-0"
                aria-label="Dismiss announcement"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        )}

        {/* Standard Single-Row Royal Purple & Gold Navbar */}
        <div
          className="bg-[#240046]/95 backdrop-blur-md border-b border-purple-700/40 text-white relative"
          style={{ backgroundColor: themeConfig.global.primaryColor || "#240046" }}
          ref={searchPanelRef}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            {/* Left: Mobile Menu + Brand Logo */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="p-1.5 -ml-1.5 text-purple-200 hover:text-white md:hidden rounded-lg focus:outline-none transition-colors"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" strokeWidth={1.5} />
              </button>

              <Link href="/" className="flex items-center gap-2.5 group shrink-0">
                <div className="w-8 h-8 rounded-lg bg-white text-[#240046] p-1.5 flex items-center justify-center shrink-0">
                  <RayyanCartIcon
                    className="w-full h-full text-[#240046]"
                    sparkleColor={themeConfig.global.accentColor || "#F59E0B"}
                    wheelColor="#240046"
                    wheelBorder={themeConfig.global.accentColor || "#F59E0B"}
                  />
                </div>
                <span className="text-base sm:text-lg font-semibold tracking-tight text-white leading-none whitespace-nowrap">
                  {brandBase}
                  {brandAccent && <span className="text-amber-400">{brandAccent}</span>}
                </span>
              </Link>
            </div>

            {/* Center: Standard Navigation Links (Zero Overlap) */}
            <nav
              className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium shrink-0"
              aria-label="Main navigation"
            >
              <Link
                href="/"
                className={`transition-colors whitespace-nowrap ${
                  pathname === "/" ? "text-amber-300" : "text-purple-100/90 hover:text-amber-300"
                }`}
              >
                {isBD ? "হোম" : "Home"}
              </Link>

              {/* Categories Dropdown */}
              <div className="relative" ref={categoriesDropdownRef}>
                <button
                  type="button"
                  onClick={() => setCategoriesMenuOpen(!categoriesMenuOpen)}
                  className={`inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                    pathname?.startsWith("/category")
                      ? "text-amber-300"
                      : "text-purple-100/90 hover:text-amber-300"
                  }`}
                  aria-expanded={categoriesMenuOpen}
                >
                  <span>{isBD ? "ক্যাটাগরি" : "Categories"}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      categoriesMenuOpen ? "rotate-180" : ""
                    }`}
                    strokeWidth={1.5}
                  />
                </button>

                {categoriesMenuOpen && (
                  <div className="absolute left-0 top-full mt-3 w-72 bg-[#18042B] rounded-xl shadow-2xl border border-purple-500/35 py-2 z-50 text-white">
                    <div className="px-4 py-2 border-b border-purple-800/50 flex items-center justify-between">
                      <span className="text-xs font-medium text-purple-200">
                        {isBD ? "কালেকশনসমূহ" : "Collections"}
                      </span>
                      <Link
                        href="/category"
                        onClick={() => setCategoriesMenuOpen(false)}
                        className="text-xs font-medium text-amber-300 hover:underline"
                      >
                        {isBD ? "সবগুলো" : "View all"}
                      </Link>
                    </div>
                    <div className="py-1 max-h-80 overflow-y-auto">
                      {categories.map((cat) => (
                        <Link
                          key={cat.id || cat.slug}
                          href={`/category/${cat.slug}`}
                          onClick={() => setCategoriesMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 hover:bg-purple-900/50 transition-colors"
                        >
                          {cat.image && (
                            <StoreImage
                              src={cat.image}
                              alt={cat.name}
                              width={32}
                              height={32}
                              sizes="32px"
                              className="w-8 h-8 rounded-md object-cover bg-purple-950 border border-purple-500/30 shrink-0"
                            />
                          )}
                          <span className="text-sm text-purple-100 truncate">
                            {isBD && cat.nameBn ? cat.nameBn : cat.name}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <Link
                href="/#catalogue"
                className="text-purple-100/90 hover:text-amber-300 transition-colors whitespace-nowrap"
              >
                {isBD ? "শপ" : "Shop"}
              </Link>

              <Link
                href="/about"
                className={`transition-colors whitespace-nowrap hidden lg:inline-block ${
                  pathname === "/about" ? "text-amber-300" : "text-purple-100/90 hover:text-amber-300"
                }`}
              >
                {isBD ? "আমাদের সম্পর্কে" : "About"}
              </Link>

              <Link
                href="/contact"
                className={`transition-colors whitespace-nowrap hidden lg:inline-block ${
                  pathname === "/contact" ? "text-amber-300" : "text-purple-100/90 hover:text-amber-300"
                }`}
              >
                {isBD ? "যোগাযোগ" : "Contact"}
              </Link>

              {headerNavItems.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  target={item.openInNewTab ? "_blank" : undefined}
                  rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                  className="text-purple-100/90 hover:text-amber-300 transition-colors whitespace-nowrap hidden xl:inline-block"
                >
                  {isBD && item.labelBn ? item.labelBn : item.label}
                </Link>
              ))}
            </nav>

            {/* Right: Search Toggle + Utilities + Account + Golden Bag */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Search Drawer Trigger */}
              <button
                type="button"
                onClick={() => setSearchBarOpen(!searchBarOpen)}
                className={`h-9 px-2.5 sm:px-3 rounded-lg inline-flex items-center gap-1.5 border transition-colors text-xs font-medium cursor-pointer ${
                  searchBarOpen
                    ? "bg-amber-400 text-slate-950 border-amber-400"
                    : "bg-white/10 hover:bg-white/15 border-purple-400/25 text-white"
                }`}
                aria-label="Search products"
                aria-expanded={searchBarOpen}
              >
                <Search className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span className="hidden xl:inline">{isBD ? "খুঁজুন" : "Search"}</span>
              </button>

              {/* Language Switcher */}
              <button
                onClick={() => setLocale(locale === "bn" ? "en" : "bn")}
                className="hidden sm:inline-flex h-9 px-2.5 rounded-lg items-center gap-1 bg-white/10 hover:bg-white/15 border border-purple-400/25 text-white transition-colors text-xs font-medium cursor-pointer"
                title="Switch Language (বাংলা / English)"
              >
                <Globe className="w-3.5 h-3.5 text-amber-300" strokeWidth={1.5} />
                <span>{locale === "bn" ? "EN" : "বাং"}</span>
              </button>

              {/* Country / Currency Selector */}
              <div className="relative hidden sm:block" ref={countryDropdownRef}>
                <button
                  onClick={() => setCountryDropdownOpen(!countryDropdownOpen)}
                  className="h-9 px-2.5 rounded-lg inline-flex items-center gap-1 bg-white/10 hover:bg-white/15 border border-purple-400/25 text-white transition-colors text-xs font-medium cursor-pointer"
                  title="Select Destination & Currency"
                >
                  <span>{countryConfig?.code || "BGD"}</span>
                  <span className="text-amber-300">{countryConfig?.symbol || "৳"}</span>
                  <ChevronDown className="w-3 h-3 text-purple-200" strokeWidth={1.5} />
                </button>

                {countryDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-[#18042B] rounded-xl shadow-2xl border border-purple-500/35 py-1.5 z-50 text-white">
                    <div className="px-3.5 py-2 text-xs font-medium text-purple-200 border-b border-purple-800/50 flex items-center justify-between">
                      <span>Destination</span>
                      <span className="text-amber-300">Currency</span>
                    </div>
                    <div className="py-1 max-h-72 overflow-y-auto divide-y divide-purple-900/40">
                      {countries.map((c) => (
                        <button
                          key={c.code}
                          onClick={() => {
                            setCountry(c.code);
                            setCountryDropdownOpen(false);
                          }}
                          className={`w-full px-3.5 py-2 text-left flex items-center justify-between transition-colors text-xs ${
                            country === c.code
                              ? "bg-purple-900/60 text-amber-300 font-medium"
                              : "text-purple-100 hover:bg-white/5"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span className="w-8 font-medium">{c.code}</span>
                            <span className="text-purple-300/80 truncate max-w-[100px]">{c.name}</span>
                          </span>
                          <span className="tabular-nums text-amber-300">
                            {c.symbol} {c.currency}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="h-9 w-9 rounded-lg inline-flex items-center justify-center bg-white/10 hover:bg-white/15 border border-purple-400/25 text-amber-300 transition-colors cursor-pointer"
                title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                aria-label="Toggle Light / Dark Theme"
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4 text-amber-300" strokeWidth={1.5} />
                ) : (
                  <Moon className="w-4 h-4 text-purple-100" strokeWidth={1.5} />
                )}
              </button>

              {/* Account Link */}
              <Link
                href="/account"
                className="hidden md:inline-flex h-9 w-9 xl:w-auto xl:px-3 rounded-lg items-center justify-center gap-1.5 text-purple-100 hover:text-amber-300 hover:bg-white/10 transition-colors text-xs font-medium whitespace-nowrap"
                title={t.navbar.login}
              >
                <User className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span className="hidden xl:inline">{isBD ? "অ্যাকাউন্ট" : "Account"}</span>
              </Link>

              {/* Golden Bag Button */}
              <button
                onClick={openCartDrawer}
                className="h-9 px-3 sm:px-3.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                title="View Shopping Bag"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span className="hidden sm:inline">{isBD ? "ব্যাগ" : "Bag"}</span>
                <span className="tabular-nums px-1.5 py-0.5 rounded bg-slate-950/15 text-[11px] leading-none">
                  {mounted ? totalCount : 0}
                </span>
              </button>
            </div>
          </div>

          {/* Expandable Full-Width Search Bar Dropdown */}
          {searchBarOpen && (
            <div className="border-t border-purple-700/40 bg-[#18042B] px-4 sm:px-6 lg:px-8 py-3.5">
              <div className="max-w-3xl mx-auto relative">
                <form onSubmit={handleSearchSubmit} className="relative flex items-center gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      autoFocus
                      placeholder={t.navbar.searchPlaceholder}
                      value={searchVal}
                      onChange={(e) => setSearchVal(e.target.value)}
                      className="w-full h-10 pl-10 pr-10 rounded-lg bg-[#120220] border border-purple-500/35 text-sm text-white placeholder-purple-300/60 focus:outline-none focus:border-amber-400 transition-colors"
                    />
                    <Search
                      className="w-4 h-4 text-purple-300/70 absolute left-3.5 top-3 pointer-events-none"
                      strokeWidth={1.5}
                    />
                    {isSearching ? (
                      <Loader2 className="w-4 h-4 text-amber-400 animate-spin absolute right-3 top-3 pointer-events-none" />
                    ) : searchVal ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchVal("");
                          setSearchResults([]);
                        }}
                        className="text-purple-300 hover:text-white absolute right-3 top-3"
                        aria-label="Clear search"
                      >
                        <X className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    ) : null}
                  </div>
                  <button
                    type="submit"
                    className="h-10 px-4 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-semibold transition-colors cursor-pointer shrink-0"
                  >
                    {isBD ? "খুঁজুন" : "Search"}
                  </button>
                </form>

                {searchVal.trim().length >= 2 && (
                  <div className="mt-2.5 bg-[#140224] border border-purple-500/35 rounded-xl shadow-2xl overflow-hidden">
                    {isSearching ? (
                      <div className="p-4 text-center text-xs text-purple-200 flex items-center justify-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                        <span>Searching catalog...</span>
                      </div>
                    ) : searchResults.length > 0 ? (
                      <div>
                        <div className="px-4 py-2 text-xs font-medium text-purple-300 border-b border-purple-800/50 flex items-center justify-between">
                          <span>{searchResults.length} products found</span>
                        </div>
                        <div className="max-h-72 overflow-y-auto divide-y divide-purple-900/40">
                          {searchResults.map((item) => {
                            let img = "/placeholder-product.svg";
                            try {
                              const parsed = JSON.parse(item.images);
                              if (Array.isArray(parsed) && parsed[0]) img = parsed[0];
                            } catch {}

                            return (
                              <Link
                                key={item.id}
                                href={`/product/${item.slug}`}
                                onClick={() => setSearchBarOpen(false)}
                                className="flex items-center gap-3 px-4 py-2.5 hover:bg-purple-900/50 transition-colors"
                              >
                                <div className="w-10 h-10 rounded-lg overflow-hidden bg-purple-950 border border-purple-500/30 shrink-0">
                                  <StoreImage
                                    src={img}
                                    alt={item.name}
                                    width={40}
                                    height={40}
                                    sizes="40px"
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-medium text-white truncate">{item.name}</p>
                                  <span className="text-[11px] text-purple-300/80 capitalize">
                                    {item.category?.replace(/-/g, " ")}
                                  </span>
                                </div>
                                <span className="text-xs font-semibold tabular-nums text-amber-300 shrink-0">
                                  {format ? format(item.price) : `৳${item.price}`}
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                        <button
                          onClick={() => handleSearchSubmit()}
                          className="w-full p-2.5 text-center text-xs font-semibold text-amber-300 hover:bg-purple-900/60 border-t border-purple-800/50 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <span>View all results for &ldquo;{searchVal}&rdquo;</span>
                          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                      </div>
                    ) : (
                      <div className="p-5 text-center text-xs text-purple-300 space-y-1">
                        <p className="font-medium text-white">No products found</p>
                        <p>Try searching with a different keyword</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden overflow-hidden">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
          />

          <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-[#18042B] border-r border-purple-800/60 shadow-2xl flex flex-col z-10 text-white">
            <div className="px-4 h-16 border-b border-purple-800/60 flex items-center justify-between bg-[#240046]">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2"
              >
                <div className="w-7 h-7 rounded-lg bg-white p-1 flex items-center justify-center text-[#240046]">
                  <RayyanCartIcon className="w-full h-full" sparkleColor="#F59E0B" wheelColor="#240046" />
                </div>
                <span className="text-base font-semibold tracking-tight text-white">
                  {brandBase}
                  {brandAccent && <span className="text-amber-400">{brandAccent}</span>}
                </span>
              </Link>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-purple-200 hover:text-white transition-colors"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              <div>
                <p className="text-xs font-medium text-amber-300 mb-2">
                  {isBD ? "নেভিগেশন" : "Navigation"}
                </p>
                <div className="space-y-1">
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-white/10"
                  >
                    {isBD ? "হোম" : "Home"}
                  </Link>
                  <Link
                    href="/#catalogue"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-white/10"
                  >
                    {isBD ? "সব পণ্য" : "All Products"}
                  </Link>
                  <Link
                    href="/category"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-white/10"
                  >
                    {isBD ? "সব ক্যাটাগরি" : "All Categories"}
                  </Link>
                  <Link
                    href="/about"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-white/10"
                  >
                    {isBD ? "আমাদের সম্পর্কে" : "About"}
                  </Link>
                  <Link
                    href="/contact"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-white/10"
                  >
                    {isBD ? "যোগাযোগ" : "Contact"}
                  </Link>
                </div>
              </div>

              <div className="pt-4 border-t border-purple-800/50">
                <p className="text-xs font-medium text-amber-300 mb-2">
                  {isBD ? "ক্যাটাগরি" : "Categories"}
                </p>
                <div className="space-y-1">
                  {categories.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/category/${cat.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-lg text-sm text-purple-100 hover:bg-white/10"
                    >
                      {isBD && cat.nameBn ? cat.nameBn : cat.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-purple-800/50">
                <p className="text-xs font-medium text-purple-200 mb-2 flex items-center justify-between">
                  <span>Currency</span>
                  <span className="text-amber-300">
                    {countryConfig?.code || "BGD"} ({countryConfig?.symbol || "৳"})
                  </span>
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {countries.map((c) => (
                    <button
                      key={c.code}
                      onClick={() => {
                        setCountry(c.code);
                        setMobileMenuOpen(false);
                      }}
                      className={`px-3 py-2 rounded-lg border text-left flex items-center justify-between text-xs transition-colors ${
                        country === c.code
                          ? "bg-amber-400 text-slate-950 border-transparent font-semibold"
                          : "bg-white/5 text-purple-100 border-purple-500/30"
                      }`}
                    >
                      <span>{c.code}</span>
                      <span className="opacity-80">{c.currency}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-purple-800/50 flex items-center gap-2">
                <button
                  onClick={() => setLocale(locale === "bn" ? "en" : "bn")}
                  className="flex-1 h-10 flex items-center justify-center gap-1.5 rounded-lg bg-purple-900/60 border border-purple-500/35 text-xs font-medium"
                >
                  <Globe className="w-3.5 h-3.5 text-amber-300" strokeWidth={1.5} />
                  <span>{locale === "bn" ? "English" : "বাংলা"}</span>
                </button>
                <button
                  onClick={toggleTheme}
                  className="flex-1 h-10 flex items-center justify-center gap-1.5 rounded-lg bg-purple-900/60 border border-purple-500/35 text-xs font-medium text-amber-300"
                >
                  {theme === "dark" ? (
                    <>
                      <Sun className="w-3.5 h-3.5 text-amber-300" strokeWidth={1.5} />
                      <span>{isBD ? "লাইট" : "Light"}</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5 text-purple-200" strokeWidth={1.5} />
                      <span>{isBD ? "ডার্ক" : "Dark"}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="pt-2">
                <Link
                  href="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 h-10 rounded-lg bg-amber-400 text-slate-950 font-semibold text-xs"
                >
                  <User className="w-4 h-4" strokeWidth={1.5} />
                  <span>{isBD ? "অ্যাকাউন্ট / অর্ডার ট্র্যাক" : "Account & Order Tracking"}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
