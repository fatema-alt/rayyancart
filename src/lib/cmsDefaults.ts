import type { PublicStorefrontBootstrap } from "@/lib/settingsStore";

export interface CmsSectionBlock {
  heading: string;
  body: string;
}

export interface DefaultCmsDocument {
  slug: string;
  badge: string;
  title: string;
  subtitle: string;
  sections: CmsSectionBlock[];
}

export function getDefaultCmsDocument(
  slug: string,
  bootstrap: PublicStorefrontBootstrap
): DefaultCmsDocument | null {
  const brand = bootstrap.brand.name;
  const insideFee = bootstrap.pricing.advanceDhaka;
  const outsideFee = bootstrap.pricing.advanceOutside;
  const whatsapp = bootstrap.contact.hotline;
  const symbol = "৳";

  const docs: Record<string, DefaultCmsDocument> = {
    about: {
      slug: "about",
      badge: "Verified Quality & Safe Essentials",
      title: `About ${brand}`,
      subtitle: bootstrap.brand.description,
      sections: [
        {
          heading: "1. Certified Quality First",
          body: `${brand} curates safe, inspected, and authentic everyday essentials — from BPA-free feeding gear and Montessori learning toys to soft organic fabrics and family care items.`,
        },
        {
          heading: "2. Anti-Fraud Zero Return Risk Model",
          body: `By verifying orders with only the actual delivery fee (${symbol}${insideFee} inside Dhaka / ${symbol}${outsideFee} outside Dhaka), we prevent fake COD orders and pass honest direct pricing on to genuine customers.`,
        },
        {
          heading: "3. Express Nationwide & Worldwide Shipping",
          body: `Every order is dispatched with live courier tracking, responsive WhatsApp care (${whatsapp}), and a 7-day hassle-free exchange guarantee.`,
        },
      ],
    },
    shipping: {
      slug: "shipping",
      badge: "Anti-Fraud Guarantee Policy",
      title: "Advance Delivery & Shipping Policy",
      subtitle: `Transparent courier charges: ${symbol}${insideFee} Inside Dhaka • ${symbol}${outsideFee} Outside Dhaka.`,
      sections: [
        {
          heading: "1. Why We Require an Advance Delivery Fee",
          body: `Paying only the advance delivery charge (${symbol}${insideFee} inside Dhaka / ${symbol}${outsideFee} outside Dhaka) locks in your parcel immediately and prevents fake order cancellations. The remaining product balance is payable in Cash on Delivery.`,
        },
        {
          heading: "2. Courier Partners & Live Tracking",
          body: "Orders are dispatched via Steadfast, Pathao, or international express couriers. Tracking numbers are sent automatically and accessible in your customer account.",
        },
        {
          heading: "3. Inspection upon Delivery",
          body: `You may inspect the outer seal in front of the delivery rider before paying the remaining cash balance. Contact ${whatsapp} immediately if any item is damaged or incorrect.`,
        },
      ],
    },
    returns: {
      slug: "returns",
      badge: "7-Day Replacement Guarantee",
      title: "Exchange & Return Policy",
      subtitle: "Hassle-free 7-day replacement, size exchange, and defect protection.",
      sections: [
        {
          heading: "1. 7-Day Size & Variant Exchange",
          body: "If your ordered item does not fit as expected or you prefer another variant, we offer replacement within 7 days of delivery.",
        },
        {
          heading: "2. Eligibility Conditions",
          body: "Items must be unused, unwashed, undamaged, and in original packaging with the order number.",
        },
        {
          heading: "3. Defective or Wrong Items",
          body: `If you receive a defective or wrong item, ${brand} covers 100% of return and replacement shipping costs. Reach out on WhatsApp (${whatsapp}) with your Order Number and a photo.`,
        },
      ],
    },
    privacy: {
      slug: "privacy",
      badge: "Customer Data Protection",
      title: "Privacy Policy",
      subtitle: `How ${brand} protects your phone number, address, and order records.`,
      sections: [
        {
          heading: "1. Information We Collect",
          body: "We collect your name, phone number, email (optional), delivery address, and order items solely to fulfill orders and provide parcel tracking.",
        },
        {
          heading: "2. How We Use Your Data",
          body: "Your contact details are shared only with our integrated courier partners for delivery and for transactional order updates.",
        },
        {
          heading: "3. No Selling or Renting of Personal Data",
          body: `${brand} never sells or rents customer data to third-party brokers. All authentication and checkout sessions are protected over encrypted TLS.`,
        },
      ],
    },
    terms: {
      slug: "terms",
      badge: "Customer Service Agreement",
      title: "Terms of Service",
      subtitle: `Terms governing orders and usage of ${brand}.`,
      sections: [
        {
          heading: "1. Order Confirmation",
          body: `Placing an order indicates intent to purchase. Orders with advance delivery (${symbol}${insideFee} / ${symbol}${outsideFee}) are prioritized for immediate dispatch.`,
        },
        {
          heading: "2. Pricing & Multi-Currency",
          body: "Base pricing is in BDT with live international currency conversion displayed for convenience.",
        },
        {
          heading: "3. Cash Collection & Refusals",
          body: "Customers agree to receive dispatched parcels and pay any remaining COD balance. Repeated unexcused refusals may limit future COD eligibility.",
        },
      ],
    },
    "fraud-prevention": {
      slug: "fraud-prevention",
      badge: "Zero-Return Framework",
      title: `Why ${brand} is Fake-Order Proof`,
      subtitle: "How advance delivery verification keeps prices honest for genuine buyers.",
      sections: [
        {
          heading: "1. Eliminating Dead Freight Costs",
          body: "Zero-advance COD leads to 20–30% fake or unreachable orders, forcing stores to inflate prices. Advance delivery confirmation reduces returns below 1%.",
        },
        {
          heading: "2. Transparent Direct Pricing",
          body: `You pay only ${symbol}${insideFee} (Inside Dhaka) or ${symbol}${outsideFee} (Outside Dhaka) upfront, and pay the product balance safely upon delivery.`,
        },
        {
          heading: "3. Priority Courier Routing",
          body: "Verified advance consignments receive priority dispatch and faster doorstep delivery.",
        },
      ],
    },
  };

  return docs[slug] || null;
}
