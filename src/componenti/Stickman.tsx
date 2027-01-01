import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, morbido} from '../tema';

/**
 * Omino riutilizzabile. Mani e piedi si danno come punti sulla scena:
 * gomiti e ginocchia si piegano da soli (cinematica inversa).
 */
export type P = [number, number];
export type Posa = {
  anca: P;
  busto: number; // inclinazione in gradi, positiva verso destra
  testa: number;
  manoS: P;
  manoD: P;
  piedeS: P;
  piedeD: P;
  martello: number; // angolo del manico, 0 = verso l'alto
};
export type Faccia = 'sereno' | 'concentrato' | 'dolore' | 'triste' | 'felice' | 'sorpreso';
export type Cappello = 'casco' | 'babbo' | 'paglia' | 'capelli' | 'nessuno';
export type Chiave = [number, Partial<Posa>, ((n: number) => number)?];

/** Fonde le pose chiave: ogni chiave eredita dalla precedente ciò che non dice. */
export const posa = (f: number, base: Posa, chiavi: Chiave[]): Posa => {
  let prima: Posa = base;
  let t0 = -Infinity;
  for (const [t, parte, easing = morbido] of chiavi) {
    const dopo = {...prima, ...parte};
    if (f < t) {
      if (t0 === -Infinity) return prima;
      const k = easing((f - t0) / (t - t0));
      const n = (a: number, b: number) => a + (b - a) * k;
      const p = (a: P, b: P): P => [n(a[0], b[0]), n(a[1], b[1])];
      return {
        anca: p(prima.anca, dopo.anca),
        busto: n(prima.busto, dopo.busto),
        testa: n(prima.testa, dopo.testa),
        manoS: p(prima.manoS, dopo.manoS),
        manoD: p(prima.manoD, dopo.manoD),
        piedeS: p(prima.piedeS, dopo.piedeS),
        piedeD: p(prima.piedeD, dopo.piedeD),
        martello: n(prima.martello, dopo.martello),
      };
    }
    prima = dopo;
    t0 = t;
  }
  return prima;
};

/** Posa in piedi, utile come partenza. */
export const inPiedi = (x: number, terra: number, k: number): Posa => ({
  anca: [x, terra - 196 * k],
  busto: 0,
  testa: 0,
  manoS: [x - 66 * k, terra - 205 * k],
  manoD: [x + 66 * k, terra - 205 * k],
  piedeS: [x - 38 * k, terra],
  piedeD: [x + 38 * k, terra],
  martello: 0,
});

export const arto = (a: P, b: P, l1: number, l2: number, verso: 1 | -1): P => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const d = Math.max(Math.hypot(dx, dy), 1);
  const tira = Math.max(1, d / (l1 + l2 - 0.5)); // oltre la portata l'arto si allunga, da cartone animato
  const p1 = l1 * tira;
  const p2 = l2 * tira;
  const m = (p1 * p1 - p2 * p2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, p1 * p1 - m * m)) * verso;
  return [a[0] + (dx * m - dy * h) / d, a[1] + (dy * m + dx * h) / d];
};

const Viso: React.FC<{faccia: Faccia; sguardo: P; f: number}> = ({faccia, sguardo, f}) => {
  const [gx, gy] = sguardo;
  const palpebra = f % 78 > 73 ? 0.12 : 1;
  const tratto = {stroke: C.nero, strokeWidth: 7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none'};
  const occhio = (x: number) => {
    if (faccia === 'dolore') return <path key={x} d={x < 0 ? 'M-32 -4L-14 6L-32 16' : 'M32 -4L14 6L32 16'} {...tratto} />;
    if (faccia === 'felice') return <path key={x} d={`M${x - 10} 10Q${x} -7 ${x + 10} 10`} {...tratto} />;
    const r = faccia === 'sorpreso' ? 9.5 : 7.5;
    return <ellipse key={x} cx={x + gx * 7} cy={6 + gy * 6} rx={r} ry={r * 1.2 * palpebra} fill={C.nero} />;
  };
  const ciglia: Record<Faccia, string> = {
    sereno: '',
    felice: '',
    concentrato: 'M-34 -14L-12 -8M34 -14L12 -8',
    dolore: 'M-36 -20L-12 -10M36 -20L12 -10',
    triste: 'M-34 -8L-14 -16M34 -8L14 -16',
    sorpreso: 'M-32 -17Q-22 -24 -12 -18M32 -17Q22 -24 12 -18',
  };
  const bocca: Record<Faccia, React.ReactNode> = {
    sereno: <path d="M-13 33Q0 42 13 33" {...tratto} />,
    concentrato: <path d="M-11 36L11 33" {...tratto} />,
    dolore: <path d="M-23 27Q0 18 23 27Q22 50 0 50Q-22 50 -23 27Z" fill={C.nero} />,
    triste: <path d="M-15 42Q0 27 15 42" {...tratto} />,
    felice: <path d="M-22 25Q0 32 22 25Q18 48 0 48Q-18 48 -22 25Z" fill={C.nero} />,
    sorpreso: <ellipse cx={0} cy={38} rx={9} ry={12} fill={C.nero} />,
  };
  return (
    <g>
      {[-22, 22].map(occhio)}
      <path d={ciglia[faccia]} {...tratto} />
      <g transform={`translate(${gx * 4} ${gy * 2})`}>{bocca[faccia]}</g>
    </g>
  );
};

export const Casco: React.FC<{colore?: string}> = ({colore = C.arancio}) => (
  <g>
    <path d="M-68 -12C-68 -62 -38 -84 0 -84S68 -62 68 -12Z" fill={colore} stroke={C.nero} strokeWidth={9} strokeLinejoin="round" />
    <path d="M-15 -80C-17 -96 17 -96 15 -80L13 -32H-13Z" fill={C.crema} stroke={C.nero} strokeWidth={7} strokeLinejoin="round" />
    <path d="M-80 -12H80" stroke={C.nero} strokeWidth={24} strokeLinecap="round" />
    <path d="M-79 -13H79" stroke={colore} strokeWidth={9} strokeLinecap="round" />
  </g>
);

export const CappelloBabbo: React.FC<{dondola?: number}> = ({dondola = 0}) => (
  <g stroke={C.nero} strokeWidth={9} strokeLinejoin="round">
    <path d={`M-58 -22C-54 -84 -10 -118 44 -104Q84 -92 ${92 + dondola} -40Q66 -70 50 -62Q60 -44 58 -22Z`} fill={C.rosso} />
    <circle cx={92 + dondola} cy={-30} r={17} fill={C.bianco} />
    <rect x={-72} y={-36} width={144} height={30} rx={15} fill={C.bianco} />
  </g>
);

export const CappelloPaglia: React.FC = () => (
  <g stroke={C.nero} strokeWidth={9} strokeLinejoin="round">
    <path d="M-46 -26C-46 -92 46 -92 46 -26Z" fill="#E9C77B" />
    <path d="M-46 -40H46V-26H-46Z" fill={C.rosso} />
    <ellipse cx={0} cy={-22} rx={94} ry={14} fill="#E9C77B" />
  </g>
);

export const Martello: React.FC = () => (
  <g>
    <path d="M0 26V-124" stroke={C.nero} strokeWidth={24} strokeLinecap="round" />
    <path d="M0 26V-120" stroke={C.legno} strokeWidth={11} strokeLinecap="round" />
    <path d="M-30 -146H34Q42 -146 42 -138V-108Q42 -100 34 -100H-12L-46 -92Q-54 -122 -30 -146Z" fill="#8D959A" stroke={C.nero} strokeWidth={9} strokeLinejoin="round" />
  </g>
);

type Props = {
  p: Posa;
  k?: number; // grandezza
  tipo?: 'muratore' | 'cliente' | 'babbo';
  cappello?: Cappello;
  /** Colore del vestito, se diverso da quello del tipo. */
  corpo?: string;
  faccia?: Faccia;
  sguardo?: P;
  conMartello?: boolean;
  casco?: {su: number; gira: number};
  /** 0 = pollice sano, 1 = gonfio; "cerotto" lo fascia. */
  pollice?: number;
  cerotto?: boolean;
  pollicesu?: boolean;
  gomiti?: [1 | -1, 1 | -1];
};

export const Stickman: React.FC<Props> = ({
  p, k = 1, tipo = 'muratore', cappello = tipo === 'muratore' ? 'casco' : tipo === 'babbo' ? 'babbo' : 'capelli', corpo, faccia = 'sereno', sguardo = [0, 0], conMartello, casco = {su: 0, gira: 0},
  pollice = 0, cerotto, pollicesu, gomiti = [1, -1],
}) => {
  const f = useCurrentFrame();
  const respiro = Math.sin(f / 11) * 2.2 * k;
  const a = (p.busto * Math.PI) / 180;
  const su = (d: number, lato = 0): P => [
    p.anca[0] + Math.sin(a) * d * k + Math.cos(a) * lato * k,
    p.anca[1] - Math.cos(a) * d * k + Math.sin(a) * lato * k - (respiro * d) / 200,
  ];
  const spallaS = su(146, -30);
  const spallaD = su(146, 30);
  const collo = su(168);
  const testa = su(236);
  const s = 25 * k;
  const linea = {stroke: C.nero, strokeWidth: s, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none'};
  const gS = arto(spallaS, p.manoS, 92 * k, 88 * k, gomiti[0]);
  const gD = arto(spallaD, p.manoD, 92 * k, 88 * k, gomiti[1]);
  const ginS = arto(p.anca, p.piedeS, 102 * k, 98 * k, -1);
  const ginD = arto(p.anca, p.piedeD, 102 * k, 98 * k, -1);
  const via = (...q: P[]) => 'M' + q.map((r) => r.join(' ')).join('L');
  const muratore = tipo === 'muratore';
  const babbo = tipo === 'babbo';
  const scarpa = ([x, y]: P, i: number) => (
    <path key={i} transform={`translate(${x} ${y}) scale(${k})`} d="M-17 -20H13Q40 -14 42 10H-17Z" fill={muratore ? C.legnoScuro : babbo ? C.nero : C.crema} stroke={C.nero} strokeWidth={9} strokeLinejoin="round" />
  );
  const mano = ([x, y]: P) => <circle cx={x} cy={y} r={19 * k} fill={C.nero} />;
  return (
    <g>
      <path d={via(p.anca, ginS, p.piedeS)} {...linea} />
      <path d={via(p.anca, ginD, p.piedeD)} {...linea} />
      {[p.piedeS, p.piedeD].map(scarpa)}
      <path d={via(p.anca, collo, testa)} {...linea} />
      <path
        d={`M${su(158, -44).join(' ')}L${su(158, 44).join(' ')}L${su(4, 37).join(' ')}L${su(4, -37).join(' ')}Z`}
        fill={corpo ?? (muratore ? C.arancio : babbo ? C.rosso : '#6E8F96')} stroke={C.nero} strokeWidth={10 * k} strokeLinejoin="round"
      />
      {muratore && (
        <g stroke={C.crema} strokeWidth={13 * k}>
          <path d={via(su(62, -35), su(62, 35))} />
          <path d={via(su(152, -20), su(70, -20))} />
          <path d={via(su(152, 20), su(70, 20))} />
        </g>
      )}
      <g transform={`translate(${testa.join(' ')}) rotate(${p.busto * 0.5 + p.testa}) scale(${k})`}>
        <circle r={62} fill={C.crema} stroke={C.nero} strokeWidth={12} />
        {babbo && <path d="M-60 14Q-40 26 -24 22Q0 14 24 22Q40 26 60 14Q66 74 34 88Q18 112 0 116Q-18 112 -34 88Q-66 74 -60 14Z" fill={C.bianco} stroke={C.nero} strokeWidth={9} strokeLinejoin="round" />}
        <Viso faccia={faccia} sguardo={sguardo} f={f} />
        {cappello === 'casco' && <g transform={`translate(0 ${-casco.su}) rotate(${casco.gira})`}><Casco colore={corpo} /></g>}
        {cappello === 'babbo' && <CappelloBabbo dondola={Math.sin(f / 7) * 5} />}
        {cappello === 'paglia' && <CappelloPaglia />}
        {cappello === 'capelli' && (
          <path d="M-62 -10C-70 -66 -20 -86 14 -74C48 -78 70 -40 62 -8C50 -34 26 -42 -6 -38C-30 -36 -52 -32 -62 -10Z" fill={C.legnoScuro} stroke={C.nero} strokeWidth={9} strokeLinejoin="round" />
        )}
      </g>
      <path d={via(spallaS, gS, p.manoS)} {...linea} />
      {mano(p.manoS)}
      {(pollice > 0 || cerotto) && (
        <g transform={`translate(${p.manoS.join(' ')}) scale(${k})`}>
          <path d={`M0 0V${-26 - 16 * pollice}`} stroke={C.nero} strokeWidth={24 + 34 * pollice} strokeLinecap="round" />
          <path d={`M0 -4V${-26 - 16 * pollice}`} stroke={cerotto ? C.bianco : C.rosso} strokeWidth={10 + 34 * pollice} strokeLinecap="round" />
          {cerotto && <path d="M-14 -8L14 -16M-14 -24L14 -32M-13 -40L12 -47" stroke={C.salvia} strokeWidth={6} strokeLinecap="round" />}
        </g>
      )}
      {conMartello && (
        <g transform={`translate(${p.manoD.join(' ')}) rotate(${p.martello}) scale(${k})`}><Martello /></g>
      )}
      <path d={via(spallaD, gD, p.manoD)} {...linea} />
      {pollicesu && <path d={`M${p.manoD[0]} ${p.manoD[1]}v${-34 * k}`} stroke={C.nero} strokeWidth={17 * k} strokeLinecap="round" />}
      {mano(p.manoD)}
    </g>
  );
};

/** Linee di dolore, sorpresa o squillo attorno a un punto. */
export const Raggi: React.FC<{x: number; y: number; r: number; lungo: number; n?: number; colore?: string; opaco?: number; spesso?: number; da?: number; arco?: number}> = ({
  x, y, r, lungo, n = 9, colore = C.nero, opaco = 1, spesso = 11, da = 0, arco = 360,
}) => (
  <g opacity={opaco} stroke={colore} strokeWidth={spesso} strokeLinecap="round">
    {Array.from({length: n}, (_, i) => {
      const g = ((da + (arco * i) / (arco === 360 ? n : n - 1)) * Math.PI) / 180;
      const l = i % 2 ? lungo * 0.62 : lungo;
      return <line key={i} x1={x + Math.sin(g) * r} y1={y - Math.cos(g) * r} x2={x + Math.sin(g) * (r + l)} y2={y - Math.cos(g) * (r + l)} />;
    })}
  </g>
);

export const Ombra: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => <ellipse cx={x} cy={y} rx={r} ry={r * 0.12} fill={C.nero} opacity={0.14} />;

export const oscilla = (f: number, ampiezza: number, periodo: number) => Math.sin((f / periodo) * Math.PI * 2) * ampiezza;
export const salta = (f: number, periodo: number, alto: number) => Math.abs(Math.sin((f / periodo) * Math.PI)) * alto;
export const smorza = (f: number, da: number, durata: number) => interpolate(f, [da, da + durata], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
