import { prisma } from "@/lib/prisma";
import CategoryClient from "./CategoryClient";
import { getPublicStorefrontBootstrap } from "@/lib/settingsStore";

export const dynamic = "force-dynamic";

const FALLBACK_BANNER =
  "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=1600&q=80";

async function resolveCategoryMeta(slug: string) {
  const normalized = slug.toLowerCase();
  const bootstrap = await getPublicStorefrontBootstrap();

  try {
    const dbCat = await prisma.category.findUnique({
      where: { slug: normalized },
      include: { children: { where: { isActive: true } } },
    });
    if (dbCat) {
      return {
        name: dbCat.name,
        headline: dbCat.headlineBn || dbCat.headline || `${dbCat.name} Collection`,
        tagline:
          dbCat.taglineBn ||
          dbCat.tagline ||
          dbCat.description ||
          `Explore verified ${dbCat.name} essentials with cash on delivery.`,
        bannerImage: dbCat.bannerImage || dbCat.image || FALLBACK_BANNER,
        accentColor: dbCat.accentColor || "from-[#240046] via-[#3B0764] to-[#120220]",
        childSlugs: dbCat.children.map((c) => c.slug),
      };
    }
  } catch {}

  const custom = bootstrap.categories.find((c) => c.slug.toLowerCase() === normalized);
  if (custom) {
    return {
      name: custom.name,
      headline: custom.headlineBn || custom.headline || `${custom.name} Collection`,
      tagline:
        custom.taglineBn ||
        custom.tagline ||
        `Explore premium ${custom.name} with 100% verified quality and cash on delivery.`,
      bannerImage: custom.bannerImage || custom.image || FALLBACK_BANNER,
      accentColor: "from-[#240046] via-[#3B0764] to-[#120220]",
      childSlugs: [],
    };
  }

  const title = normalized.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
  return {
    name: title,
    headline: `${title} Collection`,
    tagline: `Browse ${title} arrivals curated for quality and reliability.`,
    bannerImage: FALLBACK_BANNER,
    accentColor: "from-[#240046] via-[#3B0764] to-[#120220]",
    childSlugs: [],
  };
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const [cat, bootstrap] = await Promise.all([
    resolveCategoryMeta(params.slug),
    getPublicStorefrontBootstrap(),
  ]);
  return {
    title: `${cat.headline} | ${bootstrap.brand.name}`,
    description: cat.tagline,
  };
}

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const slug = params.slug.toLowerCase();
  const categoryInfo = await resolveCategoryMeta(slug);

  const slugsToMatch = [slug, ...(categoryInfo.childSlugs || [])];

  const whereClause =
    slug === "baby"
      ? {
          status: { not: "ARCHIVED" },
          category: {
            in: [
              "baby",
              "learning-toys",
              "baby-clothing",
              "feeding-nursing",
              "bath-skincare",
              "sleep-bedding",
              ...slugsToMatch,
            ],
          },
        }
      : {
          status: { not: "ARCHIVED" },
          category: {
            in: slugsToMatch,
            mode: "insensitive" as const,
          },
        };

  let products: any[] = [];
  try {
    products = await prisma.product.findMany({
      where: whereClause,
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    });
  } catch (err) {
    console.error("Category products fetch error:", err);
  }

  return (
    <CategoryClient
      slug={slug}
      categoryInfo={categoryInfo}
      initialProducts={products}
    />
  );
}
