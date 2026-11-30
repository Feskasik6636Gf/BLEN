# Рендер ролика кусками по 1500 кадров; готовые куски пропускаются. bash render.sh [первый последний]
# out/cc/cNN.mp4 -> out/video.mp4 -> post.sh (обратный рыбий глаз, хроматика у краёв, свечение, зерно, звук out/mix.wav) -> OUT
cd "$(dirname "$0")"
OUT=${OUT:-"$(cat out/OUT_PATH 2>/dev/null)"}; [ -n "$OUT" ] || OUT="out/final.mp4"
export TMP="${RTMP:-$(pwd)/out/tmp}"; export TEMP="$TMP"; mkdir -p "$TMP"
N=$(python -c "import json;w=json.load(open('src/words.json',encoding='utf8'));print(round((w[-1][1]+1.6)*30))")
STEP=1500; CH=$(( (N+STEP-1)/STEP ))
A=${1:-0}; B=${2:-$((CH-1))}
[ "$NOBUNDLE" = 1 ] || npx remotion bundle src/index.tsx --out-dir=build > out/bundle.log 2>&1 || exit 9
mkdir -p out/cc
for try in 1 2 3; do
  for i in $(seq $A $B); do
    f0=$((i*STEP)); f1=$(( f0+STEP-1 )); [ $f1 -ge $N ] && f1=$((N-1))
    o=out/cc/c$(printf %02d $i).mp4
    if [ ! -f $o ]; then
      C=6; [ $try -gt 1 ] && C=3
      npx remotion render build Main out/cc/tmp$i.mp4 --muted --frames=$f0-$f1 --crf=16 --gl=angle --concurrency=$C --timeout=240000 > out/cc/c$i.log 2>&1 && mv out/cc/tmp$i.mp4 $o
      rm -rf "$TMP"/remotion-v* "$TMP"/puppeteer_dev_chrome_profile* 2>/dev/null
      echo "$(date +%H:%M:%S) chunk $i try $try $([ -f $o ] && echo ok || echo FAIL)" >> out/cc/progress.log
    fi
  done
done
for i in $(seq 0 $((CH-1))); do [ -f out/cc/c$(printf %02d $i).mp4 ] || { echo MISSING $i; exit 1; }; done
: > out/cc/list.txt; for i in $(seq 0 $((CH-1))); do echo "file 'c$(printf %02d $i).mp4'" >> out/cc/list.txt; done
ffmpeg -v error -y -f concat -safe 0 -i out/cc/list.txt -c copy out/video.mp4
bash post.sh out/video.mp4 "$OUT"
sync
echo DONE $N $CH "$OUT"
