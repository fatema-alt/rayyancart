"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck, Truck, RefreshCw, PhoneCall, ExternalLink } from "lucide-react";
import RayyanLogo from "@/components/RayyanLogo";
import { siteConfig } from "@/config/siteConfig";
import { useTranslation } from "@/lib/i18n";
import { useStoreConfig } from "@/context/StoreConfigContext";
import { DEFAULT_CATEGORIES } from "@/lib/categoriesStore";

export default function Footer() {
  const pathname = usePathname();
  const { t, isBD } = useTranslation();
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
    `© ${new Date().getFullYear()} ${brandName} Inc. All rights reserved.`;
  const advanceDhaka = config?.pricing?.advanceDhaka || siteConfig.delivery.advanceChargeInside;
  const paymentMethods = config?.paymentMethods;

  const col2Items = (config?.navigation || []).filter((n) => n.location === "FOOTER_COL_2");
  const col3Items = (config?.navigation || []).filter((n) => n.location === "FOOTER_COL_3");

  return (
    <footer className="bg-[#0C0214] border-t border-purple-900/60 mt-20 text-slate-300">
      {/* Upper Feature Highlights */}
      <div className="bg-[#120220] text-white py-12 border-b border-purple-900/40">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center md:text-left">
            <div className="flex flex-col items-center md:items-start space-y-2">
              <div className="w-11 h-11 rounded-xl bg-purple-500/15 border border-purple-400/30 text-amber-300 flex items-center justify-center mb-1">
                <ShieldCheck className="w-5 h-5 text-amber-300" />
              </div>
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-white">
                {isBD ? "অ্যান্টি-ফ্রড গ্যারান্টি" : "Anti-Fraud Guarantee"}
              </h4>
              <p className="text-xs text-purple-200/80 leading-relaxed">
                {isBD
                  ? `মাত্র ৳${advanceDhaka} অগ্রিম ডেলিভারি চার্জে অর্ডার নিশ্চিত করুন।`
                  : `Pay only ৳${advanceDhaka} advance delivery fee to secure order. Rest in Cash!`}
              </p>
            </div>

            <div className="flex flex-col items-center md:items-start space-y-2">
              <div className="w-11 h-11 rounded-xl bg-purple-500/15 border border-purple-400/30 text-amber-300 flex items-center justify-center mb-1">
                <Truck className="w-5 h-5 text-amber-300" />
              </div>
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-white">
                {isBD ? "দ্রুত কুরিয়ার ও ট্র্যাকিং" : "Steadfast & Pathao Synced"}
              </h4>
              <p className="text-xs text-purple-200/80 leading-relaxed">
                {isBD
                  ? "তাৎক্ষণিক SMS ট্র্যাকিং ও ২৪-৪৮ ঘণ্টায় দ্রুত পার্সেল ডেলিভারি।"
                  : "Instant SMS tracking & rapid 24-48h parcel dispatch."}
              </p>
            </div>

            <div className="flex flex-col items-center md:items-start space-y-2">
              <div className="w-11 h-11 rounded-xl bg-purple-500/15 border border-purple-400/30 text-amber-300 flex items-center justify-center mb-1">
                <RefreshCw className="w-5 h-5 text-amber-300" />
              </div>
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-white">
                {isBD ? "৭ দিনের সহজ এক্সচেঞ্জ" : "7-Day Hassle-Free Exchange"}
              </h4>
              <p className="text-xs text-purple-200/80 leading-relaxed">
                {t.footer.exchange}
              </p>
            </div>

            <div className="flex flex-col items-center md:items-start space-y-2">
              <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-300 flex items-center justify-center mb-1">
                <PhoneCall className="w-5 h-5 text-amber-300" />
              </div>
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-white">
                {isBD ? "ডেডিকেটেড হোয়াটসঅ্যাপ সাপোর্ট" : "Dedicated WhatsApp Care"}
              </h4>
              <p className="text-xs text-purple-200/80 leading-relaxed">
                {t.footer.whatsappCare}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-5 gap-10 text-xs">
        <div className="md:col-span-2 space-y-4">
          <Link href="/" className="inline-block">
            <RayyanLogo variant="dark" size="md" showTagline={true} />
          </Link>
          <p className="text-purple-300/80 leading-relaxed max-w-sm">
            {brandDescription}
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-2 text-[11px] font-bold">
            {(paymentMethods?.enableBkash ?? true) && (
              <span className="px-2.5 py-1 rounded-md bg-purple-950/80 border border-purple-700/40 text-purple-200">bKash</span>
            )}
            {(paymentMethods?.enableNagad ?? true) && (
              <span className="px-2.5 py-1 rounded-md bg-purple-950/80 border border-purple-700/40 text-purple-200">Nagad</span>
            )}
            {(paymentMethods?.enableStripe ?? true) && (
              <span className="px-2.5 py-1 rounded-md bg-purple-950/80 border border-purple-700/40 text-purple-200">Stripe</span>
            )}
            {(paymentMethods?.enableSslcommerz ?? true) && (
              <span className="px-2.5 py-1 rounded-md bg-purple-950/80 border border-purple-700/40 text-purple-200">SSLCommerz</span>
            )}
            <span className="px-2.5 py-1 rounded-md bg-amber-400/15 text-amber-300 border border-amber-400/30">COD Available</span>
          </div>
        </div>

        {/* Dynamic Categories Column */}
        <div>
          <h4 className="font-bold uppercase tracking-wider text-white mb-3">
            {isBD ? "কালেকশন ও ক্যাটাগরি" : "Collections"}
          </h4>
          <ul className="space-y-2.5 text-purple-300">
            {categories.slice(0, 6).map((cat) => (
              <li key={cat.slug}>
                <Link href={`/category/${cat.slug}`} className="hover:text-amber-400 transition">
                  {isBD && cat.nameBn ? cat.nameBn : cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Customer Care Column */}
        <div>
          <h4 className="font-bold uppercase tracking-wider text-white mb-3">
            {isBD ? "কাস্টমার কেয়ার" : "Customer Care"}
          </h4>
          <ul className="space-y-2.5 text-purple-300">
            {col2Items.length > 0 ? (
              col2Items.map((item) => (
                <li key={item.id}>
                  <Link href={item.href} className="hover:text-amber-400 transition">
                    {isBD && item.labelBn ? item.labelBn : item.label}
                  </Link>
                </li>
              ))
            ) : (
              <>
                <li>
                  <Link href="/policy/shipping" className="hover:text-amber-400 transition">
                    Advance Delivery Policy
                  </Link>
                </li>
                <li>
                  <Link href="/account" className="hover:text-amber-400 transition">
                    Courier & Order Tracking
                  </Link>
                </li>
                <li>
                  <Link href="/policy/privacy" className="hover:text-amber-400 transition">
                    Privacy & Data Security
                  </Link>
                </li>
                <li>
                  <Link href="/policy/returns" className="hover:text-amber-400 transition">
                    7-Day Return & Exchange
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>

        {/* Company & Support Column */}
        <div>
          <h4 className="font-bold uppercase tracking-wider text-white mb-3">
            {isBD ? "কোম্পানি ও সাপোর্ট" : "Company & Support"}
          </h4>
          <ul className="space-y-2.5 text-purple-300">
            {col3Items.length > 0 ? (
              col3Items.map((item) => (
                <li key={item.id}>
                  <Link href={item.href} className="hover:text-amber-400 transition">
                    {isBD && item.labelBn ? item.labelBn : item.label}
                  </Link>
                </li>
              ))
            ) : (
              <>
                <li>
                  <Link href="/about" className="hover:text-amber-400 transition">
                    About {brandName}
                  </Link>
                </li>
                <li>
                  <Link href="/policy/fraud-prevention" className="hover:text-amber-400 transition">
                    Zero Return Anti-Fraud
                  </Link>
                </li>
                <li>
                  <Link href="/policy/terms" className="hover:text-amber-400 transition">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-amber-400 transition">
                    Contact & WhatsApp Help
                  </Link>
                </li>
              </>
            )}
            <li className="pt-2">
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 font-bold text-purple-400/80 hover:text-amber-300 transition text-[11px]"
              >
                <span>Admin Login</span>
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-purple-950/80 py-6 text-center text-xs text-purple-400/80 bg-[#07010C]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>{copyrightText}</p>
          <p className="flex items-center gap-1">
            <span>Developed by</span>
            <a
              href="https://digislashagency.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-amber-400 hover:text-amber-300 underline underline-offset-4 transition inline-flex items-center gap-0.5"
            >
              <span>Digislash Agency</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
