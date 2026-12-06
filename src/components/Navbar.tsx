"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCart, openCartDrawer } from "@/lib/cartStore";
import { useCurrency } from "@/lib/currencyStore";
import { DEFAULT_CATEGORIES } from "@/lib/categoriesStore";
import { DEFAULT_THEME_CONFIG } from "@/lib/themeConfig";
import { RayyanCartIcon } from "@/components/RayyanLogo";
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
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const [categoriesMenuOpen, setCategoriesMenuOpen] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);

  const countryDropdownRef = useRef<HTMLDivElement>(null);
  const searchDropdownRef = useRef<HTMLDivElement>(null);
  const categoriesDropdownRef = useRef<HTMLDivElement>(null);

  const categories = config?.categories?.length ? config.categories : DEFAULT_CATEGORIES;
  const themeConfig = config?.themeConfig || DEFAULT_THEME_CONFIG;
  const brandName = config?.brand?.name || "RAYYAN";
  const brandHighlight = config?.brand?.nameHighlight ?? "CART";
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
      if (searchDropdownRef.current && !searchDropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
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
      setShowDropdown(false);
      setMobileSearchOpen(false);
      router.push(`/?search=${encodeURIComponent(searchVal.trim())}#catalogue`);
    }
  };

  const announcementText = isBD
    ? themeConfig.announcement.text
    : `Zero Return Risk: Pay only ${formatAdvance ? formatAdvance(advanceDhaka) : `৳${advanceDhaka}`} advance delivery fee. Balance on delivery.`;

  return (
    <>
      <header className="sticky top-0 z-40 select-none">
        {/* Slim Announcement Bar */}
        {themeConfig.announcement?.enabled && !announcementDismissed && (
          <div className="bg-[#18131E] text-stone-200 border-b border-white/10 text-xs py-2 px-4">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
              <div className="w-5 hidden sm:block" />
              <div className="flex-1 text-center font-normal text-xs truncate flex items-center justify-center gap-2">
                {themeConfig.announcement.link && themeConfig.announcement.link !== "#" ? (
                  <Link
                    href={themeConfig.announcement.link}
                    className="hover:text-white transition-colors inline-flex items-center gap-1.5 truncate text-stone-300"
                  >
                    <span className="truncate">{announcementText}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 text-[#E5A93C]" strokeWidth={1.5} />
                  </Link>
                ) : (
                  <span className="truncate text-stone-300">{announcementText}</span>
                )}
              </div>
              <button
                onClick={() => setAnnouncementDismissed(true)}
                className="text-stone-400 hover:text-white p-0.5 rounded transition-colors cursor-pointer shrink-0"
                aria-label="Dismiss announcement"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        )}

        {/* Standard Single-Row Navbar */}
        <div className="bg-white/95 dark:bg-[#0D0A10]/95 backdrop-blur-md border-b border-stone-200/80 dark:border-white/10 text-stone-900 dark:text-stone-100 transition-colors duration-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            {/* Left: Mobile Menu Trigger + Logo + Primary Navigation */}
            <div className="flex items-center gap-6 lg:gap-8 min-w-0">
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  onClick={() => setMobileMenuOpen(true)}
                  className="p-1.5 -ml-1.5 text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white md:hidden rounded-lg focus:outline-none transition-colors"
                  aria-label="Open menu"
                >
                  <Menu className="w-5 h-5" strokeWidth={1.5} />
                </button>

                <Link href="/" className="flex items-center gap-2.5 group shrink-0">
                  <div className="w-8 h-8 rounded-lg bg-stone-900 dark:bg-white/10 text-stone-50 border border-stone-900 dark:border-white/15 p-1.5 flex items-center justify-center transition-colors">
                    <RayyanCartIcon
                      className="w-full h-full"
                      sparkleColor="#E5A93C"
                      wheelColor="#E5A93C"
                      wheelBorder="#E5A93C"
                    />
                  </div>
                  <span className="text-base sm:text-lg font-semibold tracking-tight text-stone-900 dark:text-stone-100 leading-none">
                    {brandName}
                    {brandHighlight && (
                      <span className="text-amber-700 dark:text-[#E5A93C] ml-0.5">{brandHighlight}</span>
                    )}
                  </span>
                </Link>
              </div>

              {/* Standard Desktop Nav Links */}
              <nav className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium" aria-label="Main navigation">
                <Link
                  href="/"
                  className={`transition-colors whitespace-nowrap ${
                    pathname === "/"
                      ? "text-stone-950 dark:text-white"
                      : "text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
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
                        ? "text-stone-950 dark:text-white"
                        : "text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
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
                    <div className="absolute left-0 top-full mt-3 w-72 bg-white dark:bg-[#16121C] rounded-xl shadow-lg border border-stone-200 dark:border-white/10 py-2 z-50">
                      <div className="px-3.5 py-2 border-b border-stone-100 dark:border-white/10 flex items-center justify-between">
                        <span className="text-xs font-medium text-stone-500 dark:text-stone-400">
                          {isBD ? "কালেকশনসমূহ" : "Collections"}
                        </span>
                        <Link
                          href="/category"
                          onClick={() => setCategoriesMenuOpen(false)}
                          className="text-xs font-medium text-amber-700 dark:text-[#E5A93C] hover:underline"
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
                            className="flex items-center gap-3 px-3.5 py-2 hover:bg-stone-100 dark:hover:bg-white/5 transition-colors"
                          >
                            {cat.image && (
                              <StoreImage
                                src={cat.image}
                                alt={cat.name}
                                width={32}
                                height={32}
                                sizes="32px"
                                className="w-8 h-8 rounded-md object-cover bg-stone-100 dark:bg-white/5 shrink-0"
                              />
                            )}
                            <span className="text-sm text-stone-800 dark:text-stone-200 truncate">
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
                  className="text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors whitespace-nowrap"
                >
                  {isBD ? "শপ" : "Shop"}
                </Link>

                <Link
                  href="/about"
                  className={`transition-colors whitespace-nowrap hidden lg:inline-block ${
                    pathname === "/about"
                      ? "text-stone-950 dark:text-white"
                      : "text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                  }`}
                >
                  {isBD ? "আমাদের সম্পর্কে" : "About"}
                </Link>

                <Link
                  href="/contact"
                  className={`transition-colors whitespace-nowrap hidden lg:inline-block ${
                    pathname === "/contact"
                      ? "text-stone-950 dark:text-white"
                      : "text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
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
                    className="text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors whitespace-nowrap hidden xl:inline-block"
                  >
                    {isBD && item.labelBn ? item.labelBn : item.label}
                  </Link>
                ))}
              </nav>
            </div>

            {/* Right: Search + Utility Controls + Cart */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              {/* Desktop Search Input */}
              <div className="hidden md:block relative w-52 lg:w-64" ref={searchDropdownRef}>
                <form onSubmit={handleSearchSubmit} className="relative w-full">
                  <input
                    type="text"
                    placeholder={isBD ? "খুঁজুন" : "Search"}
                    value={searchVal}
                    onChange={(e) => {
                      setSearchVal(e.target.value);
                      setShowDropdown(true);
                    }}
                    onFocus={() => setShowDropdown(true)}
                    className="w-full h-9 pl-9 pr-8 rounded-lg bg-stone-100 dark:bg-white/5 border border-stone-200 dark:border-white/10 text-stone-900 dark:text-stone-100 placeholder-stone-400 dark:placeholder-stone-500 text-sm focus:outline-none focus:border-stone-400 dark:focus:border-white/25 transition-colors"
                  />
                  <Search
                    className="w-4 h-4 text-stone-400 dark:text-stone-500 absolute left-3 top-2.5 pointer-events-none"
                    strokeWidth={1.5}
                  />
                  {isSearching ? (
                    <Loader2 className="w-3.5 h-3.5 text-amber-600 dark:text-[#E5A93C] animate-spin absolute right-2.5 top-2.5 pointer-events-none" />
                  ) : searchVal ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchVal("");
                        setSearchResults([]);
                        setShowDropdown(false);
                      }}
                      className="text-stone-400 hover:text-stone-700 dark:hover:text-white absolute right-2.5 top-2.5 transition-colors cursor-pointer"
                      aria-label="Clear search"
                    >
                      <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  ) : null}
                </form>

                {showDropdown && searchVal.trim().length >= 2 && (
                  <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-[#16121C] border border-stone-200 dark:border-white/10 rounded-xl shadow-xl overflow-hidden z-50">
                    {isSearching ? (
                      <div className="p-4 text-center text-xs text-stone-500 dark:text-stone-400 flex items-center justify-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-amber-600 dark:text-[#E5A93C]" />
                        <span>Searching products...</span>
                      </div>
                    ) : searchResults.length > 0 ? (
                      <div>
                        <div className="px-3.5 py-2 text-xs font-medium text-stone-500 dark:text-stone-400 border-b border-stone-100 dark:border-white/10 flex items-center justify-between">
                          <span>{searchResults.length} results</span>
                        </div>
                        <div className="max-h-72 overflow-y-auto divide-y divide-stone-100 dark:divide-white/5">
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
                                onClick={() => setShowDropdown(false)}
                                className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-stone-50 dark:hover:bg-white/5 transition-colors group"
                              >
                                <div className="w-10 h-10 rounded-lg overflow-hidden bg-stone-100 dark:bg-white/5 shrink-0 border border-stone-200/60 dark:border-white/10">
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
                                  <p className="text-xs font-medium text-stone-900 dark:text-stone-100 truncate">
                                    {item.name}
                                  </p>
                                  <span className="text-[11px] text-stone-500 dark:text-stone-400 capitalize">
                                    {item.category?.replace(/-/g, " ")}
                                  </span>
                                </div>
                                <div className="text-right shrink-0">
                                  <span className="text-xs font-semibold tabular-nums text-stone-900 dark:text-[#E5A93C]">
                                    {format ? format(item.price) : `৳${item.price}`}
                                  </span>
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                        <button
                          onClick={() => handleSearchSubmit()}
                          className="w-full p-2.5 text-center text-xs font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-white/5 border-t border-stone-100 dark:border-white/10 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <span>View all results for &ldquo;{searchVal}&rdquo;</span>
                          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                      </div>
                    ) : (
                      <div className="p-5 text-center text-xs text-stone-500 dark:text-stone-400 space-y-1">
                        <p className="font-medium text-stone-900 dark:text-stone-100">No products found</p>
                        <p>Try a different keyword</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Mobile Search Toggle */}
              <button
                type="button"
                onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
                className="md:hidden h-9 w-9 rounded-lg flex items-center justify-center text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-white/10 transition-colors"
                aria-label="Toggle search"
              >
                <Search className="w-4 h-4" strokeWidth={1.5} />
              </button>

              {/* Language Switcher */}
              <button
                onClick={() => setLocale(locale === "bn" ? "en" : "bn")}
                className="hidden sm:inline-flex h-9 px-2.5 rounded-lg items-center gap-1 border border-stone-200 dark:border-white/10 bg-transparent hover:bg-stone-100 dark:hover:bg-white/5 text-stone-700 dark:text-stone-300 transition-colors text-xs font-medium cursor-pointer"
                title="Switch Language (বাংলা / English)"
              >
                <Globe className="w-3.5 h-3.5 text-stone-500 dark:text-stone-400" strokeWidth={1.5} />
                <span>{locale === "bn" ? "EN" : "বাং"}</span>
              </button>

              {/* Country / Currency Selector */}
              <div className="relative hidden sm:block" ref={countryDropdownRef}>
                <button
                  onClick={() => setCountryDropdownOpen(!countryDropdownOpen)}
                  className="h-9 px-2.5 rounded-lg inline-flex items-center gap-1 border border-stone-200 dark:border-white/10 bg-transparent hover:bg-stone-100 dark:hover:bg-white/5 text-stone-700 dark:text-stone-300 transition-colors text-xs font-medium cursor-pointer"
                  title="Select Destination & Currency"
                >
                  <span>{countryConfig?.code || "BGD"}</span>
                  <span className="text-amber-700 dark:text-[#E5A93C]">{countryConfig?.symbol || "৳"}</span>
                  <ChevronDown className="w-3 h-3 text-stone-400" strokeWidth={1.5} />
                </button>

                {countryDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-[#16121C] rounded-xl shadow-xl border border-stone-200 dark:border-white/10 py-1.5 z-50">
                    <div className="px-3.5 py-2 text-xs font-medium text-stone-500 dark:text-stone-400 border-b border-stone-100 dark:border-white/10 flex items-center justify-between">
                      <span>Destination</span>
                      <span>Currency</span>
                    </div>
                    <div className="py-1 max-h-72 overflow-y-auto">
                      {countries.map((c) => (
                        <button
                          key={c.code}
                          onClick={() => {
                            setCountry(c.code);
                            setCountryDropdownOpen(false);
                          }}
                          className={`w-full px-3.5 py-2 text-left flex items-center justify-between transition-colors text-xs ${
                            country === c.code
                              ? "bg-stone-100 dark:bg-white/10 text-stone-950 dark:text-[#E5A93C] font-medium"
                              : "text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-white/5"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span className="w-8 font-medium">{c.code}</span>
                            <span className="text-stone-500 dark:text-stone-400 truncate max-w-[100px]">{c.name}</span>
                          </span>
                          <span className="tabular-nums text-stone-700 dark:text-stone-200">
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
                className="h-9 w-9 rounded-lg inline-flex items-center justify-center border border-stone-200 dark:border-white/10 bg-transparent hover:bg-stone-100 dark:hover:bg-white/5 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
                title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                aria-label="Toggle Light / Dark Theme"
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4 text-[#E5A93C]" strokeWidth={1.5} />
                ) : (
                  <Moon className="w-4 h-4 text-stone-700" strokeWidth={1.5} />
                )}
              </button>

              {/* Account Link */}
              <Link
                href="/account"
                className="hidden md:inline-flex h-9 w-9 xl:w-auto xl:px-3 rounded-lg items-center justify-center gap-1.5 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-white/5 transition-colors text-xs font-medium"
                title={t.navbar.login}
              >
                <User className="w-4 h-4" strokeWidth={1.5} />
                <span className="hidden xl:inline">{isBD ? "অ্যাকাউন্ট" : "Account"}</span>
              </Link>

              {/* Shopping Bag Button */}
              <button
                onClick={openCartDrawer}
                className="h-9 px-3 sm:px-3.5 rounded-lg bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:hover:bg-white text-white dark:text-stone-900 font-medium text-xs inline-flex items-center gap-2 transition-colors cursor-pointer"
                title="View Shopping Bag"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span className="hidden sm:inline">{isBD ? "ব্যাগ" : "Bag"}</span>
                <span className="tabular-nums px-1.5 py-0.5 rounded bg-white/15 dark:bg-stone-900/10 text-[11px] leading-none">
                  {mounted ? totalCount : 0}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Expandable Search Bar */}
          {mobileSearchOpen && (
            <div className="md:hidden px-4 pb-3 border-t border-stone-200 dark:border-white/10 pt-2.5 bg-white dark:bg-[#0D0A10]">
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="text"
                  autoFocus
                  placeholder={t.navbar.searchPlaceholder}
                  value={searchVal}
                  onChange={(e) => setSearchVal(e.target.value)}
                  className="w-full h-10 pl-9 pr-9 rounded-lg bg-stone-100 dark:bg-white/5 border border-stone-200 dark:border-white/10 text-sm text-stone-900 dark:text-stone-100 placeholder-stone-400 focus:outline-none"
                />
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" strokeWidth={1.5} />
                <button
                  type="button"
                  onClick={() => setMobileSearchOpen(false)}
                  className="absolute right-3 top-3 text-stone-400"
                  aria-label="Close search"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </form>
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

          <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-white dark:bg-[#120F17] border-r border-stone-200 dark:border-white/10 shadow-2xl flex flex-col z-10 text-stone-900 dark:text-stone-100">
            <div className="px-4 h-16 border-b border-stone-200 dark:border-white/10 flex items-center justify-between">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2"
              >
                <div className="w-7 h-7 rounded-lg bg-stone-900 dark:bg-white/10 p-1 flex items-center justify-center text-white">
                  <RayyanCartIcon className="w-full h-full" sparkleColor="#E5A93C" />
                </div>
                <span className="text-base font-semibold tracking-tight">
                  {brandName}
                  {brandHighlight && (
                    <span className="text-amber-700 dark:text-[#E5A93C] ml-0.5">{brandHighlight}</span>
                  )}
                </span>
              </Link>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 dark:hover:text-white transition-colors"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              <div>
                <p className="text-xs font-medium text-stone-500 dark:text-stone-400 mb-2">
                  {isBD ? "নেভিগেশন" : "Navigation"}
                </p>
                <div className="space-y-1">
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-stone-100 dark:hover:bg-white/5"
                  >
                    {isBD ? "হোম" : "Home"}
                  </Link>
                  <Link
                    href="/#catalogue"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-stone-100 dark:hover:bg-white/5"
                  >
                    {isBD ? "সব পণ্য" : "All Products"}
                  </Link>
                  <Link
                    href="/category"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-stone-100 dark:hover:bg-white/5"
                  >
                    {isBD ? "সব ক্যাটাগরি" : "All Categories"}
                  </Link>
                  <Link
                    href="/about"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-stone-100 dark:hover:bg-white/5"
                  >
                    {isBD ? "আমাদের সম্পর্কে" : "About"}
                  </Link>
                  <Link
                    href="/contact"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-stone-100 dark:hover:bg-white/5"
                  >
                    {isBD ? "যোগাযোগ" : "Contact"}
                  </Link>
                </div>
              </div>

              <div className="pt-4 border-t border-stone-200 dark:border-white/10">
                <p className="text-xs font-medium text-stone-500 dark:text-stone-400 mb-2">
                  {isBD ? "ক্যাটাগরি" : "Categories"}
                </p>
                <div className="space-y-1">
                  {categories.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/category/${cat.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-lg text-sm text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-white/5"
                    >
                      {isBD && cat.nameBn ? cat.nameBn : cat.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-stone-200 dark:border-white/10">
                <p className="text-xs font-medium text-stone-500 dark:text-stone-400 mb-2 flex items-center justify-between">
                  <span>Currency</span>
                  <span className="text-stone-900 dark:text-[#E5A93C]">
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
                          ? "bg-stone-900 text-white dark:bg-[#E5A93C] dark:text-stone-950 border-transparent font-medium"
                          : "bg-stone-50 dark:bg-white/5 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-white/10"
                      }`}
                    >
                      <span>{c.code}</span>
                      <span className="opacity-75">{c.currency}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-stone-200 dark:border-white/10 flex items-center gap-2">
                <button
                  onClick={() => setLocale(locale === "bn" ? "en" : "bn")}
                  className="flex-1 h-10 flex items-center justify-center gap-1.5 rounded-lg border border-stone-200 dark:border-white/10 text-xs font-medium"
                >
                  <Globe className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{locale === "bn" ? "English" : "বাংলা"}</span>
                </button>
                <button
                  onClick={toggleTheme}
                  className="flex-1 h-10 flex items-center justify-center gap-1.5 rounded-lg border border-stone-200 dark:border-white/10 text-xs font-medium"
                >
                  {theme === "dark" ? (
                    <>
                      <Sun className="w-3.5 h-3.5 text-[#E5A93C]" strokeWidth={1.5} />
                      <span>{isBD ? "লাইট" : "Light"}</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>{isBD ? "ডার্ক" : "Dark"}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="pt-2">
                <Link
                  href="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 h-10 rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 font-medium text-xs"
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
