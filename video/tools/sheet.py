# -*- coding: utf-8 -*-
"""Контактные листы для проверки: кадр каждые 0,5 с, по 44 кадра на лист.
  python tools/sheet.py out/film.mp4 out/sheets [--step 0.5] [--cols 11] [--rows 4] [--w 216]
Смотреть листы глазами (Read) и отдавать проверяющему агенту.
"""
import sys as _sys
try:  # русский вывод в любом терминале Windows
    _sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    _sys.stderr.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass
import argparse, os, subprocess, glob

ap = argparse.ArgumentParser()
ap.add_argument("video"); ap.add_argument("outdir")
ap.add_argument("--step", type=float, default=0.5)
ap.add_argument("--cols", type=int, default=11)
ap.add_argument("--rows", type=int, default=4)
ap.add_argument("--w", type=int, default=216)
a = ap.parse_args()
os.makedirs(a.outdir, exist_ok=True)
for f in glob.glob(os.path.join(a.outdir, "sheet_*.jpg")):
    os.remove(f)
vf = f"fps={1 / a.step},scale={a.w}:-1,tile={a.cols}x{a.rows}"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.video, "-vf", vf, "-q:v", "3", os.path.join(a.outdir, "sheet_%02d.jpg")], check=True)
files = sorted(glob.glob(os.path.join(a.outdir, "sheet_*.jpg")))
per = a.cols * a.rows * a.step
for i, f in enumerate(files):
    print(f"{f}: {i * per:.0f}–{(i + 1) * per:.0f} c (слева направо, сверху вниз, шаг {a.step} c)")
