#!/usr/bin/env python3
import sys as _sys
try:  # русский вывод в любом терминале Windows
    _sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    _sys.stderr.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass
# -*- coding: utf-8 -*-
"""Процедурные звуки для роликов «Ты в истории». Только numpy.

    python tools/sfx.py                 # сгенерировать всё в public/sfx/
    python tools/sfx.py --out DIR       # в другую папку
    python tools/sfx.py fire_loop bell  # только выбранные

Все файлы: wav 44.1 кГц, моно, 16 бит, пик -3 дБ. Файлы *_loop зациклены без шва (8 с).
donkey.wav / donkey_long.wav — НЕ синтез, а запись CC0 (см. sources.md), этот скрипт их не трогает.
"""
import math
import os
import sys
import wave

import numpy as np

SR = 44100
RNG = np.random.default_rng(20261125)


# ---------- помощники ----------
def noise(n):
    return RNG.standard_normal(int(n))


def filt(x, lo=None, hi=None, order=4):
    """Фильтр через БПФ (круговой: отфильтрованный шум зацикливается без шва)."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1.0 / SR)
    m = np.ones_like(f)
    if lo:
        m *= 1.0 / np.sqrt(1.0 + (lo / np.maximum(f, 1e-6)) ** (2 * order))
    if hi:
        m *= 1.0 / np.sqrt(1.0 + (f / hi) ** (2 * order))
    return np.fft.irfft(X * m, len(x))


def tt(sec):
    return np.arange(int(sec * SR)) / SR


def smooth_rand(n, hz):
    """Плавная случайная огибающая 0..1 (круговая)."""
    x = filt(noise(n), None, hz, order=2)
    x -= x.min()
    return x / (x.max() + 1e-9)


def fade(x, a=0.004, r=0.02):
    x = x.copy()
    na, nr = int(a * SR), int(r * SR)
    if na:
        x[:na] *= np.linspace(0, 1, na)
    if nr:
        x[-nr:] *= np.linspace(1, 0, nr)
    return x


def place(out, x, t, gain=1.0, wrap=False):
    i = int(t * SR)
    if wrap:
        idx = (i + np.arange(len(x))) % len(out)
        np.add.at(out, idx, x * gain)
    else:
        x = x[: max(0, len(out) - i)]
        out[i:i + len(x)] += x * gain


def loopify(x, n, xf):
    """Зацикливание кроссфейдом: хвост длиной xf вливается в начало."""
    out = x[:n].copy()
    a = np.linspace(0, 1, xf)
    out[:xf] = x[:xf] * np.sqrt(a) + x[n:n + xf] * np.sqrt(1 - a)
    return out


def glide(f0, f1, n, curve=1.0):
    return f0 + (f1 - f0) * np.linspace(0, 1, n) ** curve


def osc(freq):
    """Синус с переменной частотой (freq — массив Гц)."""
    return np.sin(2 * np.pi * np.cumsum(freq) / SR)


def partials(base, ratios, decays, amps, sec):
    t = tt(sec)
    x = np.zeros(len(t))
    for r, d, a in zip(ratios, decays, amps):
        x += a * np.sin(2 * np.pi * base * r * t + RNG.uniform(0, 6.28)) * np.exp(-t * d)
    return x


def ks(freq, sec, bright=0.6, t60=2.0):
    n_int = max(2, int(round(SR / freq)))
    n_per = int(math.ceil(sec * SR / n_int)) + 1
    buf = RNG.uniform(-1, 1, n_int)
    for _ in range(int((1 - bright) * 14) + 2):
        buf = 0.5 * (buf + np.roll(buf, 1))
    buf -= buf.mean()
    s = float(np.clip(0.5 * (170.0 / freq) ** 0.5, 0.1, 0.5))
    decay = 10 ** (-3.0 / (t60 * freq))
    out = np.empty(n_per * n_int)
    for i in range(n_per):
        out[i * n_int:(i + 1) * n_int] = buf
        buf = decay * ((1 - s) * buf + s * np.roll(buf, 1))
    return out[: int(sec * SR)]


# ---------- фоны (8 с, бесшовные) ----------
def fire_loop():
    n = 8 * SR
    x = filt(noise(n), 30, 350) * (0.55 + 0.45 * smooth_rand(n, 0.7))
    x /= np.abs(x).max()
    x += 0.10 * filt(noise(n), 1500, 7000) / 0.3 * (0.4 + 0.6 * smooth_rand(n, 2.0)) * 0.3
    for _ in range(130):  # треск
        ln = RNG.uniform(0.002, 0.02)
        c = filt(noise(ln * SR + 64), 900, 8000) * np.exp(-tt(ln + 64 / SR)[: int(ln * SR + 64)] * RNG.uniform(150, 600))
        place(x, c / (np.abs(c).max() + 1e-9), RNG.uniform(0, 8), RNG.lognormal(-1.6, 0.6), wrap=True)
    for _ in range(7):  # щелчки поленьев
        c = filt(noise(0.05 * SR), 300, 2500) * np.exp(-tt(0.05) * 90)
        place(x, c / np.abs(c).max(), RNG.uniform(0, 8), RNG.uniform(0.35, 0.7), wrap=True)
    return x


def wind_loop():
    n = 8 * SR
    x = np.zeros(n)
    for (lo, hi), w in zip([(110, 380), (300, 900), (700, 1800), (1500, 3600)], [1.0, 0.7, 0.33, 0.1]):
        b = filt(noise(n), lo, hi, order=2)
        x += w * b / np.abs(b).max() * (0.15 + 0.85 * smooth_rand(n, 0.4) ** 2)
    return x * (0.45 + 0.55 * smooth_rand(n, 0.18))


def crowd_loop():
    n, xf = 8 * SR, SR
    m = n + xf
    x = np.zeros(m)
    for _ in range(34):  # голоса: пила с плавающей высотой + две форманты + «слоги»
        f0 = RNG.uniform(85, 190) * (1 + 0.18 * (smooth_rand(m, 1.5) - 0.5))
        ph = np.cumsum(f0) / SR
        src = 2 * (ph % 1.0) - 1 + 0.3 * noise(m)
        f1, f2 = RNG.uniform(300, 800), RNG.uniform(950, 2200)
        v = filt(src, f1 * 0.8, f1 * 1.25, order=2) + 0.5 * filt(src, f2 * 0.85, f2 * 1.2, order=2)
        v *= smooth_rand(m, RNG.uniform(3.0, 5.5)) ** 3 * (0.3 + 0.7 * smooth_rand(m, 0.3))
        x += v / (np.abs(v).max() + 1e-9) * RNG.uniform(0.4, 1.0)
    x = filt(x, 120, 3200, order=2)
    x /= np.abs(x).max()
    r = filt(noise(m), 40, 160)
    x += 0.25 * r / np.abs(r).max()  # топот, движение
    return loopify(x, n, xf)


def night_loop():
    n = 8 * SR
    t = np.arange(n) / SR
    x = np.zeros(n)
    for f, per, npulse, amp, ph in [(4312.5, 0.5, 3, 1.0, 0.0), (4875.0, 0.8, 4, 0.6, 0.31), (3987.5, 1.0, 3, 0.45, 0.62),
                                    (5250.0, 0.4, 2, 0.3, 0.17), (4600.0, 1.6, 5, 0.5, 0.9)]:
        tp = (t + ph) % per
        pulse = np.zeros(n)
        for k in range(npulse):
            c = 0.02 + k * 0.026
            pulse += np.exp(-0.5 * ((tp - c) / 0.0045) ** 2)
        lfo = 0.6 + 0.4 * np.sin(2 * np.pi * RNG.integers(1, 4) * t / 8 + RNG.uniform(0, 6.28))
        x += amp * np.sin(2 * np.pi * f * t) * pulse * lfo
    h = filt(noise(n), 1800, 9000, order=2)
    x += 0.015 * h / np.abs(h).max()
    lo = filt(noise(n), 60, 300, order=2)
    x += 0.05 * lo / np.abs(lo).max()
    return x


def water_loop():
    n = 8 * SR
    t = np.arange(n) / SR
    ph = (t / 4.0) % 1.0  # две волны за цикл
    swell = np.where(ph < 0.3, (ph / 0.3) ** 2, np.exp(-(ph - 0.3) * 3.2))
    swell = filt(swell, None, 3, order=2)
    w = filt(noise(n), 300, 5000, order=2)
    lo = filt(noise(n), 50, 300, order=2)
    sp = filt(noise(n), 4000, 11000, order=2)
    x = w / np.abs(w).max() * (0.12 + 0.88 * swell) + 0.5 * lo / np.abs(lo).max() * (0.4 + 0.6 * swell)
    x += 0.35 * sp / np.abs(sp).max() * np.roll(swell, int(0.25 * SR)) ** 3
    for _ in range(9):  # плеск
        d = drop()[: int(0.2 * SR)]
        place(x, d / np.abs(d).max(), RNG.uniform(0, 8), RNG.uniform(0.03, 0.1), wrap=True)
    return x


# ---------- переходы и акценты ----------
def _sweep(sec, f_lo, f_hi, nb, rising=True):
    n = int(sec * SR)
    t = np.linspace(0, 1, n)
    edges = np.geomspace(f_lo, f_hi, nb + 1)
    src = noise(n + 2048)
    x = np.zeros(n)
    for i in range(nb):
        b = filt(src, edges[i], edges[i + 1], order=3)[1024:1024 + n]
        c = (i + 0.5) / nb
        c = c if rising else 1 - c
        c = 0.2 + 0.6 * c
        x += b / (np.abs(b).max() + 1e-9) * np.exp(-0.5 * ((t - c) / 0.17) ** 2)
    return fade(x * np.sin(np.pi * t) ** 0.7, 0.01, 0.03)


def whoosh():
    return _sweep(0.42, 250, 9000, 7, True)


def whoosh_low():
    return _sweep(0.7, 60, 1100, 6, False)


def thud():
    t = tt(0.45)
    x = osc(45 + 55 * np.exp(-t * 30)) * np.exp(-t * 11)
    x += 0.5 * filt(noise(len(t)), 80, 700) / 0.3 * 0.3 * np.exp(-t * 45)
    return fade(x, 0.001, 0.05)


def pluck():
    x = ks(220.0, 1.6, 0.75, 1.6) + 0.5 * ks(440.0, 1.6, 0.75, 1.2)
    return fade(x, 0.002, 0.2)


def bell():
    x = partials(196.0, [0.56, 0.92, 1.19, 1.71, 2.0, 2.74, 3.0, 3.76, 4.07],
                 [0.7, 0.9, 1.3, 1.6, 1.1, 2.2, 2.6, 3.5, 4.0], [0.5, 1.0, 0.7, 0.5, 0.8, 0.35, 0.3, 0.18, 0.12], 4.0)
    t = tt(4.0)
    x += 0.25 * filt(noise(len(t)), 1500, 7000) * np.exp(-t * 60) / 0.3 * 0.3
    return fade(x, 0.001, 0.4)


def _step(g=1.0):
    t = tt(0.3)
    x = 0.8 * osc(60 + 40 * np.exp(-t * 50)) * np.exp(-t * 32)
    s = filt(noise(len(t)), 400, 3000, order=2)
    x += 0.5 * s / np.abs(s).max() * np.exp(-t * 28) * np.minimum(1, t / 0.004)
    toe = filt(noise(len(t)), 800, 4000, order=2)
    x += 0.2 * np.roll(toe / np.abs(toe).max() * np.exp(-t * 45), int(0.085 * SR)) * (t > 0.085)
    return x * g


def steps():
    x = np.zeros(int(2.2 * SR))
    for i, t0 in enumerate([0.02, 0.54, 1.05, 1.58]):
        place(x, _step(RNG.uniform(0.8, 1.0)), t0 + RNG.uniform(-0.015, 0.015))
    return fade(x, 0.001, 0.1)


def _clop(g=1.0, f=1.0):
    t = tt(0.16)
    c = filt(noise(len(t)), 450 * f, 1700 * f, order=3)
    x = c / np.abs(c).max() * np.exp(-t * 65)
    x += 0.7 * osc(110 * f + 60 * np.exp(-t * 60)) * np.exp(-t * 40)
    return x * g


def hooves():
    x = np.zeros(int(2.0 * SR))
    t0 = 0.03
    while t0 < 1.8:
        for off, g, f in [(0.0, 0.7, 1.1), (0.095, 0.85, 0.95), (0.2, 1.0, 0.85)]:
            place(x, _clop(g * RNG.uniform(0.85, 1.0), f * RNG.uniform(0.92, 1.08)), t0 + off + RNG.uniform(-0.008, 0.008))
        t0 += 0.43
    return fade(x, 0.001, 0.12)


def paper():
    n = int(0.9 * SR)
    x = filt(noise(n), 2500, 10000, order=2)
    e = smooth_rand(n, 22) ** 3 * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.6
    return fade(x * e, 0.01, 0.05)


def _clink(base=2140.0, sec=0.6, hard=1.0):
    x = partials(base, [1.0, 1.547, 2.276, 2.91, 3.79, 4.61], [9, 12, 16, 22, 30, 40], [1.0, 0.7, 0.55, 0.4, 0.3, 0.2], sec)
    t = tt(sec)
    x += hard * 0.5 * filt(noise(len(t)), 3000, 12000, order=2) * np.exp(-t * 400)
    return x


def clink():
    x = np.zeros(int(0.7 * SR))
    place(x, _clink(2140, 0.6), 0.0)
    place(x, _clink(2530, 0.5), 0.11, 0.6)
    return fade(x, 0.0005, 0.08)


def drop():
    t = tt(0.35)
    x = osc(600 + 900 * (1 - np.exp(-t * 45))) * np.exp(-t * 28) * np.minimum(1, t / 0.003)
    t2 = tt(0.2)
    b = osc(1100 + 700 * (1 - np.exp(-t2 * 60))) * np.exp(-t2 * 45) * np.minimum(1, t2 / 0.003)
    place(x, b, 0.09, 0.35)
    return fade(x, 0.001, 0.04)


def creak():
    n = int(1.3 * SR)
    u = np.linspace(0, 1, n)
    f0 = 70 + 70 * np.sin(np.pi * u) ** 2 + 14 * (smooth_rand(n, 9) - 0.5)
    ph = (np.cumsum(f0) / SR) % 1.0
    src = (1 - ph) ** 6  # острые импульсы «прилип-сорвался»
    x = filt(src, 500, 1300, order=2) + 0.7 * filt(src, 1700, 3200, order=2)
    x *= np.sin(np.pi * u) ** 0.5 * (0.6 + 0.4 * smooth_rand(n, 6))
    return fade(x, 0.02, 0.1)


def coins():
    x = np.zeros(int(1.0 * SR))
    for t0 in np.sort(RNG.uniform(0, 0.5, 7)):
        place(x, _clink(RNG.uniform(2600, 4800), 0.35, 0.7), t0, RNG.uniform(0.4, 1.0))
    return fade(x, 0.0005, 0.1)


def arrow():
    x = np.zeros(int(0.95 * SR))
    n = int(0.3 * SR)
    f = glide(3400, 1700, n, 0.7) * (1 + 0.04 * filt(noise(n), None, 400, order=2) / 0.05 * 0.05)
    w = osc(f) * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5
    a = filt(noise(n), 1200, 6000, order=2)
    place(x, 0.35 * w + 0.5 * a / np.abs(a).max() * np.linspace(0.1, 1, n) ** 2 * np.sin(np.pi * np.linspace(0, 1, n)), 0.0)
    t = tt(0.25)
    th = osc(170 + 90 * np.exp(-t * 80)) * np.exp(-t * 26)
    k = filt(noise(len(t)), 700, 4500, order=2)
    th += 0.7 * k / np.abs(k).max() * np.exp(-t * 110)
    place(x, th, 0.3, 1.2)
    t = tt(0.6)
    tw = np.sin(2 * np.pi * 310 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 38 * t)) * np.exp(-t * 9)
    place(x, tw, 0.31, 0.25)
    return fade(x, 0.005, 0.08)


def heartbeat():
    x = np.zeros(int(0.95 * SR))
    for t0, f, g in [(0.02, 52, 1.0), (0.30, 66, 0.75)]:
        t = tt(0.3)
        place(x, osc(f + 30 * np.exp(-t * 40)) * np.exp(-t * 20) * np.minimum(1, t / 0.008), t0, g)
    return fade(filt(x, 30, 220, order=2), 0.002, 0.1)


def rise():
    n = int(2.0 * SR)
    u = np.linspace(0, 1, n)
    x = 0.5 * osc(glide(80, 330, n, 2.0)) * (0.7 + 0.3 * np.sin(2 * np.pi * glide(4, 16, n).cumsum() / SR))
    x += 0.3 * osc(glide(120, 495, n, 2.0))
    src = noise(n + 2048)
    for i, (lo, hi) in enumerate([(200, 500), (500, 1200), (1200, 3000), (3000, 7000)]):
        b = filt(src, lo, hi, order=2)[1024:1024 + n]
        x += 0.5 * b / np.abs(b).max() * np.clip((u - 0.18 * i) / (1 - 0.18 * i), 0, 1) ** 2
    return fade(x * u ** 2.2, 0.02, 0.03)


def sting():
    t = tt(3.0)
    x = osc(38 + 26 * np.exp(-t * 14)) * np.exp(-t * 1.9)
    r = filt(noise(len(t)), 40, 260, order=2)
    x += 0.5 * r / np.abs(r).max() * np.exp(-t * 5)
    s = ks(73.42, 3.0, 0.5, 3.0)
    x += 0.5 * s / np.abs(s).max()
    k = filt(noise(len(t)), 300, 2500, order=2)
    x += 0.25 * k / np.abs(k).max() * np.exp(-t * 60)
    return fade(x, 0.002, 0.5)


def chain():
    x = np.zeros(int(1.4 * SR))
    ts = np.concatenate([RNG.uniform(0.0, 0.35, 8), RNG.uniform(0.45, 0.8, 7), RNG.uniform(0.85, 1.05, 3)])
    for t0 in ts:
        place(x, _clink(RNG.uniform(1300, 3600), 0.22, 1.0), t0, RNG.uniform(0.3, 1.0))
    r = filt(noise(len(x)), 2500, 9000, order=2)
    x += 0.15 * r / np.abs(r).max() * smooth_rand(len(x), 14) ** 2 * (np.arange(len(x)) < 1.05 * SR)
    return fade(x, 0.0005, 0.15)


def hammer():
    x = partials(1130.0, [1.0, 2.04, 3.28, 5.22, 7.1], [5, 7, 10, 16, 24], [1.0, 0.8, 0.55, 0.35, 0.2], 1.0)
    t = tt(1.0)
    k = filt(noise(len(t)), 1500, 10000, order=2)
    x += 1.2 * k / np.abs(k).max() * np.exp(-t * 250)
    x += 0.9 * osc(70 + 60 * np.exp(-t * 60)) * np.exp(-t * 25)
    return fade(x, 0.0005, 0.15)


SOUNDS = [fire_loop, wind_loop, crowd_loop, night_loop, water_loop, whoosh, whoosh_low, thud, pluck, bell, steps,
          hooves, paper, clink, drop, creak, coins, arrow, heartbeat, rise, sting, chain, hammer]


def save(path, x, peak_db=-3.0):
    x = np.asarray(x, dtype=float)
    x = x - x.mean()
    x *= 10 ** (peak_db / 20.0) / (np.abs(x).max() + 1e-9)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())
    return len(x) / SR


if __name__ == "__main__":
    args = sys.argv[1:]
    out = os.path.join("public", "sfx")
    if "--out" in args:
        i = args.index("--out")
        out = args[i + 1]
        del args[i:i + 2]
    os.makedirs(out, exist_ok=True)
    for fn in SOUNDS:
        if args and fn.__name__ not in args:
            continue
        d = save(os.path.join(out, fn.__name__ + ".wav"), fn())
        print("%-12s %.2f s" % (fn.__name__, d))
