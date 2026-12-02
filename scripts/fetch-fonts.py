# Download the latin-subset VARIABLE woff2 for each family we use, so the build
# no longer fetches from fonts.gstatic.com (which 404'd and broke run #223).
import os, re, urllib.request

DEST = r"B:/Techgeekstudio/frontend/app/fonts"
os.makedirs(DEST, exist_ok=True)

# A modern UA is required or Google serves legacy ttf instead of variable woff2.
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")

FAMILIES = {
    "PlusJakartaSans":  "Plus+Jakarta+Sans:ital,wght@0,200..800;1,200..800",
    "Inter":            "Inter:wght@100..900",
    "JetBrainsMono":    "JetBrains+Mono:wght@100..800",
    "Syne":             "Syne:wght@400..800",
}


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    return urllib.request.urlopen(req, timeout=60).read()


for name, spec in FAMILIES.items():
    css = get(f"https://fonts.googleapis.com/css2?family={spec}&display=swap").decode("utf-8")
    blocks = re.findall(r"@font-face\s*\{[^}]*\}", css)
    kept = 0
    for b in blocks:
        # latin subset only — this is an English-language site
        ur = re.search(r"unicode-range:\s*([^;]+);", b)
        if not ur or "U+0000-00FF" not in ur.group(1):
            continue
        style = "Italic" if re.search(r"font-style:\s*italic", b) else ""
        m = re.search(r"src:\s*url\(([^)]+)\)\s*format\('woff2'\)", b)
        if not m:
            continue
        data = get(m.group(1))
        fn = f"{name}{style}.woff2"
        with open(os.path.join(DEST, fn), "wb") as f:
            f.write(data)
        print(f"  {fn:28} {len(data):>7} bytes")
        kept += 1
    if not kept:
        print(f"  !! {name}: no latin variable woff2 found")

print("\nfiles in", DEST)
for f in sorted(os.listdir(DEST)):
    print("  ", f)
