// npm run fotogrammi                    un fotogramma per scena in out/fotogrammi
// npm run fotogrammi -- 12,40 --margini fotogrammi scelti, con l'area sicura disegnata
import {mkdirSync} from 'node:fs';
import {renderStill} from '@remotion/renderer';
import {apri, voce} from './comune.mjs';

const args = process.argv.slice(2);
const scelti = args.find((a) => /^[\d,]+$/.test(a));
const cartella = args.find((a) => a.startsWith('--in='))?.slice(5) ?? 'out/fotogrammi';
mkdirSync(cartella, {recursive: true});
const base = await apri({margini: args.includes('--margini')});
const inizi = [...voce.scene, voce.durata];
const lista = scelti
  ? scelti.split(',').map((n) => [Number(n), `f${n.padStart(4, '0')}`])
  : [0.12, 0.86, 0.86, 1].map((q, i) => [Math.round((inizi[i] + (inizi[i + 1] - inizi[i]) * q) * 30) + 12 + (i === 3 ? 20 : 0), `scena-${i + 1}`]);
const coda = [...lista];
await Promise.all([0, 1, 2].map(async () => {
  for (let v; (v = coda.shift()); ) await renderStill({...base, frame: Math.min(v[0], base.composition.durationInFrames - 1), output: `${cartella}/${v[1]}.png`});
}));
console.log(lista.map(([n, nome]) => `${nome}: fotogramma ${n}`).join('\n'));
