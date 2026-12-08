import type { StorefrontThemeConfig, CampaignSlideConfig } from "@/lib/themeConfig";
import type { PublicStorefrontBootstrap } from "@/lib/settingsStore";
import { getDefaultCmsDocument } from "@/lib/cmsDefaults";

export type PageBlockType =
  | "hero"
  | "categories"
  | "catalog"
  | "trust"
  | "promo"
  | "landing-hero"
  | "cod-order-form"
  | "feature-grid"
  | "comparison"
  | "stats-bar"
  | "heading"
  | "text"
  | "image"
  | "gallery"
  | "buttons"
  | "offer-strip"
  | "rich-text"
  | "image-text"
  | "video"
  | "testimonials"
  | "faq"
  | "countdown"
  | "cta-banner"
  | "spacer";

export interface BlockStyleConfig {
  background?: "default" | "purple-deep" | "purple-surface" | "light-soft" | "custom";
  customBg?: string;
  paddingY?: "none" | "sm" | "md" | "lg";
}

export interface PageBlock {
  id: string;
  type: PageBlockType;
  label?: string;
  visible: boolean;
  style?: BlockStyleConfig;
  props: Record<string, any>;
}

export interface PageDocument {
  __builderVersion: 2;
  slug: string;
  title: string;
  metaTitle?: string;
  metaDesc?: string;
  status: "PUBLISHED" | "DRAFT";
  blocks: PageBlock[];
  draftBlocks?: PageBlock[];
  updatedAt?: string;
}

export type BlockCategoryGroup =
  | "Storefront"
  | "Landing Page"
  | "Elements"
  | "Content & Media"
  | "Conversion & Layout";

export interface BlockCatalogItem {
  type: PageBlockType;
  name: string;
  description: string;
  category: BlockCategoryGroup;
  defaultProps: Record<string, any>;
}

export const BLOCK_CATALOG: BlockCatalogItem[] = [
  // ================= STOREFRONT =================
  {
    type: "hero",
    name: "Hero Banner Slider",
    description: "Full-screen or compact editorial hero with multi-slide photography and CTAs",
    category: "Storefront",
    defaultProps: {
      heightMode: "fullscreen",
      autoplay: true,
      autoplayIntervalSec: 6,
      overlayOpacity: 78,
      slides: [
        {
          id: "slide-new",
          badge: "Curated Collection 2026",
          pillTitle: "Premium Baby & Kids Atelier",
          mainTitle: "Baby Care &",
          titleItalic: "Essentials",
          titleNumber: "Atelier",
          taglineDesc:
            "Safe, certified Montessori toys, organic cotton clothing, and gentle daily essentials delivered to your doorstep.",
          shippingOffer: "Inside Dhaka ৳70 advance • Balance Cash on Delivery",
          ctaText: "Explore Collection",
          ctaLink: "/#catalogue",
          secondaryCtaText: "Browse Categories",
          secondaryCtaLink: "#categories",
          prizeImg:
            "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1600&q=85",
          prizeLabel: "Curated Baby Essentials",
        },
      ],
    },
  },
  {
    type: "categories",
    name: "Category Showcase",
    description: "Visual collection cards synced automatically with your store categories",
    category: "Storefront",
    defaultProps: {
      eyebrow: "Curated Departments",
      eyebrowBn: "কালেকশনসমূহ",
      title: "Shop by Category",
      titleBn: "ক্যাটাগরি অনুযায়ী কেনাকাটা করুন",
      subtitle: "Thoughtfully organized essentials for every stage of early childhood.",
      subtitleBn: "শিশুদের প্রতিটি বয়সের প্রয়োজন অনুযায়ী সাজানো কালেকশন",
      columns: 5,
      showCounts: true,
      showViewAll: true,
    },
  },
  {
    type: "catalog",
    name: "Product Catalog Grid",
    description: "Live interactive product grid with search, category tabs, sort, and quick add",
    category: "Storefront",
    defaultProps: {
      eyebrow: "The Collection",
      eyebrowBn: "সম্পূর্ণ ক্যাটালগ",
      title: "Curated Collections",
      titleBn: "সিগনেচার কালেকশন",
      subtitle: "Select a category to browse our verified catalog.",
      subtitleBn: "পছন্দের ক্যাটাগরি সিলেক্ট করে পণ্য ব্রাউজ করুন",
      defaultCategory: "all",
      featuredOnly: false,
      columns: 4,
      initialVisible: 16,
      showSearch: true,
      showSort: true,
      showCategoryTabs: true,
      showStockFilter: true,
      showDiscountBadge: true,
      showStockBadge: true,
    },
  },
  {
    type: "trust",
    name: "Trust & Guarantees",
    description: "4-pillar store guarantees for COD safety, delivery speed, and returns",
    category: "Storefront",
    defaultProps: {
      columns: 4,
      pillars: [
        { id: "p1", icon: "ShieldCheck", title: "100% Safe & Certified", subtitle: "Food-grade silicone & pediatric-safe materials" },
        { id: "p2", icon: "Truck", title: "Cash on Delivery", subtitle: "Inspect parcel before paying balance" },
        { id: "p3", icon: "Clock", title: "24–48h Dispatch", subtitle: "Express delivery with live SMS tracking" },
        { id: "p4", icon: "RefreshCw", title: "7-Day Easy Exchange", subtitle: "Hassle-free sizing & replacement guarantee" },
      ],
    },
  },
  {
    type: "promo",
    name: "Promotional Split Cards",
    description: "Two-column promotional highlight cards linking to collections or offers",
    category: "Storefront",
    defaultProps: {
      cards: [
        {
          badge: "Montessori Learning",
          title: "Brain Development & Sound Books",
          subtitle: "Interactive talking flashcards & wooden sensory puzzles",
          btnText: "Explore Toys",
          link: "/category/learning-toys",
          img: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=600&q=80",
        },
        {
          badge: "Pure Cotton Care",
          title: "Organic Rompers & Kantha",
          subtitle: "Breathable GOTS cotton swaddles & handcrafted Nakshi Kantha",
          btnText: "Shop Clothing",
          link: "/category/baby-clothing",
          img: "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=600&q=80",
        },
      ],
    },
  },

  // ================= LANDING PAGE =================
  {
    type: "landing-hero",
    name: "Landing Product Hero",
    description: "Conversion-focused split hero with offer pricing, bullets, and instant order CTA",
    category: "Landing Page",
    defaultProps: {
      badge: "Limited Campaign Offer",
      heading: "Smart Bilingual Talking Flashcards",
      highlight: "224 Words",
      subtitle:
        "Help your child build vocabulary naturally in Bangla & English without screen time. Safe, durable, and USB rechargeable.",
      priceText: "৳950",
      comparePriceText: "৳1,450",
      saveBadge: "Save 34%",
      bullets: [
        "224 interactive illustrated sight-word cards",
        "Clear pronunciation audio • Zero screen glare",
        "Cash on Delivery across Bangladesh (৳70 Dhaka advance)",
      ],
      imageUrl: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1000&q=85",
      primaryCtaText: "Order Now (COD)",
      primaryCtaLink: "#cod-order",
      showWhatsApp: true,
    },
  },
  {
    type: "cod-order-form",
    name: "Instant COD Order Form",
    description: "Embedded landing page checkout form linked to a real catalog product",
    category: "Landing Page",
    defaultProps: {
      badge: "Cash on Delivery",
      heading: "Confirm Your Order in 30 Seconds",
      subtitle: "Pay only advance delivery fee to lock dispatch. Pay the product balance upon delivery.",
      productId: "",
      submitBtnText: "Confirm Order Now",
      showCouponField: true,
      urgencyNote: "Same-day dispatch for orders confirmed before 4:00 PM",
    },
  },
  {
    type: "feature-grid",
    name: "Feature & Benefit Grid",
    description: "3 or 4 column feature cards with icons for landing page highlights",
    category: "Landing Page",
    defaultProps: {
      eyebrow: "Why Parents Love It",
      heading: "Designed for Safe Everyday Growth",
      columns: 3,
      items: [
        {
          icon: "ShieldCheck",
          title: "Pediatric-Safe Materials",
          description: "Zero toxic dyes, BPA-free plastics, and smooth rounded edges tested for toddlers.",
        },
        {
          icon: "Sparkles",
          title: "Screen-Free Learning",
          description: "Encourages speech, memory, and sensory coordination without tablet distraction.",
        },
        {
          icon: "Truck",
          title: "Inspect Before Payment",
          description: "Verify seal and product condition in front of the rider on delivery.",
        },
      ],
    },
  },
  {
    type: "comparison",
    name: "Comparison Table",
    description: "Side-by-side comparison showing why your offer beats ordinary alternatives",
    category: "Landing Page",
    defaultProps: {
      eyebrow: "The RayyanCart Difference",
      heading: "How We Compare to Regular Market Alternatives",
      leftTitle: "RayyanCart Verified",
      rightTitle: "Unverified Sellers",
      rows: [
        { feature: "Material Safety", ours: "Certified BPA-free & GOTS grade", theirs: "Unverified mixed plastic/fabric" },
        { feature: "Pricing & Authenticity", ours: "Direct pricing • ৳70 COD verification", theirs: "Hidden markups or fake clones" },
        { feature: "Delivery & Tracking", ours: "24–48h Steadfast & Pathao SMS link", theirs: "No live tracking or late dispatch" },
        { feature: "Return & Exchange", ours: "7-day hassle-free replacement", theirs: "No return after payment" },
      ],
    },
  },
  {
    type: "stats-bar",
    name: "Stats & Social Proof",
    description: "Clean metric strip highlighting customer trust and delivery speed",
    category: "Landing Page",
    defaultProps: {
      items: [
        { value: "12,500+", label: "Orders Delivered", subtext: "Across 64 districts" },
        { value: "4.9 / 5", label: "Parent Rating", subtext: "Verified buyer reviews" },
        { value: "24–48h", label: "Dhaka Delivery", subtext: "Live SMS tracking" },
        { value: "7 Days", label: "Easy Exchange", subtext: "Zero-hassle support" },
      ],
    },
  },

  // ================= ELEMENTS =================
  {
    type: "heading",
    name: "Heading / Header",
    description: "Standalone section header with eyebrow, H1/H2/H3 level, and alignment",
    category: "Elements",
    defaultProps: {
      eyebrow: "Section Eyebrow",
      text: "Crafted for Peace of Mind",
      subtitle: "Add a short supporting line beneath your heading.",
      level: "h2",
      align: "left",
    },
  },
  {
    type: "text",
    name: "Text Paragraph",
    description: "Clean standalone text block with adjustable size and alignment",
    category: "Elements",
    defaultProps: {
      body: "Write clear, concise copy describing your product details, sizing notes, care instructions, or campaign terms.",
      size: "base",
      align: "left",
    },
  },
  {
    type: "image",
    name: "Image Block",
    description: "Standalone responsive image with Media Picker, aspect ratio, caption, and link",
    category: "Elements",
    defaultProps: {
      imageUrl: "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=1200&q=85",
      alt: "Showcase image",
      caption: "",
      aspectRatio: "16/9",
      maxWidth: "full",
      rounded: true,
      linkUrl: "",
    },
  },
  {
    type: "gallery",
    name: "Image Gallery Grid",
    description: "2, 3, or 4 column photo showcase with captions and Media Library picker",
    category: "Elements",
    defaultProps: {
      eyebrow: "Lookbook",
      heading: "Closer Look at Our Quality",
      columns: 3,
      images: [
        {
          url: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80",
          caption: "Montessori Wooden Toys",
        },
        {
          url: "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=800&q=80",
          caption: "Organic Cotton Swaddles",
        },
        {
          url: "/test_feeding.webp",
          caption: "Food-Grade Feeding Gear",
        },
      ],
    },
  },
  {
    type: "buttons",
    name: "Button / CTA Group",
    description: "Standalone primary & secondary action buttons with custom styles and links",
    category: "Elements",
    defaultProps: {
      align: "center",
      primaryText: "Shop Collection",
      primaryLink: "/#catalogue",
      primaryStyle: "gold",
      secondaryText: "Contact WhatsApp",
      secondaryLink: "/contact",
      secondaryStyle: "outline",
    },
  },
  {
    type: "offer-strip",
    name: "Coupon & Offer Strip",
    description: "Inline promotional ribbon with 1-click copyable discount code",
    category: "Elements",
    defaultProps: {
      badge: "Special Offer",
      message: "Use code at checkout for 10% off orders over ৳500",
      couponCode: "WELCOME10",
      ctaText: "Apply & Shop",
      ctaLink: "/#catalogue",
    },
  },
  {
    type: "spacer",
    name: "Spacer & Divider",
    description: "Add controlled vertical breathing room with an optional subtle hairline",
    category: "Elements",
    defaultProps: {
      height: 48,
      showLine: true,
    },
  },

  // ================= CONTENT & MEDIA =================
  {
    type: "rich-text",
    name: "Editorial Rich Text",
    description: "Structured story, announcement, or policy card with optional CTA",
    category: "Content & Media",
    defaultProps: {
      badge: "Our Philosophy",
      heading: "Crafted for Peace of Mind",
      body: "Every item in our collection is hand-selected for safety, durability, and everyday comfort.\n\nWe verify each order via a minimal advance delivery fee so genuine buyers enjoy honest direct pricing without inflated COD return markups.",
      align: "left",
      ctaText: "",
      ctaLink: "/#catalogue",
    },
  },
  {
    type: "image-text",
    name: "Image & Feature Split",
    description: "Side-by-side showcase with image, bullet points, and action button",
    category: "Content & Media",
    defaultProps: {
      imagePosition: "right",
      eyebrow: "Material Standard",
      heading: "Pure Organic Cotton & Food-Grade Silicone",
      body: "Designed specifically for sensitive newborn skin and early sensory exploration without harsh dyes or BPA.",
      bullets: [
        "100% BPA-free and phthalate-free certified materials",
        "Breathable GOTS-grade combed cotton fabrics",
        "Inspected before dispatch with 7-day replacement guarantee",
      ],
      imageUrl: "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=1000&q=85",
      ctaText: "Shop Baby Essentials",
      ctaLink: "/category/baby-clothing",
    },
  },
  {
    type: "video",
    name: "Featured Video Showcase",
    description: "Embed YouTube, Vimeo, or direct MP4 video with optional heading and caption",
    category: "Content & Media",
    defaultProps: {
      eyebrow: "Inside the Atelier",
      heading: "See Our Collection in Action",
      subtitle: "Watch how parents use our Montessori learning tools and feeding essentials every day.",
      videoUrl: "",
      posterUrl: "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1400&q=85",
      caption: "RayyanCart Quality & Packaging Preview",
    },
  },

  // ================= CONVERSION & LAYOUT =================
  {
    type: "testimonials",
    name: "Customer Testimonials",
    description: "Verified parent reviews and social proof cards",
    category: "Conversion & Layout",
    defaultProps: {
      eyebrow: "Parent Reviews",
      heading: "Trusted by Families Across Bangladesh",
      items: [
        {
          quote: "The organic cotton rompers and Nakshi Kantha arrived within 24 hours in Dhaka. So soft for my newborn.",
          author: "Nusrat Jahan",
          location: "Banani, Dhaka",
          rating: 5,
        },
        {
          quote: "Loved the anti-fraud ৳70 advance model—fast delivery and the talking flashcards keep my toddler engaged for hours.",
          author: "Tanvir Ahmed",
          location: "Uttara, Dhaka",
          rating: 5,
        },
        {
          quote: "Food-grade silicone feeding set quality is genuinely premium. Packaging was neat and rider waited for check.",
          author: "Farhana Karim",
          location: "Chattogram",
          rating: 5,
        },
      ],
    },
  },
  {
    type: "faq",
    name: "FAQ Accordion",
    description: "Interactive expandable questions & answers for shipping, sizing, and policies",
    category: "Conversion & Layout",
    defaultProps: {
      eyebrow: "Common Questions",
      heading: "Frequently Asked Questions",
      items: [
        {
          question: "Why do you require a ৳70 advance delivery charge?",
          answer:
            "The small advance delivery charge confirms genuine orders and prevents fake COD cancellations, allowing us to offer better direct pricing and priority dispatch.",
        },
        {
          question: "How fast is delivery inside and outside Dhaka?",
          answer:
            "Inside Dhaka orders arrive within 24–48 hours. Outside Dhaka deliveries take 48–72 hours via Steadfast and Pathao with SMS tracking.",
        },
        {
          question: "Can I exchange sizes or defective items?",
          answer:
            "Yes! We offer a 7-day hassle-free exchange and replacement guarantee for unused items in original packaging.",
        },
      ],
    },
  },
  {
    type: "countdown",
    name: "Flash Offer & Countdown",
    description: "Live countdown timer banner for seasonal sales or limited drops",
    category: "Conversion & Layout",
    defaultProps: {
      badge: "Limited Time Event",
      heading: "Baby Fest Seasonal Offer — Up to 35% Off",
      subtitle: "Order now to lock priority dispatch and complimentary gift wrapping on orders above ৳2,000.",
      targetDate: "2026-12-31T23:59:59",
      ctaText: "Shop Featured Deals",
      ctaLink: "/#catalogue",
    },
  },
  {
    type: "cta-banner",
    name: "Concierge & WhatsApp CTA",
    description: "Direct support & conversion banner with primary button and WhatsApp concierge",
    category: "Conversion & Layout",
    defaultProps: {
      badge: "Personal Shopping Help",
      heading: "Need Size Advice or Custom Gift Bundles?",
      subtitle: "Chat directly with our Dhaka care team on WhatsApp for instant product recommendations.",
      primaryText: "Browse All Products",
      primaryLink: "/#catalogue",
      showWhatsApp: true,
      whatsappText: "Chat on WhatsApp",
    },
  },
];

export function createBlockInstance(type: PageBlockType, customProps?: Record<string, any>): PageBlock {
  const def = BLOCK_CATALOG.find((b) => b.type === type);
  const clonedDefaults = def ? JSON.parse(JSON.stringify(def.defaultProps)) : {};
  return {
    id: `blk-${type}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    label: def?.name || type,
    visible: true,
    style: {
      background: "default",
      paddingY: "md",
    },
    props: {
      ...clonedDefaults,
      ...(customProps || {}),
    },
  };
}

export function buildLandingFunnelBlocks(product?: any): PageBlock[] {
  let prodImage = "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1000&q=85";
  if (product?.images) {
    try {
      const parsed = typeof product.images === "string" ? JSON.parse(product.images) : product.images;
      if (Array.isArray(parsed) && parsed[0]) prodImage = parsed[0];
    } catch {}
  }

  const discountPct =
    product?.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  return [
    createBlockInstance("offer-strip"),
    createBlockInstance("landing-hero", product ? {
      badge: "Verified Bestseller",
      heading: product.name,
      highlight: discountPct > 0 ? `${discountPct}% Off` : "In Stock",
      subtitle: product.description || "Safe, inspected essential delivered to your doorstep across Bangladesh.",
      priceText: `৳${product.price}`,
      comparePriceText: product.compareAtPrice ? `৳${product.compareAtPrice}` : "",
      saveBadge: discountPct > 0 ? `Save ${discountPct}%` : "Cash on Delivery",
      imageUrl: prodImage,
      primaryCtaText: "Order Now (COD)",
      primaryCtaLink: "#cod-order",
    } : undefined),
    createBlockInstance("stats-bar"),
    createBlockInstance("feature-grid"),
    createBlockInstance("comparison"),
    createBlockInstance("testimonials"),
    createBlockInstance("cod-order-form", product ? {
      productId: product.id,
      heading: `Order ${product.name}`,
    } : undefined),
    createBlockInstance("faq"),
  ];
}

function slideToBuilderSlide(s: CampaignSlideConfig) {
  return {
    id: s.id,
    badge: s.badge || "",
    pillTitle: s.pillTitle || "",
    mainTitle: s.mainTitle || "",
    titleItalic: s.titleItalic || "",
    titleNumber: s.titleNumber || "",
    taglineDesc: s.taglineDesc || "",
    shippingOffer: s.shippingOffer || "",
    ctaText: s.ctaText || "Explore Collection",
    ctaLink: s.ctaLink || "#catalogue",
    secondaryCtaText: "Browse Categories",
    secondaryCtaLink: "#categories",
    prizeImg: s.prizeImg || "",
    prizeLabel: s.prizeLabel || "",
  };
}

export function buildDefaultHomeDocument(themeConfig: StorefrontThemeConfig): PageDocument {
  const blocks: PageBlock[] = [];
  const sections =
    themeConfig.layoutSections && themeConfig.layoutSections.length > 0
      ? themeConfig.layoutSections
      : [
          { id: "hero", title: "Hero Campaign Banner", description: "", enabled: true },
          { id: "categories", title: "Featured Categories", description: "", enabled: true },
          { id: "catalog", title: "Product Catalog", description: "", enabled: true },
          { id: "trust", title: "Trust & Safety Badges", description: "", enabled: true },
        ];

  for (const sec of sections) {
    if (sec.id === "hero") {
      blocks.push({
        id: "home-hero",
        type: "hero",
        label: "Hero Banner Slider",
        visible: sec.enabled !== false,
        style: { background: "default", paddingY: "none" },
        props: {
          heightMode: "fullscreen",
          autoplay: themeConfig.hero?.autoplay ?? true,
          autoplayIntervalSec: themeConfig.hero?.autoplayIntervalSec || 6,
          overlayOpacity: 78,
          slides: (themeConfig.hero?.slides || []).map(slideToBuilderSlide),
          statsCount: themeConfig.hero?.statsCount || "25K+",
          statsLabel: themeConfig.hero?.statsLabel || "",
          statsRatingText: themeConfig.hero?.statsRatingText || "",
          statsLink: themeConfig.hero?.statsLink || "#catalogue",
          quickLinks: themeConfig.hero?.quickLinks || [],
          bentoCards: themeConfig.hero?.bentoCards || [],
        },
      });
    } else if (sec.id === "categories") {
      blocks.push({
        id: "home-categories",
        type: "categories",
        label: "Category Showcase",
        visible: sec.enabled !== false,
        style: { background: "default", paddingY: "md" },
        props: {
          eyebrow: "Curated Departments",
          eyebrowBn: "কালেকশনসমূহ",
          title: "Shop by Category",
          titleBn: "ক্যাটাগরি অনুযায়ী কেনাকাটা করুন",
          subtitle: "Thoughtfully organized essentials for every stage of early childhood.",
          subtitleBn: "শিশুদের প্রতিটি বয়সের প্রয়োজন অনুযায়ী সাজানো কালেকশন",
          columns: 5,
          showCounts: true,
          showViewAll: true,
        },
      });
    } else if (sec.id === "catalog") {
      blocks.push({
        id: "home-catalog",
        type: "catalog",
        label: "Product Catalog Grid",
        visible: sec.enabled !== false,
        style: { background: "default", paddingY: "md" },
        props: {
          eyebrow: "The Collection",
          eyebrowBn: "সম্পূর্ণ ক্যাটালগ",
          title: "Curated Collections",
          titleBn: themeConfig.productCatalog?.sectionTitle || "সিগনেচার কালেকশন",
          subtitle: "Select a category to browse our verified catalog.",
          subtitleBn:
            themeConfig.productCatalog?.sectionSubtitle ||
            "পছন্দের ক্যাটাগরি সিলেক্ট করে পণ্য ব্রাউজ করুন",
          defaultCategory: "all",
          featuredOnly: false,
          columns: 4,
          initialVisible: 16,
          showSearch: true,
          showSort: true,
          showCategoryTabs: true,
          showStockFilter: true,
          showDiscountBadge: themeConfig.productCatalog?.showDiscountBadge ?? true,
          showStockBadge: themeConfig.productCatalog?.showStockBadge ?? true,
        },
      });
    } else if (sec.id === "trust") {
      blocks.push({
        id: "home-trust",
        type: "trust",
        label: "Trust & Guarantees",
        visible: sec.enabled !== false && themeConfig.trustBar?.enabled !== false,
        style: { background: "default", paddingY: "md" },
        props: {
          columns: 4,
          pillars: themeConfig.trustBar?.pillars || [],
        },
      });
    } else if (sec.id === "promo") {
      const promoCards = [themeConfig.promoCards?.card1, themeConfig.promoCards?.card2].filter(Boolean);
      blocks.push({
        id: "home-promo",
        type: "promo",
        label: "Promotional Split Cards",
        visible: sec.enabled !== false && Boolean(themeConfig.promoCards?.enabled),
        style: { background: "default", paddingY: "md" },
        props: {
          cards: promoCards,
        },
      });
    }
  }

  if (!blocks.some((b) => b.type === "categories")) {
    blocks.splice(1, 0, createBlockInstance("categories"));
  }
  if (!blocks.some((b) => b.type === "catalog")) {
    blocks.push(createBlockInstance("catalog"));
  }

  return {
    __builderVersion: 2,
    slug: "home",
    title: "Homepage",
    metaTitle: "",
    metaDesc: "",
    status: "PUBLISHED",
    blocks,
  };
}

export function buildCmsDefaultDocument(
  slug: string,
  bootstrap: PublicStorefrontBootstrap
): PageDocument | null {
  const def = getDefaultCmsDocument(slug, bootstrap);
  if (!def) return null;

  const blocks: PageBlock[] = [
    {
      id: `${slug}-hero-header`,
      type: "rich-text",
      label: "Page Header",
      visible: true,
      style: { background: "purple-surface", paddingY: "md" },
      props: {
        badge: def.badge,
        heading: def.title,
        body: def.subtitle,
        align: "left",
        ctaText: "",
        ctaLink: "/",
      },
    },
    ...def.sections.map((sec, idx) => ({
      id: `${slug}-sec-${idx}`,
      type: "rich-text" as const,
      label: sec.heading,
      visible: true,
      style: { background: "default" as const, paddingY: "sm" as const },
      props: {
        badge: "",
        heading: sec.heading,
        body: sec.body,
        align: "left",
        ctaText: "",
        ctaLink: "/",
      },
    })),
    createBlockInstance("cta-banner"),
  ];

  return {
    __builderVersion: 2,
    slug,
    title: def.title,
    metaTitle: def.title,
    metaDesc: def.subtitle,
    status: "PUBLISHED",
    blocks,
  };
}

export function parsePageDocument(raw?: string | null): PageDocument | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && parsed.__builderVersion === 2 && Array.isArray(parsed.blocks)) {
      return parsed as PageDocument;
    }
  } catch {}
  return null;
}

export interface PageBuilderTemplate {
  id: string;
  name: string;
  description: string;
  createBlocks: (themeConfig: StorefrontThemeConfig, product?: any) => PageBlock[];
}

export const PAGE_TEMPLATES: PageBuilderTemplate[] = [
  {
    id: "single-product-landing",
    name: "Single-Product COD Landing Funnel",
    description:
      "Offer strip, conversion hero, social proof stats, feature grid, comparison table, reviews, instant COD order form, and FAQ",
    createBlocks: (_themeConfig, product) => buildLandingFunnelBlocks(product),
  },
  {
    id: "boutique-home",
    name: "Baby Boutique Storefront",
    description: "Full-screen hero, category showcase, product grid, trust bar, and testimonials",
    createBlocks: (themeConfig) => [
      ...buildDefaultHomeDocument(themeConfig).blocks,
      createBlockInstance("testimonials"),
      createBlockInstance("cta-banner"),
    ],
  },
  {
    id: "campaign-landing",
    name: "Flash Sale Campaign Landing",
    description: "Countdown offer banner, hero showcase, promo split cards, featured products, and FAQs",
    createBlocks: () => [
      createBlockInstance("countdown"),
      createBlockInstance("hero", { heightMode: "compact" }),
      createBlockInstance("promo"),
      createBlockInstance("catalog", { featuredOnly: true, initialVisible: 8 }),
      createBlockInstance("faq"),
    ],
  },
  {
    id: "brand-story",
    name: "Editorial Brand Story",
    description: "Compact hero, editorial narrative, feature split, photo gallery, video preview, and concierge CTA",
    createBlocks: () => [
      createBlockInstance("hero", { heightMode: "compact" }),
      createBlockInstance("rich-text"),
      createBlockInstance("image-text"),
      createBlockInstance("gallery"),
      createBlockInstance("video"),
      createBlockInstance("cta-banner"),
    ],
  },
  {
    id: "customer-guide",
    name: "Policy & Customer Guide",
    description: "Header story, trust guarantees, interactive FAQ accordion, and WhatsApp support",
    createBlocks: () => [
      createBlockInstance("heading"),
      createBlockInstance("text"),
      createBlockInstance("trust"),
      createBlockInstance("faq"),
      createBlockInstance("cta-banner"),
    ],
  },
];
