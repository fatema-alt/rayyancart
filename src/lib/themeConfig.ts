// Theme Studio Storefront Configuration Model & Defaults

export interface CampaignSlideConfig {
  id: string;
  badge: string;
  pillIcon: string;
  pillTitle: string;
  pillSubtitle: string;
  mainTitle: string;
  titleItalic: string;
  titleNumber: string;
  tagline: string;
  taglineDesc: string;
  discountTitle: string;
  discountValue: string;
  discountSub: string;
  shippingOffer: string;
  ctaText: string;
  ctaLink: string;
  bgGradient: string; // e.g. "from-[#3B0764] via-[#581C87] to-[#1E1B4B]"
  accentColor: string; // e.g. "text-amber-300"
  ctaBg: string; // e.g. "bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 hover:brightness-105"
  prizeImg: string;
  prizeLabel: string;
  productsCluster: Array<{
    img: string;
    alt: string;
    style: string;
  }>;
}

export interface LayoutSectionItem {
  id: "hero" | "categories" | "catalog" | "trust" | "promo";
  title: string;
  description: string;
  enabled: boolean;
}

export interface StorefrontThemeConfig {
  layoutSections?: LayoutSectionItem[];
  global: {
    primaryColor: string; // e.g. "#240046" (Royal Purple)
    accentColor: string; // e.g. "#F59E0B"
    fontFamily: string; // "Hind Siliguri" | "Roboto" | "Inter" | "Plus Jakarta Sans"
    buttonRadius: "rounded-md" | "rounded-xl" | "rounded-full" | "rounded-none";
    whatsappNumber: string; // "+8801570243305"
    supportEmail: string;
    siteLogoText: string;
  };
  announcement: {
    enabled: boolean;
    text: string;
    bgColor: string;
    textColor: string;
    link: string;
  };
  hero: {
    autoplay: boolean;
    autoplayIntervalSec: number;
    slides: CampaignSlideConfig[];
    statsCount?: string;
    statsLabel?: string;
    statsRatingText?: string;
    statsLink?: string;
    quickLinks?: Array<{ label: string; href: string }>;
    bentoCards?: Array<{
      id: string;
      eyebrow: string;
      title: string;
      subtitle?: string;
      cta: string;
      href: string;
      img: string;
    }>;
  };
  trustBar: {
    enabled: boolean;
    pillars: Array<{
      id: string;
      title: string;
      subtitle: string;
      icon: "ShieldCheck" | "Truck" | "RefreshCw" | "Clock" | "Headphones";
    }>;
  };
  promoCards: {
    enabled: boolean;
    card1: {
      badge: string;
      title: string;
      subtitle: string;
      btnText: string;
      link: string;
      bgGradient: string;
      img: string;
    };
    card2: {
      badge: string;
      title: string;
      subtitle: string;
      btnText: string;
      link: string;
      bgGradient: string;
      img: string;
    };
  };
  productCatalog: {
    sectionTitle: string;
    sectionSubtitle: string;
    quickBuyBtnText: string;
    showDiscountBadge: boolean;
    showStockBadge: boolean;
  };
  productDetails: {
    ctaButtonText: string;
    advanceNoticeText: string;
    showStickyBuyBar: boolean;
    showWhatsAppConcierge: boolean;
    deliveryGuaranteeText: string;
    returnGuaranteeText: string;
  };
  footer: {
    aboutText: string;
    hotlineText: string;
    copyrightText: string;
  };
}

export const DEFAULT_THEME_CONFIG: StorefrontThemeConfig = {
  layoutSections: [
    { id: "hero", title: "Hero Campaign Banner", description: "Main banner showcase with action CTA button", enabled: true },
    { id: "categories", title: "Featured Categories", description: "Dynamic category grid synced with database", enabled: true },
    { id: "catalog", title: "Product Catalog", description: "Products showcase with instant search and filters", enabled: true },
    { id: "trust", title: "Trust & Safety Badges", description: "Cash on delivery, return policy & safety guarantees", enabled: true },
    { id: "promo", title: "Promotional Cards", description: "Special promotional callout banner cards", enabled: false },
  ],
  global: {
    primaryColor: "#240046",
    accentColor: "#F59E0B",
    fontFamily: "Roboto",
    buttonRadius: "rounded-xl",
    whatsappNumber: "8801570243305",
    supportEmail: "support@rayyancart.com",
    siteLogoText: "RayyanCart",
  },
  announcement: {
    enabled: true,
    text: "Zero Return Risk: Pay only ৳70 Advance Delivery Fee to confirm order. Rest in Cash on Delivery!",
    bgColor: "bg-[#0D041A]",
    textColor: "text-amber-400",
    link: "/policy/shipping",
  },
  hero: {
    autoplay: true,
    autoplayIntervalSec: 6,
    slides: [
      {
        id: "slide-1",
        badge: "মেগা বেবি ফেস্ট ২০২৬",
        pillIcon: "BABY CARE",
        pillTitle: "Premium Baby Essentials",
        pillSubtitle: "১০০% সেফ, বিপিএ-মুক্ত ও পরীক্ষিত সামগ্রী",
        mainTitle: "Baby Care &",
        titleItalic: "Essentials",
        titleNumber: "Atelier",
        tagline: "SAFE & GENTLE CARE",
        taglineDesc: "মন্টেশ্বরী লার্নিং টয়েজ, অর্গানিক সুতি রম্পার, ফিডিং সামগ্রী ও আড়ং স্টাইল নকশী কাঁথা — ক্যাশ অন ডেলিভারিতে সরাসরি আপনার ঘরে।",
        discountTitle: "Up to",
        discountValue: "35%",
        discountSub: "Discount",
        shippingOffer: "ঢাকার ভেতরে ৳৭০ অগ্রিম • বাকি সব ক্যাশ অন ডেলিভারি",
        ctaText: "বেবি কালেকশন দেখুন",
        ctaLink: "/category/baby",
        bgGradient: "from-[#2A0845] via-[#3B0764] to-[#120220]",
        accentColor: "text-amber-300",
        ctaBg: "bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-slate-950 font-black",
        prizeImg: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1600&q=85",
        prizeLabel: "Smiling Happy Babies",
        productsCluster: [
          {
            img: "/test_feeding.webp",
            alt: "Feeding Combo",
            style: "w-14 sm:w-16 h-24 object-cover rounded-xl shadow-md border border-white/20",
          },
          {
            img: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=200&q=80",
            alt: "Montessori Toys",
            style: "w-14 sm:w-16 h-28 object-cover rounded-xl shadow-lg border border-white/30 -translate-y-2",
          },
          {
            img: "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=200&q=80",
            alt: "Baby Swaddle",
            style: "w-14 sm:w-16 h-24 object-cover rounded-xl shadow-md border border-white/20",
          },
        ],
      },
      {
        id: "slide-2",
        badge: "মন্টেশ্বরী ও লার্নিং টয়েজ",
        pillIcon: "LEARNING",
        pillTitle: "Smart Early Learning",
        pillSubtitle: "খেলার ছলে মেধার প্রথম বিকাশ",
        mainTitle: "Smart Learning Toys &",
        titleItalic: "Sound",
        titleNumber: "Books",
        tagline: "BRAIN DEVELOPMENT",
        taglineDesc: "টকিং ফ্ল্যাশ কার্ড মেশিন, উডেন সেন্সরি বিজি বোর্ড, এলসিডি ড্রয়িং ট্যাব ও আকর্ষণীয় ইন্টারেক্টিভ বই।",
        discountTitle: "Flat",
        discountValue: "25%",
        discountSub: "Off",
        shippingOffer: "ক্যাশ অন ডেলিভারি • পার্সেল চেক করে পেমেন্ট",
        ctaText: "টয়েজ ও বই দেখুন",
        ctaLink: "/category/learning-toys",
        bgGradient: "from-[#1D0332] via-[#240046] to-[#120220]",
        accentColor: "text-amber-300",
        ctaBg: "bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-slate-950 font-black",
        prizeImg: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1600&q=85",
        prizeLabel: "Talking Intelligence Book",
        productsCluster: [
          {
            img: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=200&q=80",
            alt: "Talking Flashcards",
            style: "w-14 sm:w-16 h-24 object-cover rounded-xl shadow-md border border-white/30",
          },
          {
            img: "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=200&q=80",
            alt: "LCD Tablet",
            style: "w-14 sm:w-16 h-28 object-cover rounded-xl shadow-lg border border-white/30 -translate-y-2",
          },
          {
            img: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=200&q=80",
            alt: "Wooden Sensory Toys",
            style: "w-14 sm:w-16 h-24 object-cover rounded-xl shadow-md border border-white/30",
          },
        ],
      },
      {
        id: "slide-3",
        badge: "ফিডিং ও নার্সিং কেয়ার",
        pillIcon: "BPA-FREE",
        pillTitle: "100% Food-Grade Safe",
        pillSubtitle: "খাবারের পুষ্টি ও শিশুর মুখে হাসি",
        mainTitle: "Comfort Feeding &",
        titleItalic: "Mother",
        titleNumber: "Care",
        tagline: "ZERO-RISK ORDERING",
        taglineDesc: "অ্যান্টি-কোলিক ফিডিং বোতল, সিলিকন সাকশন প্লেট-চামচ সেট, ব্রেস্ট পাম্প ও ওয়াটারপ্রুফ ডায়াপার ব্যাকপ্যাক।",
        discountTitle: "Special",
        discountValue: "20%",
        discountSub: "Discount",
        shippingOffer: "২৪-৪৮ ঘণ্টায় দ্রুততম কুরিয়ার ডেলিভারি",
        ctaText: "ফিডিং সামগ্রী কিনুন",
        ctaLink: "/category/feeding-nursing",
        bgGradient: "from-[#2A0845] via-[#1D0332] to-[#120220]",
        accentColor: "text-amber-300",
        ctaBg: "bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-slate-950 font-black",
        prizeImg: "/test_feeding.webp",
        prizeLabel: "9-Pcs Feeding Combo Set",
        productsCluster: [
          {
            img: "/test_feeding.webp",
            alt: "Feeding Combo",
            style: "w-14 sm:w-16 h-28 object-cover rounded-xl shadow-lg border border-amber-300/40 -translate-y-2",
          },
          {
            img: "https://images.unsplash.com/photo-1534012720143-f1777324373b?auto=format&fit=crop&w=200&q=80",
            alt: "Baby Pacifier",
            style: "w-14 sm:w-16 h-24 object-cover rounded-xl shadow-md border border-amber-300/40",
          },
          {
            img: "https://images.unsplash.com/photo-1629583512972-97fcb1b945f7?auto=format&fit=crop&w=200&q=80",
            alt: "Baby Rattles",
            style: "w-14 sm:w-16 h-24 object-cover rounded-xl shadow-md border border-amber-300/40",
          },
        ],
      },
    ],
  },
  trustBar: {
    enabled: true,
    pillars: [
      {
        id: "p1",
        title: "১০০% নিরাপদ ও প্রিমিয়াম",
        subtitle: "ফুড-গ্রেড সিলিকন ও সার্টিফাইড পণ্য",
        icon: "ShieldCheck",
      },
      {
        id: "p2",
        title: "ক্যাশ অন ডেলিভারি",
        subtitle: "পার্সেল দেখে ও চেক করে পেমেন্ট",
        icon: "Truck",
      },
      {
        id: "p3",
        title: "২৪-৪৮ ঘণ্টায় ডেলিভারি",
        subtitle: "লাইভ এসএমএস ট্র্যাকিং লিঙ্ক সহ",
        icon: "Clock",
      },
      {
        id: "p4",
        title: "৭ দিনের সহজ এক্সচেঞ্জ",
        subtitle: "সম্পূর্ণ ঝামেলাহীন পরিবর্তনের সুবিধা",
        icon: "RefreshCw",
      },
    ],
  },
  promoCards: {
    enabled: true,
    card1: {
      badge: "Montessori Learning",
      title: "Brain Development & Sound Books",
      subtitle: "টকিং ফ্ল্যাশ কার্ড ও ইন্টারঅ্যাক্টিভ উডেন সেন্সরি পাজল কালেকশন",
      btnText: "টয়েজ কালেকশন",
      link: "/category/learning-toys",
      bgGradient: "from-purple-950 via-[#3B0764] to-[#1E0836]",
      img: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=400&q=80",
    },
    card2: {
      badge: "Pure Cotton Care",
      title: "Organic Rompers & Handcrafted Kantha",
      subtitle: "১০০% নরম সুতি সোয়াডল ও আড়ং স্টাইল নিখুঁত নকশী কাঁথা",
      btnText: "পোশাক ও কাঁথা",
      link: "/category/baby-clothing",
      bgGradient: "from-[#1A0B2E] via-[#2E1065] to-[#0F051D]",
      img: "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=400&q=80",
    },
  },
  productCatalog: {
    sectionTitle: "Curated Baby Collections & Essentials",
    sectionSubtitle: "লার্নিং টয়েজ, প্রিমিয়াম পোশাক, ফিডিং সামগ্রী, স্কিনকেয়ার ও নকশী কাঁথা — শতভাগ খাঁটি ও নিরাপদ।",
    quickBuyBtnText: "ক্যাশ অন ডেলিভারি অর্ডার",
    showDiscountBadge: true,
    showStockBadge: true,
  },
  productDetails: {
    ctaButtonText: "সরাসরি ক্যাশ অন ডেলিভারিতে অর্ডার করুন",
    advanceNoticeText: "অর্ডার নিশ্চিত করতে শুধু ডেলিভারি চার্জ ৳৭০ (ঢাকার ভেতরে) বা ৳১৩০ (ঢাকার বাইরে) অগ্রিম দিন। বাকি সব টাকা প্রোডাক্ট হাতে পেয়ে ক্যাশে দিন।",
    showStickyBuyBar: true,
    showWhatsAppConcierge: true,
    deliveryGuaranteeText: "২৪ থেকে ৪৮ ঘণ্টার মধ্যে সারা বাংলাদেশে দ্রুত হোম ডেলিভারি",
    returnGuaranteeText: "৭ দিনের মধ্যে সহজ সাইজ এক্সচেঞ্জ ও রিপ্লেসমেন্ট সুবিধা",
  },
  footer: {
    aboutText: "RayyanCart — আপনার সোনামণির প্রতিদিনের স্বাস্থ্যকর যত্ন ও মেধা বিকাশের নির্ভরযোগ্য বেবি শপ।",
    hotlineText: "হটলাইন ও হোয়াটসঅ্যাপ: +880 1570-243305",
    copyrightText: "© 2026 RayyanCart Inc. সর্বস্বত্ব সংরক্ষিত।",
  },
};

export function parseThemeConfig(rawJson?: string | null): StorefrontThemeConfig {
  if (!rawJson) return DEFAULT_THEME_CONFIG;
  try {
    const parsed = JSON.parse(rawJson);
    return {
      ...DEFAULT_THEME_CONFIG,
      ...parsed,
      layoutSections: Array.isArray(parsed.layoutSections) && parsed.layoutSections.length > 0
        ? parsed.layoutSections
        : DEFAULT_THEME_CONFIG.layoutSections,
      global: { ...DEFAULT_THEME_CONFIG.global, ...parsed.global },
      announcement: { ...DEFAULT_THEME_CONFIG.announcement, ...parsed.announcement },
      hero: {
        ...DEFAULT_THEME_CONFIG.hero,
        ...parsed.hero,
        slides: parsed.hero?.slides || DEFAULT_THEME_CONFIG.hero.slides,
      },
      trustBar: {
        ...DEFAULT_THEME_CONFIG.trustBar,
        ...parsed.trustBar,
        pillars: parsed.trustBar?.pillars || DEFAULT_THEME_CONFIG.trustBar.pillars,
      },
      promoCards: {
        ...DEFAULT_THEME_CONFIG.promoCards,
        ...parsed.promoCards,
        card1: { ...DEFAULT_THEME_CONFIG.promoCards.card1, ...parsed.promoCards?.card1 },
        card2: { ...DEFAULT_THEME_CONFIG.promoCards.card2, ...parsed.promoCards?.card2 },
      },
      productCatalog: { ...DEFAULT_THEME_CONFIG.productCatalog, ...parsed.productCatalog },
      productDetails: { ...DEFAULT_THEME_CONFIG.productDetails, ...parsed.productDetails },
      footer: { ...DEFAULT_THEME_CONFIG.footer, ...parsed.footer },
    };
  } catch (err) {
    return DEFAULT_THEME_CONFIG;
  }
}
