// npm run render -- 02-camino: crea out/<id>.mp4 e la copertina out/<id>.jpg, ne controlla formato, durata e volume.
import {execFileSync, spawnSync} from 'node:child_process';
import {id} from './comune.mjs';

const file = `out/${id}.mp4`;
execFileSync('npx', ['remotion', 'render', id, file, '--log=error'], {stdio: ['ignore', 'inherit', 'ignore']});
execFileSync('npx', ['remotion', 'still', `${id}-copertina`, `out/${id}.jpg`, '--frame=-1', '--image-format=jpeg', '--jpeg-quality=92', '--log=error'], {stdio: ['ignore', 'inherit', 'ignore']});
const v = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file]));
const s = v.streams.find((q) => q.codec_type === 'video');
const audio = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr.toString();
const lufs = Number(audio.match(/I:\s+(-?[\d.]+) LUFS\s+Threshold/)?.[1]);
const picco = Number(audio.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1]);
const difetti = [
  s.width === 1080 && s.height === 1920 ? '' : `formato ${s.width}x${s.height}`,
  s.r_frame_rate === '30/1' ? '' : `fps ${s.r_frame_rate}`,
  s.pix_fmt === 'yuv420p' ? '' : `pixel ${s.pix_fmt}`,
  lufs > -20 && lufs < -12 ? '' : `volume ${lufs} LUFS`,
  picco < -0.5 ? '' : `picco ${picco} dBFS`,
].filter(Boolean);
console.log(`${file}: ${Number(v.format.duration).toFixed(1)} s, ${(v.format.size / 1e6).toFixed(1)} MB, ${lufs} LUFS, picco ${picco} dBFS`);
if (difetti.length) {
  console.log('DIFETTI:', difetti.join('; '));
  process.exit(1);
}
