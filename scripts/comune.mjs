import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {bundle} from '@remotion/bundler';
import {selectComposition} from '@remotion/renderer';

const radice = new URL('..', import.meta.url).pathname;
const locale = process.env.REMOTION_BROWSER ?? '/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell';
export const browserExecutable = existsSync(locale) ? locale : null;

/** Il video chiesto sulla riga di comando, oppure l'ultimo. */
export const id = (() => {
  const tutti = readdirSync(`${radice}src/video`).filter((n) => /^\d/.test(n)).sort();
  const chiesto = process.argv.slice(2).find((a) => /^\d+-[a-z]/.test(a)) ?? tutti.at(-1);
  if (!tutti.includes(chiesto)) throw new Error(`Video sconosciuto: ${chiesto}. Ci sono: ${tutti.join(', ')}`);
  return chiesto;
})();
export const voce = () => JSON.parse(readFileSync(`${radice}src/video/${id}/voce.json`));

export const apri = async (inputProps) => {
  const serveUrl = await bundle({entryPoint: `${radice}src/index.ts`, enableCaching: false});
  const composition = await selectComposition({serveUrl, id, inputProps, browserExecutable, logLevel: 'error'});
  return {serveUrl, composition, inputProps, browserExecutable, logLevel: 'error'};
};
