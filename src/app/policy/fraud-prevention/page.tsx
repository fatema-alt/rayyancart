import { renderDynamicCmsPage } from "@/components/DynamicCmsPage";
import { getPublicStorefrontBootstrap } from "@/lib/settingsStore";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const bootstrap = await getPublicStorefrontBootstrap();
  return {
    title: `Zero Fraud & Anti-Fake Order Guarantee | ${bootstrap.brand.name}`,
  };
}

export default async function FraudPreventionPage() {
  return await renderDynamicCmsPage("fraud-prevention");
}
