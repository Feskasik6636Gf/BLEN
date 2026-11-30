#!/usr/bin/env python3
import sys as _sys
try:  # русский вывод в любом терминале Windows
    _sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    _sys.stderr.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass
# -*- coding: utf-8 -*-
"""Тихая «старинная» музыка кодом: щипковые струны (Карплус-Стронг), бурдон, рамочный барабан.

Зависимости: только numpy. Выход: wav 44.1 кГц, стерео, 16 бит, пик -3 дБ.

    python tools/music.py --mood steppe --seconds 75 --bpm 96 --seed 7 --out public/audio/music.wav

--mood: medieval (дорийский, лютня) | east (хиджаз, уд) | steppe (минорная пентатоника, домбра-галоп)
        | egypt (двойной гармонический, лира + систр) | antique (фригийский, лира) | baroque (гармонический минор, арпеджио)

Строение: вступление одной струной -> остинато + мелодия -> с ~45 % бурдон и бубен ->
с ~67 % напряжение (октава выше, тремоло) -> финальный одиночный щипок с затуханием.
Мелодия: фразы по 4 такта (вопрос-ответ), форма A A' B A', секвенции, каданс на тонику.
"""
import argparse
import math
import wave

import numpy as np

SR = 44100

MOODS = {
    #            лад (полутона)           тоника(MIDI) темп  яркость остинато   барабан    звон   T60 струны
    "medieval": dict(scale=[0, 2, 3, 5, 7, 9, 10], tonic=50, bpm=88, bright=0.55, ost="lute", drum="medieval", t60=2.2),
    "east": dict(scale=[0, 1, 4, 5, 7, 8, 10], tonic=50, bpm=96, bright=0.62, ost="oud", drum="maqsum", t60=1.6),
    "steppe": dict(scale=[0, 3, 5, 7, 10], tonic=57, bpm=96, bright=0.70, ost="gallop", drum="steppe", t60=1.3),
    "egypt": dict(scale=[0, 1, 4, 5, 7, 8, 11], tonic=52, bpm=84, bright=0.75, ost="lyre", drum="sistrum", t60=2.6),
    "antique": dict(scale=[0, 1, 3, 5, 7, 8, 10], tonic=52, bpm=80, bright=0.78, ost="lyre", drum="sistrum", t60=2.8),
    "baroque": dict(scale=[0, 2, 3, 5, 7, 8, 11], tonic=50, bpm=84, bright=0.50, ost="arp", drum="none", t60=2.4),
}

BAR_PATS = [[2, 2, 2, 2], [2, 1, 1, 2, 2], [3, 1, 2, 2], [1, 1, 2, 2, 2], [2, 2, 1, 1, 2], [4, 2, 2], [3, 1, 2, 1, 1]]


def m2f(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)


def fftfilt(x, lo=None, hi=None, order=4):
    """Фильтр без сдвига фазы через БПФ (мягкие склоны)."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1.0 / SR)
    m = np.ones_like(f)
    if lo:
        m *= 1.0 / np.sqrt(1.0 + (lo / np.maximum(f, 1e-6)) ** (2 * order))
    if hi:
        m *= 1.0 / np.sqrt(1.0 + (f / hi) ** (2 * order))
    return np.fft.irfft(X * m, len(x))


def ks_pluck(freq, ring, rng, bright=0.6, t60=2.0, pick=0.18):
    """Щипок струны: Карплус-Стронг по периодам + передискретизация до точной высоты."""
    n_int = max(2, int(round(SR / freq)))
    n_per = int(math.ceil(ring * SR / n_int)) + 1
    buf = rng.uniform(-1.0, 1.0, n_int)
    for _ in range(int(round((1.0 - bright) * 14)) + 2):
        buf = 0.5 * (buf + np.roll(buf, 1))
    p = max(1, int(n_int * pick))
    buf = buf - 0.6 * np.roll(buf, p)  # гребёнка «место щипка»
    buf -= buf.mean()
    buf /= np.abs(buf).max() + 1e-9
    s = float(np.clip(0.5 * (170.0 / freq) ** 0.5, 0.10, 0.5))  # высокие ноты гасим мягче
    decay = 10 ** (-3.0 / (t60 * freq))
    out = np.empty(n_per * n_int)
    for i in range(n_per):
        out[i * n_int:(i + 1) * n_int] = buf
        buf = decay * ((1.0 - s) * buf + s * np.roll(buf, 1))
    ratio = freq / (SR / (n_int + s))  # +s: задержка фильтра в петле
    m = int(len(out) / ratio)
    out = np.interp(np.arange(m) * ratio, np.arange(len(out)), out)
    n = min(len(out), int(ring * SR))
    out = out[:n]
    a = int(0.002 * SR)
    out[:a] *= np.linspace(0, 1, a)
    r = min(n, int(0.06 * SR))
    out[-r:] *= np.linspace(1, 0, r)
    return out


class Mix:
    def __init__(self, seconds):
        self.n = int(seconds * SR)
        self.L = np.zeros(self.n)
        self.R = np.zeros(self.n)

    def add(self, x, t, gain=1.0, pan=0.0):
        i = int(t * SR)
        if i >= self.n or i < 0:
            return
        x = x[: self.n - i]
        a = (pan + 1.0) * math.pi / 4.0
        self.L[i:i + len(x)] += x * gain * math.cos(a)
        self.R[i:i + len(x)] += x * gain * math.sin(a)


def dum(rng):
    t = np.arange(int(0.42 * SR)) / SR
    f = 52 + 60 * np.exp(-t * 22)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8.5)
    x += 0.35 * fftfilt(rng.standard_normal(len(t)), 60, 420) * np.exp(-t * 38)
    return x


def tek(rng):
    t = np.arange(int(0.16 * SR)) / SR
    x = fftfilt(rng.standard_normal(len(t)), 900, 5200) * np.exp(-t * 48)
    x += 0.4 * np.sin(2 * np.pi * 410 * t) * np.exp(-t * 70)
    return x * 0.6


def jingle(rng):
    t = np.arange(int(0.22 * SR)) / SR
    x = fftfilt(rng.standard_normal(len(t)), 5500, 12000) * np.exp(-t * 24)
    for f in (6100, 7350, 8900):
        x += 0.25 * np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * np.exp(-t * 20)
    return x * 0.35


DRUMS = {  # 16 шагов на такт: D — «дум», T — «тек», j — бубенцы
    "medieval": "D...j...D.D.T...",
    "maqsum": "D.T...T.D...T.j.",
    "steppe": "D..tD.t.D..tD.tt",
    "sistrum": "D...j...j...j.j.",
    "none": "................",
}


def pad(freqs, dur, rng, detune=0.0):
    """Бурдон: «смычковый» слой из гармоник с медленным дыханием."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for f in freqs:
        f = f * 2 ** (detune / 1200.0)
        vib = 0.35 * np.sin(2 * np.pi * rng.uniform(4.6, 5.4) * t + rng.uniform(0, 6.28))
        for k in range(1, 9):
            amp = 1.0 / k ** 1.45
            out += amp * np.sin(2 * np.pi * f * k * t + k * 0.02 * vib * 6 + rng.uniform(0, 6.28))
    bow = 0.75 + 0.25 * np.sin(2 * np.pi * 0.21 * t + rng.uniform(0, 6.28)) * np.sin(2 * np.pi * 0.13 * t + 1.0)
    out *= bow
    out += 0.02 * fftfilt(rng.standard_normal(n), 300, 2500) * bow  # канифоль
    return fftfilt(out, 70, 1800, order=2)


def walk(rng, start, n_notes, lo, hi):
    d, degs = start, []
    for i in range(n_notes):
        if i:
            step = int(rng.choice([-2, -1, -1, 1, 1, 2]))
            if d + step < lo or d + step > hi:
                step = -step
            d += step
        degs.append(d)
    return degs


def make_phrases(rng, n, fifth):
    """Возвращает словарь фраз A, A2, B: списки (такт 0..3, сдвиг в восьмых, длина в восьмых, ступень)."""
    lo, hi = -1, n + 2
    p1 = BAR_PATS[int(rng.integers(0, 5))]
    p2 = BAR_PATS[int(rng.integers(0, 5))]
    b1 = walk(rng, int(rng.choice([0, fifth])), len(p1), lo, hi)
    # вопрос: второй такт заканчивается длинной нотой на квинте
    q_pat = [2, 2, 4] if rng.random() < 0.5 else [3, 1, 4]
    b2 = walk(rng, b1[-1], len(q_pat), lo, hi)
    b2[-1] = fifth
    b2[-2] = fifth + int(rng.choice([-1, 1]))
    # ответ: первый такт с вариацией + каданс на тонику
    b3 = list(b1)
    j = int(rng.integers(1, len(b3)))
    b3[j] = int(np.clip(b3[j] + int(rng.choice([-1, 1])), lo, hi))
    cad = ([2, 2, 4], [2, 1, 0])
    cad2 = ([1, 1, 2, 4], [1, 2, 1, 0])

    def pack(bars):
        ev = []
        for bi, (pat, degs) in enumerate(bars):
            off = 0
            for ln, dg in zip(pat, degs):
                ev.append((bi, off, ln, dg))
                off += ln
        return ev

    A = pack([(p1, b1), (q_pat, b2), (p1, b3), cad])
    b2b = list(b2)
    b2b[-1] = 1 if n >= 7 else fifth - 1
    A2 = pack([(p1, b1), (q_pat, b2b), (p1, b3), cad2])
    # B: секвенция — ячейка, повторённая ступенью ниже, затем каданс через вводный тон
    cell = walk(rng, n if rng.random() < 0.6 else fifth + 1, len(p2), fifth - 1, n + 2)
    B = pack([(p2, cell), (p2, [d - 1 for d in cell]), (p2, [d - 2 for d in cell]), ([2, 2, 4], [1, -1, 0])])
    return dict(A=A, A2=A2, B=B)


def generate(mood="medieval", seconds=60.0, seed=1, bpm=None, tonic=None):
    cfg = dict(MOODS[mood])
    bpm = float(bpm or cfg["bpm"])
    tonic = int(tonic or cfg["tonic"])
    scale, bright, t60 = cfg["scale"], cfg["bright"], cfg["t60"]
    n = len(scale)
    fifth = scale.index(7)
    rng = np.random.default_rng(seed)
    beat = 60.0 / bpm
    e8 = beat / 2.0
    bar = 4 * beat

    def deg2f(deg, octave=0):
        return m2f(tonic + 12 * octave + 12 * (deg // n) + scale[deg % n])

    t_final = max(bar * 4, seconds - 3.6)
    nbars = int(t_final // bar)
    b_intro = 2
    b_mid = max(b_intro + 4, int(round(nbars * 0.45)))
    b_tense = max(b_mid + 2, int(round(nbars * 0.67)))

    mix = Mix(seconds)
    drums = Mix(seconds)
    cache = {}

    def note(f, ring, br=bright, t6=t60):
        key = (round(f, 2), round(ring, 2), round(br, 2), int(rng.integers(0, 3)))
        if key not in cache:
            cache[key] = ks_pluck(f, ring, rng, bright=br, t60=t6)
        return cache[key]

    def human(t):
        return max(0.0, t + rng.normal(0, 0.006))

    # ---- вступление: одна струна ----
    intro = [(0, 0, 0), (0, 4, fifth), (1, 0, 0), (1, 3, fifth - 1), (1, 5, fifth), (1, 6, 0)]
    for bi, off, dg in intro:
        mix.add(note(deg2f(dg), 2.6), human(bi * bar + off * e8), 1.0 if off else 1.15, -0.15)

    # ---- мелодия ----
    ph = make_phrases(rng, n, fifth)
    form = ["A", "A2", "B", "A2"]
    b = b_intro
    k = 0
    while b < nbars:
        name = form[k % 4]
        k += 1
        for bi, off, ln, dg in ph[name]:
            bb = b + bi
            if bb >= nbars:
                continue
            t0 = bb * bar + off * e8
            tense = bb >= b_tense
            octv = 1 if tense else 0
            vel = (1.0 if off == 0 else 0.88 if off == 4 else 0.74) + rng.normal(0, 0.05)
            f = deg2f(dg, octv)
            if tense and ln >= 3:  # тремоло на длинных нотах
                reps = ln * 2
                for r in range(reps):
                    g = 0.45 + 0.4 * (r / max(1, reps - 1))
                    mix.add(note(f, 0.5, bright + 0.1, 0.8), human(t0 + r * e8 / 2), g * vel * 0.8, -0.25)
            else:
                ring = min(2.8, max(0.7, ln * e8 * 2.2))
                if mood in ("east", "egypt") and off in (0, 4) and rng.random() < 0.45:  # форшлаг
                    mix.add(note(deg2f(dg + 1, octv), 0.25), max(0, t0 - 0.07), vel * 0.4, -0.25)
                mix.add(note(f, ring), human(t0), vel * (0.8 if tense else 1.0), -0.25)
        b += 4

    # ---- остинато ----
    harm = [0, 0, -1, 0]  # опора по тактам фразы: i i VII i
    if cfg["ost"] == "arp":
        harm = [0, 3, 4, 0]  # i iv V i
    for bb in range(b_intro, nbars):
        root = harm[(bb - b_intro) % 4]
        t0 = bb * bar
        dense = bb >= b_tense
        g = 0.5 if bb < b_mid else 0.5
        ost = cfg["ost"]
        if ost == "lute":
            seq = [root, root + fifth, root + n, root + fifth, root, root + fifth, root + n, root + fifth]
            for i, dg in enumerate(seq):
                mix.add(note(deg2f(dg, -1), 1.6, bright - 0.1), human(t0 + i * e8), g * (1.0 if i % 4 == 0 else 0.7), 0.25)
        elif ost == "oud":
            seq = [(0, root, 1.0), (2, root + fifth, 0.6), (3, root + n, 0.7), (5, root + fifth, 0.6), (6, root, 0.85)]
            if dense:
                seq += [(1, root + n, 0.45), (7, root + fifth, 0.5)]
            for i, dg, v in seq:
                mix.add(note(deg2f(dg, -1), 1.5, bright - 0.1), human(t0 + i * e8), g * v, 0.25)
        elif ost == "gallop":  # домбра: восьмая + две шестнадцатых, двузвучие тоника+квинта
            for q in range(4):
                steps = [(0, 1.0), (2, 0.55), (3, 0.6)]
                if dense:
                    steps = [(0, 1.0), (1, 0.4), (2, 0.6), (3, 0.6)]
                for s16, v in steps:
                    tt = human(t0 + q * beat + s16 * e8 / 2)
                    acc = 1.0 if q in (0, 2) and s16 == 0 else 0.8
                    mix.add(note(deg2f(root, -1), 0.9, bright - 0.05, 0.9), tt, g * v * acc, 0.22)
                    mix.add(note(deg2f(root + fifth, -1), 0.9, bright - 0.05, 0.9), tt + 0.012, g * v * acc * 0.8, 0.3)
        elif ost == "lyre":
            seq = [root, root + fifth, root + n, root + fifth]
            for i, dg in enumerate(seq):
                mix.add(note(deg2f(dg, -1), 2.6), human(t0 + i * beat), g * (1.0 if i == 0 else 0.75), 0.25)
                if dense:
                    mix.add(note(deg2f(dg + 2, -1), 1.2), human(t0 + i * beat + e8), g * 0.5, 0.3)
        elif ost == "arp":
            seq = [root, root + 2, root + 4, root + 7, root + 4, root + 2, root + 4, root + 2]
            for i, dg in enumerate(seq):
                mix.add(note(deg2f(dg, -1), 1.4, bright), human(t0 + i * e8), g * (1.0 if i == 0 else 0.7), 0.25)

    # ---- барабан / бубен ----
    pat = DRUMS[cfg["drum"]]
    for bb in range(b_mid, nbars):
        dg = 0.55 if bb < b_tense else 0.8
        fade = min(1.0, (bb - b_mid + 1) / 2.0)
        for i, ch in enumerate(pat):
            tt = human(bb * bar + i * e8 / 2)
            if ch == "D":
                drums.add(dum(rng), tt, 0.30 * dg * fade, 0.0)
            elif ch == "T":
                drums.add(tek(rng), tt, 0.26 * dg * fade, 0.1)
            elif ch == "t":
                drums.add(tek(rng), tt, 0.16 * dg * fade, -0.1)
            elif ch == "j":
                drums.add(jingle(rng), tt, 0.25 * dg * fade, 0.2)
        if bb >= b_tense and cfg["drum"] != "none":
            for i in (4, 12):
                drums.add(jingle(rng), human(bb * bar + i * e8 / 2), 0.14, -0.2)

    # ---- бурдон ----
    t_pad0 = b_mid * bar - beat
    pad_len = t_final + 1.2 - t_pad0
    f0 = m2f(tonic - 12)
    for det, pn in ((-4.0, -0.5), (4.0, 0.5)):
        p = pad([f0, f0 * 1.5], pad_len, rng, det)
        t = np.arange(len(p)) / SR
        env = np.clip(t / (2 * bar), 0, 1) ** 1.5
        swell_t0 = b_tense * bar - t_pad0
        env *= 1.0 + 0.5 * np.clip((t - swell_t0) / (2 * bar), 0, 1)
        env *= np.clip((pad_len - t) / 1.6, 0, 1)
        mix.add(p * env / (np.abs(p).max() + 1e-9), t_pad0, 0.13, pn)

    # ---- финальный щипок ----
    for i, (dg, octv) in enumerate(((0, -1), (fifth, -1), (0, 0))):
        mix.add(ks_pluck(deg2f(dg, octv), 3.4, rng, bright=bright, t60=3.2), t_final + i * 0.035, 0.9 - 0.15 * i, -0.1 + 0.1 * i)

    # ---- корпус, реверберация, сведение ----
    out = []
    ir_n = int(1.4 * SR)
    ti = np.arange(ir_n) / SR
    for ch, dch in ((mix.L, drums.L), (mix.R, drums.R)):
        body = fftfilt(ch, 75, 4800, order=2)
        low = fftfilt(body, 140, 420, order=2)
        dry = body + 0.35 * low + dch
        ir = fftfilt(rng.standard_normal(ir_n), 250, 4500, order=2) * np.exp(-ti / 0.32)
        ir[: int(0.012 * SR)] = 0
        ir /= np.sqrt((ir ** 2).sum())
        nfft = 1 << int(math.ceil(math.log2(len(dry) + ir_n)))
        wet = np.fft.irfft(np.fft.rfft(dry, nfft) * np.fft.rfft(ir, nfft), nfft)[: len(dry)]
        out.append(dry + 0.22 * wet)
    st = np.stack(out, axis=1)
    fo = int(0.5 * SR)
    st[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 2
    st[: int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR))[:, None]
    st *= 10 ** (-3 / 20.0) / (np.abs(st).max() + 1e-9)
    info = dict(mood=mood, bpm=bpm, bars=nbars, bar_sec=round(bar, 3), intro_end=round(b_intro * bar, 2),
                drone_in=round(b_mid * bar, 2), tension_in=round(b_tense * bar, 2), final_pluck=round(t_final, 2))
    return st, info


def write_wav(path, st):
    data = (np.clip(st, -1, 1) * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(st.shape[1] if st.ndim > 1 else 1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="Старинная музыка кодом (щипковые, бурдон, бубен)")
    ap.add_argument("--mood", default="medieval", choices=sorted(MOODS))
    ap.add_argument("--seconds", type=float, default=60.0)
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--bpm", type=float, default=None)
    ap.add_argument("--tonic", type=int, default=None, help="MIDI-нота тоники (по умолчанию из лада)")
    ap.add_argument("--out", default="public/audio/music.wav")
    a = ap.parse_args()
    st, info = generate(a.mood, a.seconds, a.seed, a.bpm, a.tonic)
    write_wav(a.out, st)
    print("ok", a.out, "%.1f s" % (len(st) / SR), info)
