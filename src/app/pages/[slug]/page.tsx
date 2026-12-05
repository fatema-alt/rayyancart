import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { renderDynamicCmsPage } from "@/components/DynamicCmsPage";
import { getPublicStorefrontBootstrap } from "@/lib/settingsStore";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const bootstrap = await getPublicStorefrontBootstrap();
  try {
    const page = await prisma.cmsPage.findUnique({ where: { slug: params.slug } });
    if (page) {
      return {
        title: page.metaTitle || `${page.title} | ${bootstrap.brand.name}`,
        description: page.metaDesc || page.subtitle || bootstrap.brand.description,
      };
    }
  } catch {}
  return { title: `${params.slug} | ${bootstrap.brand.name}` };
}

export default async function CustomCmsPage({ params }: { params: { slug: string } }) {
  const content = await renderDynamicCmsPage(params.slug);
  if (!content) notFound();
  return content;
}
