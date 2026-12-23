// npm run render -- 02-camino: crea out/<id>.mp4 e la copertina out/<id>.jpg, ne controlla formato, durata e volume.
import {execFileSync, spawnSync} from 'node:child_process';
import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {cpus, tmpdir} from 'node:os';
import {join} from 'node:path';
import {renderMedia} from '@remotion/renderer';
import {apri, id} from './comune.mjs';

const file = `out/${id}.mp4`;
mkdirSync('out', {recursive: true});
// Il disegno di un fotogramma usa un solo processore per browser: più browser insieme, un pezzo di video ciascuno.
const base = await apri({margini: false});
const n = base.composition.durationInFrames;
const quanti = Math.max(1, Math.min(4, cpus().length));
const pezzi = mkdtempSync(join(tmpdir(), 'marea-'));
const video = {codec: 'h264', imageFormat: 'jpeg', jpegQuality: 95, crf: 17, pixelFormat: 'yuv420p', colorSpace: 'bt709', muted: true, concurrency: 1};
await Promise.all([
  ...Array.from({length: quanti}, (_, i) => renderMedia({...base, ...video, frameRange: [Math.round((n * i) / quanti), Math.round((n * (i + 1)) / quanti) - 1], outputLocation: `${pezzi}/${i}.mp4`})),
  renderMedia({...base, codec: 'wav', concurrency: 1, outputLocation: `${pezzi}/audio.wav`}),
]);
writeFileSync(`${pezzi}/lista.txt`, Array.from({length: quanti}, (_, i) => `file '${i}.mp4'\n`).join(''));
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-i', `${pezzi}/lista.txt`, '-i', `${pezzi}/audio.wav`, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-t', String(n / base.composition.fps), '-movflags', '+faststart', file]);
rmSync(pezzi, {recursive: true});
execFileSync('npx', ['remotion', 'still', `${id}-copertina`, `out/${id}.jpg`, '--frame=-1', '--image-format=jpeg', '--jpeg-quality=92', '--log=error'], {stdio: ['ignore', 'inherit', 'ignore']});
const v = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file]));
const s = v.streams.find((q) => q.codec_type === 'video');
const audio = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr.toString();
const lufs = Number(audio.match(/I:\s+(-?[\d.]+) LUFS\s+Threshold/)?.[1]);
const picco = Number(audio.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1]);
const difetti = [
  Number(s.nb_frames) === n ? '' : `fotogrammi ${s.nb_frames} invece di ${n}`,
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
