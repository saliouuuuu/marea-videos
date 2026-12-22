import voce from './data/voce.json';
import {FPS} from './tema';

/** Fotogrammi prima che parta la voce: il tempo della martellata. */
export const ATTESA = 12;
const CODA = 54;

export const VOCE = voce;
export type Parola = {t: string; da: number; a: number};
export const PAROLE: Parola[] = voce.parole.map((p) => ({
  t: p.t,
  da: Math.round(p.s * FPS) + ATTESA,
  a: Math.round(p.e * FPS) + ATTESA,
}));

export const DURATA = Math.ceil(voce.durata * FPS) + ATTESA + CODA;
/** Stacchi: poco prima della prima parola di ogni scena. */
const inizi = voce.scene.map((s, i) => (i === 0 ? 0 : Math.round(s * FPS) + ATTESA - 6));
export const SCENE = inizi.map((da, i) => ({da, a: inizi[i + 1] ?? DURATA}));

/**
 * Fotogramma (dentro la scena) in cui viene detta una parola.
 * Se la voce non la dice, usa la quota indicata della durata della scena.
 */
export const quando = (scena: number, parola: RegExp, quota: number, ultima = false) => {
  const {da, a} = SCENE[scena];
  const trovate = PAROLE.filter((q) => q.da >= da && q.da < a && parola.test(q.t));
  const p = trovate[ultima ? trovate.length - 1 : 0];
  return p ? p.da - da : Math.round((a - da) * quota);
};
