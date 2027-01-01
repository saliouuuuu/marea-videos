import {createContext, useContext} from 'react';
import {FPS} from './tema';

/** Ciò che scrive scripts/sincronizza_voce.py per ogni video. */
export type DatiVoce = {audio: string; durata: number; scene: number[]; parole: {t: string; s: number; e: number}[]};
export type Parola = {t: string; da: number; a: number};
/**
 * Fotogramma (dentro la scena) in cui viene detta una parola.
 * Se la voce non la dice, usa la quota indicata della durata della scena.
 */
export type Quando = (parola: RegExp, quota: number, ultima?: boolean) => number;

/** `attesa`: fotogrammi prima della voce. `coda`: fotogrammi dopo. `prologo`: durata di una prima scena senza voce. */
export const creaTempi = (voce: DatiVoce, pausa = 6, coda = 45, prologo = 0) => {
  const attesa = pausa + prologo;
  const parole: Parola[] = voce.parole.map((p) => ({t: p.t, da: Math.round(p.s * FPS) + attesa, a: Math.round(p.e * FPS) + attesa}));
  const durata = Math.ceil(voce.durata * FPS) + attesa + coda;
  // Stacchi: poco prima della prima parola di ogni scena.
  const parlate = voce.scene.map((s, i) => (i === 0 ? prologo : Math.round(s * FPS) + attesa - 6));
  const inizi = prologo ? [0, ...parlate] : parlate;
  const scene = inizi.map((da, i) => ({da, a: inizi[i + 1] ?? durata}));
  const quandoIn = (n: number): Quando => (parola, quota, ultima = false) => {
    const {da, a} = scene[n];
    const trovate = parole.filter((q) => q.da >= da && q.da < a && parola.test(q.t));
    const p = trovate[ultima ? trovate.length - 1 : 0];
    return p ? p.da - da : Math.round((a - da) * quota);
  };
  return {voce, attesa, parole, durata, scene, quandoIn};
};
export type Tempi = ReturnType<typeof creaTempi>;

export const ContestoScena = createContext<{quando: Quando; durata: number; copertina?: boolean}>({quando: () => 0, durata: 1});
/** Dentro una scena: `const {quando, durata} = useScena()`. */
export const useScena = () => useContext(ContestoScena);
