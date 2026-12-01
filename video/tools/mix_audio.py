#!/usr/bin/env python3
"""Сводит голос, музыку, фоновые петли и звуки по таймлайну из plan.json (кадры, 30 к/с) в один wav.
   python tools/mix_audio.py plan.json out.wav"""
import json, subprocess, sys
import numpy as np

SR = 44100
FPS = 30
plan = json.load(open(sys.argv[1]))
N = int(plan['frames'] / FPS * SR)

def load(path, stereo=True):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()

out = np.zeros((N, 2), dtype=np.float32)
def put(a, at, gain=1.0, env=None):
    s = int(at / FPS * SR)
    if s >= N: return
    e = min(N, s + len(a))
    seg = a[: e - s] * gain
    if env is not None: seg = seg * env[: e - s, None]
    out[s:e] += seg

VOICE = sys.argv[3] if len(sys.argv) > 3 else 'public/audio/voice.mp3'
MUSIC = sys.argv[4] if len(sys.argv) > 4 else 'public/audio/music.mp3'
voice = load(VOICE); put(voice, 0, 1.0)
music = load(MUSIC)[:N]
t = np.arange(len(music)) / FPS / SR * SR  # индекс в кадрах*SR... считаем через секунды
sec = np.arange(len(music)) / SR
fin = np.clip(sec / (20 / FPS), 0, 1)
fout = np.clip((plan['frames'] / FPS - sec) / (20 / FPS), 0, 1)
tail = np.clip((plan['frames'] / FPS - 5 - sec) * -1, 0, 1)  # не используется
vol = 0.17 * fin * np.clip((plan['frames'] / FPS - sec) / 5.0, 0, 1)
put(music, 0, 1.0, vol.astype(np.float32))

cache = {}
def sfx(name):
    if name not in cache: cache[name] = load(f'public/sfx/{name}.wav')
    return cache[name]

for a in plan['amb']:
    base = sfx(a['file'])
    n = int((a['to'] - a['from'] + 20) / FPS * SR)
    reps = int(np.ceil(n / len(base))) + 1
    loop = np.tile(base, (reps, 1))[:n]
    env = np.clip(np.arange(n) / (20 / FPS * SR), 0, 1) * np.clip((n - np.arange(n)) / (10 / FPS * SR), 0, 1)
    put(loop, a['from'], a['vol'], env.astype(np.float32))

for s in plan['sfx']:
    a = sfx(s['file'])[: int(3 * SR)]
    put(a, s['fr'], s['vol'])

peak = np.abs(out).max()
print('peak', peak)
if peak > 0.98: out *= 0.98 / peak
pcm = (np.clip(out, -1, 1) * 32767).astype('<i2')
import wave
w = wave.open(sys.argv[2], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
print('ok', sys.argv[2], N / SR, 's')
