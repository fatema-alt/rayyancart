import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getPublicStorefrontBootstrap } from "@/lib/settingsStore";
import { getDefaultCmsDocument, CmsSectionBlock } from "@/lib/cmsDefaults";
import { parsePageDocument } from "@/lib/pageBuilder";
import PageBlockRenderer from "@/components/PageBlockRenderer";
import { ShieldCheck, ArrowRight } from "lucide-react";

export async function renderDynamicCmsPage(slug: string) {
  const bootstrap = await getPublicStorefrontBootstrap();

  let dbPage: any = null;
  try {
    dbPage = await prisma.cmsPage.findUnique({
      where: { slug },
    });
  } catch {}

  const fallback = getDefaultCmsDocument(slug, bootstrap);
  if ((!dbPage || !dbPage.isPublished) && !fallback) {
    return null;
  }

  // Check if page uses the v2 Visual Page Builder document
  const builderDoc = parsePageDocument(dbPage?.content);
  if (builderDoc && builderDoc.blocks.length > 0) {
    const needsProducts = builderDoc.blocks.some(
      (b) => b.visible && (b.type === "catalog" || b.type === "categories")
    );
    let products: any[] = [];
    if (needsProducts) {
      try {
        products = await prisma.product.findMany({
          where: { status: "ACTIVE" },
          orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
          take: 60,
        });
      } catch {}
    }

    return (
      <div className="min-h-screen bg-[#FAF7FD] dark:bg-[#120220] text-slate-900 dark:text-slate-100 pb-20 transition-colors duration-200">
        {builderDoc.blocks.map((block) => (
          <PageBlockRenderer
            key={block.id}
            block={block}
            products={products}
            categories={bootstrap.categories}
            whatsappNumber={bootstrap.contact.whatsapp}
            advanceDhaka={bootstrap.pricing.advanceDhaka}
          />
        ))}
      </div>
    );
  }

  const badge = dbPage?.badge || fallback?.badge || bootstrap.brand.name;
  const title = dbPage?.title || fallback?.title || slug;
  const subtitle = dbPage?.subtitle || fallback?.subtitle || "";

  let sections: CmsSectionBlock[] = fallback?.sections || [];
  let rawHtmlOrText = "";

  if (dbPage?.content) {
    try {
      const parsed = JSON.parse(dbPage.content);
      if (Array.isArray(parsed)) {
        sections = parsed;
      } else {
        rawHtmlOrText = dbPage.content;
      }
    } catch {
      rawHtmlOrText = dbPage.content;
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF7FD] dark:bg-[#120220] text-slate-900 dark:text-slate-100 py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-10">
        <div className="border-b border-purple-200 dark:border-purple-900/40 pb-8 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-900/60 text-amber-700 dark:text-amber-300 text-xs font-medium border border-purple-300 dark:border-purple-500/40">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
            <span>{badge}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-normal tracking-tight">{title}</h1>
          {subtitle && (
            <p className="text-sm text-purple-800/80 dark:text-purple-200/90 leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {rawHtmlOrText ? (
          <div className="bg-white dark:bg-[#1D0332] p-6 sm:p-8 rounded-2xl border border-purple-200 dark:border-purple-500/30 shadow-sm text-sm leading-relaxed whitespace-pre-line">
            {rawHtmlOrText}
          </div>
        ) : (
          <div className="space-y-5">
            {sections.map((sec, idx) => (
              <section
                key={idx}
                className="bg-white dark:bg-[#1D0332] p-6 rounded-2xl border border-purple-200 dark:border-purple-500/25 shadow-sm space-y-2"
              >
                <h2 className="text-base sm:text-lg font-bold">{sec.heading}</h2>
                <p className="text-xs sm:text-sm text-purple-900/80 dark:text-purple-200/85 leading-relaxed whitespace-pre-line">
                  {sec.body}
                </p>
              </section>
            ))}
          </div>
        )}

        <div className="pt-6 border-t border-purple-200 dark:border-purple-900/40 flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="text-xs font-bold text-purple-700 dark:text-purple-300 hover:text-amber-500 transition">
            ← Return to Storefront
          </Link>
          <a
            href={`https://wa.me/${bootstrap.contact.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-semibold transition inline-flex items-center gap-1.5"
          >
            <span>WhatsApp Support</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
