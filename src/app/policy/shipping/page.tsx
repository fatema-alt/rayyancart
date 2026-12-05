import { renderDynamicCmsPage } from "@/components/DynamicCmsPage";
import { getPublicStorefrontBootstrap } from "@/lib/settingsStore";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const bootstrap = await getPublicStorefrontBootstrap();
  return {
    title: `Advance Delivery & Shipping Policy | ${bootstrap.brand.name}`,
  };
}

export default async function ShippingPolicyPage() {
  return await renderDynamicCmsPage("shipping");
}
