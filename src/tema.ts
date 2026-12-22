import {loadFont} from '@remotion/fonts';
import {Easing, interpolate, staticFile} from 'remotion';

export const FPS = 30;
export const W = 1080;
export const H = 1920;

/** Colori del logo (crema, nero, salvia) più l'arancio da cantiere. */
export const C = {
  crema: '#F8F5EF',
  nero: '#0B0B0A',
  salvia: '#9EA893',
  salviaChiara: '#D5DACD',
  bosco: '#263029',
  arancio: '#FF8A3D',
  rosso: '#E5402F',
  bianco: '#FFFFFF',
  legno: '#D9A066',
  legnoScuro: '#B97F48',
  cielo: '#BFD9DC',
};

/**
 * Area in cui può stare il testo: fuori dall'interfaccia di Reels e TikTok.
 * In alto 14%, in basso 35% (guida Meta per i Reels), ai lati 140 px
 * (colonna dei pulsanti TikTok, resa simmetrica per tenere il testo centrato).
 */
export const SICURA = {x: 140, y: 270, w: 800, h: 978};

export const FONT = 'Archivo';
loadFont({family: FONT, url: staticFile('fonts/archivo.woff2'), weight: '100 900', stretch: '62% 125%'});

export const morbido = Easing.bezier(0.45, 0, 0.2, 1);
export const esce = Easing.bezier(0.16, 1, 0.3, 1);
export const entra = Easing.bezier(0.6, 0, 0.9, 0.4);
export const molla = Easing.bezier(0.34, 1.56, 0.64, 1);

/** Interpolazione bloccata agli estremi. */
export const va = (f: number, da: number, a: number, v0: number, v1: number, easing = morbido) =>
  interpolate(f, [da, Math.max(a, da + 0.01)], [v0, v1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});
