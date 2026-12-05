with open('/opt/rayyancart/src/app/ProductCatalogClient.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Add missing imports if not present
if 'Folder,' not in content:
    content = content.replace('Moon,', 'Moon,\n  Layers,\n  CheckCircle2,\n  ShoppingBag,\n  Folder,')

start_marker = '{/* CLEAN & MODERN HERO BANNER */}'
end_marker = '{/* PRODUCT CATALOGUE & FILTER SECTION (Full Royal Purple Theme) */}'

if start_marker in content and end_marker in content:
    idx1 = content.find(start_marker)
    idx2 = content.find(end_marker)
    
    new_section = '''{/* HOMEPAGE DYNAMIC SECTIONS (ORDERED & CONTROLLED VIA THEME STUDIO / PAGE BUILDER) */}
      {(themeConfig.layoutSections || DEFAULT_THEME_CONFIG.layoutSections || []).map((section) => {
        if (section.enabled === false) return null;

        // 1. HERO BANNER SECTION
        if (section.id === "hero") {
          return (
            <section key="hero" className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 sm:pt-6">
              <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-br from-[#280447] via-[#1A032F] to-[#0E021A] border border-purple-500/30 p-5 sm:p-8 lg:p-10 shadow-2xl">
                <div className="absolute -top-24 -right-24 w-80 h-80 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-20 left-1/3 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-8 space-y-3 sm:space-y-4 text-left">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-xs font-bold">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                      <span>{isBD ? "১০০% প্রিমিয়াম ও নিরাপদ বেবি কেয়ার" : "100% Certified Safe Baby Care"}</span>
                    </div>

                    <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight">
                      {isBD ? "শিশুর সুরক্ষা ও সুস্থতায় বিশ্বস্ত পণ্য" : "Smart, Safe & Loving Care For Your Little One"}
                    </h1>

                    <p className="text-xs sm:text-sm text-purple-200/90 max-w-2xl leading-relaxed">
                      {isBD 
                        ? "ফুড-গ্রেড নন-টক্সিক মেটেরিয়ালে তৈরি সেরা কালেকশন। মাত্র ৭০ টাকা অগ্রিম দিয়ে নিশ্চিত ডেলিভারি নিন, বাকি টাকা ক্যাশ অন ডেলিভারি।"
                        : "Certified food-grade non-toxic materials with fast cash on delivery nationwide."}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 sm:gap-5 pt-1 text-xs font-semibold text-amber-300/90">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        {isBD ? "ক্যাশ অন ডেলিভারি" : "Cash on Delivery"}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Truck className="w-3.5 h-3.5 text-amber-400" />
                        {isBD ? "অগ্রিম মাত্র ৳৭০" : "Advance Only ৳70"}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                        {isBD ? "দ্রুততম হোম ডেলিভারি" : "Express Nationwide Delivery"}
                      </span>
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={() => {
                          const el = document.getElementById("catalogue");
                          if (el) el.scrollIntoView({ behavior: "smooth" });
                        }}
                        className="px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl sm:rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold text-xs sm:text-sm shadow-xl transition transform active:scale-95 inline-flex items-center gap-2 cursor-pointer"
                      >
                        <ShoppingBag className="w-4 h-4 text-slate-950" />
                        <span>{isBD ? "প্রোডাক্ট দেখুন" : "Explore Products"}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-4 hidden lg:flex items-center justify-center relative">
                    <div className="w-44 h-44 rounded-2xl bg-purple-900/30 border border-purple-500/20 p-4 flex flex-col items-center justify-center text-center shadow-2xl backdrop-blur-md">
                      <ShoppingBag className="w-12 h-12 text-amber-400 mb-2" />
                      <span className="text-white font-bold text-sm">RayyanCart Store</span>
                      <span className="text-purple-300 text-[11px] mt-1">Baby & Kids Essentials</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          );
        }

        // 2. FEATURED CATEGORIES SECTION (DYNAMIC FROM DB)
        if (section.id === "categories") {
          if (!categories || categories.length === 0) return null;
          return (
            <section key="categories" className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4">
              <div className="flex items-center justify-between mb-3 px-1">
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Layers className="w-4 h-4 text-amber-500" />
                    <span>{isBD ? "কালেকশন ও ক্যাটাগরি" : "Featured Collections"}</span>
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-purple-300">
                    {isBD ? "সরাসরি ক্যাটাগরি অনুযায়ী পণ্য দেখুন" : "Browse products by collection"}
                  </p>
                </div>
                <Link
                  href="/category"
                  className="text-xs font-semibold text-purple-600 dark:text-amber-400 hover:underline flex items-center gap-1"
                >
                  <span>{isBD ? "সবগুলো দেখুন" : "View All"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className={`grid gap-2.5 sm:gap-3 ${
                categories.length === 1 
                  ? "grid-cols-1 sm:grid-cols-2 max-w-md" 
                  : categories.length === 2 
                  ? "grid-cols-2 max-w-lg" 
                  : categories.length === 3 
                  ? "grid-cols-3 max-w-2xl" 
                  : "grid-cols-2 sm:grid-cols-4 lg:grid-cols-6"
              }`}>
                {categories.map((cat) => (
                  <Link
                    key={cat.id || cat.slug}
                    href={`/category/${cat.slug}`}
                    className="bg-white dark:bg-[#160429] hover:bg-purple-50 dark:hover:bg-[#20053a] p-3 rounded-xl border border-purple-100 dark:border-purple-800/40 hover:border-amber-400/60 shadow-xs dark:shadow-md flex items-center gap-3 transition group active:scale-95"
                  >
                    {cat.image ? (
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="w-12 h-12 rounded-lg object-cover bg-purple-50 dark:bg-purple-900/40 flex-shrink-0 group-hover:scale-105 transition"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-purple-50 dark:bg-purple-900/50 text-purple-700 dark:text-amber-400 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition">
                        <Folder className="w-5 h-5" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-slate-800 dark:text-purple-100 group-hover:text-amber-600 dark:group-hover:text-amber-300 block truncate">
                        {cat.name}
                      </span>
                      <span className="text-[10px] text-slate-400 dark:text-purple-300/70 block mt-0.5">
                        {isBD ? "কালেকশন দেখুন →" : "View Collection →"}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          );
        }

        // 3. TRUST & POLICY BADGES (IF POSITIONED IN LAYOUT)
        if (section.id === "trust") {
          return (
            <section key="trust" className="max-w-7xl mx-auto px-4 lg:px-8 pt-4">
              <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#160429] border border-purple-100 dark:border-purple-800/30 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center shadow-xs">
                <div className="flex flex-col items-center">
                  <ShieldCheck className="w-6 h-6 text-amber-500 mb-1" />
                  <h4 className="text-xs font-bold text-slate-800 dark:text-purple-100">
                    {isBD ? "১০০% নিরাপদ মেটেরিয়াল" : "100% Certified Safe"}
                  </h4>
                  <p className="text-[10px] text-slate-500 dark:text-purple-300/70 mt-0.5">
                    {isBD ? "ফুড গ্রেড ও কেমিক্যাল মুক্ত পণ্য" : "Food-grade non-toxic materials"}
                  </p>
                </div>

                <div className="flex flex-col items-center">
                  <Truck className="w-6 h-6 text-purple-500 mb-1" />
                  <h4 className="text-xs font-bold text-slate-800 dark:text-purple-100">
                    {isBD ? "স্বল্প অগ্রিম ও ক্যাশ অন ডেলিভারি" : "Advance ৳70 Delivery Fee"}
                  </h4>
                  <p className="text-[10px] text-slate-500 dark:text-purple-300/70 mt-0.5">
                    {isBD ? "পণ্য হাতে পেয়ে বাকি টাকা পরিশোধ" : "Rest payable on delivery"}
                  </p>
                </div>

                <div className="flex flex-col items-center">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500 mb-1" />
                  <h4 className="text-xs font-bold text-slate-800 dark:text-purple-100">
                    {isBD ? "সারা দেশে দ্রুত ডেলিভারি" : "Express Nationwide Delivery"}
                  </h4>
                  <p className="text-[10px] text-slate-500 dark:text-purple-300/70 mt-0.5">
                    {isBD ? "৪৮ থেকে ৭২ ঘণ্টায় হোম ডেলিভারি" : "Delivered in 48-72 hours"}
                  </p>
                </div>
              </div>
            </section>
          );
        }

        return null;
      })}

      '''
    
    content = content[:idx1] + new_section + content[idx2:]
    with open('/opt/rayyancart/src/app/ProductCatalogClient.tsx', 'w', encoding='utf-8') as f:
        f.write(content)
    print('SUCCESS')
else:
    print('MARKERS_NOT_FOUND')