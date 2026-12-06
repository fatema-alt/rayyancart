import { unstable_cache, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { siteConfig } from "@/config/siteConfig";
import { DEFAULT_CATEGORIES, parseCategories, StoreCategory } from "@/lib/categoriesStore";
import { DEFAULT_THEME_CONFIG, parseThemeConfig, StorefrontThemeConfig } from "@/lib/themeConfig";
import { COUNTRY_LIST, CountryConfig } from "@/lib/currencyStore";
import { parsePageDocument, type PageDocument } from "@/lib/pageBuilder";

export const STOREFRONT_CACHE_TAG = "storefront-config";

export function revalidateStorefrontCache() {
  try {
    revalidateTag(STOREFRONT_CACHE_TAG);
  } catch {}
}

/**
 * Keys that are safe to expose to unauthenticated public storefront clients.
 * Secrets (bKash, Nagad, SSLCommerz, Stripe, Steadfast, Pathao, Meta CAPI, SMS/SMTP)
 * MUST NEVER be listed here.
 */
export const PUBLIC_SETTING_KEYS = new Set<string>([
  "store_name",
  "store_name_highlight",
  "store_tagline",
  "store_slogan",
  "store_description",
  "store_domain",
  "store_logo_url",
  "contact_hotline",
  "contact_whatsapp",
  "contact_email",
  "contact_address",
  "contact_hours",
  "social_facebook",
  "social_instagram",
  "social_tiktok",
  "social_youtube",
  "store_categories",
  "storefront_theme_config",
  "page_builder_home",
  "advance_charge_dhaka",
  "advance_charge_outside",
  "full_payment_discount_pct",
  "enable_advance_delivery_fee",
  "enable_multi_currency",
  "enable_customer_portal",
  "enable_whatsapp_float",
  "enable_fraud_banner",
  "enable_bkash",
  "enable_nagad",
  "enable_sslcommerz",
  "enable_stripe",
  "gtm_id",
  "meta_pixel_id",
  "ga4_id",
  "seo_global_title",
  "seo_global_description",
  "seo_global_keywords",
  "seo_global_og_image",
  "seo_google_verification",
  "seo_bing_verification",
  "default_locale",
]);

export const PRIVATE_SECRET_KEYS = new Set<string>([
  "bkash_app_key",
  "bkash_app_secret",
  "bkash_secret",
  "bkash_username",
  "bkash_password",
  "nagad_merchant_id",
  "nagad_public_key",
  "nagad_private_key",
  "sslcommerz_store_id",
  "sslcommerz_store_passwd",
  "stripe_secret_key",
  "stripe_webhook_secret",
  "meta_capi_token",
  "steadfast_api_key",
  "steadfast_secret",
  "pathao_client_id",
  "pathao_client_secret",
  "pathao_username",
  "pathao_password",
  "sms_api_key",
  "sms_sender_id",
  "resend_api_key",
  "smtp_host",
  "smtp_user",
  "smtp_pass",
]);

export interface PublicShippingZone {
  code: string;
  name: string;
  nameBn?: string | null;
  countryCode: string;
  deliveryFeeBdt: number;
  freeShippingMinBdt?: number | null;
  advanceFeeType: string;
  advanceFeeValue: number;
  estimatedDays: string;
  courierName: string;
}

export interface PublicNavigationItem {
  id: string;
  location: string;
  label: string;
  labelBn?: string | null;
  href: string;
  icon?: string | null;
  openInNewTab: boolean;
}

export interface PublicStorefrontBootstrap {
  settings: Record<string, string>;
  themeConfig: StorefrontThemeConfig;
  homePageDocument: PageDocument | null;
  categories: StoreCategory[];
  currencies: CountryConfig[];
  shippingZones: PublicShippingZone[];
  navigation: PublicNavigationItem[];
  brand: {
    name: string;
    nameHighlight: string;
    tagline: string;
    slogan: string;
    description: string;
    domain: string;
    logoImage?: string;
  };
  contact: {
    hotline: string;
    whatsapp: string;
    email: string;
    address: string;
    hours: string;
  };
  socials: {
    facebook?: string;
    instagram?: string;
    tiktok?: string;
    youtube?: string;
  };
  pricing: {
    advanceDhaka: number;
    advanceOutside: number;
    fullPaymentDiscountPct: number;
  };
  integrations: {
    gtmId: string;
    metaPixelId: string;
    ga4Id: string;
  };
  paymentMethods: {
    enablePartialAdvance: boolean;
    enableFullPayment: boolean;
    enableBkash: boolean;
    enableNagad: boolean;
    enableSslcommerz: boolean;
    enableStripe: boolean;
  };
}

export const DEFAULT_SHIPPING_ZONES: PublicShippingZone[] = [
  {
    code: "INSIDE_DHAKA",
    name: "Inside Dhaka Metro",
    nameBn: "ঢাকার ভেতরে",
    countryCode: "BGD",
    deliveryFeeBdt: 70,
    freeShippingMinBdt: null,
    advanceFeeType: "DELIVERY_FEE",
    advanceFeeValue: 70,
    estimatedDays: "24-48 Hours",
    courierName: "Steadfast & Pathao",
  },
  {
    code: "OUTSIDE_DHAKA",
    name: "Outside Dhaka (All Bangladesh)",
    nameBn: "ঢাকার বাইরে (সারা বাংলাদেশ)",
    countryCode: "BGD",
    deliveryFeeBdt: 130,
    freeShippingMinBdt: null,
    advanceFeeType: "DELIVERY_FEE",
    advanceFeeValue: 130,
    estimatedDays: "48-72 Hours",
    courierName: "Steadfast & Pathao",
  },
];

export function filterPublicSettings(allSettings: Record<string, string>): Record<string, string> {
  const safe: Record<string, string> = {};
  for (const [key, val] of Object.entries(allSettings)) {
    if (PUBLIC_SETTING_KEYS.has(key)) {
      safe[key] = val;
    }
  }
  return safe;
}

export function maskSettingsForAdmin(allSettings: Record<string, string>): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, val] of Object.entries(allSettings)) {
    if (PRIVATE_SECRET_KEYS.has(key) && val) {
      result[key] = val.length > 6 ? `${"•".repeat(Math.min(12, val.length - 4))}${val.slice(-4)}` : "••••••";
    } else {
      result[key] = val;
    }
  }
  return result;
}

export async function getPrivateIntegrationSecrets(): Promise<Record<string, string>> {
  try {
    const rows = await prisma.siteSetting.findMany({
      where: { key: { in: Array.from(PRIVATE_SECRET_KEYS) } },
    });
    const map: Record<string, string> = {};
    rows.forEach((r) => {
      map[r.key] = r.value;
    });
    return map;
  } catch {
    return {};
  }
}

const getCachedBootstrapRows = unstable_cache(
  async () => {
    const [settingsRows, catRows, currRows, zoneRows, navRows] = await Promise.all([
      prisma.siteSetting.findMany({
        where: { key: { in: Array.from(PUBLIC_SETTING_KEYS) } },
      }),
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      }),
      prisma.currencyRate.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }],
      }),
      prisma.shippingZone.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }],
      }),
      prisma.navigationItem.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }],
      }),
    ]);

    return { settingsRows, catRows, currRows, zoneRows, navRows };
  },
  ["public-storefront-bootstrap-v1"],
  { revalidate: 60, tags: [STOREFRONT_CACHE_TAG] }
);

export async function getPublicStorefrontBootstrap(): Promise<PublicStorefrontBootstrap> {
  let settingsMap: Record<string, string> = {};
  let dbCategories: any[] = [];
  let dbCurrencies: any[] = [];
  let dbZones: any[] = [];
  let dbNav: any[] = [];

  try {
    const { settingsRows, catRows, currRows, zoneRows, navRows } = await getCachedBootstrapRows();

    settingsRows.forEach((r) => {
      settingsMap[r.key] = r.value;
    });
    dbCategories = catRows;
    dbCurrencies = currRows;
    dbZones = zoneRows;
    dbNav = navRows;
  } catch (err) {
    // Graceful fallback when DB is unavailable (e.g. build time)
  }

  const themeConfig = parseThemeConfig(settingsMap["storefront_theme_config"]);
  const homePageDocument = parsePageDocument(settingsMap["page_builder_home"]);

  // Categories: prefer normalized Category table, fallback to store_categories setting, then DEFAULT_CATEGORIES
  let categories: StoreCategory[] = [];
  if (dbCategories.length > 0) {
    categories = dbCategories.map((c) => ({
      id: c.id,
      name: c.name,
      nameBn: c.nameBn || undefined,
      slug: c.slug,
      image: c.image || undefined,
      bannerImage: c.bannerImage || undefined,
      headline: c.headline || undefined,
      headlineBn: c.headlineBn || undefined,
      tagline: c.tagline || undefined,
      taglineBn: c.taglineBn || undefined,
      parentId: c.parentId || undefined,
    }));
  } else if (settingsMap["store_categories"]) {
    categories = parseCategories(settingsMap["store_categories"]);
  } else {
    categories = DEFAULT_CATEGORIES;
  }

  // Currencies: prefer CurrencyRate table, fallback to COUNTRY_LIST
  const currencies: CountryConfig[] =
    dbCurrencies.length > 0
      ? dbCurrencies.map((c) => {
          const fallbackZone = dbZones.find((z) => z.countryCode === c.countryCode);
          return {
            code: c.countryCode as any,
            name: c.countryName,
            currency: c.currencyCode,
            symbol: c.symbol,
            flag: c.flag,
            phonePrefix: c.phonePrefix,
            rateAgainstBdt: c.rateAgainstBdt,
            deliveryFee: fallbackZone
              ? Math.round((fallbackZone.deliveryFeeBdt / (c.rateAgainstBdt || 1)) * 100) / 100
              : 70,
            deliveryFeeBdt: fallbackZone ? fallbackZone.deliveryFeeBdt : 70,
            deliveryCourier: fallbackZone?.courierName || "Express Courier",
            deliveryTime: fallbackZone?.estimatedDays || "3-5 business days",
            advanceFeeNotice: "",
          };
        })
      : COUNTRY_LIST;

  const advanceDhaka = Number(settingsMap["advance_charge_dhaka"]) || siteConfig.delivery.advanceChargeInside;
  const advanceOutside = Number(settingsMap["advance_charge_outside"]) || siteConfig.delivery.advanceChargeOutside;
  const fullPaymentDiscountPct =
    settingsMap["full_payment_discount_pct"] !== undefined
      ? Math.max(0, Math.min(50, Number(settingsMap["full_payment_discount_pct"]) || 0))
      : 5;

  const shippingZones: PublicShippingZone[] =
    dbZones.length > 0
      ? dbZones.map((z) => ({
          code: z.code,
          name: z.name,
          nameBn: z.nameBn,
          countryCode: z.countryCode,
          deliveryFeeBdt: z.deliveryFeeBdt,
          freeShippingMinBdt: z.freeShippingMinBdt,
          advanceFeeType: z.advanceFeeType,
          advanceFeeValue: z.advanceFeeValue,
          estimatedDays: z.estimatedDays,
          courierName: z.courierName,
        }))
      : [
          { ...DEFAULT_SHIPPING_ZONES[0], deliveryFeeBdt: advanceDhaka, advanceFeeValue: advanceDhaka },
          { ...DEFAULT_SHIPPING_ZONES[1], deliveryFeeBdt: advanceOutside, advanceFeeValue: advanceOutside },
        ];

  const brandName = settingsMap["store_name"] || themeConfig.global.siteLogoText || siteConfig.brand.name;
  const whatsappClean = (
    settingsMap["contact_whatsapp"] ||
    themeConfig.global.whatsappNumber ||
    siteConfig.contact.whatsapp
  ).replace(/[^0-9]/g, "");

  return {
    settings: settingsMap,
    themeConfig,
    homePageDocument,
    categories,
    currencies,
    shippingZones,
    navigation: dbNav.map((n) => ({
      id: n.id,
      location: n.location,
      label: n.label,
      labelBn: n.labelBn,
      href: n.href,
      icon: n.icon,
      openInNewTab: Boolean(n.openInNewTab),
    })),
    brand: {
      name: brandName,
      nameHighlight: settingsMap["store_name_highlight"] ?? siteConfig.brand.nameHighlight,
      tagline: settingsMap["store_tagline"] || siteConfig.brand.tagline,
      slogan: settingsMap["store_slogan"] || siteConfig.brand.slogan,
      description: settingsMap["store_description"] || siteConfig.brand.description,
      domain: settingsMap["store_domain"] || siteConfig.brand.domain,
      logoImage: settingsMap["store_logo_url"] || siteConfig.brand.logoImage,
    },
    contact: {
      hotline: settingsMap["contact_hotline"] || siteConfig.contact.hotline,
      whatsapp: whatsappClean || siteConfig.contact.whatsapp,
      email: settingsMap["contact_email"] || themeConfig.global.supportEmail || siteConfig.contact.email,
      address: settingsMap["contact_address"] || siteConfig.contact.address,
      hours: settingsMap["contact_hours"] || siteConfig.contact.hours,
    },
    socials: {
      facebook: settingsMap["social_facebook"] || siteConfig.socials.facebook,
      instagram: settingsMap["social_instagram"] || siteConfig.socials.instagram,
      tiktok: settingsMap["social_tiktok"] || siteConfig.socials.tiktok,
      youtube: settingsMap["social_youtube"] || siteConfig.socials.youtube,
    },
    pricing: {
      advanceDhaka,
      advanceOutside,
      fullPaymentDiscountPct,
    },
    integrations: {
      gtmId: settingsMap["gtm_id"] ?? siteConfig.integrations.gtmId,
      metaPixelId: settingsMap["meta_pixel_id"] || siteConfig.integrations.metaPixelId || "",
      ga4Id: settingsMap["ga4_id"] || "",
    },
    paymentMethods: {
      enablePartialAdvance: settingsMap["enable_advance_delivery_fee"] !== "false",
      enableFullPayment: true,
      enableBkash: settingsMap["enable_bkash"] === "true",
      enableNagad: settingsMap["enable_nagad"] === "true",
      enableSslcommerz: settingsMap["enable_sslcommerz"] === "true",
      enableStripe: settingsMap["enable_stripe"] !== "false",
    },
  };
}
