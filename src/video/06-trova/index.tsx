import React, {useMemo} from 'react';
import {AbsoluteFill, Sequence, random, useCurrentFrame} from 'remotion';
import type {DefVideo} from '../../Video';
import {Faccia, Martello, Posa, Raggi, Stickman, inPiedi, oscilla, salta} from '../../componenti/Stickman';
import {scenaFinale} from '../../scene/comuni';
import {useScena} from '../../tempi';
import {C, FONT, H, W, entra, esce, molla, morbido, va} from '../../tema';
import voce from './voce.json';

const CARTA = '#F6E7C1';
const PRATO = '#BFD0B4';
const BLU = '#4F8FA8';
const TESTATA = 560;
const contorno = {stroke: C.nero, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

/** La folla: file di omini sovrapposte, sempre uguali da un fotogramma all'altro. */
const K = 0.62;
const FILE = 10;
const PASSO = 124;
const COLORI = [C.arancio, C.arancio, '#F2C14E', C.rosso, BLU, '#7FB069', C.bianco];
const FACCE: Faccia[] = ['sereno', 'sereno', 'concentrato', 'felice', 'sorpreso'];
const ATTREZZI = ['martello', 'rullo', 'pala', '', '', ''] as const;
/** Dove si nasconde l'idraulico: fila e posto. */
const LUI = {fila: 4, posto: 6};

type Uno = {x: number; terra: number; colore: string; faccia: Faccia; attrezzo: string; seme: number; lui: boolean};
const FOLLA: Uno[] = Array.from({length: FILE}, (_, r) => Array.from({length: 10}, (_, i) => {
  const n = (s: string) => random(`${s}-${r}-${i}`);
  const lui = r === LUI.fila && i === LUI.posto;
  return {
    x: -30 + i * PASSO + (r % 2 ? PASSO / 2 : 0) + (n('x') - 0.5) * 26, terra: 912 + r * 145 + (n('y') - 0.5) * 22,
    colore: lui ? BLU : COLORI[Math.floor(n('c') * COLORI.length)], faccia: lui ? 'felice' as const : FACCE[Math.floor(n('f') * FACCE.length)],
    attrezzo: lui ? 'ventosa' : ATTREZZI[Math.floor(n('a') * ATTREZZI.length)], seme: Math.floor(n('s') * 200), lui,
  };
})).flat();
const IDRAULICO = FOLLA.find((u) => u.lui)!;

const Attrezzo: React.FC<{nome: string}> = ({nome}) => {
  if (nome === 'martello') return <Martello />;
  return (
    <g {...contorno}>
      <path d="M0 30V-120" strokeWidth={24} /><path d="M0 30V-120" stroke={C.legno} strokeWidth={11} />
      {nome === 'rullo' && <rect x={-52} y={-166} width={104} height={50} rx={18} fill="#8CC3CF" strokeWidth={9} />}
      {nome === 'pala' && <path d="M-36 -116H36V-168Q30 -206 0 -214Q-30 -206 -36 -168Z" fill="#8D959A" strokeWidth={9} />}
      {nome === 'ventosa' && <path d="M-52 -168Q-50 -112 0 -112T52 -168Q0 -184 -52 -168Z" fill={C.rosso} strokeWidth={9} />}
    </g>
  );
};

const Omino: React.FC<{u: Uno; stupiti: number; faccia?: Faccia}> = ({u, stupiti, faccia}) => {
  const f = useCurrentFrame() - u.seme; // ognuno respira e batte le ciglia per conto suo
  const su = salta(f + u.seme, 26 + (u.seme % 9), 7);
  const p: Posa = {...inPiedi(u.x, u.terra - su, K), testa: oscilla(f + u.seme, 5, 46 + (u.seme % 20))};
  if (u.attrezzo) p.manoD = [u.x + 58 * K + 14, u.terra - 262 * K - su];
  return (
    <g>
      {u.attrezzo && <g transform={`translate(${p.manoD.join(' ')}) rotate(${8 + oscilla(f + u.seme, 5, 34)}) scale(${K})`}><Attrezzo nome={u.attrezzo} /></g>}
      <Stickman p={p} k={K} corpo={u.colore} faccia={faccia ?? (f > stupiti ? 'sorpreso' : u.faccia)} sguardo={[oscilla(f + u.seme * 3, 0.9, 70), 0.1]} gomiti={[1, -1]} />
    </g>
  );
};

const Folla: React.FC<{stupiti?: number; senzaLui?: boolean}> = ({stupiti = Infinity, senzaLui}) => (
  <g>
    <rect width={W} height={H} fill={PRATO} />
    {FOLLA.map((u, i) => (u.lui && senzaLui ? null : (
      <Sequence key={i} from={-u.seme} layout="none" showInTimeline={false}><Omino u={u} stupiti={stupiti + (i % 7)} /></Sequence>
    )))}
  </g>
);

const Testata: React.FC = () => (
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: TESTATA, boxSizing: 'border-box', background: CARTA, borderBottom: `9px solid ${C.nero}`}} />
);

const Gioco: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const fine = quando(/^tempo/i, 0.75);
  const via = fine - 150; // cinque secondi veri
  const n = Math.min(5, Math.max(1, 5 - Math.floor((f - via) / 30)));
  const giro = ((f - via) % 30 + 30) % 30;
  const conta = f >= via && f < fine - 1;
  const folla = useMemo(() => <Folla stupiti={fine} />, [fine]);
  const ultimi = n <= 2;
  return (
    <AbsoluteFill style={{background: CARTA, fontFamily: FONT, color: C.nero}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>{folla}</svg>
      <Testata />
      {conta && (
        <>
          <div style={{position: 'absolute', left: 150, top: 300, fontSize: 88, fontWeight: 850, fontStretch: '88%', letterSpacing: '-0.02em', lineHeight: 1.05}}>Trova<br />l’idraulico</div>
          <div style={{position: 'absolute', left: 716, top: 288, width: 212, height: 212, transform: `scale(${va(giro, 0, 8, 1.1, 1, esce)})`}}>
            <svg viewBox="0 0 212 212" width={212} height={212} style={{position: 'absolute'}}>
              <circle cx={106} cy={106} r={90} fill={ultimi ? C.rosso : C.bianco} {...contorno} strokeWidth={26} />
              <circle cx={106} cy={106} r={90} fill="none" stroke={C.arancio} strokeWidth={12} strokeDasharray={566} strokeDashoffset={566 * va(f, via, fine, 0, 1, (t) => t)} transform="rotate(-90 106 106)" />
            </svg>
            <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 128, fontWeight: 900, lineHeight: 1, color: ultimi ? C.bianco : C.nero}}>{n}</div>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

const onda = (y: number, f: number, fase: number) => {
  let d = `M-20 ${H}V${y}`;
  for (let x = -20; x <= W + 20; x += 20) d += `L${x} ${y + Math.sin(x / 95 + f / 7 + fase) * 15}`;
  return `${d}V${H}Z`;
};

const Allagato: React.FC = () => {
  const f = useCurrentFrame();
  const {durata} = useScena();
  const acqua = va(f, 0, durata, 1640, 1405, (t) => t);
  const p: Posa = {...inPiedi(600, 1790, 1.4), manoS: [370, 1225 + oscilla(f, 9, 9)], manoD: [830, 1215 + oscilla(f, 26, 11)], testa: oscilla(f, 6, 12)};
  const papera = acqua + oscilla(f, 12, 30);
  return (
    <AbsoluteFill style={{background: '#DDEBE9', fontFamily: FONT, color: C.nero}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <path d={[...Array(9)].map((_, i) => `M${i * 135} ${TESTATA}V${H}`).join('') + [...Array(11)].map((_, i) => `M0 ${TESTATA + 20 + i * 135}H${W}`).join('')} stroke="#C2D8D6" strokeWidth={6} />
        <g {...contorno}>
          <path d="M1090 900H950Q915 900 915 935V965" fill="none" strokeWidth={48} /><path d="M1090 900H950Q915 900 915 935V965" fill="none" stroke="#8D959A" strokeWidth={28} />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M${900 + i * 10} 985Q${880 + i * 14 + oscilla(f + i * 3, 12, 6)} 1200 ${862 + i * 34} ${acqua + 10}`} fill="none" stroke="#6FB1CC" strokeWidth={17} />)}
        </g>
        <Stickman p={p} k={1.4} tipo="cliente" faccia={f % 40 < 26 ? "dolore" : "sorpreso"} gomiti={[-1, 1]} />
        <g transform={`translate(${p.manoS[0]} ${p.manoS[1] - 60}) rotate(-8)`} {...contorno}>
          <rect x={-46} y={-80} width={92} height={160} rx={18} fill={C.nero} strokeWidth={4} /><rect x={-33} y={-62} width={66} height={124} rx={8} fill={C.bianco} strokeWidth={4} />
          <circle cx={-5} cy={-8} r={17} fill="none" strokeWidth={8} /><path d="M8 6L22 22" strokeWidth={9} />
        </g>
        <path d={onda(acqua - 14, f, 2)} fill="#8CC6DB" opacity={0.75} />
        <g transform={`translate(${200 + oscilla(f, 24, 70)} ${papera}) rotate(${oscilla(f, 9, 26)})`} {...contorno} strokeWidth={9}>
          <path d="M-74 -34Q-60 34 0 34Q72 34 76 -24Q40 -6 18 -34Z" fill="#F2C14E" /><circle cx={30} cy={-62} r={42} fill="#F2C14E" />
          <path d="M66 -70L104 -58L66 -46Z" fill={C.arancio} /><circle cx={40} cy={-70} r={5} fill={C.nero} />
        </g>
        <path d={onda(acqua + 16, f, 0)} fill="#6FB1CC" opacity={0.82} />
      </svg>
      <div style={{position: 'absolute', left: 170, top: 640, width: 560, boxSizing: 'border-box', borderRadius: '44px 44px 44px 10px', border: `9px solid ${C.nero}`, background: C.bianco, padding: '22px 34px 26px', transform: `scale(${va(f, 4, 11, 0, 1, molla)})`, transformOrigin: '30% 100%'}}>
        <div style={{fontSize: 64, fontWeight: 850, letterSpacing: '-0.02em', lineHeight: 1.1}}>Un idraulico!</div>
        <div style={{fontSize: 46, fontWeight: 600, lineHeight: 1.15}}>Uno qualsiasi!</div>
      </div>
    </AbsoluteFill>
  );
};

const Eccolo: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const sparisce = quando(/^invisibile/i, 0.7);
  const z = va(f, 2, 17, 1, 2.5, morbido);
  const cx = IDRAULICO.x;
  const cy = IDRAULICO.terra - 200;
  const t = (z - 1) / 1.5;
  const x = cx + (540 - cx) * t;
  const y = cy + (1130 - cy) * t;
  const folla = useMemo(() => <Folla senzaLui />, []);
  const velo = va(f, 2, 14, 0, 0.72, esce);
  return (
    <AbsoluteFill style={{background: CARTA}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(${x} ${y}) scale(${z}) translate(${-cx} ${-cy})`}>
          {folla}
          <rect x={-W} y={-H} width={W * 3} height={H * 3} fill={CARTA} opacity={velo} />
          <Raggi x={cx + 8} y={cy - 40} r={va(f, 12, 22, 90, 138, esce)} lungo={22} n={16} colore={C.arancio} spesso={8} opaco={va(f, 12, 16, 0, 1) * va(f, sparisce - 4, sparisce, 1, 0)} />
          <g opacity={va(f, sparisce, sparisce + 12, 1, 0.2, entra)}>
            <Sequence from={-IDRAULICO.seme} layout="none" showInTimeline={false}><Omino u={IDRAULICO} stupiti={Infinity} faccia={f < sparisce ? 'felice' : 'triste'} /></Sequence>
          </g>
        </g>
      </svg>
      <Testata />
    </AbsoluteFill>
  );
};

export const trova: DefVideo = {
  id: '06-trova',
  voce,
  titolo: "Trova l’idraulico",
  scene: [
    {
      C: Gioco,
      suoni: (q) => {
        const fine = q(/^tempo/i, 0.75);
        return [
          ...[0, 1, 2, 3, 4].flatMap((i) => [{da: fine - 150 + i * 30, nome: 'pop' as const, volume: 0.34}, {da: fine - 135 + i * 30, nome: 'tasto' as const, volume: 0.3}]),
          {da: fine - 2, nome: 'giu', volume: 0.24},
        ];
      },
    },
    {C: Allagato, suoni: () => [{da: 5, nome: 'pop', volume: 0.32}, {da: 22, nome: 'onda', volume: 0.2}]},
    {C: Eccolo, suoni: (q) => [{da: 12, nome: 'ding', volume: 0.24}, {da: q(/^invisibile/i, 0.7), nome: 'giu', volume: 0.18}]},
    scenaFinale(),
  ],
};
