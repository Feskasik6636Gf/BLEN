#!/usr/bin/env python3
"""Подпись и стрелка «как у конкурента» поверх картинки героя на белом фоне.
   python3 make_thumbnail.py hero.png out.jpg "BORN TO" "CONQUER" [--clean]
   --clean: сначала убрать из hero.png старую чёрную надпись и стрелку справа (x > 860) и выбелить фон.
   Шрифт: Fredoka (OFL), вес 640, ширина 85 + лёгкий «рукописный» наклон букв. Размер результата: 1280x720."""
import sys, math, random, os
from collections import deque
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
USE_BALSAMIQ = '--balsamiq' in sys.argv  # Balsamiq Sans Bold: рукописный, широкий
FONT = os.path.join(HERE, 'BalsamiqSans-Bold.ttf' if USE_BALSAMIQ else 'Fredoka.ttf')
WG, WD = 640, 85

def font(size, wght=WG, wdth=WD):
    f = ImageFont.truetype(FONT, size)
    if not USE_BALSAMIQ: f.set_variation_by_axes([wght, wdth])
    return f

def line_img(text, size, seed=1, jit=1.0):
    S = 4; f = font(size * S); rnd = random.Random(seed); parts = []; x = 0
    for ch in text:
        if ch == ' ': x += int(size * S * 0.28); continue
        bb = f.getbbox(ch); sw = (int(size * S * 0.032) if USE_BALSAMIQ else 0); w, h = bb[2] - bb[0] + 2 * sw, bb[3] - bb[1] + 2 * sw; pad = int(size * S * 0.25)
        im = Image.new('L', (w + 2 * pad, h + 2 * pad), 0); ImageDraw.Draw(im).text((pad - bb[0] + sw, pad - bb[1] + sw), ch, font=f, fill=255, stroke_width=(int(size * S * 0.032) if USE_BALSAMIQ else 0), stroke_fill=255)
        im = im.rotate(rnd.uniform(-3.5, 3.5) * jit, resample=Image.BICUBIC, expand=True)
        parts.append((im, x, rnd.uniform(-0.03, 0.03) * size * S * jit)); x += w + int(size * S * 0.03)
    Wd = x + int(size * S); Ht = int(size * S * 1.6); out = Image.new('L', (Wd, Ht), 0)
    for im, px, dy in parts: out.paste(255, (int(px), int(Ht * 0.2 + dy)), im)
    out = out.crop(out.getbbox()); return out.resize((max(1, out.width // S), max(1, out.height // S)), Image.LANCZOS)

def clean(im):
    a = np.array(im.convert('RGB')).astype(int); dark = a.max(axis=2) < 90; H, W = dark.shape
    lab = np.zeros((H, W), np.int32); n = 0; sizes = {}
    for y in range(H):
        for x in range(W):
            if dark[y, x] and lab[y, x] == 0:
                n += 1; q = deque([(y, x)]); lab[y, x] = n; c = 0
                while q:
                    cy, cx = q.popleft(); c += 1
                    for dy in (-1, 0, 1):
                        for dx in (-1, 0, 1):
                            ny, nx = cy + dy, cx + dx
                            if 0 <= ny < H and 0 <= nx < W and dark[ny, nx] and lab[ny, nx] == 0: lab[ny, nx] = n; q.append((ny, nx))
                sizes[n] = c
    hero_id = max(sizes, key=sizes.get); rm = np.zeros((H, W), bool)
    for k in sizes:
        if k == hero_id: continue
        ys, xs = np.where(lab == k)
        if xs.min() >= 860 and len(xs) > 30: rm |= lab == k
    m = np.array(Image.fromarray((rm * 255).astype('uint8')).filter(ImageFilter.MaxFilter(15))) > 0
    hm = np.array(Image.fromarray(((lab == hero_id) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5))) > 0
    b = a.copy(); b[m & ~hm] = 255
    mn = b.min(axis=2); w = np.clip((mn - 226) / 17, 0, 1)[..., None]
    return Image.fromarray((b * (1 - w) + 255 * w).astype('uint8'))

def bez(p0, p1, p2, p3, n=400):
    o = []
    for i in range(n + 1):
        t = i / n; u = 1 - t
        o.append((u**3*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t**3*p3[0], u**3*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t**3*p3[1]))
    return o

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    hero, out, t1, t2 = args[:4]
    base = Image.open(hero).convert('RGB')
    if '--clean' in sys.argv: base = clean(base)
    W, H = base.size; k = W / 1671.0   # все размеры подобраны для 1671x941, дальше масштабируем
    size = 118
    while (lambda bb: (bb[3] - bb[1]) / 4)(font(size * 4).getbbox('H')) < 112: size += 2
    l1, l2 = line_img(t1, size, 3), line_img(t2, size, 4)
    mw = max(l1.width, l2.width); sc = min(1.0, 735 / mw)
    if sc < 1: l1 = l1.resize((int(l1.width * sc), int(l1.height * sc)), Image.LANCZOS); l2 = l2.resize((int(l2.width * sc), int(l2.height * sc)), Image.LANCZOS)
    cx, y1, gap = 1265 * k, 372 * k, 34 * k
    base.paste((0, 0, 0), (int(cx - l1.width * k / 2), int(y1)), l1.resize((int(l1.width * k), int(l1.height * k)), Image.LANCZOS))
    l2k = l2.resize((int(l2.width * k), int(l2.height * k)), Image.LANCZOS)
    base.paste((0, 0, 0), (int(cx - l2k.width / 2), int(y1 + l1.height * k + gap)), l2k)
    S = 4; ov = Image.new('L', (W * S, H * S), 0); d = ImageDraw.Draw(ov)
    tx, ty = 918, 214
    for a in sys.argv:
        if a.startswith('--tip='): tx, ty = [float(v) for v in a[6:].split(',')]
    pts = bez((1218 * k, 330 * k), (1214 * k, 228 * k), ((tx + 167) * k, (ty - 46) * k), (tx * k, ty * k))
    rnd = random.Random(7); p1, p2 = rnd.uniform(0, 6), rnd.uniform(0, 6)
    pts = [((x + math.sin(i / 37 + p1) * 1.6) * S, (y + math.sin(i / 29 + p2) * 1.6) * S) for i, (x, y) in enumerate(pts)]
    w = int(8.8 * k * S); r = w // 2; d.line(pts, fill=255, width=w, joint='curve')
    x1, y1_ = pts[-1]; x0, y0 = pts[-25]; ang = math.atan2(y1_ - y0, x1 - x0)
    for x, y in (pts[0], pts[-1]): d.ellipse((x - r, y - r, x + r, y + r), fill=255)
    L = 50 * k * S
    for da, ll in ((-0.72, L), (0.66, L * 0.96)):
        a = ang + math.pi + da; ex, ey = x1 + ll * math.cos(a), y1_ + ll * math.sin(a)
        mx, my = (x1 + ex) / 2 + math.sin(a) * 3 * S, (y1_ + ey) / 2 - math.cos(a) * 3 * S
        d.line([(x1, y1_), (mx, my), (ex, ey)], fill=255, width=w, joint='curve'); d.ellipse((ex - r, ey - r, ex + r, ey + r), fill=255)
    base.paste((0, 0, 0), (0, 0), ov.resize((W, H), Image.LANCZOS))
    base.resize((1280, 720), Image.LANCZOS).save(out, quality=93, optimize=True)
    print('saved', out)
if __name__ == '__main__': main()
