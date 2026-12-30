"""Cuts the generated 2x2 art sheets into transparent, trimmed, square images and writes
packages/art/src/generated.ts (base64 WebP: colour, colour variants and low-ink line versions).
Run: python3 scripts/art/process.py"""
import base64, io, colorsys, os
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = f"{ROOT}/packages/art/assets/src"; OUT = f"{ROOT}/packages/art/assets"
# v2 library (D-61): hand-inked flat-fill style, ElevenLabs recraft-v4.1, 16:9 2x2 sheets (each quarter 672x384).
# The v1 sheets are kept in assets/src/_v1. "_x" = cut but not used.
SHEETS = {"v2-cat-hat-bat-mat.png": ["cat","hat","bat","mat"], "v2-bag-book-pen-desk.png": ["bag","book","pen","desk"],
          "v2-cap-map-pan-fan.png": ["cap","map","pan","fan"], "v2-bug-rug-mug-jug.png": ["bug","rug","mug","jug"],
          "v2-dog-log-frog-pig.png": ["dog","log","frog","pig"], "v2-fig-twig-pin-bin.png": ["fig","twig","pin","bin"],
          "v2-fin-tin-hen-ten.png": ["fin","tin","hen","ten"], "v2-men-den-cog-wig.png": ["men","den","cog","wig"],
          "v2-sun-nut-pot-dot.png": ["sun","nut","pot","dot"], "v2-cot-hot-pet-net.png": ["cot","hot","pet","net"],
          "v2-jet-vet-bun-run.png": ["jet","vet","bun","run"], "v2-fun-tag-rag-wag.png": ["fun","tag","rag","wag"],
          "v2-hill-pill-drill-grill.png": ["hill","pill","drill","grill"], "v2-sack-snack-track-stack.png": ["sack","snack","track","stack"],
          "v2-ring-king-swing-wing.png": ["ring","king","swing","wing"], "v2-sock-rock-lock-clock.png": ["sock","rock","lock","clock"],
          "v2-mop-top-hop-pop.png": ["mop","top","hop","pop"], "v2-bed-red-sled-shed.png": ["bed","red","sled","shed"],
          "v2-tap-nap-clap-star.png": ["tap","nap","clap","_star"],
          # re-draw: the first tin read as a tube and the first map had eye-like marks (later entries win)
          "v2-fix-tin-map-pencil-apple.png": ["tin","map","_pencil","_apple"],
          # code-drawn flat pictures (scripts/_fixsheet.ts style, D-77): cot read as a table, pin as a stick, den was faint; wing is tinted below
          "v2-fix-cot-pin-wing-den.png": ["cot","pin","_wing","den"]}
# The cast is one row of four characters; cut by shape, left to right.
LINEUPS = {"v2-pals.png": ["pal0","pal1","pal2","pal3"]}
HUE = {"red": 2, "blue": 222, "green": 115, "yellow": 50}
BASE = {"hat": "red", "book": "red", "mat": "green", "fan": "green", "cap": "blue", "bag": "blue", "pen": "blue"}
VARIANTS = [(n,c) for n in ("hat","bag","cap","pen","book") for c in ("red","blue","green","yellow")] + [("fan","yellow"),("mat","green")]
SIZE = 384

def matte(im):
    im = im.convert("RGB"); w, h = im.size
    work = im.copy(); key = (255, 0, 255)
    for xy in [(0,0),(w-1,0),(0,h-1),(w-1,h-1),(w//2,0),(w//2,h-1),(0,h//2),(w-1,h//2)]:
        ImageDraw.floodfill(work, xy, key, thresh=38)
    a = np.array(work); bg = (a[:,:,0]==255)&(a[:,:,1]==0)&(a[:,:,2]==255)
    rgb = np.array(im).astype(np.float32)
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    # soften the fringe: edge pixels next to background get alpha from how far they are from white
    ring = np.array(Image.fromarray((bg*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
    ring &= ~bg
    dark = 255 - rgb.min(axis=2)
    alpha = np.where(ring, np.clip(dark*1.6, 0, 255), alpha).astype(np.uint8)
    out = np.dstack([rgb.astype(np.uint8), alpha])
    # un-mix white from semi-transparent ring so no halo on coloured backgrounds
    af = alpha.astype(np.float32)/255
    for c in range(3):
        ch = out[:,:,c].astype(np.float32)
        out[:,:,c] = np.where(ring & (af>0.05), np.clip((ch-255*(1-af))/np.maximum(af,0.05),0,255), ch).astype(np.uint8)
    return Image.fromarray(out, "RGBA")

def finish(res):
    bbox = res.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()
    res = res.crop(bbox); s = max(res.size); pad = int(s*0.04)
    sq = Image.new("RGBA", (s+2*pad, s+2*pad), (0,0,0,0))
    sq.paste(res, ((s-res.size[0])//2+pad, (s-res.size[1])//2+pad))
    return sq.resize((SIZE, SIZE), Image.LANCZOS)


def regions(rgba):
    """Separate shapes in a cut-out (found on a quarter-size copy): full-size label map and (pixels, centre x, label, touches edge)."""
    from collections import deque
    W, H = rgba.size; f = 4
    a = np.array(rgba.getchannel("A")) > 24
    small = np.array(Image.fromarray((a*255).astype(np.uint8)).resize((W//f, H//f), Image.BOX).filter(ImageFilter.MaxFilter(3))) > 0
    h, w = small.shape; lab = np.zeros((h, w), np.int32); comps = []
    for y0 in range(h):
        for x0 in range(w):
            if not small[y0, x0] or lab[y0, x0]: continue
            k = len(comps) + 1; lab[y0, x0] = k; q = deque([(y0, x0)]); n_px = 0; sx = 0; edge = False
            while q:
                y, x = q.popleft(); n_px += 1; sx += x
                if y in (0, h-1) or x in (0, w-1): edge = True
                for yy, xx in ((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
                    if 0 <= yy < h and 0 <= xx < w and small[yy, xx] and not lab[yy, xx]:
                        lab[yy, xx] = k; q.append((yy, xx))
            comps.append((n_px, sx / n_px, k, edge))
    full = np.array(Image.fromarray(np.minimum(lab, 255).astype(np.uint8)).resize((W, H), Image.NEAREST))
    return full, comps

def keep(rgba, labels, full):
    arr = np.array(rgba).copy(); arr[:, :, 3] = np.where(np.isin(full, labels), arr[:, :, 3], 0)
    return Image.fromarray(arr, "RGBA")

def cut(im):
    """One picture from a sheet quarter; bits of a neighbouring picture that poke in from the edge are dropped."""
    rgba = matte(im); full, comps = regions(rgba)
    if not comps: return finish(rgba)
    big = max(comps)[2]
    return finish(keep(rgba, [k for _, _, k, edge in comps if k == big or not edge], full))

def ten_dots(im):
    """The drawn "ten" had 8 dots; keep its 10 and one dot, and lay out exactly ten dots (2 rows of 5)."""
    rgba = matte(im); full, comps = regions(rgba); H = rgba.size[1]
    ys = {k: np.nonzero(full == k)[0].mean() for _, _, k, _ in comps}
    dots = [c for c in comps if ys[c[2]] > H*0.55 and c[0] < max(comps)[0]*0.5]
    digits = [c[2] for c in comps if c not in dots and not c[3]]
    if len(dots) < 2: return finish(rgba)
    base = keep(rgba, digits, full); dk = max(dots)[2]
    dot = keep(rgba, [dk], full); dot = dot.crop(dot.getchannel("A").getbbox())
    bb = base.getchannel("A").getbbox(); cx = (bb[0]+bb[2])//2; d = dot.size[0]; gap = int(d*0.55)
    rowW = 5*d + 4*gap; out = Image.new("RGBA", (max(rgba.size[0], rowW+40), bb[3] + 2*d + gap + 60), (0,0,0,0))
    out.alpha_composite(base.crop((0, 0, rgba.size[0], bb[3]+10)), ((out.size[0]-rgba.size[0])//2, 0))
    x0 = cx + (out.size[0]-rgba.size[0])//2 - rowW//2
    for r in range(2):
        for i in range(5): out.alpha_composite(dot, (x0 + i*(d+gap), bb[3] + 30 + r*(d+gap)))
    return finish(out)

def shapes(im, n):
    """The n biggest separate shapes in a white-background picture, left to right, each as its own RGBA cut-out."""
    rgba = matte(im); full, comps = regions(rgba)
    big = sorted(sorted(comps, key=lambda c: -c[0])[:n], key=lambda c: c[1])
    return [finish(keep(rgba, [k], full)) for _, _, k, _ in big]

def hsv(im):
    a = np.array(im).astype(np.float32)/255
    r,g,b = a[:,:,0],a[:,:,1],a[:,:,2]; mx = a[:,:,:3].max(2); mn = a[:,:,:3].min(2); d = mx-mn
    h = np.zeros_like(mx); m = d>1e-6
    h = np.where(m&(mx==r), ((g-b)/np.where(m,d,1))%6, h); h = np.where(m&(mx==g), (b-r)/np.where(m,d,1)+2, h); h = np.where(m&(mx==b), (r-g)/np.where(m,d,1)+4, h)
    return h*60, np.where(mx>0, d/np.maximum(mx,1e-6), 0), mx, a[:,:,3]
def unhsv(h,s,v,al):
    h = (h%360)/60; i = np.floor(h); f = h-i; p=v*(1-s); q=v*(1-s*f); t=v*(1-s*(1-f)); i=i.astype(int)%6
    r = np.choose(i,[v,q,p,p,t,v]); g = np.choose(i,[t,v,v,q,p,p]); b = np.choose(i,[p,p,t,v,v,q])
    return Image.fromarray((np.dstack([r,g,b,al])*255).astype(np.uint8),"RGBA")
def near(h, c, tol): return np.abs(((h-c+180)%360)-180) < tol
def recolour(im, src, dst, swap=True):
    if src == dst: return im
    h,s,v,al = hsv(im); col = (s>0.35)&(v>0.45)
    wide = near(h,HUE[src],50)&col&(al>0.5)  # this picture's own shade of the source colour (v2 greens lean teal)
    c = float(np.median(h[wide])) if wide.sum() > 50 else HUE[src]
    a = near(h,c,28)&col; b = near(h,HUE[dst],22)&col
    h2 = np.where(a, HUE[dst]+(h-c), h); h2 = np.where(b & swap, HUE[src]+(h-HUE[dst]), h2)
    s2 = s.copy(); v2 = v.copy()
    if dst == "yellow": v2 = np.where(a, np.minimum(1, v*1.4), v2)
    if dst == "blue": v2 = np.where(a, v*0.92, v2)
    if dst == "green": s2 = np.where(a, s*0.78, s2); v2 = np.where(a, v*0.72, v2)  # calm leaf green, not neon
    return unhsv(h2,s2,v2,al)
def lowink(im):
    a = np.array(im).astype(np.float32); lum = (0.3*a[:,:,0]+0.59*a[:,:,1]+0.11*a[:,:,2])
    sat = (a[:,:,:3].max(2)-a[:,:,:3].min(2))
    line = (lum < 95) & (a[:,:,3] > 128)  # navy outlines, never the transparent surround
    out = np.zeros_like(a); out[:,:,0:3] = 255; out[line] = [20,20,60,255]; out[:,:,3] = np.where(line, 255, a[:,:,3])
    return Image.fromarray(out.astype(np.uint8),"RGBA")
def tint_white(im, rgb):
    """White fills inside a picture become a light colour (the wing was white feathers on a white page)."""
    a = np.array(im).copy(); m = (a[:,:,:3].min(axis=2) > 214) & (a[:,:,3] > 128)
    a[m, 0], a[m, 1], a[m, 2] = rgb
    return Image.fromarray(a, "RGBA")
def b64(im, q=86):
    buf = io.BytesIO(); im.save(buf, "WEBP", quality=q, method=6); return base64.b64encode(buf.getvalue()).decode()

entries = {}
for sheet, names in SHEETS.items():
    im = Image.open(f"{SRC}/{sheet}"); w,h = im.size
    for i, n in enumerate(names):
        if n.startswith("_"): continue
        quarter = im.crop(((i%2)*w//2, (i//2)*h//2, (i%2+1)*w//2, (i//2+1)*h//2))
        q = ten_dots(quarter) if n == "ten" else cut(quarter)
        if n == "wing": q = tint_white(q, (150, 202, 244))
        q.save(f"{OUT}/{n}.png"); entries[n] = q
for sheet, names in LINEUPS.items():
    for n, q in zip(names, shapes(Image.open(f"{SRC}/{sheet}"), len(names))):
        q.save(f"{OUT}/{n}.png"); entries[n] = q
out = {}
for n, im in entries.items():
    out[n] = b64(im)
    if not n.startswith("pal"): out[n+"|low"] = b64(lowink(im), 80)
for n, c in VARIANTS:
    v = recolour(entries[n], BASE[n], c, swap=(n!="fan")); out[f"{n}:{c}"] = b64(v); v.save(f"{OUT}/{n}-{c}.png")
def write(name, const, items):
    with open(f"{ROOT}/packages/art/src/{name}.ts","w") as f:
        f.write("// GENERATED by scripts/art/process.py from packages/art/assets/src. Do not edit by hand.\n")
        f.write(f"export const {const}: Record<string, string> = {{\n")
        for k,v in items: f.write(f'  "{k}": "{v}",\n')
        f.write("};\n")
    return os.path.getsize(f"{ROOT}/packages/art/src/{name}.ts")//1024
print("vocab KB", write("generated", "ART_WEBP", [(k,v) for k,v in out.items() if not k.startswith("pal")]))
print("pals KB", write("pals-data", "PAL_WEBP", [(k,v) for k,v in out.items() if k.startswith("pal")]))

# characters as standalone files for the website
import os
os.makedirs("apps/web/public/art", exist_ok=True)
for i in range(4):
    entries[f"pal{i}"].save(f"apps/web/public/art/pal{i}.webp", "WEBP", quality=88, method=6)
