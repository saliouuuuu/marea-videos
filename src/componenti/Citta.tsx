import React from 'react';
import {interpolateColors} from 'remotion';
import {H, W} from '../tema';

/**
 * Una piccola città in 3D, disegnata in SVG: x a destra, y in alto, z in avanti, in metri.
 * L'incrocio è in 0,0. La tua impresa è dritto, a sinistra; l'altro è svoltando a destra.
 */
export type V3 = [number, number, number];
export type Camera = {da: V3; a: V3; fuoco?: number};
export type Auto = {x: number; z: number; giro: number};
export type Cosa = {x: number; z: number; /** disegno attorno a 0,0, con 100 unità = 1 metro */ disegno: React.ReactNode};

const CX = W / 2, CY = 1130, VICINO = 0.6;
const FOSCHIA = '#F6D3B4';
const meno = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const per = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unita = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const croce = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export const lente = ({da, a, fuoco = 1050}: Camera) => {
  const av = unita(meno(a, da));
  const de = unita(croce([0, 1, 0], av));
  const su = croce(av, de);
  const vista = (p: V3): V3 => { const q = meno(p, da); return [per(q, de), per(q, su), per(q, av)]; };
  const schermo = (v: V3): [number, number] => [CX + (v[0] / v[2]) * fuoco, CY - (v[1] / v[2]) * fuoco];
  /** Poligono sul video, tagliato dove finisce dietro la camera. */
  const poligono = (punti: V3[]) => {
    const v = punti.map(vista);
    const fuori: V3[] = [];
    v.forEach((p, i) => {
      const q = v[(i + 1) % v.length];
      if (p[2] > VICINO) fuori.push(p);
      if (p[2] > VICINO !== q[2] > VICINO) { const t = (VICINO - p[2]) / (q[2] - p[2]); fuori.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, VICINO]); }
    });
    return fuori.length < 3 ? '' : 'M' + fuori.map((p) => schermo(p).map((n) => n.toFixed(1)).join(' ')).join('L') + 'Z';
  };
  const punto = (p: V3) => { const v = vista(p); return v[2] > VICINO ? {x: schermo(v)[0], y: schermo(v)[1], k: fuoco / v[2], z: v[2]} : null; };
  return {poligono, punto, vista, fuoco};
};
type Lente = ReturnType<typeof lente>;

const velo = (colore: string, z: number) => interpolateColors(Math.min(1, Math.max(0, (z - 45) / 190)), [0, 1], [colore, FOSCHIA]);
const scuro = (colore: string, q: number) => interpolateColors(q, [0, 1], [colore, '#3B2F52']);

type Blocco = {x: number; z: number; lx: number; lz: number; h: number; y?: number; colore: string; tetto?: string; finestre?: string; giro?: number};
/** Scatola vista da fuori: solo le facce rivolte alla camera, ognuna con la sua luce. */
const Scatola: React.FC<{b: Blocco; l: Lente; cam: V3; morbida?: number}> = ({b, l, cam, morbida = 0}) => {
  const g = b.giro ?? 0, c = Math.cos(g), s = Math.sin(g), y0 = b.y ?? 0;
  const m = (x: number, y: number, z: number): V3 => [b.x + x * c + z * s, y0 + y, b.z - x * s + z * c];
  const X = b.lx / 2, Z = b.lz / 2;
  const lati: {n: V3; p: (u: number, v: number) => V3; w: number; ombra: number}[] = [
    {n: [0, 0, -1], p: (u, v) => m(-X + u * b.lx, v * b.h, -Z), w: b.lx, ombra: 0.1},
    {n: [0, 0, 1], p: (u, v) => m(X - u * b.lx, v * b.h, Z), w: b.lx, ombra: 0.26},
    {n: [1, 0, 0], p: (u, v) => m(X, v * b.h, -Z + u * b.lz), w: b.lz, ombra: 0.34},
    {n: [-1, 0, 0], p: (u, v) => m(-X, v * b.h, Z - u * b.lz), w: b.lz, ombra: 0},
  ];
  const lontano = l.vista([b.x, y0, b.z])[2];
  const quad = (p: (u: number, v: number) => V3, u0: number, v0: number, u1: number, v1: number) => l.poligono([p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)]);
  const spigolo = morbida ? (morbida * l.fuoco) / Math.max(4, lontano) : 1;
  const faccia = (d: string, colore: string, key: React.Key) => d && <path key={key} d={d} fill={colore} stroke={colore} strokeWidth={spigolo} strokeLinejoin="round" />;
  return (
    <g>
      {lati.map(({n, p, w, ombra}, i) => {
        const verso: V3 = [n[0] * c + n[2] * s, 0, -n[0] * s + n[2] * c];
        const centro = p(0.5, 0.5);
        if (per(verso, meno(cam, centro)) <= 0) return null;
        const col = Math.max(1, Math.round(w / 3.4)), righe = Math.max(1, Math.round(b.h / 3.6));
        return (
          <g key={i}>
            {faccia(quad(p, 0, 0, 1, 1), velo(scuro(b.colore, ombra), lontano), 'm')}
            {b.finestre && lontano < 150 && Array.from({length: col * righe}, (_, k) => {
              const u = ((k % col) + 0.24) / col, v = (Math.floor(k / col) + 0.3) / righe;
              return <path key={k} d={quad(p, u, v, u + 0.52 / col, v + 0.46 / righe)} fill={velo(scuro(b.finestre as string, ombra * 0.5), lontano)} />;
            })}
          </g>
        );
      })}
      {cam[1] > y0 + b.h && faccia(l.poligono([m(-X, b.h, -Z), m(X, b.h, -Z), m(X, b.h, Z), m(-X, b.h, Z)]), velo(b.tetto ?? b.colore, lontano), 't')}
    </g>
  );
};

const caso = (n: number) => { const q = Math.sin(n * 127.1) * 43758.5453; return q - Math.floor(q); };
const MURI = ['#F4C9A0', '#EFA98B', '#F7E3C3', '#D99BA0', '#C8B6D8', '#A9C7C4'];
const casa = (n: number, x: number, z: number, basso = false): Blocco => ({x, z, lx: 13 + caso(n) * 3, lz: 13 + caso(n + 9) * 3, h: basso ? 6 + caso(n + 3) * 3 : 8 + caso(n + 3) * 15, colore: MURI[Math.floor(caso(n + 5) * 6)], tetto: '#FBEBD3', finestre: caso(n + 7) > 0.5 ? '#FFE9A8' : '#6E7FA8'});
const PALAZZI: Blocco[] = [
  ...Array.from({length: 9}, (_, i) => [casa(i, -21, -20 - i * 18), casa(i + 20, 21, -20 - i * 18, i < 2)]).flat(),
  ...Array.from({length: 7}, (_, i) => [casa(i + 40, -21, 52 + i * 18), casa(i + 60, 21, 20 + i * 18, i < 1)]).flat(),
  ...Array.from({length: 7}, (_, i) => [casa(i + 80, 39 + i * 18, -20, true), ...(i === 1 ? [] : [casa(i + 100, 39 + i * 18, 20)])]).flat(),
  ...Array.from({length: 6}, (_, i) => [casa(i + 120, -39 - i * 18, -20), casa(i + 140, -57 - i * 18, 20)]).flat(),
];
export const TUA = {x: -20, z: 23}, ALTRO = {x: 57, z: 19};
const ALBERI = [[-10, -32], [10, -44], [-10, -58], [10, -74], [-10, -88], [10, -102], [-9.6, 40], [10, 36], [30, 9.6], [30, -9.6], [78, 9.6], [66, -9.6], [-34, 9.6], [-34, -9.6], [10, 58], [-10, 66]];

export type Percorso = {punti: [number, number][]; colore: string; opaco?: number};
export const Citta: React.FC<{
  f: number; cam: Camera; auto: Auto; percorso?: Percorso;
  /** 0 spenta e grigia, 1 accesa. */
  tua?: number; altro?: number; cose?: Cosa[];
}> = ({f, cam, auto, percorso, tua = 0, altro = 1, cose = []}) => {
  const l = lente(cam);
  const terra = (x0: number, z0: number, x1: number, z1: number) => l.poligono([[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]]);
  const orizzonte = l.punto([cam.da[0] + (cam.a[0] - cam.da[0]) * 900, 0, cam.da[2] + (cam.a[2] - cam.da[2]) * 900])?.y ?? 0;
  const dist = (x: number, z: number) => Math.hypot(x - cam.da[0], z - cam.da[2]);
  const imprese: [Blocco, string, number][] = [
    [{...TUA, lx: 16, lz: 15, h: 9, colore: interpolateColors(tua, [0, 1], ['#8C8798', '#FF9A55']), tetto: interpolateColors(tua, [0, 1], ['#A5A1AE', '#FFE0B8']), finestre: interpolateColors(tua, [0, 1], ['#4A4658', '#FFF3B8'])}, 'tua', tua],
    [{...ALTRO, lx: 16, lz: 13, h: 10, colore: '#7A62D9', tetto: '#C9BCFF', finestre: '#FFF0A6'}, 'altro', altro],
  ];
  const oggetti: {d: number; n: React.ReactNode}[] = [
    ...PALAZZI.map((b, i) => ({d: dist(b.x, b.z), n: <Scatola key={`p${i}`} b={b} l={l} cam={cam.da} />})),
    ...imprese.map(([b, id, luce]) => ({d: dist(b.x, b.z) - 2, n: <g key={id}><Scatola b={b} l={l} cam={cam.da} /><Scatola b={{x: b.x, z: b.z, lx: b.lx + 1.2, lz: b.lz + 1.2, y: b.h, h: 1.4, colore: luce > 0.5 ? '#FFFFFF' : '#6C6779', tetto: b.tetto}} l={l} cam={cam.da} /></g>})),
    ...ALBERI.map(([x, z], i) => {
      const p = l.punto([x, 0, z]);
      return {d: dist(x, z), n: p && p.z > 3 && (
        <g key={`a${i}`} transform={`translate(${p.x} ${p.y}) scale(${p.k / 100}) rotate(${Math.sin(f / 22 + i) * 1.5})`}>
          <path d="M0 0V-190" stroke={velo('#7A5140', p.z)} strokeWidth={36} strokeLinecap="round" /><circle cy={-300} r={150} fill={velo('#5E9C76', p.z)} /><circle cx={-45} cy={-345} r={88} fill={velo('#86BE8C', p.z)} />
        </g>
      )};
    }),
    ...cose.map((c, i) => { const p = l.punto([c.x, 0, c.z]); return {d: dist(c.x, c.z), n: p && p.z > 2 && <g key={`c${i}`} transform={`translate(${p.x} ${p.y}) scale(${p.k / 100})`}>{c.disegno}</g>}; }),
    {d: dist(auto.x, auto.z), n: <Macchina key="auto" a={auto} l={l} cam={cam.da} f={f} />},
  ];
  const strade = [terra(-7, -400, 7, 400), terra(-400, -7, 400, 7)];
  const marciapiedi = [terra(-10, -400, 10, 400), terra(-400, -10, 400, 10)];
  const tratti = Array.from({length: 60}, (_, i) => -120 + i * 6).filter((q) => Math.abs(q) > 9);
  const striscia = percorso ? percorso.punti.slice(1).map((fine, i) => {
    const inizio = percorso.punti[i], g = Math.atan2(fine[1] - inizio[1], fine[0] - inizio[0]), nx = -Math.sin(g), nz = Math.cos(g);
    // I pezzi si accavallano un po', così in curva non restano fessure.
    const q = [inizio[0] - nz * 0.25, inizio[1] + nx * 0.25], p = [fine[0] + nz * 0.25, fine[1] - nx * 0.25];
    return (w: number) => l.poligono([[q[0] + nx * w, 0, q[1] + nz * w], [p[0] + nx * w, 0, p[1] + nz * w], [p[0] - nx * w, 0, p[1] - nz * w], [q[0] - nx * w, 0, q[1] - nz * w]]);
  }) : [];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5B4B8A" /><stop offset="0.5" stopColor="#E88D86" /><stop offset="1" stopColor={FOSCHIA} /></linearGradient>
        <linearGradient id="prato" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={FOSCHIA} /><stop offset="0.35" stopColor="#B9C592" /><stop offset="1" stopColor="#8FB07F" /></linearGradient>
      </defs>
      <rect width={W} height={Math.max(0, orizzonte + 2)} fill="url(#cielo)" />
      <circle cx={760} cy={orizzonte - 90} r={150} fill="#FFE3A3" opacity={0.35} /><circle cx={760} cy={orizzonte - 90} r={100} fill="#FFF0C4" />
      <rect y={Math.max(0, orizzonte)} width={W} height={H} fill="url(#prato)" />
      <path d={marciapiedi.join('')} fill="#E9D9C4" /><path d={strade.join('')} fill="#5A5674" />
      <path d={tratti.flatMap((q) => [terra(-0.15, q, 0.15, q + 3), terra(q, -0.15, q + 3, 0.15)]).join('')} fill="#F8EBD6" opacity={0.75} />
      <path d={Array.from({length: 7}, (_, i) => -6 + i * 1.9).flatMap((q) => [terra(q, -9.6, q + 0.9, -7.4), terra(q, 7.4, q + 0.9, 9.6), terra(-9.6, q, -7.4, q + 0.9), terra(7.4, q, 9.6, q + 0.9)]).join('')} fill="#F8EBD6" opacity={0.8} />
      {percorso && (
        <g opacity={percorso.opaco ?? 1}>
          <g>{striscia.map((s, i) => <path key={i} d={s(1.45)} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={2} strokeLinejoin="round" />)}</g>
          <g>{striscia.map((s, i) => <path key={i} d={s(1.05)} fill={percorso.colore} stroke={percorso.colore} strokeWidth={2} strokeLinejoin="round" />)}</g>
        </g>
      )}
      {oggetti.sort((a, b) => b.d - a.d).map((o) => o.n)}
    </svg>
  );
};

/** L'auto del cliente: gialla, squadrata, con gli spigoli morbidi. */
const Macchina: React.FC<{a: Auto; l: Lente; cam: V3; f: number}> = ({a, l, cam, f}) => {
  const c = Math.cos(a.giro), s = Math.sin(a.giro);
  const su = (x: number, z: number): [number, number] => [a.x + x * c + z * s, a.z - x * s + z * c];
  const pezzo = (x: number, y: number, z: number, lx: number, h: number, lz: number, colore: string, tetto?: string): Blocco => ({x: su(x, z)[0], z: su(x, z)[1], y: y + Math.sin(f * 1.3) * 0.015, lx, lz, h, colore, tetto, giro: a.giro});
  const ombra = l.poligono(([[-1.35, -2.6], [1.35, -2.6], [1.35, 2.6], [-1.35, 2.6]] as [number, number][]).map(([x, z]) => [su(x, z)[0], 0, su(x, z)[1]] as V3));
  const dietro = (cam[0] - a.x) * s + (cam[2] - a.z) * c < 0;
  const ordina = (q: Blocco[]) => [...q].sort((m, n) => Math.hypot(n.x - cam[0], n.z - cam[2]) - Math.hypot(m.x - cam[0], m.z - cam[2]));
  const S = (b: Blocco, i: number, morbida = 0.12) => <Scatola key={i} b={b} l={l} cam={cam} morbida={morbida} />;
  return (
    <g>
      <path d={ombra} fill="#2A2440" opacity={0.35} />
      {ordina([[-0.95, -1.5], [0.95, -1.5], [-0.95, 1.5], [0.95, 1.5]].map(([x, z]) => pezzo(x, 0, z, 0.34, 0.75, 0.8, '#2A2440'))).map((b, i) => S(b, i))}
      {S(pezzo(0, 0.4, 0, 2.05, 0.75, 4.5, '#FFC93C', '#FFDD7A'), 5)}
      {S(pezzo(0, 1.2, -0.25, 1.75, 0.62, 2.3, '#4C6B94', '#4C6B94'), 6)}
      {S(pezzo(0, 1.84, -0.25, 1.65, 0.1, 2.1, '#FFC93C', '#FFE08A'), 7)}
      {([-0.72, 0.72]).map((x, i) => S(pezzo(x, 0.72, dietro ? -2.27 : 2.27, 0.42, 0.2, 0.05, dietro ? '#E5402F' : '#FFFBE0'), 8 + i, 0.04))}
      {dietro && S(pezzo(0, 0.5, -2.27, 0.6, 0.18, 0.04, '#FFFFFF'), 11, 0.02)}
    </g>
  );
};
