import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, H, W, esce, va} from '../tema';

/** Misure del telefono prima della scala: schermo 430x900 più il bordo. */
export const TEL = {w: 458, h: 928, bordo: 14, barra: 46};
export type Posa = {x: number; y: number; k: number; ry?: number; rx?: number; rz?: number};
export const traPose = (a: Posa, b: Posa, q: number): Posa => {
  const m = (u = 0, v = 0) => u + (v - u) * q;
  return {x: m(a.x, b.x), y: m(a.y, b.y), k: m(a.k, b.k), ry: m(a.ry, b.ry), rx: m(a.rx, b.rx), rz: m(a.rz, b.rz)};
};

/** Telefono in tre dimensioni. `x` è il centro, `y` il bordo alto. `sopra`: ciò che esce dallo schermo. */
export const Telefono: React.FC<{posa: Posa; children: React.ReactNode; sopra?: React.ReactNode; ombra?: string}> = ({posa, children, sopra, ombra = '#22303544'}) => {
  const {x, y, k, ry = 0, rx = 0, rz = 0} = posa;
  return (
    <div style={{position: 'absolute', left: x - TEL.w / 2, top: y, width: TEL.w, height: TEL.h, transformOrigin: '50% 0', transform: `scale(${k})`}}>
      <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `perspective(1900px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`}}>
        <div style={{position: 'absolute', inset: 6, borderRadius: 70, transform: `translateZ(-90px) translate(${-ry * 1.2}px, 34px)`, background: ombra, filter: 'blur(26px)'}} />
        {[8, 7, 6, 5, 4, 3, 2, 1].map((i) => <div key={i} style={{position: 'absolute', inset: 0, borderRadius: 72, background: i === 8 || i === 1 ? '#6E7276' : '#3A3D40', transform: `translateZ(${-i * 4}px)`}} />)}
        <div style={{position: 'absolute', inset: 0, borderRadius: 72, background: C.nero, boxShadow: 'inset 0 0 0 3px #575B5F'}}>
          <div style={{position: 'absolute', inset: TEL.bordo, borderRadius: 58, overflow: 'hidden', background: C.bianco}}>
            {children}
            <div style={{position: 'absolute', left: 155, top: 9, width: 120, height: 30, borderRadius: 15, background: C.nero}} />
            <div style={{position: 'absolute', inset: 0, background: `linear-gradient(${112 + ry}deg, #FFFFFF00 ${34 + ry}%, #FFFFFF2E ${42 + ry}%, #FFFFFF00 ${56 + ry}%)`}} />
          </div>
        </div>
        {sopra}
      </div>
    </div>
  );
};

/** Una pagina catturata con scripts/cattura_sito.mjs. `zoom` e `cx, cy`: come due dita che allargano. */
export const Pagina: React.FC<{file: string; scorri?: number; zoom?: number; cx?: number; cy?: number; barra?: string}> = ({file, scorri = 0, zoom = 1, cx = 215, cy = 0, barra = '#FBF7F1'}) => (
  <>
    <div style={{position: 'absolute', left: 0, top: TEL.barra, width: 430, height: 900, overflow: 'hidden', background: barra}}>
      <Img src={staticFile(`siti/${file}`)} style={{position: 'absolute', left: 0, top: 0, width: 430, transformOrigin: '0 0', transform: `translate(${215 - cx * zoom}px, ${-cy * zoom - scorri}px) scale(${zoom})`}} />
    </div>
    <div style={{position: 'absolute', left: 0, top: 0, width: 430, height: TEL.barra, background: barra}} />
  </>
);

/** Il dito di chi guarda: arriva, tocca al fotogramma `da` e si alza. */
export const Tocco: React.FC<{f: number; da: number; x: number; y: number}> = ({f, da, x, y}) => (f < da - 12 ? null : (
  <>
    <div style={{position: 'absolute', left: x - 46, top: y - 46, width: 92, height: 92, borderRadius: 46, background: '#FFFFFFB8', border: '5px solid #FFFFFF', boxSizing: 'border-box', boxShadow: '0 6px 18px #0005', opacity: va(f, da - 12, da - 7, 0, 1) * va(f, da + 7, da + 14, 1, 0), transform: `translateY(${va(f, da - 12, da - 2, 110, 0, esce)}px) scale(${f >= da && f < da + 5 ? 0.78 : 1})`}} />
    {f >= da && <div style={{position: 'absolute', left: x - 60, top: y - 60, width: 120, height: 120, borderRadius: 60, border: '8px solid #FFFFFF', boxSizing: 'border-box', opacity: va(f, da, da + 14, 0.9, 0), transform: `scale(${va(f, da, da + 14, 0.5, 2.2, esce)})`}} />}
  </>
));

const caso = (n: number) => { const q = Math.sin(n * 127.1) * 43758.5453; return q - Math.floor(q); };

/** Fuori piove; con `sole` il cielo si apre, da 0 a 1. */
export const Cielo: React.FC<{f: number; sole?: number}> = ({f, sole = 0}) => (
  <AbsoluteFill style={{background: 'linear-gradient(#A9C3CC, #C9DADC 55%, #B4C9CD)', boxShadow: '0 0 0 60px #BACED3'}}>
    <AbsoluteFill style={{background: 'linear-gradient(#FFD9A0, #FBEBCB 55%, #F6DDB4)', opacity: sole, boxShadow: '0 0 0 60px #FBE0B4'}} />
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
      <g opacity={sole} transform={`rotate(${f * 0.12} 540 900)`}>{Array.from({length: 14}, (_, i) => <path key={i} d="M540 900L440 -900H640Z" fill="#FFF3D6" opacity={0.5} transform={`rotate(${(i * 360) / 14} 540 900)`} />)}</g>
      <g opacity={1 - sole} strokeLinecap="round">
        {Array.from({length: 70}, (_, i) => {
          const vel = 38 + caso(i) * 26, l = 60 + caso(i + 9) * 70;
          const y = ((caso(i + 3) * 2400 + f * vel) % 2400) - 240;
          const x = caso(i + 5) * 1240 - 60 - y * 0.06;
          return <path key={i} d={`M${x} ${y}l${-l * 0.06} ${l}`} stroke={i % 3 ? '#FFFFFF' : '#7FA3B0'} strokeWidth={i % 3 ? 4 : 5} opacity={0.35 + caso(i + 2) * 0.35} />;
        })}
      </g>
    </svg>
  </AbsoluteFill>
);

/** Una goccia pesante che cade su un punto e schizza. `da`: il fotogramma in cui tocca. */
export const Goccia: React.FC<{f: number; da: number; x: number; y: number}> = ({f, da, x, y}) => {
  const g = f - da;
  if (g < -9 || g > 13) return null;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
      {g < 0 ? <path transform={`translate(${x} ${y + g * 78})`} d="M0 -58C14 -28 22 -14 22 2A22 22 0 0 1 -22 2C-22 -14 -14 -28 0 -58Z" fill="#4E8FA6" stroke="#EAF6F8" strokeWidth={4} />
        : <g opacity={1 - g / 13}>{[-1, -0.5, 0.45, 1].map((d, i) => <circle key={i} cx={x + d * g * 11} cy={y - 10 - g * (10 - Math.abs(d) * 3) + g * g * 0.85} r={11 - g * 0.6} fill="#4E8FA6" stroke="#EAF6F8" strokeWidth={3} />)}</g>}
    </svg>
  );
};
