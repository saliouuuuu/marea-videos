import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {DefVideo} from '../../Video';
import {Neve} from '../../componenti/Neve';
import {Ombra, P, Raggi, Stickman, inPiedi, oscilla, posa, salta} from '../../componenti/Stickman';
import {scenaFinale} from '../../scene/comuni';
import {useScena} from '../../tempi';
import {C, FONT, H, W, entra, esce, molla, va} from '../../tema';
import voce from './voce.json';

const CIELO = '#8FB3BC';
const MATTONE = '#C8694A';
const contorno = {stroke: C.nero, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

const Mattoni: React.FC<{x: number; y: number; w: number; h: number; m?: number}> = ({x, y, w, h, m = 54}) => {
  const righe = Math.ceil(h / m);
  const nome = `m${x}-${y}`;
  return (
    <g>
      <clipPath id={nome}><rect x={x} y={y} width={w} height={h} /></clipPath>
      <rect x={x} y={y} width={w} height={h} fill={MATTONE} />
      <g clipPath={`url(#${nome})`} stroke="#9C4A31" strokeWidth={6}>
        {Array.from({length: righe}, (_, r) => (
          <g key={r}>
            <path d={`M${x} ${y + r * m}H${x + w}`} />
            {Array.from({length: Math.ceil(w / (m * 2)) + 1}, (_, c) => <path key={c} d={`M${x + c * m * 2 + (r % 2 ? m : 0)} ${y + r * m}v${m}`} />)}
          </g>
        ))}
      </g>
      <rect x={x} y={y} width={w} height={h} fill="none" {...contorno} strokeWidth={10} />
    </g>
  );
};

/** Le gambe di Babbo Natale che spuntano dal camino. */
const Gambe: React.FC<{x: number; y: number; k: number; f: number}> = ({x, y, k, f}) => {
  const gamba = (l: 1 | -1) => {
    const calcio = Math.sin(f / 2.6 + (l > 0 ? 0 : 2.4));
    const anca: P = [l * 48, 10];
    const gin: P = [l * (96 + calcio * 26), -132 - calcio * 14];
    const piede: P = [l * (64 + calcio * 66), -268 + Math.abs(calcio) * 40];
    const d = `M${anca.join(' ')}L${gin.join(' ')}L${piede.join(' ')}`;
    const g = (Math.atan2(piede[0] - gin[0], gin[1] - piede[1]) * 180) / Math.PI;
    return (
      <g key={l}>
        <path d={d} fill="none" {...contorno} strokeWidth={96} />
        <path d={d} fill="none" {...contorno} stroke={C.rosso} strokeWidth={76} />
        <g transform={`translate(${piede.join(' ')}) rotate(${g})`} {...contorno} strokeWidth={10}>
          <path d={`M-42 -26V-92Q-42 -112 -20 -112H${64}Q92 -112 92 -84Q92 -64 60 -62L42 -56V-26Z`} transform={l < 0 ? 'scale(-1 1)' : undefined} fill="#2B2B2A" />
          <rect x={-54} y={-34} width={108} height={36} rx={18} fill={C.bianco} />
        </g>
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {([-1, 1] as const).map(gamba)}
      <ellipse cx={0} cy={24} rx={132} ry={74} fill={C.rosso} {...contorno} strokeWidth={10} />
    </g>
  );
};

const Renna: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => {
  const palpebra = f % 50 > 45 ? 0.1 : 1;
  const mastica = oscilla(f, 7, 13);
  return (
    <g transform={`translate(${x} ${y}) rotate(${-9 + oscilla(f, 2, 60)})`} {...contorno}>
      {[-1, 1].map((l) => (
        <g key={l} transform={`scale(${l} 1)`} fill="none">
          <path d="M34 -96C50 -150 70 -168 78 -214M58 -148L108 -166M70 -182L112 -214" strokeWidth={30} />
          <path d="M34 -96C50 -150 70 -168 78 -214M58 -148L108 -166M70 -182L112 -214" stroke={C.legno} strokeWidth={14} />
          <path d="M66 -66Q130 -92 138 -52Q112 -22 64 -36Z" fill={C.legnoScuro} strokeWidth={9} />
        </g>
      ))}
      <path d="M-72 40C-60 150 -80 240 -96 420H110C96 240 64 150 72 40Z" fill={C.legnoScuro} strokeWidth={10} />
      <path d="M-76 -50C-76 -116 76 -116 76 -50C76 0 62 70 0 76C-62 70 -76 0 -76 -50Z" fill={C.legnoScuro} strokeWidth={10} />
      <ellipse cx={0} cy={42} rx={56} ry={42} fill={C.legno} strokeWidth={9} />
      {[-32, 32].map((o) => (
        <g key={o}><circle cx={o} cy={-42} r={21} fill={C.bianco} strokeWidth={7} /><ellipse cx={o - 7} cy={-49} rx={9} ry={10 * palpebra} fill={C.nero} stroke="none" /></g>
      ))}
      <circle cx={0} cy={18} r={22} fill={C.rosso} strokeWidth={8} />
      <path d={`M${-18 + mastica} 62Q${mastica} 70 ${18 + mastica} 62`} fill="none" strokeWidth={7} />
      <path d="M-84 118Q0 158 78 112" fill="none" stroke={C.nero} strokeWidth={34} />
      <path d="M-84 118Q0 158 78 112" fill="none" stroke={C.rosso} strokeWidth={17} />
      <circle cx={0} cy={152} r={20} fill="#F2C14E" strokeWidth={7} />
    </g>
  );
};

const Incastrato: React.FC = () => {
  const f = useCurrentFrame();
  const spinta = Math.max(0, Math.sin(f / 7)) ** 6; // ogni tanto uno strattone
  const trema = oscilla(f, spinta * 9, 3);
  return (
    <AbsoluteFill style={{background: CIELO}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <circle cx={900} cy={690} r={78} fill={C.crema} opacity={0.75} />
        <path d="M-60 1500Q200 1330 480 1450T1140 1360V1980H-60Z" fill="#B9D0D5" />
        <g transform={`translate(${trema} ${-spinta * 8})`}><Gambe x={500} y={1010} k={1.05 + spinta * 0.05} f={f} /></g>
        <g transform={`translate(${trema} 0)`}>
          <Mattoni x={320} y={1060} w={360} h={620} />
          <rect x={286} y={1006} width={428} height={72} rx={12} fill="#A9543A" {...contorno} strokeWidth={10} />
          <path d="M280 1012Q284 972 330 984Q368 960 404 990H420V1012ZM590 1012Q596 974 640 986Q690 964 722 1012Z" fill={C.bianco} {...contorno} strokeWidth={9} />
        </g>
        {[0, 1, 2, 3, 4].map((i) => {
          const q = (f * 0.045 + i * 0.2) % 1;
          return <circle key={i} cx={300 + i * 100 + Math.sin(i * 9) * 30} cy={1090 + q * q * 420} r={13 - q * 6} fill={C.bianco} opacity={1 - q} />;
        })}
        <Renna x={850} y={1270} f={f} />
        <path d="M-60 1660L500 1470L1140 1690V1980H-60Z" fill={C.bianco} {...contorno} strokeWidth={11} />
        <path d="M-60 1790Q160 1730 330 1790T700 1800T1140 1780V1980H-60Z" fill="#7B4A38" {...contorno} strokeWidth={9} />
        <Neve />
      </svg>
    </AbsoluteFill>
  );
};

const RICERCA = 'impresa edile';

const NelCamino: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const prende = quando(/prende/i, 0.35);
  const cerca = Math.max(quando(/cerca/i, 0.55), prende + 8);
  const chiama = Math.max(quando(/chiama/i, 0.7), cerca + 12);
  const lettere = Math.round(va(f, prende + 2, cerca + 6, 0, RICERCA.length, (n) => n));
  const scelto = f >= chiama + 4;
  const telefono = va(f, 0, 14, 0.9, 1, molla);
  // Babbo Natale è a testa in giù: si disegna dritto e si gira di 180° attorno a questo centro.
  const cx = 255;
  const cy = 900;
  const giu = ([x, y]: P): P => [2 * cx - x, 2 * cy - y];
  const p = {
    ...inPiedi(cx, 0, 1.2),
    anca: giu([cx + oscilla(f, 5, 24), 745]),
    piedeS: giu([cx + 40, 500]),
    piedeD: giu([cx - 40, 500]),
    manoD: giu([110, 1130 + oscilla(f, 10, 17)]),
    manoS: giu([492, 1010]),
    busto: oscilla(f, 3, 24),
    testa: scelto ? oscilla(f, 6, 14) : 0,
  };
  const riga = (n: number) => va(f, cerca + 3 + n * 4, cerca + 11 + n * 4, 0, 1, esce);
  return (
    <AbsoluteFill style={{background: '#E8D3C2'}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <g stroke="#DBBFA9" strokeWidth={7}>
          {Array.from({length: 24}, (_, r) => <path key={r} d={`M0 ${r * 84}H${W}${Array.from({length: 7}, (_, c) => `M${c * 180 + (r % 2 ? 90 : 0)} ${r * 84}v84`).join('')}`} />)}
        </g>
        <clipPath id="canna"><rect x={62} y={530} width={390} height={1400} /></clipPath>
        <rect x={62} y={530} width={390} height={1400} fill="#A98F80" />
        <g clipPath="url(#canna)">
          <g transform={`rotate(180 ${cx} ${cy})`}>
            <Stickman p={p} k={1.2} tipo="babbo" gomiti={[1, -1]} faccia={f < prende ? 'dolore' : scelto ? 'felice' : 'concentrato'} sguardo={[-0.9, 0]} />
          </g>
          {/* in fondo, il camino spento con i biscotti */}
          <path d="M62 1690H452V1930H62Z" fill="#5A4438" {...contorno} strokeWidth={9} />
          <ellipse cx={256} cy={1672} rx={120} ry={20} fill={C.bianco} {...contorno} strokeWidth={8} />
          {[-52, 4, 56].map((o) => <circle key={o} cx={256 + o} cy={1646} r={27} fill={C.legno} {...contorno} strokeWidth={7} />)}
        </g>
        <Mattoni x={0} y={530} w={62} h={1400} />
        <Mattoni x={452} y={530} w={40} h={1400} />
        <rect x={0} y={512} width={492} height={26} fill="#A9543A" {...contorno} strokeWidth={9} />
      </svg>
      <div style={{position: 'absolute', left: 500, top: 520, width: 440, height: 720, transform: `scale(${telefono}) rotate(${scelto ? oscilla(f, 1.2, 5) : 0}deg)`, fontFamily: FONT, color: C.nero}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 54, background: C.nero}} />
        <div style={{position: 'absolute', inset: 16, borderRadius: 40, background: C.bianco, overflow: 'hidden', padding: '30px 22px', boxSizing: 'border-box'}}>
          <div style={{height: 78, borderRadius: 39, border: `5px solid ${C.nero}`, boxSizing: 'border-box', padding: '0 26px', display: 'flex', alignItems: 'center', fontSize: 40, fontWeight: 600, whiteSpace: 'pre'}}>
            {RICERCA.slice(0, lettere)}<span style={{color: C.arancio, opacity: f % 14 < 8 ? 1 : 0}}>|</span>
          </div>
          <div style={{marginTop: 22, borderRadius: 26, border: `6px solid ${C.nero}`, padding: '20px 20px 22px', background: scelto ? C.salviaChiara : C.bianco, opacity: riga(0), transform: `translateY(${(1 - riga(0)) * 30}px)`}}>
            <div style={{fontSize: 44, fontWeight: 850, letterSpacing: '-0.02em', lineHeight: 1.05}}>La prima che trova</div>
            <div style={{fontSize: 34, fontWeight: 560, color: '#5B5E58', marginTop: 4}}>Sito e numero</div>
            <div style={{marginTop: 14, height: 80, borderRadius: 40, background: scelto ? C.nero : C.arancio, color: scelto ? C.crema : C.nero, fontSize: 42, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              {scelto ? 'Arrivano!' : 'Chiama'}
            </div>
          </div>
          <div style={{marginTop: 18, borderRadius: 26, border: '5px dashed #A9A79F', padding: '18px 20px', opacity: riga(1) * 0.8, transform: `translateY(${(1 - riga(1)) * 30}px)`}}>
            <div style={{fontSize: 44, fontWeight: 850, letterSpacing: '-0.02em', lineHeight: 1.05}}>La più brava</div>
            <div style={{fontSize: 34, fontWeight: 600, color: C.rosso, marginTop: 4}}>Nessun sito</div>
          </div>
          {f < prende + 8 && (
            <div style={{position: 'absolute', inset: 0, background: C.bosco, color: C.crema, textAlign: 'center', paddingTop: 130, transform: `translateY(${va(f, prende - 2, prende + 8, 0, -720)}px)`}}>
              <div style={{fontSize: 128, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1}}>23:58</div>
              <div style={{fontSize: 40, fontWeight: 560, marginTop: 14}}>24 dicembre</div>
              <div style={{margin: '74px 24px 0', borderRadius: 24, background: C.crema, color: C.nero, padding: '18px 14px', fontSize: 38, fontWeight: 700, lineHeight: 1.15, transform: `scale(${va(f, 24, 34, 0, 1, molla)})`}}>Renna:<br />dove sei?</div>
            </div>
          )}
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <circle cx={496} cy={1010} r={25} fill={C.nero} />
      </svg>
    </AbsoluteFill>
  );
};

const TERRA = 1720;
const Coppa: React.FC<{x: number; y: number; k: number; gira: number}> = ({x, y, k, gira}) => (
  <g transform={`translate(${x} ${y}) rotate(${gira}) scale(${k})`} {...contorno} strokeWidth={9} fill="#F2C14E">
    <path d="M-46 -128H-84Q-90 -70 -34 -62M46 -128H84Q90 -70 34 -62" fill="none" />
    <path d="M-52 -146H52Q52 -52 0 -42Q-52 -52 -52 -146Z" />
    <path d="M-10 -44H10V-18H34V0H-34V-18H-10Z" />
    <path d="M0 -128L9 -108L30 -106L14 -92L19 -71L0 -82L-19 -71L-14 -92L-30 -106L-9 -108Z" fill={C.bianco} strokeWidth={5} />
  </g>
);

const LaPrima: React.FC = () => {
  const f = useCurrentFrame();
  const {quando, durata} = useScena();
  // Il concorrente è già sulla scala mentre si dice "non la più brava", e arriva su "la prima".
  const libera = Math.min(Math.max(quando(/^prima/i, 0.65), 24), durata - 14);
  const prima = Math.round(libera * 0.3);
  const sale = va(f, prima - 5, libera - 3, 0, 1);
  const fuori = va(f, libera, libera + 9, 0, 1, molla);
  const scala = va(f, prima - 11, prima - 2, 900, 0, esce);
  const cx = 540 + 80 * sale;
  const cy = 1610 - 600 * sale;
  const passo = sale > 0 && sale < 1 ? Math.sin(f * 1.3) * 26 : 0;
  const rivale = {
    ...inPiedi(cx, cy + 180, 0.86), busto: 8,
    manoS: [cx + 104, cy - 120 - passo] as P,
    manoD: (sale > 0.93 ? [796, 740 - fuori * 30] : [cx + 116, cy - 40 + passo]) as P,
    piedeS: [cx + 50, cy + 140 + passo] as P, piedeD: [cx + 78, cy + 140 - passo] as P,
  };
  const triste = va(f, libera - 2, libera + 9, 0, 1);
  const m = posa(f, {...inPiedi(265, TERRA, 1.22), manoS: [205, 1155], manoD: [325, 1155]}, [
    [0, {}],
    [libera - 3, {}],
    [libera + 10, {manoS: [190, 1530], manoD: [345, 1500], testa: 14, busto: 7}, entra],
  ]);
  const gioia = f < prima ? salta(f, 13, 24) : 0;
  return (
    <AbsoluteFill style={{background: CIELO}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <path d="M-60 1420Q260 1260 560 1400T1140 1300V1980H-60Z" fill="#B9D0D5" />
        {fuori === 0 ? <Gambe x={862} y={770} k={0.5} f={f} /> : (
          <Stickman p={{...inPiedi(862, 0, 0.74), anca: [862, 905 - fuori * 105], manoS: [775, 690 - fuori * 20], manoD: [950, 690 - fuori * 20], piedeS: [850, 1010], piedeD: [874, 1010]}} k={0.74} tipo="babbo" gomiti={[-1, 1]} faccia="felice" />
        )}
        <Mattoni x={792} y={780} w={140} h={260} m={34} />
        <rect x={776} y={756} width={172} height={36} rx={8} fill="#A9543A" {...contorno} strokeWidth={9} />
        <rect x={596} y={1110} width={560} height={TERRA - 1110} fill={C.crema} {...contorno} strokeWidth={10} />
        <path d="M530 1130L862 916L1160 1110V1130Z" fill={C.bianco} {...contorno} strokeWidth={11} />
        <rect x={850} y={1410} width={150} height={TERRA - 1410} rx={8} fill={C.bosco} {...contorno} strokeWidth={9} />
        <circle cx={925} cy={1500} r={42} fill="none" stroke="#6E9A62" strokeWidth={24} />
        <rect x={690} y={1220} width={110} height={120} fill="#F6DE9A" {...contorno} strokeWidth={9} />
        <path d="M745 1220V1340M690 1280H800" {...contorno} strokeWidth={6} />
        <path d={`M-20 ${TERRA}H1100V1980H-20Z`} fill={C.bianco} {...contorno} strokeWidth={10} />
        <g transform={`translate(0 ${scala})`}>
          {([[C.nero, 24], [C.legno, 11]] as [string, number][]).map(([c, s]) => (
            <path key={c} d={`M590 1712L726 800M660 1722L796 810${Array.from({length: 11}, (_, i) => `M${602 + i * 12.6} ${1630 - i * 84}l70 10`).join('')}`} fill="none" stroke={c} strokeWidth={s} strokeLinecap="round" />
          ))}
        </g>
        {f > prima - 6 && <Stickman p={rivale} k={0.86} corpo="#4F8FA8" faccia={fuori > 0 ? 'felice' : 'concentrato'} sguardo={[0.6, -0.8]} gomiti={[1, -1]} />}
        {fuori > 0 && f < libera + 11 && <Raggi x={862} y={740} r={va(f, libera, libera + 10, 60, 170, esce)} lungo={46} n={12} colore={C.arancio} spesso={14} />}
        <Ombra x={265} y={TERRA + 14} r={125 - gioia} />
        <g transform={`translate(0 ${-gioia})`}>
          <Stickman p={m} k={1.22} gomiti={[-1, 1]} faccia={f < prima ? 'felice' : f < libera ? 'sorpreso' : 'triste'} sguardo={f < prima ? [0, -0.7] : [0.9, triste > 0.5 ? 0.4 : -0.7]} />
          <Coppa x={265 + triste * 150} y={1150 + triste * (TERRA - 1150)} k={1.15} gira={triste * 78} />
        </g>
        <Neve n={34} />
      </svg>
    </AbsoluteFill>
  );
};

export const camino: DefVideo = {
  id: '02-camino',
  titolo: 'Babbo Natale è incastrato',
  voce,
  scene: [
    {C: Incastrato, suoni: () => [{da: 2, nome: 'boing', volume: 0.2}, {da: 34, nome: 'boing', volume: 0.12}]},
    {
      C: NelCamino,
      suoni: (q) => [
        ...Array.from({length: 6}, (_, i) => ({da: q(/prende/i, 0.35) + 3 + i * 4, nome: 'tasto' as const, volume: 0.14})),
        {da: q(/chiama/i, 0.7) + 4, nome: 'pop', volume: 0.35},
        {da: q(/chiama/i, 0.7) + 8, nome: 'squillo', volume: 0.1},
      ],
    },
    {C: LaPrima, suoni: (q, durata) => [{da: Math.min(q(/^prima/i, 0.65), durata - 14), nome: 'pop', volume: 0.4}, {da: Math.min(q(/^prima/i, 0.65), durata - 14) + 5, nome: 'giu', volume: 0.2}]},
    scenaFinale({cappello: 'babbo'}),
  ],
};
