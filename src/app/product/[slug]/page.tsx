import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import ProductDetailClient from "./ProductDetailClient";
import { getPublicStorefrontBootstrap } from "@/lib/settingsStore";

export const dynamic = "force-dynamic";

function findBestSlugMatch(targetSlug: string, candidates: { slug: string }[]) {
  const searchTokens = targetSlug.toLowerCase().split("-").filter((t) => t.length > 1);
  if (searchTokens.length === 0) return null;

  let bestMatch: { slug: string; score: number } | null = null;
  for (const cand of candidates) {
    if (cand.slug === targetSlug) return cand.slug;
    const candTokens = cand.slug.toLowerCase().split("-").filter((t) => t.length > 1);
    const common = searchTokens.filter((t) => candTokens.includes(t));
    const score = common.length / Math.max(searchTokens.length, candTokens.length);
    if (common.length >= 2 && (!bestMatch || score > bestMatch.score)) {
      bestMatch = { slug: cand.slug, score };
    }
  }

  if (bestMatch && bestMatch.score >= 0.35) {
    return bestMatch.slug;
  }
  return null;
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const bootstrap = await getPublicStorefrontBootstrap();
  let product = await prisma.product.findUnique({
    where: { slug: params.slug },
  });

  if (!product) {
    const all = await prisma.product.findMany({ select: { slug: true, name: true, description: true, metaTitle: true, metaDesc: true, images: true } });
    const matchedSlug = findBestSlugMatch(params.slug, all);
    if (matchedSlug) {
      product = (all.find((p) => p.slug === matchedSlug) as any) || null;
    }
  }

  if (!product) {
    return { title: `Product Not Found | ${bootstrap.brand.name}` };
  }

  const baseUrl = (bootstrap.brand.domain || "https://rayyancart.com").replace(/\/$/, "");
  const seoTitle = product.metaTitle || `${product.name} | ${bootstrap.brand.name}`;
  const seoDesc = product.metaDesc || product.description || bootstrap.brand.description;
  let seoImage = "https://arialkha.com/assets/images/product/thumbnail/2026/Oct/17922430179696.webp";
  try {
    const imgs = typeof product.images === "string" ? JSON.parse(product.images) : product.images;
    if (Array.isArray(imgs) && imgs[0]) seoImage = imgs[0];
  } catch {}

  return {
    title: seoTitle,
    description: seoDesc,
    alternates: {
      canonical: `${baseUrl}/product/${product.slug}`,
    },
    openGraph: {
      title: seoTitle,
      description: seoDesc,
      url: `${baseUrl}/product/${product.slug}`,
      siteName: bootstrap.brand.name,
      images: [{ url: seoImage, alt: product.name }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description: seoDesc,
      images: [seoImage],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  let product = await prisma.product.findUnique({
    where: { slug: params.slug },
    include: {
      variants: { where: { isActive: true } },
      reviews: {
        where: { status: "APPROVED" },
        orderBy: { createdAt: "desc" },
        take: 30,
      },
    },
  });

  if (!product) {
    const allProds = await prisma.product.findMany({
      select: { id: true, slug: true },
    });
    const matchedSlug = findBestSlugMatch(params.slug, allProds);

    if (matchedSlug) {
      product = await prisma.product.findUnique({
        where: { slug: matchedSlug },
        include: {
          variants: { where: { isActive: true } },
          reviews: {
            where: { status: "APPROVED" },
            orderBy: { createdAt: "desc" },
            take: 30,
          },
        },
      });
    }
  }

  if (!product || product.status === "ARCHIVED") {
    notFound();
  }

  const [related, bootstrap] = await Promise.all([
    prisma.product.findMany({
      where: {
        category: product.category,
        slug: { not: product.slug },
        status: { not: "ARCHIVED" },
      },
      take: 4,
    }),
    getPublicStorefrontBootstrap(),
  ]);

  let images: string[] = [];
  try {
    const parsed = JSON.parse(product.images);
    if (Array.isArray(parsed)) images = parsed;
  } catch {}

  const baseUrl = (bootstrap.brand.domain || "https://rayyancart.com").replace(/\/$/, "");
  const jsonLd: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: images,
    sku: product.sku || product.id,
    brand: { "@type": "Brand", name: bootstrap.brand.name },
    offers: {
      "@type": "Offer",
      url: `${baseUrl}/product/${product.slug}`,
      priceCurrency: "BDT",
      price: product.price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };
  if (product.reviewCount > 0) {
    jsonLd.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: product.ratingAvg,
      reviewCount: product.reviewCount,
    };
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient
        product={product}
        relatedProducts={related}
        initialBootstrap={bootstrap}
      />
    </>
  );
}
