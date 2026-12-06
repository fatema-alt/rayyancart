"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, PhoneCall, Mail, Clock, MessageCircle } from "lucide-react";
import RayyanLogo from "@/components/RayyanLogo";
import { siteConfig } from "@/config/siteConfig";
import { useTranslation } from "@/lib/i18n";
import { useStoreConfig } from "@/context/StoreConfigContext";
import { DEFAULT_CATEGORIES } from "@/lib/categoriesStore";

const VALID_INTERNAL_EXACT = new Set([
  "/",
  "/about",
  "/account",
  "/category",
  "/checkout",
  "/contact",
  "/policy/shipping",
  "/policy/returns",
  "/policy/privacy",
  "/policy/terms",
  "/policy/fraud-prevention",
]);

const VALID_INTERNAL_PREFIXES = [
  "/#",
  "/category/",
  "/product/",
  "/pages/",
];

function isValidLink(href?: string | null): boolean {
  if (!href) return false;
  const trimmed = href.trim();
  if (!trimmed || trimmed === "#" || trimmed.startsWith("javascript:")) return false;
  if (trimmed.startsWith("/")) {
    const pathOnly = trimmed.split("?")[0];
    if (VALID_INTERNAL_EXACT.has(pathOnly)) return true;
    return VALID_INTERNAL_PREFIXES.some((prefix) => trimmed.startsWith(prefix));
  }
  return trimmed.startsWith("https://") || trimmed.startsWith("mailto:") || trimmed.startsWith("tel:");
}

export default function Footer() {
  const pathname = usePathname();
  const { isBD } = useTranslation();
  const { config } = useStoreConfig();

  if (pathname && pathname.startsWith("/admin")) {
    return null;
  }

  const categories = config?.categories?.length ? config.categories : DEFAULT_CATEGORIES;
  const brandName = config?.brand?.name || siteConfig.brand.name;
  const brandDescription =
    config?.themeConfig?.footer?.aboutText ||
    config?.brand?.description ||
    siteConfig.brand.description;
  const copyrightText =
    config?.themeConfig?.footer?.copyrightText ||
    `© ${new Date().getFullYear()} ${brandName}. All rights reserved.`;

  const advanceDhaka = config?.pricing?.advanceDhaka || siteConfig.delivery.advanceChargeInside;
  const advanceOutside = config?.pricing?.advanceOutside || siteConfig.delivery.advanceChargeOutside;
  const hotline = config?.contact?.hotline || siteConfig.contact.hotline;
  const hotlineRaw = hotline.replace(/[^+\d]/g, "") || siteConfig.contact.hotlineRaw;
  const whatsappClean = (config?.contact?.whatsapp || siteConfig.contact.whatsapp).replace(/\D/g, "");
  const email = config?.contact?.email || siteConfig.contact.email;
  const address = config?.contact?.address || siteConfig.contact.address;
  const hours = config?.contact?.hours || siteConfig.contact.hours;
  const paymentMethods = config?.paymentMethods;

  const col2Items = (config?.navigation || []).filter(
    (n) => n.location === "FOOTER_COL_2" && isValidLink(n.href)
  );
  const col3Items = (config?.navigation || []).filter(
    (n) => n.location === "FOOTER_COL_3" && isValidLink(n.href)
  );

  return (
    <footer className="bg-white dark:bg-[#0A080D] border-t border-stone-200 dark:border-white/10 mt-20 text-stone-600 dark:text-stone-400 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand & Direct Contact Info */}
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="inline-block">
              <RayyanLogo variant="dark" size="md" showTagline={true} className="hidden dark:flex" />
              <RayyanLogo variant="light" size="md" showTagline={true} className="flex dark:hidden" />
            </Link>

            <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed max-w-sm">
              {brandDescription}
            </p>

            <div className="space-y-2.5 pt-1 text-xs">
              <a
                href={`tel:${hotlineRaw}`}
                className="flex items-center gap-2.5 text-stone-700 dark:text-stone-300 hover:text-amber-700 dark:hover:text-[#E5A93C] transition-colors w-fit"
              >
                <PhoneCall className="w-4 h-4 text-stone-400 dark:text-stone-500 shrink-0" strokeWidth={1.5} />
                <span className="tabular-nums">{hotline}</span>
              </a>

              <a
                href={`https://wa.me/${whatsappClean}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-stone-700 dark:text-stone-300 hover:text-amber-700 dark:hover:text-[#E5A93C] transition-colors w-fit"
              >
                <MessageCircle className="w-4 h-4 text-stone-400 dark:text-stone-500 shrink-0" strokeWidth={1.5} />
                <span>{isBD ? "হোয়াটসঅ্যাপ সাপোর্ট" : "WhatsApp Support"}</span>
              </a>

              <a
                href={`mailto:${email}`}
                className="flex items-center gap-2.5 text-stone-700 dark:text-stone-300 hover:text-amber-700 dark:hover:text-[#E5A93C] transition-colors w-fit"
              >
                <Mail className="w-4 h-4 text-stone-400 dark:text-stone-500 shrink-0" strokeWidth={1.5} />
                <span>{email}</span>
              </a>

              <div className="flex items-start gap-2.5 text-stone-500 dark:text-stone-400">
                <MapPin className="w-4 h-4 text-stone-400 dark:text-stone-500 shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>{address}</span>
              </div>

              <div className="flex items-start gap-2.5 text-stone-500 dark:text-stone-400">
                <Clock className="w-4 h-4 text-stone-400 dark:text-stone-500 shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>{hours}</span>
              </div>
            </div>
          </div>

          {/* Column 2: Collections */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-sm font-medium text-stone-900 dark:text-stone-100">
              {isBD ? "কালেকশন ও ক্যাটাগরি" : "Collections"}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/category"
                  className="hover:text-stone-950 dark:hover:text-[#E5A93C] transition-colors"
                >
                  {isBD ? "সব ক্যাটাগরি" : "All Categories"}
                </Link>
              </li>
              <li>
                <Link
                  href="/#catalogue"
                  className="hover:text-stone-950 dark:hover:text-[#E5A93C] transition-colors"
                >
                  {isBD ? "সব পণ্য দেখুন" : "Shop All Products"}
                </Link>
              </li>
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="hover:text-stone-950 dark:hover:text-[#E5A93C] transition-colors"
                  >
                    {isBD && cat.nameBn ? cat.nameBn : cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Customer Service */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-sm font-medium text-stone-900 dark:text-stone-100">
              {isBD ? "কাস্টমার সার্ভিস" : "Customer Service"}
            </h4>
            <ul className="space-y-2.5 text-sm">
              {col2Items.length > 0 ? (
                col2Items.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      target={item.openInNewTab ? "_blank" : undefined}
                      rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                      className="hover:text-stone-950 dark:hover:text-[#E5A93C] transition-colors"
                    >
                      {isBD && item.labelBn ? item.labelBn : item.label}
                    </Link>
                  </li>
                ))
              ) : (
                <>
                  <li>
                    <Link
                      href="/account"
                      className="hover:text-stone-950 dark:hover:text-[#E5A93C] transition-colors"
                    >
                      {isBD ? "অর্ডার ট্র্যাক করুন" : "Track Your Order"}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/policy/shipping"
                      className="hover:text-stone-950 dark:hover:text-[#E5A93C] transition-colors"
                    >
                      {isBD ? "ডেলিভারি ও শিপিং পলিসি" : "Shipping & Advance Delivery"}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/policy/returns"
                      className="hover:text-stone-950 dark:hover:text-[#E5A93C] transition-colors"
                    >
                      {isBD ? "৭ দিনের রিটার্ন ও এক্সচেঞ্জ" : "7-Day Returns & Exchange"}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/policy/fraud-prevention"
                      className="hover:text-stone-950 dark:hover:text-[#E5A93C] transition-colors"
                    >
                      {isBD ? "অ্যান্টি-ফ্রড গ্যারান্টি" : "Anti-Fraud Guarantee"}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/contact"
                      className="hover:text-stone-950 dark:hover:text-[#E5A93C] transition-colors"
                    >
                      {isBD ? "সাপোর্ট ও যোগাযোগ" : "Contact Support"}
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Column 4: Company, Policies & Payment */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-sm font-medium text-stone-900 dark:text-stone-100">
              {isBD ? "তথ্য ও নীতিমালা" : "Information"}
            </h4>
            <ul className="space-y-2.5 text-sm">
              {col3Items.length > 0 ? (
                col3Items.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      target={item.openInNewTab ? "_blank" : undefined}
                      rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                      className="hover:text-stone-950 dark:hover:text-[#E5A93C] transition-colors"
                    >
                      {isBD && item.labelBn ? item.labelBn : item.label}
                    </Link>
                  </li>
                ))
              ) : (
                <>
                  <li>
                    <Link
                      href="/about"
                      className="hover:text-stone-950 dark:hover:text-[#E5A93C] transition-colors"
                    >
                      {isBD ? `${brandName} সম্পর্কে` : `About ${brandName}`}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/checkout"
                      className="hover:text-stone-950 dark:hover:text-[#E5A93C] transition-colors"
                    >
                      {isBD ? "চেকআউট" : "Checkout"}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/policy/privacy"
                      className="hover:text-stone-950 dark:hover:text-[#E5A93C] transition-colors"
                    >
                      {isBD ? "প্রাইভেসি পলিসি" : "Privacy Policy"}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/policy/terms"
                      className="hover:text-stone-950 dark:hover:text-[#E5A93C] transition-colors"
                    >
                      {isBD ? "শর্তাবলি" : "Terms of Service"}
                    </Link>
                  </li>
                </>
              )}
            </ul>

            {/* Payment Methods Summary */}
            <div className="pt-3 space-y-2">
              <p className="text-xs font-medium text-stone-800 dark:text-stone-200">
                {isBD ? "পেমেন্ট মাধ্যম" : "Payment Options"}
              </p>
              <div className="flex flex-wrap gap-1.5 text-[11px] font-medium">
                <span className="px-2 py-1 rounded-md bg-stone-100 dark:bg-white/5 border border-stone-200 dark:border-white/10 text-stone-700 dark:text-stone-300">
                  Cash on Delivery
                </span>
                {(paymentMethods?.enableBkash ?? true) && (
                  <span className="px-2 py-1 rounded-md bg-stone-100 dark:bg-white/5 border border-stone-200 dark:border-white/10 text-stone-700 dark:text-stone-300">
                    bKash
                  </span>
                )}
                {(paymentMethods?.enableNagad ?? true) && (
                  <span className="px-2 py-1 rounded-md bg-stone-100 dark:bg-white/5 border border-stone-200 dark:border-white/10 text-stone-700 dark:text-stone-300">
                    Nagad
                  </span>
                )}
                {(paymentMethods?.enableSslcommerz ?? true) && (
                  <span className="px-2 py-1 rounded-md bg-stone-100 dark:bg-white/5 border border-stone-200 dark:border-white/10 text-stone-700 dark:text-stone-300">
                    SSLCommerz
                  </span>
                )}
                {(paymentMethods?.enableStripe ?? true) && (
                  <span className="px-2 py-1 rounded-md bg-stone-100 dark:bg-white/5 border border-stone-200 dark:border-white/10 text-stone-700 dark:text-stone-300">
                    Cards / Stripe
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Delivery Bar */}
      <div className="border-t border-stone-200 dark:border-white/10 py-5 bg-[#FAF8F5] dark:bg-[#070609]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500 dark:text-stone-400">
          <p>{copyrightText}</p>
          <p className="tabular-nums">
            {isBD
              ? `ডেলিভারি: ঢাকা ৳${advanceDhaka} • ঢাকার বাইরে ৳${advanceOutside} • Steadfast ও Pathao`
              : `Delivery: Inside Dhaka ৳${advanceDhaka} • Outside Dhaka ৳${advanceOutside} • Steadfast & Pathao`}
          </p>
        </div>
      </div>
    </footer>
  );
}
