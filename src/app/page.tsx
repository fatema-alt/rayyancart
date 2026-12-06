import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { getPublicStorefrontBootstrap } from "@/lib/settingsStore";
import ProductCatalogClient from "./ProductCatalogClient";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams?: { [key: string]: string | string[] | undefined };
}) {
  let products: any[] = [];
  const bootstrap = await getPublicStorefrontBootstrap();

  try {
    products = await prisma.product.findMany({
      where: {
        status: "ACTIVE",
      },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 120,
    });
  } catch (err) {
    console.error("Error fetching products:", err);
  }

  const initialSearch = typeof searchParams?.search === "string" ? searchParams.search : "";

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF8F5] dark:bg-[#0D0A10]" />}>
      <ProductCatalogClient
        initialProducts={products}
        initialBootstrap={bootstrap}
        initialSearch={initialSearch}
      />
    </Suspense>
  );
}
