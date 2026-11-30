# Источники звука

## Музыка
- `public/audio/music.wav` — сгенерирована кодом: `python tools/music.py --mood steppe --seconds 75 --bpm 96 --seed 7 --out public/audio/music.wav` (щипковые струны Карплус–Стронг, бурдон, рамочный барабан). Чужих записей и сэмплов нет.

## Звуки
- Все файлы `public/sfx/*.wav`, кроме осла, — синтез кодом: `python tools/sfx.py` (numpy, без сэмплов).
- `public/sfx/donkey.wav` (3,5 с) и `public/sfx/donkey_long.wav` (11,3 с) — запись настоящего осла, лицензия **CC0 1.0 (общественное достояние)**:
  - Файл: «157763 felix-blume a-donkey-is-braying-in-his-enclosure-in-south-of-france.wav»
  - Страница: https://commons.wikimedia.org/wiki/File:157763_felix-blume_a-donkey-is-braying-in-his-enclosure-in-south-of-france.wav
  - Первоисточник: https://freesound.org/people/felix.blume/sounds/157763/ — автор felix.blume (Félix Blume), запись 2012 г., Минервуа, Франция.
  - Обработка: фрагменты 5,85–9,35 с (короткий) и 0,2–11,5 с (полный рёв), моно 44,1 кГц, затухания на краях, пик −3 дБ.
  - Скачано 25.11.2026 с upload.wikimedia.org. CC0 указания автора не требует; оставлено из вежливости.
