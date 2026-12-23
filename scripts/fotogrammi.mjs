// npm run fotogrammi -- 02-camino                     12 fotogrammi distribuiti sul video
// npm run fotogrammi -- 02-camino 0,40,90 --margini   fotogrammi scelti, con l'area sicura disegnata
// Crea provini/<id>/NN-fNNNN.jpg e il foglio provini/<id>.png
import {execFileSync} from 'node:child_process';
import {mkdirSync, rmSync} from 'node:fs';
import {renderStill} from '@remotion/renderer';
import {apri, id} from './comune.mjs';

const args = process.argv.slice(2);
const base = await apri({margini: args.includes('--margini')});
const n = base.composition.durationInFrames;
const scelti = args.find((a) => /^\d+(,\d+)*$/.test(a));
const lista = scelti ? scelti.split(',').map(Number) : Array.from({length: 12}, (_, i) => Math.round(((n - 1) * i) / 11));
const cartella = `provini/${id}`;
rmSync(cartella, {recursive: true, force: true});
mkdirSync(cartella, {recursive: true});
const coda = lista.map((f, i) => [Math.min(f, n - 1), i]);
await Promise.all([0, 1, 2].map(async () => {
  for (let v; (v = coda.shift()); ) await renderStill({...base, imageFormat: 'jpeg', jpegQuality: 92, scale: 0.5, frame: v[0], output: `${cartella}/${String(v[1]).padStart(2, '0')}-f${v[0]}.jpg`});
}));
const colonne = Math.min(6, lista.length);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-pattern_type', 'glob', '-i', `${cartella}/*.jpg`,
  '-vf', `scale=330:-1,tile=${colonne}x${Math.ceil(lista.length / colonne)}:padding=8`, '-frames:v', '1', `provini/${id}.png`]);
console.log(`provini/${id}.png: fotogrammi ${lista.join(', ')} di ${n}`);
