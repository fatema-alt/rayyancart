async function run() {
  const res = await fetch(`https://unsplash.com/s/photos/baby-bottle`, {
    headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" }
  });
  const html = await res.text();
  console.log("HTML length:", html.length);
  const m = html.match(/https:\/\/[^"'\s]+\.unsplash\.com\/[^"'\s]+/g) || [];
  console.log("Total unsplash URLs found:", m.length);
  m.slice(0, 15).forEach(u => console.log(u));
}
run();
