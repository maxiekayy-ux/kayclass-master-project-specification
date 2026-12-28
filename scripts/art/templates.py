"""Template art (v2, hand-inked): reward stickers and the name-tag frame, cut from the v2 source sheets.

Run from the repo root:  python3 scripts/art/templates.py
Reads  packages/art/assets/src/templates/v2-rewards.png  (2x2: star, trophy / medal, rainbow)
       packages/art/assets/src/templates/v2-tag.png      (16:9 leaf-and-flower frame)
Writes apps/web/public/templates/sticker-{star,trophy,medal,rainbow}.webp and frame-tag.webp.
The v1 files these replace are kept in packages/art/assets/src/templates/_v1/.
Certificates and the banner are still v1 (see docs/DECISIONS.md D-61).
"""
from PIL import Image

# Reuse the cut-out helpers from process.py without running its build (it does its work at import time).
_src = open("scripts/art/process.py").read()
exec(_src[: _src.index("def hsv(")])  # defines matte, finish, regions, keep, cut

SRC = "packages/art/assets/src/templates/"
OUT = "apps/web/public/templates/"
STICKER_PX = 360  # longest side; the v1 stickers were 243-360 px


def tight(im):
    """Crop a cut-out to its visible pixels and scale its longest side to STICKER_PX."""
    box = im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
    im = im.crop(box)
    k = STICKER_PX / max(im.size)
    return im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)


sheet = Image.open(SRC + "v2-rewards.png").convert("RGB")
w, h = sheet.size
for (col, row), name in zip([(0, 0), (1, 0), (0, 1), (1, 1)], ["star", "trophy", "medal", "rainbow"]):
    q = sheet.crop((col * w // 2, row * h // 2, (col + 1) * w // 2, (row + 1) * h // 2))
    tight(cut(q)).save(f"{OUT}sticker-{name}.webp", quality=90, method=6)
    print("sticker", name)

frame = Image.open(SRC + "v2-tag.png").convert("RGB").resize((1000, 563), Image.LANCZOS)
frame.save(OUT + "frame-tag.webp", quality=88, method=6)
print("frame-tag")
