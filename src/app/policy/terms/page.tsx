import { renderDynamicCmsPage } from "@/components/DynamicCmsPage";
import { getPublicStorefrontBootstrap } from "@/lib/settingsStore";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const bootstrap = await getPublicStorefrontBootstrap();
  return {
    title: `Terms & Conditions | ${bootstrap.brand.name}`,
  };
}

export default async function TermsPolicyPage() {
  return await renderDynamicCmsPage("terms");
}
