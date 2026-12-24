import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {DefVideo} from '../../Video';
import {Ombra, P, Posa, Raggi, Stickman, inPiedi, oscilla, posa, salta} from '../../componenti/Stickman';
import {scenaFinale} from '../../scene/comuni';
import {useScena} from '../../tempi';
import {C, FONT, H, W, esce, molla, va} from '../../tema';
import voce from './voce.json';

const VERNICE = '#8CC3CF';
const SCURA = '#6DAAB8';
const contorno = {stroke: C.nero, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const TERRA = 1720;

/** Parete appena dipinta: le colature scendono piano. */
const Parete: React.FC<{f: number; k?: number}> = ({f, k = 1}) => (
  <g>
    <rect width={W} height={H} fill={VERNICE} />
    {[70, 215, 390, 560, 735, 890, 1010].map((x, i) => {
      const cima = 560 + ((i * 197) % 420);
      const lungo = (90 + ((i * 71) % 150) + f * (0.7 + (i % 3) * 0.5)) * k;
      return (
        <g key={x} fill={SCURA}>
          <rect x={x - 9 * k} y={cima} width={18 * k} height={lungo} rx={9 * k} />
          <circle cx={x} cy={cima + lungo} r={16 * k} />
          <circle cx={x - 5 * k} cy={cima + lungo - 4 * k} r={4.5 * k} fill={C.bianco} />
        </g>
      );
    })}
  </g>
);

const Pavimento: React.FC = () => (
  <g {...contorno}>
    <rect x={-20} y={TERRA - 46} width={1120} height={46} fill={C.crema} strokeWidth={9} />
    <rect x={-20} y={TERRA} width={1120} height={260} fill={C.legno} strokeWidth={10} />
    <path d={`M-20 ${TERRA + 86}H1100M180 ${TERRA}V${TERRA + 86}M700 ${TERRA}V${TERRA + 86}M430 ${TERRA + 86}V1940M930 ${TERRA + 86}V1940`} fill="none" stroke={C.legnoScuro} strokeWidth={6} />
  </g>
);

const Mosca: React.FC<{x: number; y: number; f: number; k?: number; ferma?: boolean}> = ({x, y, f, k = 1, ferma}) => (
  <g transform={`translate(${x} ${y}) scale(${k}) rotate(${ferma ? oscilla(f, 12, 2) : 0})`} {...contorno}>
    {[-1, 1].map((l) => <ellipse key={l} cx={l * 20} cy={-14} rx={20} ry={11} transform={`rotate(${l * (f % 2 ? 34 : -8)} 0 0)`} fill={C.bianco} strokeWidth={5} />)}
    <ellipse rx={17} ry={22} fill={C.nero} />
    {[-7, 7].map((o) => <circle key={o} cx={o} cy={-17} r={7} fill={C.rosso} strokeWidth={3} />)}
  </g>
);

const Barra: React.FC<{y: number; valore: number}> = ({y, valore}) => (
  <div style={{position: 'absolute', left: 190, top: y, width: 700, boxSizing: 'border-box', borderRadius: 34, border: `9px solid ${C.nero}`, background: C.bianco, padding: '18px 30px 24px', fontFamily: FONT, color: C.nero}}>
    <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 48, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.1}}>
      <span>Vernice asciutta</span><span>{Math.floor(valore)}%</span>
    </div>
    <div style={{marginTop: 14, height: 30, borderRadius: 15, border: `6px solid ${C.nero}`, overflow: 'hidden', background: C.crema}}>
      <div style={{width: `${valore}%`, height: '100%', background: C.arancio}} />
    </div>
  </div>
);

const Secchio: React.FC<{x: number; y: number; k?: number; colore?: string}> = ({x, y, k = 1, colore = '#C9CEC4'}) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} {...contorno} strokeWidth={9}>
    <path d="M-66 -140H66L84 0H-84Z" fill={colore} /><path d="M-90 -14H90" strokeWidth={22} /><path d="M-90 -14H90" stroke={C.crema} strokeWidth={8} />
  </g>
);

const seduto = (x: number): Posa => ({
  ...inPiedi(x, TERRA, 1.3), anca: [x, TERRA - 158], piedeS: [x + 105, TERRA], piedeD: [x + 178, TERRA], manoS: [x + 92, TERRA - 190], manoD: [x + 128, TERRA - 178],
});

const Attesa: React.FC = () => {
  const f = useCurrentFrame();
  const mosca: P = [700 + Math.cos(f / 8) * 190, 1130 + Math.sin(f / 4.2) * 110];
  const p = {...seduto(270), testa: oscilla(f, 2, 20), busto: 4};
  return (
    <AbsoluteFill style={{background: VERNICE}}>
      <AbsoluteFill style={{transform: `scale(${va(f, 0, 90, 1, 1.05, (n) => n)})`, transformOrigin: '50% 60%'}}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
          <Parete f={f} /><Pavimento />
          <g transform={`translate(880 ${TERRA}) rotate(-9)`} {...contorno}>
            <path d="M0 0V-430" strokeWidth={26} /><path d="M0 0V-430" stroke={C.legno} strokeWidth={12} />
            <rect x={-92} y={-520} width={184} height={88} rx={30} fill={SCURA} strokeWidth={10} />
          </g>
          <Ombra x={330} y={TERRA + 14} r={190} />
          <Secchio x={270} y={TERRA} />
          <Stickman p={p} k={1.3} faccia="concentrato" sguardo={[(mosca[0] - 300) / 420, (mosca[1] - 1250) / 260]} gomiti={[1, 1]} />
          <Mosca x={mosca[0]} y={mosca[1]} f={f} k={1.3} />
        </svg>
      </AbsoluteFill>
      <Barra y={622} valore={va(f, 0, 70, 11, 12.9, (n) => n)} />
    </AbsoluteFill>
  );
};

const Vicino: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const tocca = quando(/vernice/i, 0.25);
  const tira = Math.max(quando(/giuro/i, 0.7), tocca + 12);
  const K = 2.1;
  const muro: P = [800, 1130];
  const base: Posa = {...inPiedi(300, 2260, K), manoS: [90, 1950], manoD: [560, 1800]};
  const p = posa(f, base, [
    [tocca - 7, {}],
    [tocca, {manoD: muro, busto: 5}, esce],
    [tira - 2, {}],
    [tira + 7, {manoD: [590, 1370], busto: -4, testa: -6}, molla],
  ]);
  const attaccata = f >= tocca;
  const filo = f >= tira;
  const m = p.manoD;
  return (
    <AbsoluteFill style={{background: VERNICE}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <Parete f={f + 60} k={1.9} />
        {filo && (
          <g>
            {[-46, -16, 16, 46].map((o, i) => <rect key={o} x={muro[0] + o - 13} y={muro[1] - 88 + (i % 3 ? 0 : 16)} width={26} height={90} rx={13} fill={C.crema} />)}
            <rect x={muro[0] - 58} y={muro[1] - 26} width={116} height={92} rx={34} fill={C.crema} />
            <path d={`M${muro[0]} ${muro[1] + 50}Q${(muro[0] + m[0]) / 2} ${(muro[1] + m[1]) / 2 + 120 + oscilla(f, 10, 4)} ${m[0]} ${m[1]}`} fill="none" stroke={SCURA} strokeWidth={26} strokeLinecap="round" />
          </g>
        )}
        <Stickman p={p} k={K} faccia={f < tocca ? 'concentrato' : filo ? 'dolore' : 'sorpreso'} sguardo={[0.9, -0.3]} gomiti={[1, 1]} />
        {attaccata && <circle cx={m[0]} cy={m[1]} r={48} fill={SCURA} {...contorno} strokeWidth={11} />}
        <Mosca x={640} y={905} f={f} k={1.7} ferma />
      </svg>
      <Barra y={600} valore={filo ? 12 : 13} />
    </AbsoluteFill>
  );
};

const Telefono: React.FC<{x: number; y: number; acceso: boolean; gira?: number}> = ({x, y, acceso, gira = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${gira})`} {...contorno}>
    <rect x={-42} y={-74} width={84} height={148} rx={18} fill={C.nero} strokeWidth={4} />
    <rect x={-30} y={-58} width={60} height={114} rx={8} fill={acceso ? '#7FB069' : '#59605B'} strokeWidth={4} />
    {acceso && [-1, 1].map((l) => <path key={l} d={`M${l * 62} -34Q${l * 82} 0 ${l * 62} 34M${l * 84} -50Q${l * 114} 0 ${l * 84} 50`} fill="none" strokeWidth={9} />)}
  </g>
);

const Squilla: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const suona = quando(/squilla/i, 0.12);
  const non = Math.max(quando(/^non$/i, 0.4), suona + 14);
  const altro = Math.max(quando(/quello/i, 0.6), non + 10);
  const sito = altro + 7; // è arrivato: gli hanno appena scritto
  const p = posa(f, seduto(230), [
    [suona, {}],
    [suona + 7, {manoD: [450, 1300], busto: -3}, molla],
    [non, {}],
    [non + 9, {manoD: [420, 1470], busto: 9, testa: 12}],
  ]);
  const arriva = va(f, non - 2, sito, 1420, 780, (n) => n);
  const cammina = f < sito;
  const passo = cammina ? Math.sin(f / 2.4) * 62 : 0;
  const salto = cammina ? Math.abs(Math.cos(f / 2.4)) * 10 : 0;
  const r: Posa = {
    ...inPiedi(arriva, TERRA, 1.3), busto: cammina ? -6 : 0,
    piedeS: [arriva - 45 + passo, TERRA - Math.max(0, passo) * 0.25], piedeD: [arriva + 45 - passo, TERRA - Math.max(0, -passo) * 0.25],
    manoS: [arriva - 190, 1350], manoD: [arriva + 120, 1440],
  };
  const carta = va(f, sito, sito + 8, 0, 1, molla);
  return (
    <AbsoluteFill style={{background: VERNICE}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <Parete f={f + 130} /><Pavimento />
        <Mosca x={400} y={770} f={f} k={1.1} ferma />
        <Ombra x={290} y={TERRA + 14} r={190} />
        <Secchio x={230} y={TERRA} />
        <Stickman p={p} k={1.3} faccia={f < suona ? 'concentrato' : f < non ? 'felice' : 'triste'} sguardo={f < non ? [0.6, 0] : f < altro ? [0.7, 0.9] : [1, -0.2]} gomiti={[1, 1]} />
        {f >= suona && <Telefono x={p.manoD[0]} y={p.manoD[1] - 58} acceso={false} gira={10} />}
        <Ombra x={arriva} y={TERRA + 14} r={140} />
        <g transform={`translate(0 ${-salto})`}>
          <Stickman p={r} k={1.3} corpo="#D8574A" faccia="felice" gomiti={[1, -1]} />
          <Telefono x={r.manoS[0]} y={r.manoS[1] - 58} acceso gira={oscilla(f, 10, 2)} />
        </g>
      </svg>
      {carta > 0 && (
        <div style={{position: 'absolute', left: 470, top: 640, width: 460, boxSizing: 'border-box', borderRadius: 34, border: `9px solid ${C.nero}`, background: C.bianco, padding: '20px 24px 24px', fontFamily: FONT, color: C.nero, textAlign: 'center', transform: `scale(${carta})`, transformOrigin: '40% 100%'}}>
          <div style={{fontSize: 40, fontWeight: 650, lineHeight: 1.1}}>Ho visto il sito.</div>
          <div style={{fontSize: 56, fontWeight: 900, letterSpacing: '-0.02em', lineHeight: 1.1}}>È libero?</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const COLORI = [C.arancio, C.rosso, '#F2C14E', C.crema, '#7FB069'];
/** Chi è arrivato fin qui ha vinto la scommessa: secchio d'oro, coriandoli e vernice asciutta. */
const Vinto: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const vinto = quando(/^vinto/i, 0.32);
  const clienti = quando(/^clienti/i, 0.78);
  const largo = va(f, vinto - 4, vinto + 8, 1.75, 1, esce);
  const su = f >= vinto;
  const salto = su && f < vinto + 34 ? salta(f - vinto, 17, 70) : 0;
  const base: Posa = {...inPiedi(390, TERRA, 1.3)};
  const p = posa(f, {...base, testa: -4}, [
    [vinto - 4, {testa: 4}],
    [vinto + 6, {testa: 0, manoS: [286, 1046], manoD: [494, 1046]}, molla],
  ]);
  // Il cliente aspetta poco: guarda l'ora e scappa.
  const fuga = va(f, clienti, clienti + 24, 0, 1, (n) => n * n);
  const corre = f >= clienti;
  const cx = va(f, vinto + 14, vinto + 28, 1230, 815, esce) + fuga * 560;
  const passo = corre ? Math.sin(f / 1.5) * 74 : 0;
  const c: Posa = {
    ...inPiedi(cx, TERRA, 1.15), busto: corre ? 14 : 0,
    piedeS: [cx - 40 + passo, TERRA - Math.max(0, passo) * 0.5], piedeD: [cx + 40 - passo, TERRA - Math.max(0, -passo) * 0.5],
    manoS: [cx - (corre ? 100 - passo : 88), TERRA - (corre ? 330 : 350)], manoD: [cx + (corre ? 100 + passo * 0.6 : 66), TERRA - (corre ? 330 : 236)],
  };
  return (
    <AbsoluteFill style={{background: VERNICE}}>
      <AbsoluteFill style={{transform: `scale(${largo})`, transformOrigin: '36% 68%'}}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
          <Parete f={f + 190} />
          {su && <rect x={0} y={500} width={W * va(f, vinto, vinto + 14, 0, 1, esce)} height={TERRA - 500} fill={VERNICE} />}
          <Pavimento />
          {su && <Raggi x={390} y={930 - salto} r={150 + oscilla(f, 12, 14)} lungo={64} n={16} colore="#FFF1C4" spesso={16} />}
          <Ombra x={390} y={TERRA + 14} r={140 - salto * 0.5} />
          <g transform={`translate(0 ${-salto})`}>
            <Stickman p={p} k={1.3} faccia={su ? 'felice' : 'sorpreso'} gomiti={su ? [-1, 1] : [1, -1]} />
            {su && <Secchio x={390} y={1040} k={1.3 * va(f, vinto, vinto + 9, 0, 1, molla)} colore="#F2C14E" />}
          </g>
          {f > vinto + 12 && cx < 1300 && <><Ombra x={cx} y={TERRA + 14} r={120} /><Stickman p={c} k={1.15} tipo="cliente" faccia={corre ? 'triste' : 'concentrato'} sguardo={corre ? [1, 0] : [-0.8, 0.9]} gomiti={corre ? [1, -1] : [1, 1]} /></>}
          {corre && fuga < 1 && [0, 1, 2].map((i) => <path key={i} d={`M${cx - 150 - i * 22} ${1330 + i * 96}h${-90 - i * 24}`} {...contorno} strokeWidth={12} />)}
          {su && Array.from({length: 46}, (_, i) => {
            const t = f - vinto - (i % 5), a = (i * 137.5 * Math.PI) / 180, v = 16 + ((i * 53) % 22);
            if (t < 0) return null;
            const x = 390 + Math.cos(a) * v * t * 0.8, y = 900 + Math.sin(a) * v * t * 0.55 - 16 * t + 0.62 * t * t;
            return y > 1750 ? null : <rect key={i} x={-11} y={-16} width={22} height={32} rx={4} fill={COLORI[i % 5]} transform={`translate(${x} ${y}) rotate(${i * 40 + t * 15}) scale(1 ${Math.cos(t / 3 + i)})`} />;
          })}
        </svg>
      </AbsoluteFill>
      {su && <div style={{transform: `scale(${va(f, vinto, vinto + 9, 0.8, 1, molla)})`, transformOrigin: '540px 700px'}}><Barra y={560} valore={va(f, vinto, vinto + 16, 13, 100)} /></div>}
    </AbsoluteFill>
  );
};

export const vernice: DefVideo = {
  id: '04-vernice',
  voce,
  titolo: 'Scommetto che non arrivi alla fine',
  scene: [
    {C: Attesa},
    {
      C: Vicino,
      suoni: (q) => {
        const tocca = q(/vernice/i, 0.25);
        const tira = Math.max(q(/giuro/i, 0.7), tocca + 12);
        return [{da: tocca, nome: 'pop', volume: 0.3}, {da: tira, nome: 'boing', volume: 0.22}, {da: tira + 8, nome: 'giu', volume: 0.12}];
      },
    },
    {
      C: Squilla,
      suoni: (q) => [
        {da: Math.max(0, q(/squilla/i, 0.12) - 6), nome: 'squillo', volume: 0.16},
        {da: q(/^non$/i, 0.4) + 3, nome: 'giu', volume: 0.2},
        {da: q(/quello/i, 0.6), nome: 'squillo', volume: 0.1},
        {da: q(/quello/i, 0.6) + 7, nome: 'pop', volume: 0.38},
      ],
    },
    {
      C: Vinto,
      suoni: (q) => {
        const vinto = q(/^vinto/i, 0.32);
        return [{da: vinto, nome: 'ding', volume: 0.28}, {da: vinto + 1, nome: 'pop', volume: 0.35}, {da: q(/^clienti/i, 0.78), nome: 'giu', volume: 0.16}];
      },
    },
    scenaFinale(),
  ],
};
