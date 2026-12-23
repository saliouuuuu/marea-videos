// Fotografa una pagina intera come la vede un telefono, per mostrarla dentro un video.
// Uso: node scripts/cattura_sito.mjs siti/esempio/nuovo.html public/siti/nuovo.jpg [larghezza 430] [densità 2.5]
// Una pagina può avere più versioni: 'siti/esempio/bianchi.html?foto=dentista&...'.
// Accetta anche un indirizzo web: solo siti nostri o con il permesso di chi li possiede.
import {createRequire} from 'node:module';
import {mkdirSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execSync} from 'node:child_process';

const [pagina, uscita, larghezza = '430', densita = '2.5'] = process.argv.slice(2);
if (!pagina || !uscita) throw new Error('Servono la pagina e il file di uscita.');
const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch { playwright = require(`${execSync('npm root -g').toString().trim()}/playwright`); }
mkdirSync(dirname(uscita), {recursive: true});
const browser = await playwright.chromium.launch();
const p = await browser.newPage({viewport: {width: +larghezza, height: 900}, deviceScaleFactor: +densita});
const [file, varianti] = pagina.split('?');
await p.goto(/^https?:/.test(pagina) ? pagina : pathToFileURL(resolve(file)).href + (varianti ? `?${varianti}` : ''), {waitUntil: 'networkidle'});
await p.evaluate(() => document.fonts.ready);
await p.screenshot({path: uscita, fullPage: true, ...(uscita.endsWith('.jpg') ? {type: 'jpeg', quality: 90} : {})});
console.log(uscita, await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]));
await browser.close();
