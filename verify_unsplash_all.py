import re, urllib.request

with open('/opt/rayyancart/seed_baby_niche.js', 'r', encoding='utf-8') as f:
    text = f.read()

urls = list(set(re.findall(r'https://images\.unsplash\.com/photo-[0-9a-zA-Z-]+', text)))
print(f"Total unique Unsplash photos to test: {len(urls)}")

headers = {"User-Agent": "Mozilla/5.0"}
for u in sorted(urls):
    full_url = u + "?auto=format&fit=crop&w=400&q=80"
    try:
        req = urllib.request.Request(full_url, headers=headers)
        with urllib.request.urlopen(req, timeout=5) as res:
            final_url = res.geturl()
            status = res.status
            photo_id = u.split('/')[-1]
            if photo_id not in final_url:
                print(f"REDIRECT/CHANGED: {photo_id} -> {final_url}")
            else:
                print(f"OK (200): {photo_id}")
    except Exception as e:
        print(f"ERROR: {u} -> {e}")
