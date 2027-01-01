import React from 'react';
import {C, FONT, va} from '../tema';
import {P, arto} from './Stickman';

/**
 * Il sito web in persona: una finestra del browser con gli occhi.
 * `vivo` 0 = fantasma tratteggiato, 1 = pieno, a colori, con le gambe.
 * Centro in 0,0; la finestra è larga 420 e alta 480, da vivo i piedi stanno a y 400.
 */
export type SitoProps = {
  f: number; x: number; y: number; k?: number; ruota?: number;
  vivo?: number; opaco?: number;
  sguardo?: P; palpebre?: number; occhi?: number;
  bocca?: 'sorriso' | 'triste' | 'piccola' | 'risata' | 'parla';
  manoS?: P; manoD?: P; gomiti?: [1 | -1, 1 | -1];
  lacrima?: number;
  /** Solo gli occhi: tutto il resto è buio. */
  soloOcchi?: number;
};
const LUCE = '#CFF3E4';

export const Sito: React.FC<SitoProps> = ({f, x, y, k = 1, ruota = 0, vivo = 0, opaco = 1, sguardo = [0, 0], palpebre = 0, occhi = 1, bocca = 'piccola', manoS = [-270, 130], manoD = [270, 130], gomiti = [1, -1], lacrima = 0, soloOcchi = 0}) => {
  const T = vivo > 0.5;
  const tratto = T ? C.bosco : LUCE;
  const onda = (1 - vivo) * 30;
  // L'orlo di sotto ondeggia come un lenzuolo; da vivo diventa dritto.
  const orlo = Array.from({length: 22}, (_, i) => `L${210 - i * 20} ${(240 + Math.sin(i / 1.75 + f / 9) * onda).toFixed(1)}`).join('');
  const corpo = `M-210 -190Q-210 -240 -160 -240H160Q210 -240 210 -190V${(240 + Math.sin(f / 9) * onda).toFixed(1)}${orlo}Z`;
  const trattini = T ? undefined : '30 20';
  const corpoOpaco = 1 - soloOcchi;
  const linea = (d: string, w: number) => (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {!T && <path d={d} stroke={LUCE} strokeWidth={w + 24} opacity={0.07} />}
      <path d={d} stroke={tratto} strokeWidth={w} strokeDasharray={trattini} strokeDashoffset={-f * 0.8} />
    </g>
  );
  const mano = (l: -1 | 1, m: P) => {
    const s: P = [l * 205, 40];
    const g = arto(s, m, 95, 95, gomiti[l < 0 ? 0 : 1]);
    return <g>{linea(`M${s.join(' ')}Q${g.join(' ')} ${m.join(' ')}`, T ? 26 : 9)}<circle cx={m[0]} cy={m[1]} r={T ? 27 : 19} fill={T ? C.arancio : '#CFF3E422'} stroke={T ? 'none' : LUCE} strokeWidth={7} /></g>;
  };
  const parla = bocca === 'parla' ? 10 + Math.abs(Math.sin(f / 2.6)) * 20 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) rotate(${ruota})`} opacity={opaco}>
      <g opacity={corpoOpaco}>
        {T && [-1, 1].map((l) => <g key={l}><path d={`M${l * 85} 220V380`} stroke={C.bosco} strokeWidth={30} strokeLinecap="round" /><path d={`M${l * 85 - 34} 400Q${l * 85 - 34} 362 ${l * 85} 362H${l * 85 + 26}Q${l * 85 + 52} 368 ${l * 85 + 52} 400Z`} fill={C.arancio} /></g>)}
        {!T && <path d={corpo} fill="none" stroke={LUCE} strokeWidth={36} opacity={0.07} />}
        <path d={corpo} fill={T ? C.bianco : '#CFF3E40F'} stroke={tratto} strokeWidth={9} strokeDasharray={trattini} strokeDashoffset={-f * 0.8} strokeLinejoin="round" />
        {T && <path d="M-206 -168V-190Q-206 -236 -160 -236H160Q206 -236 206 -190V-168Z" fill={C.bosco} />}
        {!T && <path d="M-206 -166H206" stroke={LUCE} strokeWidth={7} strokeDasharray={trattini} strokeDashoffset={-f * 0.8} />}
        {[C.rosso, '#F2C14E', '#7FB069'].map((c, i) => <circle key={c} cx={-168 + i * 36} cy={-202} r={11} fill={T ? c : 'none'} stroke={T ? 'none' : LUCE} strokeWidth={5} />)}
        {T && (
          <g transform="translate(0 128)">
            <rect x={-180} y={-14} width={110} height={76} rx={12} fill="#BFD9DC" /><path d="M-164 62L-126 14L-104 40L-92 26L-74 62Z" fill="#7FB069" />
            <rect x={-56} y={-14} width={110} height={76} rx={12} fill="#F2DDB8" /><path d="M-34 62V26L-1 0L32 26V62Z" fill="#B65A3C" />
            <rect x={68} y={-14} width={112} height={76} rx={12} fill="#D8CFE6" /><path d="M84 62V44H108V26H132V8H156V62Z" fill="#8E7FB0" />
            <rect x={-180} y={76} width={360} height={26} rx={13} fill="#2F8F5B" />
          </g>
        )}
      </g>
      <g transform="translate(0 -52)">
        {[-1, 1].map((l) => (
          <g key={l} transform={`translate(${l * 72} 0) scale(1 ${Math.max(0.06, (1 - palpebre) * occhi)})`}>
            {!T && <circle r={74} fill={LUCE} opacity={0.08} />}
            <circle r={52} fill={T ? C.bianco : LUCE} stroke={T ? C.bosco : 'none'} strokeWidth={8} />
            <circle cx={sguardo[0] * 22} cy={sguardo[1] * 22} r={27} fill="#0E1613" /><circle cx={sguardo[0] * 22 + 9} cy={sguardo[1] * 22 - 10} r={8} fill={C.bianco} />
          </g>
        ))}
        {lacrima > 0 && <path transform={`translate(118 ${40 + lacrima * 120})`} opacity={1 - lacrima * 0.7} d="M0 -24Q18 4 0 14Q-18 4 0 -24Z" fill="#7CC4EA" />}
      </g>
      <g transform="translate(0 44)" opacity={corpoOpaco}>
        {bocca === 'risata' ? <path d="M-46 -10Q0 6 46 -10Q38 44 0 44T-46 -10Z" fill={T ? '#6B1F22' : LUCE} />
          : bocca === 'parla' ? <ellipse cy={8} rx={22} ry={parla} fill={T ? '#6B1F22' : LUCE} />
            : bocca === 'piccola' ? <path d="M-16 6H16" stroke={tratto} strokeWidth={9} strokeLinecap="round" />
              : <path d={bocca === 'sorriso' ? 'M-34 -4Q0 26 34 -4' : 'M-32 18Q0 -12 32 18'} fill="none" stroke={tratto} strokeWidth={9} strokeLinecap="round" />}
      </g>
      <g opacity={corpoOpaco}>{mano(-1, manoS)}{mano(1, manoD)}</g>
    </g>
  );
};

/** Insegna luminosa: si accende, vibra, si spegne. */
export const Neon: React.FC<{d: string; colore: string; acceso: number; f: number; w?: number}> = ({d, colore, acceso, f, w = 9}) => {
  const vibra = acceso > 0.98 ? 1 : 0.55 + 0.45 * Math.abs(Math.sin(f * 1.9));
  return (
    <g fill="none" stroke={colore} strokeLinecap="round" strokeLinejoin="round" opacity={acceso > 0 ? vibra : 0}>
      {[54, 30].map((s, i) => <path key={s} d={d} strokeWidth={w + s} opacity={0.05 + i * 0.05} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - acceso} />)}
      <path d={d} strokeWidth={w} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - acceso} />
    </g>
  );
};
export const testoNeon = (colore: string): React.CSSProperties => ({fontFamily: FONT, fontWeight: 800, color: colore, textShadow: `0 0 26px ${colore}88, 0 0 60px ${colore}55`, letterSpacing: '-0.01em', lineHeight: 1});
export const sfarfallio = (f: number, da: number) => (f < da ? 1 : f < da + 9 ? (Math.floor((f - da) / 2) % 2 ? 0.75 : 0.1) : 0) * va(f, da + 7, da + 9, 1, 0);
