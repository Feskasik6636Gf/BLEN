import { Config } from '@remotion/cli/config';
Config.setChromiumOpenGlRenderer('angle'); // на Windows WebGL стабильнее через ANGLE
Config.setConcurrency(4);
