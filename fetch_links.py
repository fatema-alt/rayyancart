import urllib.request, re

headers = {"User-Agent": "Mozilla/5.0"}
urls = [
    "https://arialkha.com/category/baby-mother-care-86",
    "https://arialkha.com/category/kids-toys-learning-87",
    "https://skybuybd.com/shop/baby-items"
]

for u in urls:
    try:
        req = urllib.request.Request(u, headers=headers)
        html = urllib.request.urlopen(req, timeout=10).read().decode("utf-8", errors="ignore")
        imgs = re.findall(r"https?://[^\s\"']+\.(?:jpg|jpeg|png|webp)", html)
        print(f"=== {u} ({len(imgs)} images) ===")
        for img in list(set(imgs))[:12]:
            print("  ", img)
    except Exception as e:
        print(f"Error {u}: {e}")
