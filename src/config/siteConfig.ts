/**
 * Master Site Configuration for White-Labeling & Rapid Client Deployment
 * 
 * To rebrand this e-commerce platform for any new client, simply update the
 * values in this file. All storefront components, metadata, footers, headers, 
 * policies, and checkout trust badges will adapt automatically.
 */

export interface SiteConfig {
  // Brand Identity
  brand: {
    name: string;             // e.g. "RayyanCart" or "Aura Perfumes"
    nameHighlight: string;    // Secondary colored word, e.g. "CART" or "LUXE"
    tagline: string;          // e.g. "PREMIUM STORE • BD"
    slogan: string;           // e.g. "Elevated Minimalist Fashion & Streetwear"
    description: string;      // Used for SEO meta tags
    domain: string;           // e.g. "https://rayyancart.com"
    logoImage?: string;       // Path to client's custom logo (e.g. "/images/logo.png") or undefined for vector logo
  };

  // Contact Information
  contact: {
    hotline: string;          // Formatted for display, e.g. "+880 1570-243305"
    hotlineRaw: string;       // For tel: links, e.g. "+8801570243305"
    whatsapp: string;         // International format without +, e.g. "8801570243305"
    whatsappDisplay: string;  // e.g. "+880 1570-243305"
    email: string;            // e.g. "support@rayyancart.com"
    address: string;          // Store address
    hours: string;            // Operating hours
  };

  // Social Links
  socials: {
    facebook?: string;
    instagram?: string;
    tiktok?: string;
    youtube?: string;
    whatsappDirect?: string;
  };

  // Delivery & Courier Configuration
  delivery: {
    advanceChargeInside: number;   // ৳70
    advanceChargeOutside: number;  // ৳130
    insideDhakaTime: string;       // "24-48 Hours"
    outsideDhakaTime: string;      // "48-72 Hours"
    courierPartners: string[];     // ["Steadfast", "Pathao", "RedX"]
    currencySymbol: string;        // "৳"
    currencyCode: string;          // "BDT"
  };

  // Design Theme Tokens (Royal Purple Luxury)
  theme: {
    canvasBg: string;              // "#120220"
    cardBg: string;                // "#1D0332"
    footerBg: string;              // "#0C0214"
    accentGold: string;            // "#F59E0B"
    goldGradient: string;          // "from-amber-300 via-amber-400 to-amber-500"
    sparkleColor: string;          // "#FBBF24"
  };

  // Feature Flags
  features: {
    enableAdvanceDeliveryFee: boolean; // Anti-fraud advance verification
    enableMultiCurrency: boolean;      // International multi-currency switcher
    enableCustomerPortal: boolean;     // Phone-based OTP/Magic login
    enableWhatsAppFloat: boolean;      // Floating WhatsApp care button
    enableFraudBanner: boolean;        // Top alert ribbon for COD advance protection
  };

  // Third-party Integrations
  integrations: {
    gtmId: string;                     // Google Tag Manager ID (e.g. "GTM-RC2026")
    metaPixelId?: string;              // Meta / Facebook Pixel ID
    metaAccessToken?: string;          // Meta CAPI Server-side token
  };
}

export const siteConfig: SiteConfig = {
  brand: {
    name: "RAYYAN",
    nameHighlight: "CART",
    tagline: "বেবি কেয়ার ও কিডস শপ",
    slogan: "প্রিমিয়াম বেবি ও কিডস কেয়ার | RayyanCart",
    description: "RayyanCart — শিশুদের নিরাপদ লার্নিং টয়েজ, অর্গানিক পোশাক, ফিডিং ও বেবি কেয়ার সামগ্রীর বিশ্বস্ত শপ।",
    domain: "https://rayyancart.com",
    logoImage: undefined, // uses built-in high-end geometric cart emblem
  },
  contact: {
    hotline: "+880 1570-243305",
    hotlineRaw: "+8801570243305",
    whatsapp: "8801570243305",
    whatsappDisplay: "+880 1570-243305",
    email: "support@rayyancart.com",
    address: "Road 12, Banani DOHS, Dhaka 1206, Bangladesh",
    hours: "10:00 AM - 10:00 PM (Saturday - Thursday)",
  },
  socials: {
    facebook: "https://facebook.com/rayyancart",
    instagram: "https://instagram.com/rayyancart",
    tiktok: "https://tiktok.com/@rayyancart",
    whatsappDirect: "https://wa.me/8801570243305",
  },
  delivery: {
    advanceChargeInside: 70,
    advanceChargeOutside: 130,
    insideDhakaTime: "24-48 Hours",
    outsideDhakaTime: "48-72 Hours",
    courierPartners: ["Steadfast", "Pathao", "Paperfly"],
    currencySymbol: "৳",
    currencyCode: "BDT",
  },
  theme: {
    canvasBg: "#120220",
    cardBg: "#1D0332",
    footerBg: "#0C0214",
    accentGold: "#F59E0B",
    goldGradient: "from-amber-300 via-amber-400 to-amber-500",
    sparkleColor: "#FBBF24",
  },
  features: {
    enableAdvanceDeliveryFee: true,
    enableMultiCurrency: true,
    enableCustomerPortal: true,
    enableWhatsAppFloat: true,
    enableFraudBanner: true,
  },
  integrations: {
    gtmId: "GTM-RC2026",
    metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || "",
    metaAccessToken: process.env.META_CAPI_ACCESS_TOKEN || "",
  },
};
