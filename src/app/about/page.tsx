import { renderDynamicCmsPage } from "@/components/DynamicCmsPage";
import { getPublicStorefrontBootstrap } from "@/lib/settingsStore";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const bootstrap = await getPublicStorefrontBootstrap();
  return {
    title: `About ${bootstrap.brand.name} | ${bootstrap.brand.slogan}`,
    description: bootstrap.brand.description,
  };
}

export default async function AboutPage() {
  return await renderDynamicCmsPage("about");
}
