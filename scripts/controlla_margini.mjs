// npm run margini -- 02-camino: misura nel browser ogni testo visibile, un fotogramma ogni 3,
// e fallisce se qualcosa esce dall'area sicura di Reels e TikTok.
import {renderFrames} from '@remotion/renderer';
import {apri, id} from './comune.mjs';

const base = await apri({margini: false, misura: true});
const fuori = new Map();
let misurati = 0;
await renderFrames({
  ...base, imageFormat: 'none', outputDir: null, everyNthFrame: 2, muted: true, concurrency: 4,
  onStart: () => undefined, onFrameUpdate: () => undefined,
  onBrowserLog: ({text}) => {
    if (!text.startsWith('MARGINI ')) return;
    const {f, testi, fuori: q} = JSON.parse(text.slice(8));
    misurati += testi;
    for (const t of q) fuori.set(t.testo, {fotogramma: f, ...t});
  },
});
console.log(`${id}. Testi misurati: ${misurati}. Fuori margine: ${fuori.size}.`);
for (const v of fuori.values()) console.log(v);
process.exit(fuori.size || !misurati ? 1 : 0);
