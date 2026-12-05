async function run() {
  const queries = ["baby-feeding-bottle", "baby-toys", "baby-clothes", "nursery-bedding", "baby-bath"];
  for (const q of queries) {
    try {
      const res = await fetch(`https://unsplash.com/s/photos/${q}`, {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" }
      });
      const html = await res.text();
      const matches = html.match(/https:\/\/images\.unsplash\.com\/photo-[0-9a-zA-Z-]+/g) || [];
      const unique = [...new Set(matches)];
      console.log(`=== QUERY: ${q} (Found ${unique.length}) ===`);
      unique.slice(0, 8).forEach(u => console.log(u));
    } catch (e) {
      console.error(q, e.message);
    }
  }
}
run();
