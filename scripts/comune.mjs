import {existsSync, readFileSync} from 'node:fs';
import {bundle} from '@remotion/bundler';
import {selectComposition} from '@remotion/renderer';

const locale = process.env.REMOTION_BROWSER ?? '/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell';
export const browserExecutable = existsSync(locale) ? locale : null;
export const voce = JSON.parse(readFileSync(new URL('../src/data/voce.json', import.meta.url)));

export const apri = async (inputProps) => {
  const serveUrl = await bundle({entryPoint: new URL('../src/index.ts', import.meta.url).pathname});
  const composition = await selectComposition({serveUrl, id: 'Martello', inputProps, browserExecutable});
  return {serveUrl, composition, inputProps, browserExecutable};
};
