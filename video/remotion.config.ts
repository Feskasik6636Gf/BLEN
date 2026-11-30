import {Config} from '@remotion/cli/config';
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer('angle');
// Зерно и фактура бумаги раздувают файл при постоянном качестве (crf 21 давал 250+ МБ на минуту).
// Поэтому по умолчанию — постоянный битрейт: минута ролика ≈ 85–90 МБ. Не добавляй --crf к команде рендера.
Config.setVideoBitrate('6M');
