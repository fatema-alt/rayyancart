import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getPublicStorefrontBootstrap } from "@/lib/settingsStore";
import { ArrowRight, Layers, Folder } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "All Collections & Categories",
  description: "Explore all product categories and curated collections.",
};

export default async function AllCategoriesPage() {
  const bootstrap = await getPublicStorefrontBootstrap();
  const categories = bootstrap.categories;

  const countsMap: Record<string, number> = {};
  try {
    const grouped = await prisma.product.groupBy({
      by: ["category"],
      where: { status: { not: "ARCHIVED" } },
      _count: { _all: true },
    });
    grouped.forEach((g) => {
      countsMap[g.category.toLowerCase()] = g._count._all;
    });
  } catch {}

  return (
    <div className="min-h-screen bg-[#FAF7FD] dark:bg-[#120220] text-slate-900 dark:text-slate-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-purple-200 dark:border-purple-900/50 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-900/60 text-amber-700 dark:text-amber-300 text-xs font-black border border-purple-300 dark:border-purple-500/30 mb-2">
              <Layers className="w-3.5 h-3.5" />
              <span>Store Directory</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
              All Collections &amp; Categories
            </h1>
            <p className="text-xs sm:text-sm text-purple-800/80 dark:text-purple-200/80 mt-1">
              Browse every active collection managed dynamically from {bootstrap.brand.name}.
            </p>
          </div>
          <Link
            href="/#catalogue"
            className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1"
          >
            <span>View All Products</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => {
            const count = countsMap[cat.slug.toLowerCase()] || 0;
            return (
              <Link
                key={cat.id || cat.slug}
                href={`/category/${cat.slug}`}
                className="group bg-white dark:bg-[#1A032F] rounded-2xl border border-purple-200 dark:border-purple-500/30 overflow-hidden hover:border-amber-400 transition shadow-sm hover:shadow-xl flex flex-col"
              >
                <div className="aspect-[16/9] bg-purple-100 dark:bg-[#140224] relative overflow-hidden">
                  {cat.image ? (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-purple-400">
                      <Folder className="w-12 h-12" />
                    </div>
                  )}
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/70 text-amber-300 text-[10px] font-black border border-amber-400/30">
                    {count} {count === 1 ? "Product" : "Products"}
                  </span>
                </div>
                <div className="p-5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-base font-black text-slate-900 dark:text-white group-hover:text-amber-500 transition truncate">
                      {cat.name}
                    </h2>
                    {cat.nameBn && (
                      <p className="text-xs text-purple-700/80 dark:text-purple-300/80 truncate mt-0.5">
                        {cat.nameBn}
                      </p>
                    )}
                  </div>
                  <span className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center flex-shrink-0 group-hover:translate-x-1 transition">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
