import { renderDynamicCmsPage } from "@/components/DynamicCmsPage";
import { getPublicStorefrontBootstrap } from "@/lib/settingsStore";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const bootstrap = await getPublicStorefrontBootstrap();
  return {
    title: `Return & 7-Day Exchange Policy | ${bootstrap.brand.name}`,
  };
}

export default async function ReturnsPolicyPage() {
  return await renderDynamicCmsPage("returns");
}
