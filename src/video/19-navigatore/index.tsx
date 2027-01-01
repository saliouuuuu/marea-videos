import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {DefVideo} from '../../Video';
import {ALTRO, Auto, Camera, Citta, Cosa, TUA, V3, lente} from '../../componenti/Citta';
import {Scritta} from '../../componenti/Logo';
import {CLIENTE, MURATORE, Persona} from '../../componenti/Persona';
import {oscilla, salta} from '../../componenti/Stickman';
import {useScena} from '../../tempi';
import {C, FONT, H, W, esce, molla, va} from '../../tema';
import voce from './voce.json';

const VERDE = '#14614B', ROSSO = '#8A2219', GRIGIO = '#35313F', BLU = '#2F7BFF';
const testo: React.CSSProperties = {fontFamily: FONT, letterSpacing: '-0.02em', lineHeight: 1};
const retta = (n: number) => n;

type Tratto = {l: number; p: (s: number) => Auto};
const dritto = (x: number, z: number, giro: number, l: number): Tratto => ({l, p: (s) => ({x: x + Math.sin(giro) * s, z: z + Math.cos(giro) * s, giro})});
/** Curva: verso 1 a destra, -1 a sinistra. */
const curva = (cx: number, cz: number, r: number, giro: number, verso: 1 | -1, angolo: number): Tratto => ({l: r * angolo, p: (s) => {
  const g = giro + (verso * s) / r;
  return {x: cx - verso * Math.cos(g) * r, z: cz + verso * Math.sin(g) * r, giro: g};
}});
const strada = (tratti: Tratto[]) => (s: number): Auto => {
  let q = s;
  for (const t of tratti.slice(0, -1)) { if (q <= t.l) return t.p(q); q -= t.l; }
  return tratti[tratti.length - 1].p(q);
};
const Q = Math.PI / 2;
/** Da te: sempre dritto. */
const DA_TE = strada([dritto(3, -100, 0, 400)]);
/** Dall'altro: a destra all'incrocio. */
const DA_ALTRO = strada([dritto(3, -100, 0, 88), curva(12, -12, 9, 0, 1, Q), dritto(12, -3, Q, 200)]);
const ARRIVO = 88 + 9 * Q + 41;
/** Inversione e ritorno, fino alla tua porta. */
const RITORNO = strada([curva(53, 0, 3, Q, -1, Math.PI), dritto(53, 3, -Q, 41), curva(12, 12, 9, -Q, 1, Q), dritto(3, 12, 0, 200)]);
const FINE = 3 * Math.PI + 41 + 9 * Q + 9;
const segui = (via: (s: number) => Auto, s: number, dietro = 13, alto = 7.5, avanti = 9): Camera => {
  const p = via(s - dietro), q = via(s + avanti);
  return {da: [p.x, alto, p.z], a: [q.x, 0.5, q.z]};
};
const punti = (via: (s: number) => Auto, da: number, a: number): [number, number][] => a <= da ? [] : Array.from({length: Math.ceil((a - da) / 0.7) + 1}, (_, i) => { const p = via(Math.min(a, da + i * 0.7)); return [p.x, p.z]; });
const misto = (a: Camera, b: Camera, q: number): Camera => ({da: a.da.map((n, i) => n + (b.da[i] - n) * q) as V3, a: a.a.map((n, i) => n + (b.a[i] - n) * q) as V3});

/** Pannello del navigatore: sotto i sottotitoli, come in auto. */
const Pannello: React.FC<{colore: string; alto?: number; scossa?: number}> = ({colore, alto = 262, scossa = 0}) => (
  <div style={{position: 'absolute', left: 90, width: 900, top: 252, height: alto, borderRadius: 52, background: colore, boxShadow: '0 22px 60px #2A244066, inset 0 0 0 5px #FFFFFF26', transform: `translateX(${scossa}px)`}} />
);
type Verso = 'dritto' | 'destra' | 'inversione' | 'cerca' | 'no' | 'arrivo';
const FRECCE: Record<Verso, string> = {
  dritto: 'M0 42V-38M-28 -12L0 -40L28 -12', destra: 'M-26 42V-4Q-26 -20 -8 -20H34M10 -46L36 -20L10 6',
  inversione: 'M26 42V-8A26 26 0 0 0 -26 -8V34M-50 10L-26 36L-2 10', cerca: 'M12 12L38 38M20 -10A28 28 0 1 1 -36 -10A28 28 0 1 1 20 -10',
  no: 'M-28 -28L28 28M28 -28L-28 28', arrivo: 'M-24 44V-42M-24 -40H34L18 -20L34 0H-24',
};
const Manovra: React.FC<{verso: Verso; scritta?: string; colore: string; y: number; f?: number; gira?: number}> = ({verso, scritta, colore, y, f = 99, gira = 0}) => (
  <div style={{...testo, position: 'absolute', right: W - 940, top: y, height: 128, padding: '0 28px 0 16px', borderRadius: 64, background: C.bianco, display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 14px 40px #2A244055', transform: `scale(${va(f, 0, 9, 0.6, 1, molla)})`, transformOrigin: '100% 50%', fontSize: 56, fontWeight: 850, color: C.nero, whiteSpace: 'nowrap'}}>
    <svg width={96} height={96} viewBox="-62 -62 124 124" style={{transform: `rotate(${gira}deg)`}}><circle r={61} fill={colore} /><path transform="scale(0.8)" d={FRECCE[verso]} fill="none" stroke={C.bianco} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" /></svg>
    {scritta}
  </div>
);

/** Segnaposto con il nome, agganciato a un punto della città ma sempre dentro i margini. */
const Segno: React.FC<{cam: Camera; dove: V3; nome: string; colore: string; f?: number; simbolo?: string}> = ({cam, dove, nome, colore, f = 99, simbolo}) => {
  const p = lente(cam).punto(dove);
  if (!p) return null;
  const largo = nome.length * 25 + 60 + (simbolo ? 56 : 0);
  const x = Math.min(935 - largo / 2, Math.max(145 + largo / 2, p.x)), y = Math.min(1230, Math.max(760, p.y));
  if (Math.abs(x - p.x) > 260) return null;
  return (
    <div style={{...testo, position: 'absolute', left: x - largo / 2, top: y - 118, width: largo, height: 92, borderRadius: 46, background: colore, color: C.bianco, fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, whiteSpace: 'nowrap', transform: `scale(${va(f, 0, 10, 0, 1, molla)})`, transformOrigin: '50% 130%', boxShadow: '0 12px 34px #2A244055'}}>
      {simbolo && <span>{simbolo}</span>}{nome}
      <svg width={48} height={30} viewBox="0 0 48 30" style={{position: 'absolute', bottom: -26, left: largo / 2 - 24 + Math.max(-largo / 2 + 50, Math.min(largo / 2 - 50, p.x - x))}}><path d="M0 0H48L24 28Z" fill={colore} /></svg>
    </div>
  );
};
const SOPRA_TUA: V3 = [TUA.x + 3, 11.5, TUA.z - 5], SOPRA_ALTRO: V3 = [ALTRO.x - 5, 12.5, ALTRO.z - 4];
/** Quanta strada ha fatto l'auto alla fine di ogni scena. */
const S1 = 26, S2 = 52;

const Annuncio: React.FC = () => {
  const f = useCurrentFrame();
  const {quando, durata} = useScena();
  const perdi = quando(/^perdi/i, 0.6);
  const eh = quando(/^eh$/i, 1);
  const su = va(f, eh - 3, eh + 4, 0, 84);
  const s = va(f, 0, durata, 0, S1, retta);
  const cam = misto(segui(DA_TE, s, 17, 10, 12), segui(DA_TE, s), va(f, 0, durata, 0, 1));
  const metri = Math.round(va(f, 0, durata, 200, 120, retta) / 10) * 10;
  return (
    <AbsoluteFill>
      <Citta f={f} cam={cam} auto={DA_TE(s)} percorso={{punti: punti(DA_TE, s + 3, 118), colore: BLU}} />
      <Segno cam={cam} dove={SOPRA_TUA} nome="La tua impresa" colore={BLU} />
      <Pannello colore={VERDE} alto={346 - su} />
      <Manovra verso={f < perdi ? 'dritto' : 'no'} colore={f < perdi ? BLU : C.rosso} scritta={`${metri} m`} y={622 - su} f={f < perdi ? 99 : f - perdi} />
    </AbsoluteFill>
  );
};

const Cerca: React.FC = () => {
  const f = useCurrentFrame();
  const {quando, durata} = useScena();
  const no = quando(/^sito/i, 0.6);
  const rotto = f >= no;
  const s = va(f, 0, durata, S1, S2, retta);
  const cam = segui(DA_TE, s);
  // Il percorso si ritira dalla destinazione verso l'auto.
  const fino = va(f, no, no + 26, 118, s + 3);
  return (
    <AbsoluteFill>
      <Citta f={f} cam={cam} auto={DA_TE(s)} percorso={{punti: punti(DA_TE, s + 3, fino), colore: rotto ? C.rosso : BLU, opaco: rotto && f < no + 12 && f % 6 < 3 ? 0.35 : 1}} />
      {!rotto && [0, 1, 2].map((i) => { const p = lente(cam).punto(SOPRA_TUA); const q = ((f + i * 14) % 42) / 42; return p && <div key={i} style={{position: 'absolute', left: p.x - 300 * q, top: Math.max(760, p.y) - 70 - 300 * q, width: 600 * q, height: 600 * q, borderRadius: '50%', border: `8px solid ${C.bianco}`, boxSizing: 'border-box', opacity: (1 - q) * 0.8}} />; })}
      <Segno cam={cam} dove={SOPRA_TUA} nome={rotto ? 'Nessun sito' : 'La tua impresa'} colore={rotto ? C.rosso : BLU} f={rotto ? f - no : 99} />
      <Pannello colore={rotto ? ROSSO : VERDE} scossa={rotto ? Math.sin(f * 1.7) * va(f, no, no + 14, 20, 0) : 0} />
      <Manovra verso={rotto ? 'no' : 'cerca'} colore={rotto ? C.rosso : BLU} scritta={rotto ? undefined : 'Cerco…'} y={540} f={rotto ? f - no : 99} />
    </AbsoluteFill>
  );
};

const Ricalcolo: React.FC = () => {
  const f = useCurrentFrame();
  const {quando, durata} = useScena();
  const svolta = quando(/^svolta/i, 0.3), foto = quando(/^foto/i, 0.7), numero = quando(/^numero/i, 0.85);
  const nuovo = 14;
  // Arriva all'incrocio mentre la voce dice "destra", poi segue la nuova strada.
  const curvaDa = 84, fineCurva = ARRIVO - 24;
  const gira = svolta + 8;
  const s = f < gira ? va(f, 0, gira, S2, curvaDa, retta) : va(f, gira, durata, curvaDa, fineCurva, retta);
  const cam = segui(DA_ALTRO, s, 13, 7.5, 9 + va(f, 0, gira, 0, 3));
  const fino = va(f, nuovo, nuovo + 26, s + 3, ARRIVO);
  const deciso = f > svolta - 4;
  return (
    <AbsoluteFill>
      <Citta f={f} cam={cam} auto={DA_ALTRO(s)} percorso={{punti: punti(DA_ALTRO, s + 3, fino), colore: '#7A62D9'}} />
      <Segno cam={cam} dove={SOPRA_ALTRO} nome="Un altro" colore="#7A62D9" f={f - svolta} />
      <Pannello colore={deciso ? '#4B3A9C' : VERDE} />
      {f < foto - 6 && <Manovra key={deciso ? 'd' : 'r'} verso={deciso ? 'destra' : 'inversione'} colore={deciso ? '#7A62D9' : BLU} gira={deciso ? 0 : f * 14} scritta={deciso ? undefined : 'Ricalcolo…'} y={540} f={deciso ? f - svolta + 4 : 99} />}
      {([['foto', foto], ['numero', numero]] as const).map(([tipo, da], i) => (
        <div key={tipo} style={{position: 'absolute', left: 540 + i * 210, top: 545, width: 186, height: 186, borderRadius: 44, background: C.bianco, boxShadow: '0 14px 40px #2A244055', transform: `scale(${va(f, da - 3, da + 8, 0, 1, molla)}) rotate(${i ? 4 : -4}deg)`}}>
          <svg viewBox="-93 -93 186 186">{tipo === 'foto' ? <g><rect x={-66} y={-56} width={132} height={112} rx={18} fill="#BFD9DC" /><circle cx={34} cy={-26} r={14} fill="#FFC93C" /><path d="M-66 40L-24 -14L6 24L24 4L66 44V42Q66 56 50 56H-50Q-66 56 -66 42Z" fill="#5E9C76" /></g> : <path transform="translate(-4 4) scale(1.25)" d="M-44 -34L-24 -40L-10 -12L-26 0Q-14 24 10 34L22 18L50 32L44 54Q30 66 10 58Q-34 40 -50 -6Q-54 -26 -44 -34Z" fill="#2F9E5F" />}</svg>
        </div>
      ))}
    </AbsoluteFill>
  );
};

const Coriandoli: React.FC<{f: number; y?: number}> = ({f, y = 1050}) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
    {f > 0 && Array.from({length: 34}, (_, i) => { const a = (i * 137.5 * Math.PI) / 180, d = va(f, 0, 24, 0, 260 + (i % 6) * 95, esce); return <rect key={i} x={-13} y={-20} width={26} height={40} rx={7} fill={[C.arancio, '#7FB069', BLU, '#FFC93C', '#7A62D9'][i % 5]} opacity={va(f, 30, 52, 1, 0)} transform={`translate(${540 + Math.cos(a) * d} ${y + Math.sin(a) * d + f * f * 0.24}) rotate(${i * 40 + f * 9})`} />; })}
  </svg>
);

const PORTA_TUA = {x: -9.2, z: 21.2};
const Arrivato: React.FC = () => {
  const f = useCurrentFrame();
  const {quando, durata} = useScena();
  const arriva = quando(/^arrivato/i, 0.35), non = quando(/^non/i, 0.6) - 5;
  const s = va(f, 0, arriva + 4, ARRIVO - 24, ARRIVO, esce);
  if (f < non) {
    const cam = misto(segui(DA_ALTRO, s, 13, 7.5, 12), {da: [36, 5.5, -9], a: [55, 3.5, 6]}, va(f, 0, arriva + 8, 0, 1));
    return (
      <AbsoluteFill>
        <Citta f={f} cam={cam} auto={DA_ALTRO(s)} percorso={{punti: punti(DA_ALTRO, s + 3, ARRIVO + 0.1), colore: '#7A62D9'}} />
        <Segno cam={cam} dove={SOPRA_ALTRO} nome="Un altro" colore="#7A62D9" />
        <Coriandoli f={f - arriva} />
        <Pannello colore="#4B3A9C" />
        <Manovra verso="arrivo" colore="#7A62D9" y={540} />
      </AbsoluteFill>
    );
  }
  // Stacco secco: davanti alla tua porta non c'è nessuno.
  const g = f - non;
  const cam: Camera = {da: [1.6 - va(f, non, durata, 0, 1.6, retta), 2.4, 13.6], a: [-9.2, 2.7, 21.6]};
  return (
    <AbsoluteFill>
      <Citta f={f} cam={cam} auto={{x: 80, z: -60, giro: 0}} cose={[{...PORTA_TUA, disegno: <Persona a={MURATORE} x={0} terra={0} k={0.36} bocca="triste" palpebre={g % 40 < 4 ? 1 : 0.15} sguardo={[g < 14 ? 0.9 : -0.9, 0.1]} sopracciglia={0.8} testa={va(f, non + 12, non + 20, 7, -7)} manoS={[-190, -330]} manoD={[190, -330]} />}]} />
      <Segno cam={cam} dove={[-9.2, 5, 21.2]} nome="La tua impresa" colore={GRIGIO} />
      <AbsoluteFill style={{background: '#2A2440', opacity: 0.24}} />
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}><g transform={`translate(${va(f, non, durata + 10, -80, 1000, retta)} ${1560 - salta(g, 12, 70)}) rotate(${g * 13})`} fill="none" stroke="#A67C52" strokeWidth={7}><circle r={62} />{[0, 1, 2, 3, 4].map((i) => <ellipse key={i} rx={60} ry={24 + i * 5} transform={`rotate(${i * 36})`} />)}</g></svg>
      <Pannello colore={GRIGIO} />
    </AbsoluteFill>
  );
};

const Campo: React.FC<{f: number; bozza: number}> = ({f, bozza}) => {
  const n = Math.max(0, Math.min(5, Math.floor((f - bozza) / 3) + 1));
  return (
    <div style={{...testo, position: 'absolute', left: 140, top: 545, width: 800, height: 330, boxSizing: 'border-box', borderRadius: 56, background: C.bianco, padding: '34px 36px', boxShadow: '0 24px 70px #2A244077'}}>
      <div style={{fontSize: 52, fontWeight: 800, color: C.nero, display: 'flex', alignItems: 'center', gap: 18}}>
        <svg width={56} height={56} viewBox="-28 -28 56 56"><path d="M-26 -22H26V14H-4L-18 27V14H-26Z" fill={BLU} strokeLinejoin="round" stroke={BLU} strokeWidth={4} /></svg>Commenta
      </div>
      <div style={{marginTop: 24, height: 184, borderRadius: 40, background: n ? '#FFF0E2' : '#EFEDF4', boxShadow: `inset 0 0 0 7px ${n ? C.arancio : '#D5D1DF'}`, display: 'flex', alignItems: 'center', paddingLeft: 34, whiteSpace: 'pre', fontSize: 138, fontWeight: 900}}>
        {'BOZZA'.slice(0, n)}<span style={{width: 8, height: 120, marginLeft: 8, background: C.arancio, opacity: n && n < 5 ? 1 : Math.floor(f / 8) % 2}} />
        {f > bozza + 15 && <svg width={120} height={120} viewBox="-60 -60 120 120" style={{position: 'absolute', right: 52, transform: `scale(${va(f, bozza + 15, bozza + 25, 0, 1, molla)})`}}><circle r={58} fill="#2F9E5F" /><path d="M-26 2L-6 22L28 -18" fill="none" stroke={C.bianco} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" /></svg>}
      </div>
    </div>
  );
};

const Inversione: React.FC = () => {
  const f = useCurrentFrame();
  const {quando, durata} = useScena();
  const inv = quando(/^inversione/i, 0.5), campo = quando(/^commenta/i, 0.7) - 5, bozza = quando(/^bozza/i, 0.85);
  const giro = 3 * Math.PI;
  const s = f < inv + 26 ? va(f, inv - 6, inv + 26, 0, giro) : giro + va(f, inv + 26, durata, 0, 12, retta);
  const auto = f < inv - 6 ? {x: 53, z: -3, giro: Q} : RITORNO(s);
  const cam = misto({da: [36, 13, -15], a: [54, 0.5, 1]}, {da: [66, 13, -8], a: [auto.x - 3, 0, 3]}, va(f, 0, inv + 22, 0, 1));
  return (
    <AbsoluteFill>
      <Citta f={f} cam={cam} auto={auto} percorso={f > inv - 12 ? {punti: punti(RITORNO, Math.max(0, s), va(f, inv - 12, inv + 24, 0, FINE)), colore: BLU} : undefined} />
      <Pannello colore={VERDE} />
      {f < campo && f >= inv - 8 && <Manovra verso="inversione" colore={BLU} y={540} f={f - inv + 8} />}
      {f >= campo && <div style={{position: 'absolute', inset: 0, transform: `scale(${va(f, campo, campo + 11, 0.7, 1, molla)})`, transformOrigin: '540px 700px', opacity: va(f, campo, campo + 4, 0, 1)}}><Campo f={f} bozza={bozza} /></div>}
    </AbsoluteFill>
  );
};

const Destinazione: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const dest = quando(/^così/i, 0.2), tua = quando(/^tua/i, 0.6), invito = quando(/^impresa/i, 0.7) + 16;
  const arrivo = tua + 2;
  const s = va(f, 0, arrivo, 3 * Math.PI + 12, FINE, (n) => 1 - (1 - n) ** 1.7);
  const luce = va(f, dest, dest + 14, 0, 1);
  // Stacco secco sulla porta, stessa inquadratura di "Non da te": stavolta c'è il cliente.
  const porta = tua - 10;
  const q = va(f, porta, porta + 90, 0, 1, retta);
  const cam: Camera = f < porta ? segui(RITORNO, s, 12, 7.5, 9) : {da: [-0.4 - q * 0.8, 2.6, 14.9 + q * 0.7], a: [-8.1, 2.3, 22.6]};
  const festa = f - arrivo;
  const cose: Cosa[] = [
    {...PORTA_TUA, disegno: <Persona a={MURATORE} x={0} terra={-salta(f, 14, 45)} k={0.36} bocca="risata" sguardo={[0.8, 0]} manoS={[-215, -760]} manoD={[215, -760]} gomiti={[-1, 1]} />},
    ...(festa > 4 ? [{x: -6.9, z: 23.9, disegno: <Persona a={CLIENTE} x={0} terra={0} k={0.36 * va(f, arrivo + 5, arrivo + 15, 0, 1, molla)} bocca="risata" sguardo={[-0.8, 0]} manoS={[-215, -700 + oscilla(f, 30, 9)]} manoD={[165, -330]} gomiti={[-1, -1]} />}] : []),
  ];
  return (
    <AbsoluteFill>
      <Citta f={f} cam={cam} auto={RITORNO(s)} percorso={{punti: punti(RITORNO, s + 3, FINE), colore: BLU}} tua={luce} cose={cose} />
      {f < invito && <Segno cam={cam} dove={f < porta ? SOPRA_TUA : [-9.2, 5.4, 22]} nome="La tua impresa" colore={C.arancio} f={f - dest} />}
      <Coriandoli f={festa} />
      <Pannello colore={VERDE} />
      {f < invito && <Manovra verso={festa > 0 ? 'arrivo' : 'dritto'} colore={festa > 0 ? '#2F9E5F' : BLU} y={540} />}
      {f >= invito && (
        <>
          <div style={{...testo, position: 'absolute', left: 150, width: 780, top: 550, height: 250, boxSizing: 'border-box', borderRadius: 60, background: C.nero, color: C.crema, textAlign: 'center', paddingTop: 26, transform: `scale(${va(f, invito, invito + 11, 0, 1, molla) * (f > invito + 14 ? 1 + Math.max(0, Math.sin((f - invito) / 4.5)) * 0.025 : 1)})`}}>
            <div style={{fontSize: 62, fontWeight: 750}}>Commenta</div><div style={{fontSize: 146, fontWeight: 900, lineHeight: 0.92, color: C.arancio}}>BOZZA</div>
          </div>
          <div style={{...testo, position: 'absolute', left: 140, width: 800, top: 252, height: 262, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 92, lineHeight: 1.06, fontWeight: 850, color: C.crema, opacity: va(f, invito + 4, invito + 10, 0, 1)}}>La prima bozza<br />è gratis</div>
          <div style={{position: 'absolute', left: 385, top: 826, padding: '16px 24px', borderRadius: 26, background: C.crema, opacity: va(f, invito + 5, invito + 12, 0, 1)}}><Scritta f={f - invito - 3} larghezza={262} /></div>
        </>
      )}
    </AbsoluteFill>
  );
};

export const navigatore: DefVideo = {
  id: '19-navigatore',
  voce,
  netto: true,
  buio: [0, 1, 2, 3, 4, 5],
  coda: 62,
  titolo: 'Tra 200 metri perdi un cliente',
  fotoCopertina: 134,
  scene: [
    {C: Annuncio, suoni: (q) => [{da: 0, nome: 'ding', volume: 0.12}, {da: q(/^perdi/i, 0.6), nome: 'giu', volume: 0.14}]},
    {C: Cerca, suoni: (q) => [{da: q(/^sito/i, 0.6), nome: 'giu', volume: 0.25}]},
    {C: Ricalcolo, suoni: (q) => [{da: q(/^svolta/i, 0.3) - 4, nome: 'pop', volume: 0.2}, ...[q(/^foto/i, 0.7), q(/^numero/i, 0.85)].map((da) => ({da: da - 3, nome: 'pop' as const, volume: 0.25}))]},
    {C: Arrivato, suoni: (q) => [{da: q(/^arrivato/i, 0.35), nome: 'ding', volume: 0.2}]},
    {C: Inversione, suoni: (q) => { const b = q(/^bozza/i, 0.85); return [{da: q(/^inversione/i, 0.5) - 6, nome: 'onda', volume: 0.25}, ...[0, 3, 6, 9, 12].map((d) => ({da: b + d, nome: 'tasto' as const, volume: 0.22})), {da: b + 16, nome: 'ding', volume: 0.25}]; }},
    {C: Destinazione, zitti: (q) => q(/^impresa/i, 0.7) + 16, suoni: (q) => [{da: q(/^tua/i, 0.6) + 2, nome: 'ding', volume: 0.25}, {da: q(/^impresa/i, 0.7) + 16, nome: 'pop', volume: 0.35}]},
  ],
};
