import urllib.request, re, json

headers = {"User-Agent": "Mozilla/5.0"}
url = "https://www.aarong.com/bgd/home-decor/kids-home"

try:
    req = urllib.request.Request(url, headers=headers)
    html = urllib.request.urlopen(req, timeout=10).read().decode("utf-8", errors="ignore")
    print("Aarong HTML length:", len(html))
    
    # Extract images and alts
    imgs = re.findall(r'<img[^>]+(?:src|data-src)="([^">]+)"[^>]*alt="([^">]*)"', html)
    print(f"Found {len(imgs)} images on Aarong")
    aarong_items = []
    for src, alt in imgs:
        if ("kantha" in alt.lower() or "baby" in alt.lower() or "quilt" in alt.lower() or "pillow" in alt.lower() or "bed" in alt.lower() or "kids" in alt.lower()) and src.startswith("http"):
            print(f"AARONG: {alt} -> {src}")
            aarong_items.append({"title": alt, "image": src})
    with open("/opt/rayyancart/aarong_products.json", "w", encoding="utf-8") as f:
        json.dump(aarong_items, f, indent=2, ensure_ascii=False)
except Exception as e:
    print("Error Aarong:", e)
