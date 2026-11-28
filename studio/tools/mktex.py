"""Make one text texture with Titan One (run with a python that has Pillow). argv[1] = json args."""
import json, sys, os
from PIL import Image, ImageDraw, ImageFont
a = json.loads(sys.argv[1])
path, text, fg, bg, size, pad, font = a["path"], a["text"], a["fg"], a["bg"], a["size"], a["pad"], a["font"]
im = Image.new("RGB", size, bg)
d = ImageDraw.Draw(im)
lines = text.split("\n")
fs = size[1]
while fs > 10:
    f = ImageFont.truetype(font, fs)
    ws = [d.textbbox((0, 0), ln, font=f) for ln in lines]
    tw = max(b[2] - b[0] for b in ws)
    th = sum(b[3] - b[1] for b in ws) + (len(lines) - 1) * fs * 0.15
    if tw <= size[0] - 2 * pad and th <= size[1] - 2 * pad:
        break
    fs -= 4
y = (size[1] - th) / 2
for ln, b in zip(lines, ws):
    d.text(((size[0] - (b[2] - b[0])) / 2 - b[0], y - b[1]), ln, font=f, fill=fg)
    y += (b[3] - b[1]) + fs * 0.15
im.save(path)
