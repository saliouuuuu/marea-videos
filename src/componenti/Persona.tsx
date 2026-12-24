import React, {useId} from 'react';
import {C} from '../tema';
import {P, arto} from './Stickman';

/**
 * Personaggio "pieno", senza contorni: pelle, occhi con le palpebre, corpo e vestiti.
 * Tutte le misure sono locali: i piedi stanno a y 0, la testa a circa -790, l'altezza è circa 970.
 */
export type Bocca = 'sorriso' | 'risata' | 'dritta' | 'fischio' | 'urlo' | 'triste';
export type Volto = {
  bocca?: Bocca;
  /** 0 = occhi aperti, 1 = chiusi. */
  palpebre?: number;
  sguardo?: P;
  /** Occhi sbarrati con la pupilla piccola. */
  sbarrati?: boolean;
  /** Sopracciglia: positivo = tristi o spaventate, negativo = arrabbiate. */
  sopracciglia?: number;
  lacrime?: number;
};
type Aspetto = {pelle: string; ombra: string; capelli: string; casco?: boolean; baffi?: boolean; maglia: string; maniche: boolean; pantaloni: string};
export const MURATORE: Aspetto = {pelle: '#EDB48A', ombra: '#DB9A6E', capelli: '#4A2F22', casco: true, baffi: true, maglia: '#FBF8F1', maniche: false, pantaloni: '#4B7FB5'};
export const CLIENTE: Aspetto = {pelle: '#C98A62', ombra: '#B27650', capelli: '#7A2E3B', maglia: '#F2C14E', maniche: true, pantaloni: '#6B5A8E'};

const NERO = '#1D1A18';

/** Occhi, sopracciglia: servono anche al mignolo e al cervello. */
export const Occhi: React.FC<Volto & {pelle: string; dist?: number; r?: number}> = ({palpebre = 0, sguardo = [0, 0], sbarrati, sopracciglia = 0, pelle, dist = 47, r = 36}) => {
  const id = useId().replace(/[^a-z0-9]/gi, '');
  const R = sbarrati ? r * 1.16 : r;
  return (
    <g>
      {[-1, 1].map((l) => (
        <g key={l} transform={`translate(${l * dist} 0)`}>
          <clipPath id={`o${id}${l + 1}`}><circle r={R} /></clipPath>
          <circle r={R} fill={C.bianco} />
          <g clipPath={`url(#o${id}${l + 1})`}>
            <circle cx={sguardo[0] * R * 0.48} cy={sguardo[1] * R * 0.48} r={sbarrati ? r * 0.2 : r * 0.42} fill={NERO} />
            <rect x={-R} y={-R - 2} width={R * 2} height={2 + R * 2 * palpebre} fill={pelle} />
          </g>
          <circle r={R} fill="none" stroke={NERO} strokeWidth={r * 0.13} opacity={palpebre > 0.94 ? 0 : 1} />
          {palpebre > 0.05 && (palpebre > 0.94
            ? <path d={`M${-R} -2Q0 ${R * 0.75} ${R} -2`} fill="none" stroke={NERO} strokeWidth={r * 0.2} strokeLinecap="round" />
            : <path d={`M${-R * 1.08} ${-R + R * 2 * palpebre}H${R * 1.08}`} stroke={NERO} strokeWidth={r * 0.22} strokeLinecap="round" />)}
          <path d={`M${-l * r * 0.8} ${-R * 1.35 - sopracciglia * r * 0.5}L${l * r * 0.8} ${-R * 1.35 + sopracciglia * r * 0.5}`} stroke={NERO} strokeWidth={r * 0.32} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
};

/** Bocca centrata in 0,0. */
export const BoccaForma: React.FC<{b: Bocca}> = ({b}) => {
  if (b === 'urlo') return <g><path d="M-52 -20Q0 -36 52 -20Q58 72 0 78Q-58 72 -52 -20Z" fill="#6B1F22" /><path d="M-45 -21Q0 -34 45 -21L42 -3Q0 -12 -42 -3Z" fill={C.bianco} /><path d="M-30 58Q0 24 30 58Q0 82 -30 58Z" fill="#E77B73" /></g>;
  if (b === 'risata') return <g><path d="M-54 -14Q0 2 54 -14Q46 50 0 50T-54 -14Z" fill="#6B1F22" /><path d="M-50 -12Q0 3 50 -12L46 4Q0 14 -46 4Z" fill={C.bianco} /><path d="M-26 40Q0 18 26 40Q0 54 -26 40Z" fill="#E77B73" /></g>;
  if (b === 'fischio') return <ellipse rx={13} ry={15} cy={4} fill="#6B1F22" />;
  const d = b === 'sorriso' ? 'M-34 -4Q0 26 34 -4' : b === 'triste' ? 'M-32 16Q0 -14 32 16' : 'M-32 4H32';
  return <path d={d} fill="none" stroke={NERO} strokeWidth={11} strokeLinecap="round" />;
};

export const Testa: React.FC<Volto & {a: Aspetto; gira?: number}> = ({a, gira = 0, ...v}) => {
  const b = v.bocca ?? 'sorriso';
  const mento = b === 'urlo' ? 232 : b === 'risata' ? 196 : 172;
  const viso = `M-120 -70C-126 60 -104 ${mento} 0 ${mento}S126 60 120 -70Z`;
  const yBocca = a.baffi ? 128 : 112;
  return (
    <g transform={`rotate(${gira})`}>
      {!a.casco && <path d="M-138 40C-180 -190 180 -190 138 40L150 130Q120 150 96 120H-96Q-120 150 -150 130Z" fill={a.capelli} />}
      <circle cx={-122} cy={22} r={28} fill={a.pelle} /><circle cx={122} cy={22} r={28} fill={a.ombra} />
      <path d={viso} fill={a.pelle} />
      <path d={`M64 -70C80 40 70 ${mento - 26} 0 ${mento}C104 ${mento} 126 60 120 -70Z`} fill={a.ombra} opacity={0.55} />
      <circle cx={-78} cy={78} r={25} fill="#E8705F" opacity={0.38} /><circle cx={80} cy={78} r={25} fill="#E8705F" opacity={0.38} />
      <g transform={`translate(0 ${yBocca})`}><BoccaForma b={b} /></g>
      <g transform="translate(0 16)"><Occhi {...v} pelle={a.ombra} /></g>
      <ellipse cx={0} cy={66} rx={a.casco ? 36 : 21} ry={a.casco ? 38 : 25} fill={a.ombra} /><ellipse cx={-10} cy={56} rx={12} ry={10} fill={a.pelle} />
      {a.baffi && <path d="M0 92C-22 78 -70 84 -86 122C-58 116 -30 124 0 110C30 124 58 116 86 122C70 84 22 78 0 92Z" fill={a.capelli} />}
      {(v.lacrime ?? 0) > 0 && [-1, 1].map((l) => {
        const t = ((v.lacrime ?? 0) / 14 + (l > 0 ? 0.5 : 0)) % 1;
        return <path key={l} transform={`translate(${l * (96 + t * 95)} ${14 + t * t * 150}) rotate(${-l * 28})`} opacity={1 - t * 0.6} d="M0 -26Q20 4 0 16Q-20 4 0 -26Z" fill="#6FB9E0" />;
      })}
      {a.casco ? (
        <g>
          <path d="M-140 -50C-142 -206 142 -206 140 -50Z" fill={C.arancio} /><path d="M46 -160C142 -146 140 -90 140 -50H70C74 -100 66 -136 46 -160Z" fill="#E56F22" />
          <path d="M-25 -164Q0 -184 25 -164L20 -50H-20Z" fill="#FFB27C" /><rect x={-172} y={-70} width={344} height={36} rx={18} fill="#E56F22" /><rect x={-172} y={-70} width={344} height={19} rx={9.5} fill={C.arancio} />
        </g>
      ) : (
        <path d="M-134 10C-150 -160 140 -190 136 10C110 -30 70 -60 20 -76C-30 -30 -90 -20 -134 10Z" fill={a.capelli} />
      )}
    </g>
  );
};

export const Persona: React.FC<Volto & {
  a: Aspetto; x: number; terra: number; k?: number; ruota?: number;
  anca?: P; manoS?: P; manoD?: P; piedeS?: P; piedeD?: P; testa?: number;
  gomiti?: [1 | -1, 1 | -1]; ginocchia?: [1 | -1, 1 | -1];
  /** Benda sul piede destro di chi guarda. */
  benda?: boolean; scarpe?: string;
  /** Mignolo rosso e gonfio sullo stesso piede. */
  male?: boolean;
  /** Oggetto nella mano destra di chi guarda, disegnato attorno a 0,0. */
  oggetto?: React.ReactNode;
}> = ({a, x, terra, k = 1, ruota = 0, anca = [0, -330], manoS = [-165, -330], manoD = [165, -330], piedeS = [-62, 0], piedeD = [62, 0], testa = 0, gomiti = [1, -1], ginocchia = [1, -1], benda, male, scarpe, oggetto, ...v}) => {
  const [ax, ay] = anca;
  const sS: P = [ax - 98, ay - 252];
  const sD: P = [ax + 98, ay - 252];
  const gS = arto(sS, manoS, 150, 145, gomiti[0]);
  const gD = arto(sD, manoD, 150, 145, gomiti[1]);
  const linea = (colore: string, w: number) => ({stroke: colore, strokeWidth: w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none'});
  const via = (...q: P[]) => 'M' + q.map((r) => r.join(' ')).join('L');
  const gamba = (l: -1 | 1, piede: P) => {
    const da: P = [ax + l * 50, ay];
    const g = arto(da, [piede[0], piede[1] - 34], 158, 152, ginocchia[l < 0 ? 0 : 1]);
    const fine: P = [piede[0] + (g[0] - piede[0]) * 0.3, piede[1] - 34 + (g[1] - piede[1] + 34) * 0.3];
    return (
      <g key={l}>
        <path d={via(g, [piede[0], piede[1] - 34])} {...linea(a.ombra, 46)} />
        <g transform={`translate(${piede[0]} ${piede[1]})`}>
          <path d="M-40 -46H30Q86 -40 88 0H-40Q-54 -20 -40 -46Z" fill={scarpe ?? a.pelle} transform={l < 0 ? 'scale(-1 1)' : undefined} />
          {male && l > 0 && <circle cx={86} cy={-14} r={27} fill={C.rosso} />}
          {benda && l > 0 && <g><path d="M34 -44Q96 -44 98 2H30Z" fill={C.bianco} /><path d="M50 -42L42 0M68 -38L62 0" stroke="#D5D2CA" strokeWidth={6} /></g>}
        </g>
        <path d={via(da, g, fine)} {...linea(l > 0 ? a.pantaloni : a.pantaloni, 88)} />
      </g>
    );
  };
  const braccio = (s: P, g: P, m: P, colore: string) => (
    <g>
      <path d={via(s, g, m)} {...linea(colore, 50)} />
      {a.maniche && <path d={via(s, g, [g[0] + (m[0] - g[0]) * 0.55, g[1] + (m[1] - g[1]) * 0.55])} {...linea(a.maglia, 64)} />}
      <circle cx={m[0]} cy={m[1]} r={35} fill={colore} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${terra}) scale(${k}) rotate(${ruota})`}>
      {gamba(-1, piedeS)}{gamba(1, piedeD)}
      <g transform={`translate(${ax} ${ay})`}>
        <path d="M-34 -330H34V-240H-34Z" fill={a.ombra} />
        <path d={`M-122 -262Q-60 -296 0 -272Q60 -296 122 -262L118 22H-118Z`} fill={a.maniche ? a.maglia : a.pelle} />
        <path d={a.maniche ? 'M58 -284Q92 -282 122 -262L118 22H58Z' : 'M-84 -290L-50 -290Q0 -190 50 -290L84 -290Q92 -210 118 -180V22H-118V-180Q-92 -210 -84 -290Z'} fill={a.maniche ? '#00000018' : a.maglia} />
        {!a.maniche && <path d="M60 -270L84 -290Q92 -210 118 -180V22H62Z" fill="#00000014" />}
        <path d="M-118 -12H118V26Q60 44 0 40T-118 26Z" fill={a.pantaloni} />
        <g transform="translate(0 -460)"><Testa a={a} gira={testa} {...v} /></g>
      </g>
      {braccio(sS, gS, manoS, a.pelle)}
      {oggetto && <g transform={`translate(${manoD.join(' ')})`}>{oggetto}</g>}
      {braccio(sD, gD, manoD, a.ombra)}
    </g>
  );
};

/** Il cervello in cabina di comando: centro in 0,0, largo circa 420. */
export const Cervello: React.FC<Volto & {f: number}> = ({f, ...v}) => (
  <g transform={`scale(${1 + Math.sin(f / 9) * 0.012} ${1 - Math.sin(f / 9) * 0.012})`}>
    <g fill="#F0A0AE">{[[-140, 10, 80], [-110, -80, 82], [-20, -120, 92], [80, -100, 86], [145, -20, 80], [120, 60, 72], [-110, 70, 74], [0, 60, 120], [0, -20, 130]].map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</g>
    <path d="M-10 -205Q26 -160 -6 -120M-150 -80Q-108 -92 -96 -56M-196 14Q-160 -6 -136 20M70 -160Q60 -120 100 -112M150 -70Q120 -60 136 -30M190 30Q160 20 150 50M-140 110Q-110 80 -84 104" fill="none" stroke="#D9788A" strokeWidth={13} strokeLinecap="round" />
    <Occhi {...v} pelle="#D9788A" dist={56} r={42} />
    <g transform="translate(0 76)"><BoccaForma b={v.bocca ?? 'dritta'} /></g>
  </g>
);
