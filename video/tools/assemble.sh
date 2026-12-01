#!/bin/bash
# Склейка видеокусков + сведение звука. Запуск из корня репозитория: bash video/tools/assemble.sh <папка с chunk_*.mp4>
set -euo pipefail
PARTS="$1"
pip install -q numpy
(cd video && python3 tools/mix_audio.py "${PLAN:-assemble/plan.json}" "$PWD/../mix.wav" "${VOICE:-public/audio/voice.mp3}" "${MUSIC:-public/audio/music.mp3}")
find "$PARTS" -name 'chunk_*.mp4' | sort > list.txt
echo "кусков: $(wc -l < list.txt)"
sed -i "s|^|file '$PWD/|; s|$|'|;" list.txt
sed -i "s|file '$PWD//|file '/|" list.txt
cat list.txt | head -3
ffmpeg -y -loglevel error -f concat -safe 0 -i list.txt -c copy video_only.mp4
ffmpeg -y -loglevel error -i video_only.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest final.mp4
ffprobe -v error -show_entries format=duration,size -of default=nw=1 final.mp4
python3 - <<'PY'
import subprocess
d = float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','final.mp4']))
print('duration', d)
assert d > 600, 'ролик слишком короткий'
PY
