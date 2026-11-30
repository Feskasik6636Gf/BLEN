# Звук (references/SOUND.md): голос public/voice.wav + саунд-дизайн (только библиотечные звуки public/sfx2, еле слышно)
# + музыка public/music.mp3 (готовый трек из assets/music скилла), тихо и с приседанием под голос. Итог out/mix.wav, −14 LUFS.
# Каты читаются из V в src/scenes/S.tsx, точечные эффекты — из SFX там же. Запуск: python aud.py
# Два шага (эффекты → один файл, потом общий микс): amix с десятками входов в ffmpeg 8.1 обрезал дорожку.
import subprocess, re, os, json
MUSIC_DB = -27      # музыка под голосом: −25…−30 (EsDeeKid обычно −28)
MUSIC_SS = 0.0      # с какой секунды трека начинать
CUT_VOL = 0.045     # «воздух» на катах
words = json.load(open("src/words.json", encoding="utf8"))
TOTAL = round((words[-1][1] if words else 60) + 1.6, 2)
src = open("src/scenes/S.tsx", encoding="utf8").read()
V = [float(x) for x in re.search(r"const V = \[(.*?)\];", src, re.S).group(1).split(",") if x.strip()]
ev = [(max(0, v - 0.33), "air_quick", CUT_VOL) for v in V[1:]]
m = re.search(r"const SFX[^=]*=\s*\[(.*?)\];", src, re.S)
if m:
    ev += [(float(a), b, float(c)) for a, b, c in re.findall(r"\[\s*([\d.]+)\s*,\s*\"(\w+)\"\s*,\s*([\d.]+)\s*\]", m.group(1))]
for _, n, vol in ev:
    assert os.path.exists(f"public/sfx2/{n}.mp3"), f"нет public/sfx2/{n}.mp3 (только библиотечные звуки!)"
    assert vol <= 0.08, f"{n}: громкость {vol} — саунд-дизайн должен быть еле слышен (≤0.08)"
F = "aformat=sample_rates=48000:channel_layouts=stereo"
run = lambda *a: subprocess.check_call(["ffmpeg", "-v", "error", "-y", *a])
dur = lambda f: float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout)
os.makedirs("out", exist_ok=True)
# шаг 1: эффекты группами по 12 → out/sfx.wav
parts = []
for g in range(0, max(1, len(ev)), 12):
    grp = ev[g:g + 12]; inp = ["-f", "lavfi", "-t", str(TOTAL), "-i", "anullsrc=r=48000:cl=stereo"]; fl = []; lab = ["[0:a]"]
    for k, (t, n, vol) in enumerate(grp):
        inp += ["-i", f"public/sfx2/{n}.mp3"]
        fl.append(f"[{k + 1}:a]atrim=0:2.5,volume={vol},{F},adelay={int(t * 1000)}:all=1[e{k}]"); lab.append(f"[e{k}]")
    fl.append("".join(lab) + f"amix=inputs={len(lab)}:normalize=0:duration=first,atrim=0:{TOTAL}[a]")
    p = f"out/sfx_{g // 12}.wav"; open("out/aud_f.txt", "w").write(";\n".join(fl))
    run(*inp, "-filter_complex_script", "out/aud_f.txt", "-map", "[a]", p); parts.append(p)
inp = sum([["-i", p] for p in parts], []); fl = "".join(f"[{i}:a]" for i in range(len(parts))) + f"amix=inputs={len(parts)}:normalize=0:duration=first[a]"
run(*inp, "-filter_complex", fl, "-map", "[a]", "out/sfx.wav")
# шаг 2: голос + эффекты + музыка с приседанием
inp = ["-i", "public/voice.wav", "-i", "out/sfx.wav"]
fl = [f"[0:a]volume=1.4,apad=whole_dur={TOTAL},{F},asplit=2[v][vk]", f"[1:a]{F}[s]"]; lab = "[v][s]"
if os.path.exists("public/music.mp3"):
    inp += ["-stream_loop", "-1", "-ss", str(MUSIC_SS), "-i", "public/music.mp3"]
    fl.append(f"[2:a]atrim=0:{TOTAL},asetpts=PTS-STARTPTS,volume={MUSIC_DB}dB,afade=t=in:d=1.5,afade=t=out:st={TOTAL - 2.5}:d=2.5,{F}[m0]")
    fl.append("[m0][vk]sidechaincompress=threshold=0.03:ratio=3:attack=40:release=500[m]"); lab += "[m]"
else:
    fl.append("[vk]anullsink"); print("ВНИМАНИЕ: нет public/music.mp3 — ролик без музыки (см. references/SOUND.md)")
fl.append(lab + f"amix=inputs={len(lab) // 3}:normalize=0:duration=first,atrim=0:{TOTAL},alimiter=limit=0.95,loudnorm=I=-14:TP=-1:LRA=11[a]")
open("out/aud_f.txt", "w").write(";\n".join(fl))
run(*inp, "-filter_complex_script", "out/aud_f.txt", "-map", "[a]", "-ar", "48000", "-ac", "2", "out/mix.wav")
d = dur("out/mix.wav")
assert abs(d - TOTAL) < 0.3, ("дорожка обрезалась", d, TOTAL)
print("ok", TOTAL, "кадров", round(TOTAL * 30), "эффектов", len(ev), "музыка", os.path.exists("public/music.mp3"))
