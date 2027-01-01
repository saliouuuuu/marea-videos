import React from 'react';
import {C, H, W} from '../tema';
import {BoccaForma, MURATORE, Occhi, Persona, Volto} from './Persona';
import {Sito} from './Sito';
import {salta} from './Stickman';

/** Una sala da confronto in stile noir. I posti sono quattro; i piedi stanno a y 0. */
export const PASSO = 560;
export const posto = (n: number) => (n - 2.5) * PASSO;
/** x: punto della sala al centro; k: ingrandimento; base: altezza del pavimento sullo schermo. */
export type Vista = {x: number; k: number; base: number};
export const LARGA: Vista = {x: 0, k: 0.45, base: 1190};
export const vicino = (n: number): Vista => ({x: posto(n), k: 0.98, base: 1640});
export const tra = (a: Vista, b: Vista, q: number): Vista => ({x: a.x + (b.x - a.x) * q, k: a.k + (b.k - a.k) * q, base: a.base + (b.base - a.base) * q});

const CREMA = '#F3E9D6';
/** Le cifre dei cartelli sono disegni, non testo. */
const CIFRE = ['M-16 -22L4 -38V38', 'M-24 -20Q-22 -40 0 -40Q26 -38 22 -14Q16 4 -24 38H26', 'M-22 -34Q22 -48 22 -20Q20 0 -4 0Q26 0 24 22Q20 46 -24 34', 'M12 38V-38L-28 14H28'];
const Cartello: React.FC<{n: number; y?: number; ruota?: number}> = ({n, y = -350, ruota = 0}) => (
  <g transform={`translate(0 ${y}) rotate(${ruota})`}><rect x={-105} y={-70} width={210} height={140} rx={12} fill={CREMA} /><rect x={-92} y={-57} width={184} height={114} rx={6} fill="none" stroke="#2A2622" strokeWidth={5} /><path d={CIFRE[n - 1]} fill="none" stroke="#2A2622" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" /></g>
);

const RIVALE = {...MURATORE, pelle: '#E3A578', ombra: '#CB8C60', capelli: '#26201C', maglia: '#4F8A6B', maniche: true, pantaloni: '#3A4657'};

export type Atto = Volto & {agita?: number; gioia?: number};

const Prezzo: React.FC<Atto & {f: number}> = ({f, agita = 0, bocca = 'triste', ...v}) => (
  <g transform={`translate(${Math.sin(f * 1.9) * agita * 7} 0)`}>
    {[-1, 1].map((l) => <g key={l}><path d={`M${l * 62} -250V-30`} stroke="#8E5A2B" strokeWidth={34} strokeLinecap="round" /><path d={`M${l * 62} -30H${l * 62 + l * 46}`} stroke="#5E3A1B" strokeWidth={56} strokeLinecap="round" /></g>)}
    <path d="M0 -930Q28 -930 46 -912L190 -760Q206 -742 206 -716V-250Q206 -214 170 -214H-170Q-206 -214 -206 -250V-716Q-206 -742 -190 -760L-46 -912Q-28 -930 0 -930Z" fill="#F0B95A" />
    <path d="M60 -896L190 -760Q206 -742 206 -716V-250Q206 -214 170 -214H96Q150 -500 60 -896Z" fill="#D99A3C" />
    <circle cy={-838} r={30} fill="#1B1815" /><path d="M0 -838Q-60 -1010 30 -1060" fill="none" stroke={CREMA} strokeWidth={12} strokeLinecap="round" />
    <g transform="translate(0 -640)"><Occhi {...v} pelle="#D99A3C" dist={62} r={46} /></g>
    <g transform="translate(0 -520)"><BoccaForma b={bocca} /></g>
    {agita > 0 && [0, 1].map((i) => { const t = ((f / 22 + i * 0.5) % 1); return <path key={i} transform={`translate(${i ? 176 : -176} ${-700 + t * 170})`} opacity={1 - t} d="M0 -30Q22 4 0 18Q-22 4 0 -30Z" fill="#7CC4EA" />; })}
    <path d="M-206 -470Q-290 -400 -110 -330M206 -470Q290 -400 110 -330" fill="none" stroke="#D99A3C" strokeWidth={36} strokeLinecap="round" />
    <Cartello n={2} y={-320} />
  </g>
);

/** La sfortuna: un gatto nero, seduto, che si crede innocente. */
const Gatto: React.FC<Atto & {f: number}> = ({f, palpebre = 0, sguardo = [0, 0], agita = 0}) => {
  const coda = Math.sin(f / 9) * 40;
  const o = palpebre > 0.9 ? 0.06 : 1 - palpebre;
  return (
    <g strokeLinejoin="round" transform={`translate(${Math.sin(f * 1.9) * agita * 6} 0)`}>
      <path d={`M130 -40Q${320 + coda} -30 ${290 + coda} -230Q${280 + coda} -330 ${340 + coda} -380`} fill="none" stroke="#8C84A0" strokeWidth={66} strokeLinecap="round" /><path d={`M130 -40Q${320 + coda} -30 ${290 + coda} -230Q${280 + coda} -330 ${340 + coda} -380`} fill="none" stroke="#2C2836" strokeWidth={54} strokeLinecap="round" />
      <path d="M-120 -470Q-220 -200 -180 -20Q-176 0 -150 0H150Q176 0 180 -20Q220 -200 120 -470Z" fill="#2C2836" stroke="#8C84A0" strokeWidth={6} />
      <path d="M-60 0V-150M60 0V-150" stroke="#8C84A0" strokeWidth={6} strokeLinecap="round" />
      <path d="M-176 -640L-168 -860L-70 -770Q0 -790 70 -770L168 -860L176 -640Q170 -440 0 -440T-176 -640Z" fill="#2C2836" stroke="#8C84A0" strokeWidth={6} />
      <path d="M-148 -800L-142 -730L-104 -764ZM148 -800L142 -730L104 -764Z" fill="#D98A94" />
      {[-1, 1].map((l) => <g key={l} transform={`translate(${l * 78} -640) scale(1 ${o})`}><ellipse rx={48} ry={44} fill="#FFD84A" /><ellipse cx={sguardo[0] * 18} cy={sguardo[1] * 12} rx={13} ry={34} fill="#14110F" /></g>)}
      <path d="M-16 -572H16L0 -554Z" fill="#D98A94" /><path d="M0 -554Q-4 -526 -34 -530M0 -554Q4 -526 34 -530" fill="none" stroke="#D98A94" strokeWidth={7} strokeLinecap="round" />
      <path d="M-90 -556L-210 -580M-90 -540L-206 -530M90 -556L210 -580M90 -540L206 -530" stroke="#8C84A0" strokeWidth={5} strokeLinecap="round" />
      <Cartello n={3} y={-300} ruota={-4} />
    </g>
  );
};

export type Sala = {
  f: number; vista: Vista;
  /** Quanto è acceso ogni posto, da 0 a 1. */
  luci: [number, number, number, number];
  atti?: [Atto?, Atto?, Atto?];
  /** Il quarto posto: contorno in gesso (0-1) e sito vero (0-1). */
  gesso?: number; sito?: number;
  /** 0 noir, 1 a festa. */
  festa?: number;
  ombra?: number;
};
const SAGOMA = 'M-250 -770Q-250 -810 -210 -810H210Q250 -810 250 -770V-230Q250 -190 210 -190H-210Q-250 -190 -250 -230ZM-250 -700H250M-205 -755h2M-160 -755h2M-115 -755h2M-190 -630H-20V-480H-190ZM40 -620H190M40 -560H190M40 -500H130M-150 -380H150Q190 -380 190 -340V-310Q190 -270 150 -270H-150Q-190 -270 -190 -310V-340Q-190 -380 -150 -380';

export const Confronto: React.FC<Sala> = ({f, vista, luci, atti = [], gesso = 0, sito = 0, festa = 0, ombra = 1}) => {
  const buio = (n: number) => `brightness(${0.12 + luci[n - 1] * 0.88})`;
  const su = (n: number) => (festa > 0.5 ? salta(f + n * 5, 15, 70) : 0);
  const [uno = {}, due = {}, tre = {}] = atti;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="cono" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE9B8" stopOpacity="0.55" /><stop offset="1" stopColor="#FFE9B8" stopOpacity="0.05" /></linearGradient>
        <radialGradient id="muro"><stop offset="0" stopColor="#D9B27C" /><stop offset="0.6" stopColor="#8A6A48" stopOpacity="0.7" /><stop offset="1" stopColor="#3A2F28" stopOpacity="0" /></radialGradient>
        <radialGradient id="scuro" cx="0.5" cy="0.45" r="0.75"><stop offset="0.45" stopColor="#0D0B0A" stopOpacity="0" /><stop offset="1" stopColor="#0D0B0A" stopOpacity="0.85" /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="#1C1815" />
      <g transform={`translate(540 ${vista.base}) scale(${vista.k}) translate(${-vista.x} 0)`}>
        <rect x={-3000} y={-4000} width={6000} height={4000} fill="#2A231E" />
        {luci.map((l, i) => l > 0.01 && <ellipse key={i} cx={posto(i + 1)} cy={-560} rx={430} ry={820} fill="url(#muro)" opacity={l} />)}
        {festa > 0 && <rect x={-3000} y={-4000} width={6000} height={4000} fill="#B5763A" opacity={festa * 0.6} />}
        {/* Le tacche dell'altezza, come nelle foto segnaletiche. */}
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M-3000 ${-300 - i * 180}H3000`} stroke={CREMA} strokeWidth={i % 2 ? 5 : 10} opacity={0.2 + festa * 0.25} />)}
        <rect x={-3000} y={0} width={6000} height={2400} fill="#120F0D" /><rect x={-3000} y={-26} width={6000} height={34} fill="#4A3C31" />
        {luci.map((l, i) => l > 0.01 && <ellipse key={i} cx={posto(i + 1)} cy={40} rx={300} ry={54} fill="#D9B27C" opacity={l * 0.55} />)}
        <g transform={`translate(${posto(4)} 0)`}>
          <g style={{filter: buio(4)}} opacity={1 - sito}><Cartello n={4} y={-70} ruota={3} /></g>
          {gesso > 0 && <path d={SAGOMA} fill="none" stroke="#FFFFFF" strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - gesso} opacity={1 - sito} />}
          {sito > 0 && <Sito f={f} x={0} y={-500 * sito - su(4)} k={1.25 * sito} vivo={1} bocca="risata" palpebre={f % 60 < 4 ? 1 : 0} manoS={[-262, -130]} manoD={[262, -130]} gomiti={[-1, 1]} />}
        </g>
        <g transform={`translate(${posto(1)} ${-su(1)})`} style={{filter: buio(1)}}>
          <Persona a={RIVALE} x={Math.sin(f * 1.9) * (uno.agita ?? 0) * 6} terra={0} bocca={festa ? 'risata' : 'dritta'} manoS={festa ? [-215, -700] : [-120, -350]} manoD={festa ? [215, -700] : [120, -350]} gomiti={festa ? [-1, 1] : [1, -1]} {...uno} scarpe="#241C18" />
          {!festa && <Cartello n={1} y={-370} ruota={2} />}
        </g>
        <g transform={`translate(${posto(2)} ${-su(2)})`} style={{filter: buio(2)}}><Prezzo f={f} {...due} {...(festa ? {bocca: 'risata' as const, agita: 0} : {})} /></g>
        <g transform={`translate(${posto(3)} ${-su(3)})`} style={{filter: buio(3)}}><Gatto f={f} {...tre} /></g>
        {luci.map((l, i) => l > 0.01 && (
          <g key={i} opacity={l * (1 - festa * 0.7)}><path d={`M${posto(i + 1) - 60} -1500L${posto(i + 1) - 330} 40H${posto(i + 1) + 330}L${posto(i + 1) + 60} -1500Z`} fill="url(#cono)" /></g>
        ))}
        {[1, 2, 3, 4].map((n) => <g key={n} transform={`translate(${posto(n)} -1500)`}><path d="M0 -1200V-60" stroke="#0D0B0A" strokeWidth={12} /><path d="M-40 -70H40L110 20H-110Z" fill="#0D0B0A" /><ellipse cy={20} rx={80} ry={16} fill={luci[n - 1] > 0.4 ? '#FFF3CF' : '#3A322B'} /></g>)}
      </g>
      <rect width={W} height={H} fill="url(#scuro)" opacity={ombra * (1 - festa * 0.7)} />
    </svg>
  );
};

/** Il detective di spalle, in primo piano: siamo noi dietro al vetro. */
export const Detective: React.FC<{f: number; giu?: number; gira?: number}> = ({f, giu = 0, gira = 0}) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', inset: 0}}>
    <g transform={`translate(540 ${1500 + giu + Math.sin(f / 26) * 5})`} fill="#070605">
      <path d="M-520 620C-500 330 -330 250 -170 210L0 170L170 210C330 250 500 330 520 620Z" /><path d="M-190 230L-96 100H96L190 230L70 290H-70Z" fill="#12100E" />
      <g transform={`rotate(${gira} 0 120)`}>
        <path d="M-112 -40Q-116 150 0 160T112 -40Z" fill="#12100E" />
        <path d="M-300 6Q-200 -50 -150 -44H150Q200 -50 300 6Q160 50 0 50T-300 6Z" /><path d="M-160 -30Q-170 -210 -70 -214Q0 -180 70 -214Q170 -210 160 -30Q0 0 -160 -30Z" />
        <path d="M-161 -66Q0 -34 161 -66L160 -28Q0 4 -160 -28Z" fill={C.arancio} />
      </g>
    </g>
  </svg>
);
