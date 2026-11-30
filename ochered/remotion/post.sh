# Постобработка как в AE: радиальная хроматическая аберрация (у краёв сильнее, маска out/camask.png), мягкое свечение
# светлых мест (deep glow), лёгкое плёночное зерно; затем звук. bash post.sh out/raw.mp4 "итоговый.mp4"
IN=${1:-out/raw.mp4}; OUT=${2:-out/final.mp4}
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN" | head -1); DUR=${DUR:-9999}
ffmpeg -v error -y -i "$IN" -loop 1 -t 600 -i out/camask.png -i out/mix.wav -filter_complex "
[1:v]format=gbrp[mk];
[0:v]lenscorrection=k1=-0.06:k2=-0.02:i=bilinear,format=gbrp,split=2[a][b];
[b]rgbashift=rh=-3:bh=3:edge=smear[s];
[a][s][mk]maskedmerge=planes=7,split[x][y];
[y]scale=480:270,curves=all='0/0 0.45/0 1/1',gblur=sigma=7,scale=1920:1080:flags=bicubic[gl];
[x][gl]blend=all_mode=screen:all_opacity=0.5,noise=alls=4:allf=t,format=yuv420p[v]" -map "[v]" -map 2:a -c:v libx264 -preset medium -crf 17 -c:a aac -b:a 256k -shortest -movflags +faststart -t "$DUR" "$OUT"
echo done "$OUT"
