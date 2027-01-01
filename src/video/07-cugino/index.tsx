import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {DefVideo} from '../../Video';
import {Aereo} from '../../componenti/Aereo';
import {Martello, Ombra, Posa, Raggi, Stickman, inPiedi, oscilla, posa, salta} from '../../componenti/Stickman';
import {Papera} from '../../componenti/Papera';
import {scenaFinale} from '../../scene/comuni';
import {useScena} from '../../tempi';
import {C, FONT, H, W, entra, esce, molla, va} from '../../tema';
import voce from './voce.json';

const VIOLA = '#A07CB8';
const VERDE = '#7FB069';
const contorno = {stroke: C.nero, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const TERRA = 1700;

/** La scacchiera dei programmi di grafica: qui lo sfondo "non c'è". */
const Vuoto: React.FC = () => (
  <g>
    <defs><pattern id="scacchi" width={90} height={90} patternUnits="userSpaceOnUse"><rect width={90} height={90} fill="#FFFFFF" /><path d="M0 0H45V45H0ZM45 45H90V90H45Z" fill="#E6E6E2" /></pattern></defs>
    <rect width={W} height={H} fill="url(#scacchi)" />
  </g>
);

/** Riquadro di selezione con le maniglie, dimenticato nel video. */
const Selezione: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => (
  <g stroke="#2F7DE1" strokeWidth={6} fill="none">
    <rect x={x} y={y} width={w} height={h} strokeDasharray="22 14" />
    {[x, x + w / 2, x + w].flatMap((a) => [y, y + h / 2, y + h].map((b) => (a === x + w / 2 && b === y + h / 2 ? null : <rect key={`${a}-${b}`} x={a - 11} y={b - 11} width={22} height={22} fill="#FFFFFF" />)))}
  </g>
);

const Freccia: React.FC<{x: number; y: number}> = ({x, y}) => (
  <path transform={`translate(${x} ${y}) scale(1.5)`} d="M0 0V62L15 48L26 72L38 66L27 43H48Z" fill={C.bianco} {...contorno} strokeWidth={6} />
);

/** Il set montato male. `cade`: 0 in piedi, 1 per terra. `papera`: fotogrammi da quando piove la papera. */
const Disastro: React.FC<{f: number; allarme?: number; papera?: number; cade?: number}> = ({f, allarme = Infinity, papera = -1, cade = 0}) => {
  const scossa = papera > 7 && papera < 18 ? oscilla(papera, 16, 4) * (1 - (papera - 7) / 11) : 0;
  const yPapera = va(papera, 0, 8, 300, 1560, entra);
  const p: Posa = {...inPiedi(0, 0, 1.35), manoS: [-150 + oscilla(f, 18, 17), -300], manoD: [150 - oscilla(f, 18, 17), -300], piedeS: [-75 + oscilla(f, 16, 15), 0], piedeD: [70 + oscilla(f + 7, 16, 15), 0]};
  return (
    <g>
      <Vuoto />
      <g transform={`translate(0 ${cade * 2400 + scossa}) rotate(${-3 - cade * 34} 200 ${TERRA + 100})`}>
        <path d="M90 610H930L1010 1840H40Z" fill={C.cielo} {...contorno} strokeWidth={9} />
        <path d={`M56 ${TERRA - 90}L1000 ${TERRA + 10}L1010 1840H40Z`} fill={C.salvia} {...contorno} strokeWidth={9} />
        <circle cx={250} cy={1590} r={68} fill="#F2C14E" {...contorno} strokeWidth={9} />
      </g>
      {/* Il muratore, montato a testa in giù. */}
      <g transform={`translate(${420 + oscilla(f, 10, 40)} ${930 + oscilla(f, 16, 32) + cade * 2000}) rotate(${180 + oscilla(f, 5, 36) + cade * 60})`}>
        <Stickman p={p} k={1.35} faccia={f < allarme ? 'sereno' : 'sorpreso'} sguardo={[oscilla(f, 1, 50), 0]} gomiti={[-1, 1]} />
      </g>
      {papera < 0 && (
        <g transform={`translate(${oscilla(f, 14, 44)} ${cade * 900})`}>
          <g transform={`translate(810 1130) rotate(${f * 2.2})`}><g transform="translate(0 60) scale(1.15)"><Martello /></g></g>
          <Selezione x={690} y={985} w={245} h={285} />
        </g>
      )}
      {papera >= 0 && (
        <g transform={`translate(0 ${scossa + cade * 1300})`}>
          <Papera x={800} y={yPapera} k={3.2} specchio schiaccia={papera > 7 ? 0.24 * Math.exp(-(papera - 8) / 6) * Math.cos((papera - 8) / 1.7) : -0.1} gira={papera > 24 ? oscilla(papera - 24, 4, 24) : 0} />
        </g>
      )}
    </g>
  );
};

const Montato: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const gratis = quando(/^gratis/i, 0.75);
  return (
    <AbsoluteFill style={{background: C.bianco, fontFamily: FONT, color: C.nero}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <Disastro f={f} />
        <Freccia x={900 + oscilla(f, 34, 70)} y={1250 + oscilla(f, 26, 52)} />
      </svg>
      <div style={{position: 'absolute', left: 560, top: 690, width: 340, boxSizing: 'border-box', border: `7px solid ${C.nero}`, background: '#FFF3A6', padding: '20px 0 24px', textAlign: 'center', transform: 'rotate(7deg)'}}>
        <div style={{fontSize: 58, fontWeight: 850, lineHeight: 1.05}}>LOGO QUI</div><div style={{fontSize: 36, fontWeight: 600, lineHeight: 1.2}}>(poi lo metto)</div>
      </div>
      {f >= gratis && (
        <div style={{position: 'absolute', left: 600, top: 905, width: 300, height: 300, borderRadius: 150, boxSizing: 'border-box', border: `9px solid ${C.nero}`, background: C.arancio, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 118, fontWeight: 900, letterSpacing: '-0.03em', transform: `rotate(-10deg) scale(${va(f, gratis, gratis + 8, 0, 1, molla)})`}}>0 €</div>
      )}
    </AbsoluteFill>
  );
};

const Contrario: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const papera = quando(/^papera/i, 0.6) - 8;
  return (
    <AbsoluteFill style={{background: C.bianco}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}><Disastro f={f + 90} allarme={quando(/^contrario/i, 0.35) + 90} papera={f - papera} /></svg>
    </AbsoluteFill>
  );
};

/** La faccia del cugino: occhiali da sole e nessun dubbio. */
const Cugino: React.FC<{p: Posa; k: number}> = ({p, k}) => (
  <g>
    <Stickman p={p} k={k} tipo="cliente" corpo={VIOLA} faccia="felice" gomiti={[1, -1]} />
    <g transform={`translate(${p.anca[0]} ${p.anca[1] - 236 * k}) rotate(${p.testa}) scale(${k})`} {...contorno} strokeWidth={7}>
      <path d="M-60 -6H60" strokeWidth={9} /><path d="M-48 -8H-6V8Q-10 24 -28 24T-48 8Z" fill={C.nero} /><path d="M6 -8H48V8Q46 24 28 24T6 8Z" fill={C.nero} />
      <path d="M-38 2L-30 12M16 2L24 12" stroke={C.bianco} strokeWidth={5} />
    </g>
  </g>
);

/** Il sito fatto dal cugino, 640 x 680. `fuga`: dove scappa il bottone. */
const SitoRotto: React.FC<{f: number; fuga?: [number, number]; gira?: number}> = ({f, fuga = [150, 540], gira = -9}) => (
  <div style={{position: 'relative', width: 640, height: 680, boxSizing: 'border-box', borderRadius: 40, border: `9px solid ${C.nero}`, background: '#FDF6A8', overflow: 'hidden', fontFamily: FONT, color: C.nero}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 640, height: 116, background: '#F28AC0', borderBottom: `7px solid ${C.nero}`}} />
    <div style={{position: 'absolute', left: 40, top: 30, width: 550, fontSize: 54, fontWeight: 850, letterSpacing: '-0.02em', lineHeight: 1.1, transform: 'rotate(2deg)', whiteSpace: 'nowrap'}}>Benvenutto nel sito!</div>
    <div style={{position: 'absolute', left: 36, top: 148, width: 270, height: 220, boxSizing: 'border-box', border: `6px dashed ${C.nero}`, background: C.bianco, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 650, gap: 8}}>
      <svg viewBox="0 0 90 70" width={108} height={84}><path d="M5 5H85V65H5Z" fill={C.cielo} {...contorno} strokeWidth={6} /><path d="M30 24L58 48M58 24L30 48" stroke={C.rosso} strokeWidth={10} strokeLinecap="round" /></svg>
      foto(1).jpg
    </div>
    <div style={{position: 'absolute', left: 332, top: 152, width: 256, fontSize: 40, fontWeight: 700, lineHeight: 1.12}}>Scrivere qui qualcosa di bello</div>
    <div style={{position: 'absolute', left: 332, top: 318, width: 270, fontSize: 34, fontWeight: 600, lineHeight: 1.1, opacity: f % 16 < 10 ? 1 : 0.15}}>Pagina in arrivo dal 2019</div>
    <div style={{position: 'absolute', left: 36, top: 400, width: 560, height: 86, boxSizing: 'border-box', border: `6px solid ${C.nero}`, background: `repeating-linear-gradient(-45deg, ${C.nero} 0 26px, #F2C14E 26px 52px)`, transform: 'rotate(1.5deg)'}} />
    <div style={{position: 'absolute', left: fuga[0], top: fuga[1], width: 260, height: 94, boxSizing: 'border-box', borderRadius: 47, border: `7px solid ${C.nero}`, background: VERDE, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 850, transform: `rotate(${gira}deg)`}}>Chiama</div>
  </div>
);

const Immagina: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const crolla = Math.max(4, quando(/^vero/i, 0.3));
  const arriva = Math.max(quando(/^ora/i, 0.5), crolla + 24);
  const y = va(f, crolla + 12, crolla + 24, 900, 0, molla);
  const sito = va(f, arriva, arriva + 10, 0, 1, molla);
  const p: Posa = {...inPiedi(540, 1830, 1.15), manoS: [375, 1236], manoD: [705, 1236], testa: oscilla(f, 7, 20)};
  return (
    <AbsoluteFill style={{background: C.bianco}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <Disastro f={f + 200} allarme={0} papera={60 + f} cade={va(f, crolla, crolla + 13, 0, 1, entra)} />
        <g transform={`translate(0 ${y})`}><Ombra x={540} y={1842} r={140} /><Cugino p={p} k={1.15} /></g>
      </svg>
      <div style={{position: 'absolute', left: 220, top: 560, transform: `scale(${sito}) rotate(${oscilla(f, 1.6, 36)}deg)`, transformOrigin: '50% 100%', opacity: sito > 0 ? 1 : 0}}><SitoRotto f={f} /></div>
    </AbsoluteFill>
  );
};

const Fugge: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const chiude = quando(/^chiude/i, 0.5);
  const chiama = Math.max(quando(/^chiama/i, 0.68), chiude + 14);
  // Il dito insegue il bottone, che si sposta ogni volta all'ultimo momento.
  const tappe: [number, number][] = [[150, 540], [340, 505], [20, 520], [320, 560], [90, 500]];
  const passo = 13;
  const n = Math.min(tappe.length - 1, Math.floor(f / passo));
  const verso = tappe[Math.min(n + 1, tappe.length - 1)];
  const t = va(f % passo, passo - 5, passo - 1, 0, 1, esce);
  const ora: [number, number] = n === tappe.length - 1 ? tappe[n] : [tappe[n][0] + (verso[0] - tappe[n][0]) * t, tappe[n][1] + (verso[1] - tappe[n][1]) * t];
  const insegue = f < chiude - 4;
  const dito: [number, number] = insegue ? [220 + tappe[n][0] + 130, 560 + tappe[n][1] + 70 - va(f % passo, 0, passo - 5, -46, 0)] : [790, 610];
  const via = va(f, chiude + 5, chiude + 13, 1, 0, entra);
  const risposta = va(f, chiama, chiama + 9, 0, 1, molla);
  const p: Posa = {...inPiedi(330, 1840, 1.1), manoS: [225, 1610], manoD: f < chiama ? [560, 1420 + (insegue ? oscilla(f, 14, passo) : 0)] : [425, 1350], testa: f < chiama ? 4 : -5};
  return (
    <AbsoluteFill style={{background: '#E4DCEB', fontFamily: FONT, color: C.nero}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <rect y={1840} width={W} height={90} fill={VIOLA} /><path d={`M0 1840H${W}`} stroke={C.nero} strokeWidth={9} />
        <Ombra x={330} y={1852} r={130} />
        <Stickman p={p} k={1.1} tipo="cliente" faccia={f < chiama ? 'concentrato' : 'sereno'} sguardo={[0.9, -0.8]} gomiti={[1, 1]} />
        {f >= chiama && <g transform={`translate(${p.manoD[0]} ${p.manoD[1] - 40}) rotate(-12)`} {...contorno}><rect x={-36} y={-64} width={72} height={128} rx={16} fill={C.nero} strokeWidth={4} /><rect x={-25} y={-50} width={50} height={100} rx={7} fill={VERDE} strokeWidth={4} /></g>}
        <Papera x={800} y={1795} k={1.3} specchio gira={oscilla(f, 4, 26)} />
      </svg>
      {via > 0 && (
        <div style={{position: 'absolute', left: 220, top: 560, transform: `scale(${via})`, transformOrigin: '90% 8%'}}>
          <SitoRotto f={f} fuga={ora} gira={oscilla(f, 9, 11)} />
          <svg viewBox="0 0 90 90" width={90} height={90} style={{position: 'absolute', right: 18, top: 18}}><rect x={8} y={8} width={74} height={74} rx={18} fill={f >= chiude - 2 ? C.rosso : C.bianco} {...contorno} strokeWidth={7} /><path d="M30 30L60 60M60 30L30 60" {...contorno} strokeWidth={10} /></svg>
        </div>
      )}
      {via > 0 && <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}><g transform={`translate(${va(f, chiude - 8, chiude - 2, dito[0], 790)} ${va(f, chiude - 8, chiude - 2, dito[1], 620)}) scale(1.1)`} {...contorno}><path d="M-14 0Q0 -22 14 0V62H44Q62 64 60 86L52 150H-24L-52 92Q-50 74 -30 84L-14 96Z" fill={C.crema} strokeWidth={8} /></g></svg>}
      {risposta > 0 && (
        <div style={{position: 'absolute', left: 190, top: 700, width: 700, boxSizing: 'border-box', borderRadius: 40, border: `9px solid ${C.nero}`, background: C.bianco, padding: '34px 40px 40px', transform: `scale(${risposta})`}}>
          <div style={{fontSize: 68, fontWeight: 850, letterSpacing: '-0.02em', lineHeight: 1.1}}>Un altro</div>
          <div style={{marginTop: 22, height: 116, borderRadius: 58, border: `7px solid ${C.nero}`, background: VERDE, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 850, letterSpacing: '-0.02em', transform: `scale(${1 + oscilla(f, 0.018, 12)})`}}>Chiamata in corso</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const Bozza: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const mostro = quando(/^mostro/i, 0.2);
  const piace = quando(/^piace/i, 0.65);
  const avanti = Math.max(quando(/^avanti/i, 0.85), piace + 14);
  // Ogni pezzo arriva storto e si raddrizza.
  const posto = (i: number, gira: number): React.CSSProperties => {
    const t = va(f, mostro + i * 5, mostro + i * 5 + 9, 0, 1, molla);
    return {transform: `rotate(${gira * (1 - t)}deg) translateY(${(1 - t) * 50}px)`, opacity: Math.min(1, t * 3)};
  };
  const salto = f > avanti && f < avanti + 26 ? salta(f - avanti, 13, 30) : 0;
  const p: Posa = posa(f, {...inPiedi(540, 1840, 1.15), manoS: [375, 1248], manoD: [705, 1248]}, [[0, {}]]);
  return (
    <AbsoluteFill style={{background: C.cielo, fontFamily: FONT, color: C.nero}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <rect y={1840} width={W} height={90} fill={C.salvia} /><path d={`M0 1840H${W}`} stroke={C.nero} strokeWidth={9} />
        <Ombra x={540} y={1852} r={140 - salto} />
        {f >= piace && f < piace + 13 && <Raggi x={810} y={1130} r={va(f, piace, piace + 12, 90, 150, esce)} lungo={36} n={12} colore={C.nero} spesso={11} />}
        <g transform={`translate(0 ${-salto})`}><Stickman p={p} k={1.15} faccia={f >= mostro ? 'felice' : 'sereno'} /></g>
      </svg>
      <div style={{position: 'absolute', left: 200, top: 552 - salto, width: 680, height: 684, boxSizing: 'border-box', borderRadius: 40, border: `9px solid ${C.nero}`, background: C.crema, overflow: 'hidden'}}>
        <div style={{height: 92, background: C.bianco, borderBottom: `7px solid ${C.nero}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 30px'}}>
          <span style={{fontSize: 46, fontWeight: 850, letterSpacing: '-0.02em'}}>La tua bozza</span><span style={{fontSize: 30, fontWeight: 600}}>Sito di esempio</span>
        </div>
        <div style={{position: 'absolute', left: 28, top: 118, width: 606, height: 262, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${C.nero}`, overflow: 'hidden', background: '#A9CBD3', ...posto(0, -14)}}>
          <svg viewBox="0 0 594 250" width={594} height={250} {...contorno} strokeWidth={8}>
            <path d="M-10 214H604V260H-10Z" fill={C.salvia} /><circle cx={92} cy={66} r={30} fill="#F2C14E" /><rect x={332} y={110} width={186} height={106} fill={C.bianco} /><path d="M306 116L425 34L544 116Z" fill={C.arancio} /><rect x={404} y={150} width={44} height={66} fill={C.legnoScuro} />
          </svg>
          <div style={{position: 'absolute', left: 24, top: 112, fontSize: 42, fontWeight: 850, letterSpacing: '-0.02em', lineHeight: 1.05}}>Costruiamo<br />casa tua.</div>
        </div>
        {['Tetti', 'Bagni', 'Facciate'].map((t, i) => (
          <div key={t} style={{position: 'absolute', left: 28 + i * 206, top: 404, width: 194, height: 98, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${C.nero}`, background: C.bianco, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 750, letterSpacing: '-0.02em', ...posto(i + 1, i % 2 ? 24 : -20)}}>{t}</div>
        ))}
        <div style={{position: 'absolute', left: 28, top: 528, width: 440, height: 110, boxSizing: 'border-box', borderRadius: 55, border: `7px solid ${C.nero}`, background: C.arancio, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, letterSpacing: '-0.02em', ...posto(4, 18)}}>Chiama ora</div>
        <svg viewBox="0 0 120 120" width={120} height={120} style={{position: 'absolute', right: 26, top: 522, transform: `scale(${f < piace ? 0 : va(f, piace, piace + 9, 0, 1, molla)})`}}><circle cx={60} cy={60} r={52} fill={VERDE} {...contorno} strokeWidth={9} /><path d="M35 62L54 80L86 42" fill="none" {...contorno} strokeWidth={14} /></svg>
      </div>
    </AbsoluteFill>
  );
};

const fine = scenaFinale();
/** Il finale di sempre, con la papera che ormai è di famiglia. */
const Pranzo: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const pranzo = quando(/^pranzo/i, 0.5) - 10;
  const manda = quando(/^mandagli/i, 0.2);
  // L'aereo di carta parte dalla mano, fa il giro della morte e se ne va dal cugino.
  const t = va(f, manda, manda + 42, 0, 1, (n) => n);
  const volo = (q: number) => [370 + q * 940, 1540 - q * 330 - Math.sin(q * Math.PI * 2) * 90 + Math.cos(q * Math.PI * 4) * 40];
  const [ax, ay] = volo(t), [bx, by] = volo(t + 0.02);
  return (
    <AbsoluteFill>
      <fine.C />
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        {f >= manda && t < 1 && <Aereo x={ax} y={ay} gira={(Math.atan2(by - ay, bx - ax) * 180) / Math.PI} k={va(f, manda, manda + 6, 0.4, 1.25)} />}
        {f >= pranzo && <Papera x={va(f, pranzo, pranzo + 18, 1250, 860, esce)} y={1800 - (f < pranzo + 18 ? salta(f - pranzo, 9, 60) : 0)} k={1.5} specchio gira={oscilla(f, 4, 26)} />}
      </svg>
    </AbsoluteFill>
  );
};

export const cugino: DefVideo = {
  id: '07-cugino',
  voce,
  titolo: 'L’ha fatto mio cugino. Gratis',
  scene: [
    {C: Montato, suoni: (q) => [{da: q(/^gratis/i, 0.75), nome: 'pop', volume: 0.4}]},
    {
      C: Contrario,
      suoni: (q) => {
        const p = q(/^papera/i, 0.6);
        return [{da: q(/^contrario/i, 0.35), nome: 'giu', volume: 0.18}, {da: p, nome: 'colpo', volume: 0.3}, {da: p + 1, nome: 'boing', volume: 0.32}];
      },
    },
    {
      C: Immagina,
      suoni: (q) => {
        const crolla = Math.max(4, q(/^vero/i, 0.3));
        return [{da: crolla + 8, nome: 'colpo', volume: 0.36}, {da: crolla + 16, nome: 'boing', volume: 0.18}, {da: Math.max(q(/^ora/i, 0.5), crolla + 24), nome: 'pop', volume: 0.36}];
      },
    },
    {
      C: Fugge,
      suoni: (q) => {
        const chiude = q(/^chiude/i, 0.5);
        const chiama = Math.max(q(/^chiama/i, 0.68), chiude + 14);
        return [
          ...[0, 1, 2].map((i) => ({da: 8 + i * 13, nome: 'boing' as const, volume: 0.13})),
          {da: chiude, nome: 'pop', volume: 0.4}, {da: chiude + 6, nome: 'giu', volume: 0.2}, {da: chiama + 4, nome: 'squillo', volume: 0.13},
        ];
      },
    },
    {
      C: Bozza,
      suoni: (q) => [
        ...[0, 1, 2, 3, 4].map((i) => ({da: q(/^mostro/i, 0.2) + i * 5 + 3, nome: 'tasto' as const, volume: 0.3})),
        {da: q(/^piace/i, 0.65), nome: 'ding', volume: 0.24},
      ],
    },
    {...fine, C: Pranzo, suoni: (q, d) => [...(fine.suoni?.(q, d) ?? []), {da: q(/^mandagli/i, 0.2), nome: 'onda', volume: 0.2}, {da: q(/^pranzo/i, 0.5) - 4, nome: 'boing', volume: 0.16}]},
  ],
};
