import urllib.request, re, json

headers = {"User-Agent": "Mozilla/5.0"}
categories = [
    ("Toys & Learning", "https://arialkha.com/category/kids-toys-learning-87"),
    ("Baby Mother Care", "https://arialkha.com/category/baby-mother-care-86"),
    ("Beauty & Care", "https://arialkha.com/category/beauty-personal-care")
]

all_extracted = []

for cat_name, url in categories:
    print(f"\n==================== {cat_name} ====================")
    try:
        req = urllib.request.Request(url, headers=headers)
        html = urllib.request.urlopen(req, timeout=10).read().decode("utf-8", errors="ignore")
        img_tags = re.findall(r'<img[^>]+src="([^">]+)"[^>]*alt="([^">]*)"', html)
        for src, alt in img_tags:
            if "thumbnail" in src and alt.strip():
                clean_src = src.replace("./", "")
                if not clean_src.startswith("http"):
                    clean_src = "https://arialkha.com/" + clean_src.lstrip("/")
                print(f"ALT: {alt} | SRC: {clean_src}")
                all_extracted.append({"category": cat_name, "title": alt, "image": clean_src})
    except Exception as e:
        print("Error:", e)

with open("/opt/rayyancart/arialkha_products.json", "w", encoding="utf-8") as f:
    json.dump(all_extracted, f, indent=2, ensure_ascii=False)
print("Saved all to /opt/rayyancart/arialkha_products.json")
