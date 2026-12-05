"use client";

import { useState, useEffect } from "react";
import { useCurrency } from "@/lib/currencyStore";

export type Locale = "bn" | "en";

export interface Translations {
  navbar: {
    searchPlaceholder: string;
    allCategories: string;
    allProducts: string;
    advanceCOD: string;
    cartCount: string;
    login: string;
    tagline: string;
  };
  hero: {
    badge: string;
    title: string;
    titleItalic: string;
    taglineDesc: string;
    pillTitle: string;
    pillSubtitle: string;
    ctaBtn: string;
  };
  catalog: {
    title: string;
    subtitle: string;
    allProducts: string;
    showing: string;
    pieces: string;
    searchFor: string;
    clearSearch: string;
    noProducts: string;
    noProductsDesc: string;
    browseAll: string;
    addedToBag: string;
    quickBuy: string;
  };
  product: {
    advanceToOrder: string;
    inStock: string;
    antiFraudTitle: string;
    antiFraudDesc: string;
    selectSize: string;
    sizeGuide: string;
    selectColor: string;
    quantity: string;
    buyNow: string;
    addToBag: string;
    specifications: string;
    specDesc1: string;
    specDesc2: string;
    specDesc3: string;
    deliveryTimeline: string;
    deliveryDetails: string;
    exchange: string;
    exchangeDesc: string;
    relatedTitle: string;
  };
  category: {
    zeroRiskNotice: string;
    all: string;
    sortFeatured: string;
    sortLowHigh: string;
    sortHighLow: string;
    emptyTitle: string;
    emptyDesc: string;
    showAll: string;
  };
  account: {
    loginTab: string;
    registerTab: string;
    trackTab: string;
    phoneLabel: string;
    phonePlaceholder: string;
    passwordLabel: string;
    passwordHelper: string;
    loginBtn: string;
    trackTitle: string;
    trackSubtitle: string;
    trackBtn: string;
    registerTitle: string;
    registerSubtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    addressLabel: string;
    registerBtn: string;
    loginSuccess: string;
    regSuccess: string;
    loading: string;
    noOrders: string;
    noOrdersDesc: string;
    totalOrders: string;
    totalSpent: string;
    logout: string;
  };
  cart: {
    title: string;
    emptyTitle: string;
    emptyDesc: string;
    subtotal: string;
    advanceNotice: string;
    checkoutBtn: string;
  };
  footer: {
    whatsappCare: string;
    exchange: string;
  };
}

export const translations: Record<Locale, Translations> = {
  bn: {
    navbar: {
      searchPlaceholder: "প্রোডাক্ট বা কালেকশন খুঁজুন...",
      allCategories: "হোম",
      allProducts: "সব প্রোডাক্ট",
      advanceCOD: "অগ্রিম ডেলিভারি COD",
      cartCount: "আইটেম",
      login: "লগইন",
      tagline: "প্রিমিয়াম অনলাইন শপ",
    },
    hero: {
      badge: "মেগা ক্যাম্পেইন ২০২৬",
      title: "Curated & Safe",
      titleItalic: "Essentials",
      taglineDesc: "১০০% নিরাপদ ও প্রিমিয়াম কালেকশন — ক্যাশ অন ডেলিভারিতে সরাসরি আপনার ঘরে।",
      pillTitle: "Verified Quality Guarantee",
      pillSubtitle: "Fast dispatch & nationwide tracking",
      ctaBtn: "কালেকশন দেখুন",
    },
    catalog: {
      title: "সিগনেচার কালেকশন",
      subtitle: "পছন্দের ক্যাটাগরি সিলেক্ট করে পণ্য ব্রাউজ করুন",
      allProducts: "সব প্রোডাক্ট",
      showing: "প্রদর্শিত হচ্ছে",
      pieces: "টি পণ্য",
      searchFor: "অনুসন্ধানের ফলাফল:",
      clearSearch: "সার্চ মুছুন",
      noProducts: "কোনো প্রোডাক্ট খুঁজে পাওয়া যায়নি!",
      noProductsDesc: "অন্য কোনো কি-ওয়ার্ড দিয়ে খুঁজুন অথবা ফিল্টার রিসেট করুন।",
      browseAll: "সব প্রোডাক্ট দেখুন",
      addedToBag: "ব্যাগে যোগ করা হয়েছে",
      quickBuy: "এখনই কিনুন",
    },
    product: {
      advanceToOrder: "অগ্রিম কনফার্মেশন",
      inStock: "স্টকে আছে",
      antiFraudTitle: "অ্যান্টি-ফ্রড নিশ্চয়তা: কোনো সম্পূর্ণ অগ্রিম টাকা লাগবে না!",
      antiFraudDesc: "অর্ডার নিশ্চিত করতে শুধু ডেলিভারি চার্জ অগ্রিম দিন। বাকি পুরো টাকা প্রোডাক্ট হাতে পেয়ে ক্যাশে দিন।",
      selectSize: "সাইজ নির্বাচন করুন:",
      sizeGuide: "সাইজ গাইড",
      selectColor: "রঙ নির্বাচন করুন:",
      quantity: "পরিমাণ:",
      buyNow: "সরাসরি ক্যাশ অন ডেলিভারিতে অর্ডার করুন",
      addToBag: "শপিং ব্যাগে যোগ করুন",
      specifications: "ম্যাটেরিয়াল ও বিবরণ",
      specDesc1: "প্রিমিয়াম সার্টিফাইড ও নিরাপদ মানসম্মত উপাদান।",
      specDesc2: "যত্ন সহকারে ব্যবহার ও পরিষ্কারের নির্দেশনা অনুসরণ করুন।",
      specDesc3: "দীর্ঘস্থায়িত্ব ও আরামদায়ক ব্যবহারের শতভাগ নিশ্চয়তা।",
      deliveryTimeline: "ডেলিভারি ও ট্র্যাকিং সময়সীমা",
      deliveryDetails: "ঢাকা শহর: ২৪-৪৮ ঘণ্টা | ঢাকার বাইরে: ৪৮-৭২ ঘণ্টা। লাইভ ট্র্যাকিং লিঙ্ক পাঠানো হয়।",
      exchange: "৭ দিনের সহজ এক্সচেঞ্জ",
      exchangeDesc: "সাইজ না মিললে বা কোনো সমস্যা থাকলে পণ্য পাওয়ার ৭ দিনের মধ্যে সহজ এক্সচেঞ্জ করে নেওয়া যাবে।",
      relatedTitle: "আপনার পছন্দের আরও কালেকশন",
    },
    category: {
      zeroRiskNotice: "জিরো-রিস্ক পলিসি: অগ্রিম ডেলিভারি চার্জ দিয়ে অর্ডার কনফার্ম করুন, বাকি ক্যাশে!",
      all: "সব প্রোডাক্ট",
      sortFeatured: "ফিচার্ড পণ্য",
      sortLowHigh: "দাম: কম থেকে বেশি",
      sortHighLow: "দাম: বেশি থেকে কম",
      emptyTitle: "এই সাব-ক্যাটাগরিতে বর্তমানে কোনো প্রোডাক্ট নেই",
      emptyDesc: "শীঘ্রই নতুন কালেকশন আসছে। অন্যান্য কালেকশন ব্রাউজ করুন।",
      showAll: "সব কালেকশন দেখুন",
    },
    account: {
      loginTab: "লগইন",
      registerTab: "রেজিস্টার",
      trackTab: "অর্ডার ট্র্যাক",
      phoneLabel: "মোবাইল নম্বর *",
      phonePlaceholder: "যেমন: ০১৭XXXXXXXX",
      passwordLabel: "পাসওয়ার্ড *",
      passwordHelper: "অথবা নিচে OTP দিয়ে পাসওয়ার্ড ছাড়াই ভেরিফায়েড লগইন করুন",
      loginBtn: "লগইন করুন",
      trackTitle: "ইনস্ট্যান্ট পার্সেল ও অর্ডার ট্র্যাকার",
      trackSubtitle: "অর্ডার নম্বর এবং মোবাইল নম্বর অথবা OTP ভেরিফিকেশন দিয়ে অর্ডার ট্র্যাক করুন",
      trackBtn: "অর্ডার ট্র্যাক করুন",
      registerTitle: "নতুন অ্যাকাউন্ট তৈরি করুন",
      registerSubtitle: "দ্রুত চেকআউট ও অর্ডারের লাইভ ট্র্যাকিংয়ের জন্য ফ্রি অ্যাকাউন্ট খুলুন",
      nameLabel: "পূর্ণ নাম *",
      namePlaceholder: "যেমন: তানভীর আহমেদ",
      emailLabel: "ইমেইল *",
      addressLabel: "ডেলিভারি ঠিকানা",
      registerBtn: "ফ্রি অ্যাকাউন্ট তৈরি করুন",
      loginSuccess: "লগইন সফল হয়েছে!",
      regSuccess: "অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে!",
      loading: "লোড হচ্ছে...",
      noOrders: "আপনার কোনো অর্ডার নেই",
      noOrdersDesc: "শপিং করে পছন্দের কালেকশন অর্ডার করলে এখানে অটোমেটিক অর্ডার ট্র্যাকিং দেখতে পাবেন।",
      totalOrders: "মোট অর্ডার",
      totalSpent: "মোট ক্রয়মূল্য (LTV)",
      logout: "লগ আউট",
    },
    cart: {
      title: "আপনার শপিং ব্যাগ",
      emptyTitle: "আপনার ব্যাগ খালি",
      emptyDesc: "পছন্দের কালেকশন থেকে পণ্য ব্যাগে যুক্ত করুন।",
      subtotal: "সাবটোটাল",
      advanceNotice: "অর্ডার কনফার্ম করতে অগ্রিম ডেলিভারি চার্জ প্রযোজ্য। বাকি টাকা ডেলিভারির সময় ক্যাশ অন ডেলিভারিতে!",
      checkoutBtn: "চেকআউট করুন",
    },
    footer: {
      whatsappCare: "সরাসরি হোয়াটসঅ্যাপে দ্রুত কাস্টমার সাপোর্ট ও অর্ডার আপডেট।",
      exchange: "৭ দিনের সহজ রিটার্ন ও এক্সচেঞ্জ গ্যারান্টি।",
    },
  },
  en: {
    navbar: {
      searchPlaceholder: "Search products, collections...",
      allCategories: "Home",
      allProducts: "All Products",
      advanceCOD: "Express Shipping",
      cartCount: "Items",
      login: "Login",
      tagline: "PREMIUM ONLINE STORE",
    },
    hero: {
      badge: "CURATED COLLECTION 2026",
      title: "Curated & Safe",
      titleItalic: "Essentials",
      taglineDesc: "Verified quality essentials delivered directly to your doorstep.",
      pillTitle: "Verified Quality Guarantee",
      pillSubtitle: "Fast dispatch & real-time tracking",
      ctaBtn: "Shop Collection",
    },
    catalog: {
      title: "Curated Collections",
      subtitle: "Select a category to browse our verified catalog",
      allProducts: "All Products",
      showing: "Showing",
      pieces: "items",
      searchFor: "Search results for:",
      clearSearch: "Clear Search",
      noProducts: "No products found!",
      noProductsDesc: "Try searching with a different keyword or reset filters.",
      browseAll: "Browse All Products",
      addedToBag: "Added to shopping bag",
      quickBuy: "Add to Bag",
    },
    product: {
      advanceToOrder: "Advance to Order",
      inStock: "In Stock",
      antiFraudTitle: "Anti-Fraud Guarantee: Zero 100% Advance Payment",
      antiFraudDesc: "Pay only priority dispatch fee to confirm order. Remaining balance payable upon delivery.",
      selectSize: "Select Size:",
      sizeGuide: "Size Guide",
      selectColor: "Select Color:",
      quantity: "Quantity:",
      buyNow: "Buy Now — Confirm Order",
      addToBag: "Add to Shopping Bag",
      specifications: "Material & Specifications",
      specDesc1: "Premium certified high-grade materials.",
      specDesc2: "Follow care instructions for best longevity.",
      specDesc3: "Engineered for durability and everyday comfort.",
      deliveryTimeline: "Delivery & Tracking Timeline",
      deliveryDetails: "Express nationwide & international delivery with live tracking.",
      exchange: "7-Day Hassle-Free Exchange",
      exchangeDesc: "Hassle-free 7-day exchange guarantee for any sizing or defect issues.",
      relatedTitle: "You May Also Like",
    },
    category: {
      zeroRiskNotice: "Zero-Risk Policy: Confirm order with advance dispatch fee, balance upon delivery!",
      all: "All Items",
      sortFeatured: "Featured First",
      sortLowHigh: "Price: Low to High",
      sortHighLow: "Price: High to Low",
      emptyTitle: "No products currently available in this category",
      emptyDesc: "New items arriving shortly. Explore our other collections.",
      showAll: "Browse All Products",
    },
    account: {
      loginTab: "Log In",
      registerTab: "Register",
      trackTab: "Track Order",
      phoneLabel: "Mobile Number *",
      phonePlaceholder: "e.g. 017XXXXXXXX",
      passwordLabel: "Password *",
      passwordHelper: "Or use OTP verification below for passwordless login",
      loginBtn: "Log In to Account",
      trackTitle: "Instant Parcel & Order Tracker",
      trackSubtitle: "Track by Order Number + Phone, or verify your phone with OTP to view all orders",
      trackBtn: "Track Order",
      registerTitle: "Create Free Customer Account",
      registerSubtitle: "Register for faster checkout, order history and live parcel tracking",
      nameLabel: "Full Name *",
      namePlaceholder: "e.g. John Smith",
      emailLabel: "Email *",
      addressLabel: "Delivery Address",
      registerBtn: "Create Free Account",
      loginSuccess: "Signed in successfully!",
      regSuccess: "Account created successfully!",
      loading: "Loading...",
      noOrders: "No confirmed orders recorded yet",
      noOrdersDesc: "When you place an order, live tracking will appear here automatically.",
      totalOrders: "Total Orders",
      totalSpent: "Total Spent (LTV)",
      logout: "Log Out",
    },
    cart: {
      title: "Your Shopping Bag",
      emptyTitle: "Your bag is empty",
      emptyDesc: "Explore our catalog and add items to your bag.",
      subtotal: "Subtotal",
      advanceNotice: "Pay advance delivery fee to guarantee priority dispatch. Full tracking provided.",
      checkoutBtn: "Proceed to Checkout",
    },
    footer: {
      whatsappCare: "Instant dedicated customer support & order updates on WhatsApp.",
      exchange: "7-Day Seamless Size & Variant Exchange Guarantee.",
    },
  },
};

const LOCALE_KEY = "rayyancart_locale";

export function getStoredLocale(fallback: Locale = "bn"): Locale {
  if (typeof window === "undefined") return fallback;
  try {
    const val = localStorage.getItem(LOCALE_KEY);
    if (val === "bn" || val === "en") return val;
  } catch {}
  return fallback;
}

export function setGlobalLocale(locale: Locale) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCALE_KEY, locale);
    window.dispatchEvent(new Event("locale-updated"));
  } catch {}
}

export function useTranslation() {
  const { country, isBD } = useCurrency();
  const [locale, setLocaleState] = useState<Locale>("bn");

  useEffect(() => {
    const stored = getStoredLocale(isBD ? "bn" : "en");
    setLocaleState(stored);

    const handleLocale = () => {
      setLocaleState(getStoredLocale(isBD ? "bn" : "en"));
    };
    window.addEventListener("locale-updated", handleLocale);
    return () => window.removeEventListener("locale-updated", handleLocale);
  }, [isBD]);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    setGlobalLocale(next);
  };

  const t = translations[locale];

  return {
    t,
    locale,
    setLocale,
    isBD: locale === "bn",
    isEnglish: locale === "en",
    isDomesticMarket: isBD,
    country,
  };
}
