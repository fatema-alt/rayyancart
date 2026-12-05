import re

with open('/opt/rayyancart/seed_baby_niche.js', 'r', encoding='utf-8') as f:
    text = f.read()

# Replace any sequence of url followed by whitespace and quote with url",\n      "
text = re.sub(r'(https://[^\s"]+)\s+"https:', r'\1",\n      "https:', text)
text = re.sub(r'(https://[^\s"]+)\s+\]', r'\1"\n    ]', text)

with open('/opt/rayyancart/seed_baby_niche.js', 'w', encoding='utf-8') as f:
    f.write(text)

print('Cleaned seed file with robust URL regex!')
