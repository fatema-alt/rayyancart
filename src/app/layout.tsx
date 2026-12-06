import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Roboto, Newsreader } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import MobileBottomNav from "@/components/MobileBottomNav";
import Script from "next/script";
import { ThemeProvider } from "@/context/ThemeContext";
import { StoreConfigProvider } from "@/context/StoreConfigContext";
import { getPublicStorefrontBootstrap } from "@/lib/settingsStore";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700", "900"],
  variable: "--font-roboto",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-display",
  display: "swap",
  adjustFontFallback: false,
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const bootstrap = await getPublicStorefrontBootstrap();
  const s = bootstrap.settings;

  const title = s["seo_global_title"] || `${bootstrap.brand.name} | ${bootstrap.brand.slogan}`;
  const description = s["seo_global_description"] || bootstrap.brand.description;
  const keywords = s["seo_global_keywords"] || undefined;
  const ogImage =
    s["seo_global_og_image"] ||
    "/rayyancart-logo.svg";
  const verification: Record<string, string> = {};
  if (s["seo_google_verification"]) verification.google = s["seo_google_verification"];
  if (s["seo_bing_verification"]) verification.other = s["seo_bing_verification"];

  let metadataBase: URL | undefined;
  try {
    metadataBase = new URL(bootstrap.brand.domain || "https://rayyancart.com");
  } catch {
    metadataBase = new URL("https://rayyancart.com");
  }

  return {
    title,
    description,
    keywords,
    verification: Object.keys(verification).length > 0 ? verification : undefined,
    metadataBase,
    openGraph: {
      title,
      description,
      url: bootstrap.brand.domain,
      siteName: bootstrap.brand.name,
      images: [{ url: ogImage }],
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const bootstrap = await getPublicStorefrontBootstrap();
  const safeId = (val: string | undefined, pattern: RegExp) =>
    val && pattern.test(val.trim()) ? val.trim() : "";
  const gtmId = safeId(bootstrap.integrations.gtmId, /^GTM-[A-Z0-9]+$/i);
  const metaPixelId = safeId(bootstrap.integrations.metaPixelId, /^\d{5,25}$/);
  const ga4Id = safeId(bootstrap.integrations.ga4Id, /^G-[A-Z0-9]+$/i);
  const primaryColor = bootstrap.themeConfig.global.primaryColor || "#240046";
  const accentColor = bootstrap.themeConfig.global.accentColor || "#F59E0B";

  return (
    <html
      lang="en"
      className={`dark scroll-smooth ${plusJakartaSans.variable} ${roboto.variable} ${newsreader.variable}`}
      suppressHydrationWarning
      style={
        {
          "--brand-primary": primaryColor,
          "--brand-accent": accentColor,
        } as React.CSSProperties
      }
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('rayyancart_theme');
                  if (saved === 'light') {
                    document.documentElement.classList.remove('dark');
                    document.documentElement.classList.add('light');
                  } else {
                    document.documentElement.classList.add('dark');
                    document.documentElement.classList.remove('light');
                  }
                } catch (e) {
                  document.documentElement.classList.add('dark');
                }
              })();
            `,
          }}
        />
        {gtmId && (
          <Script id="gtm-script" strategy="afterInteractive">
            {`
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','${gtmId}');
            `}
          </Script>
        )}
        {metaPixelId && (
          <Script id="meta-pixel-script" strategy="afterInteractive">
            {`
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${metaPixelId}');
              fbq('track', 'PageView');
            `}
          </Script>
        )}
        {ga4Id && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-script" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${ga4Id}');
              `}
            </Script>
          </>
        )}
      </head>
      <body className="min-h-screen flex flex-col justify-between antialiased selection:bg-amber-200/30 selection:text-stone-900 dark:selection:bg-amber-400/20 dark:selection:text-amber-200 bg-[#FAF8F5] text-stone-900 dark:bg-[#0D0A10] dark:text-stone-100 pb-16 md:pb-0 transition-colors duration-200">
        <ThemeProvider>
          <StoreConfigProvider initialConfig={bootstrap}>
            {gtmId && (
              <noscript>
                <iframe
                  src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
                  height="0"
                  width="0"
                  style={{ display: "none", visibility: "hidden" }}
                />
              </noscript>
            )}

            <Navbar />
            <main className="flex-grow">{children}</main>
            <Footer />
            <CartDrawer />
            <MobileBottomNav />
          </StoreConfigProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
