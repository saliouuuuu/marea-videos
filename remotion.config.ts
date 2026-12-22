import {existsSync} from 'node:fs';
import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setCodec('h264');
Config.setCrf(17);
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709'); // gamma standard: niente colori slavati su Instagram e TikTok
Config.setOverwriteOutput(true);
// Negli ambienti cloud il browser è già installato; altrove Remotion scarica il suo.
const locale = process.env.REMOTION_BROWSER ?? '/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell';
if (existsSync(locale)) Config.setBrowserExecutable(locale);
