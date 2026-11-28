"""Split a video's shots into render chunks of roughly equal frame count (python only, no Blender).
python tools/plan_chunks.py <slug> [frames_per_chunk=95] [ids]   -> prints a JSON list of chunk strings like "1-4"."""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
slug = sys.argv[1]
per = int(sys.argv[2]) if len(sys.argv) > 2 else 95
only = sys.argv[3] if len(sys.argv) > 3 else "all"
words = json.load(open(os.path.join(ROOT, "videos", slug, "audio", "words.json"), encoding="utf-8"))
end = words[-1]["end"] + 0.25
src = open(os.path.join(ROOT, "videos", slug, "shots.py"), encoding="utf-8").read()
shots = []
for m in re.finditer(r"@S\((\d+),\s*(\d+),\s*(None|\d+)", src):
    i, a, b = int(m.group(1)), int(m.group(2)), m.group(3)
    t0 = 0.0 if a <= 0 else words[a]["start"]
    t1 = end if b == "None" else words[int(b)]["start"]
    shots.append((i, round(t1 * 30) - round(t0 * 30)))
if only not in ("all", ""):
    want = set()
    for part in only.split(","):
        if "-" in part:
            x, y = part.split("-"); want |= set(range(int(x), int(y) + 1))
        else:
            want.add(int(part))
    shots = [s for s in shots if s[0] in want]
chunks, cur, n = [], [], 0
for i, f in shots:
    cur.append(i); n += f
    if n >= per:
        chunks.append(cur); cur, n = [], 0
if cur:
    chunks.append(cur)
print(json.dumps([",".join(str(i) for i in c) for c in chunks]))
