async function searchWiki(query) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrnamespace=6&gsrlimit=10`;
  const res = await fetch(url, {
    headers: { "User-Agent": "RayyanCartBot/1.0 (contact@rayyancart.com)" }
  });
  const data = await res.json();
  const pages = data.query?.pages || {};
  const urls = [];
  for (const k in pages) {
    const u = pages[k].imageinfo?.[0]?.url;
    if (u) urls.push(u);
  }
  return urls;
}

async function run() {
  const bottleUrls = await searchWiki("baby bottle");
  console.log("Bottle URLs:", bottleUrls.slice(0, 5));
}
run();
