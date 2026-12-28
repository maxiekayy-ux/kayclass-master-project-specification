"""Small WebP thumbnails of every vocabulary picture for the worksheet editor's picture picker.
Run after scripts/art/process.py: python3 scripts/art/thumbs.py"""
import os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = f"{ROOT}/packages/art/assets"; OUT = f"{ROOT}/apps/web/public/art/lib"
os.makedirs(OUT, exist_ok=True)
n = 0
for f in sorted(os.listdir(SRC)):
    if not f.endswith(".png") or "-" in f or f.startswith("pal"): continue  # colour variants (hat-red.png) and characters are skipped
    Image.open(f"{SRC}/{f}").convert("RGBA").resize((160, 160), Image.LANCZOS).save(f"{OUT}/{f[:-4]}.webp", "WEBP", quality=84, method=6); n += 1
print(n, "thumbnails")
