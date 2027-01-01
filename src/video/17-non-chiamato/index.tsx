import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {DefVideo} from '../../Video';
import {CLIENTE, MURATORE, Persona} from '../../componenti/Persona';
import {oscilla} from '../../componenti/Stickman';
import {scenaFinale} from '../../scene/comuni';
import {useScena} from '../../tempi';
import {C, FONT, H, W, esce, molla, va} from '../../tema';
import voce from './voce.json';

/* Racconto calmo: movimenti morbidi, pochi elementi, il percorso di un cliente passo per passo. */
const VERDE = '#2F8F5B';
const VERDE_CHIARO = '#D3EBDB';
const GRIGIO = '#8C938C';
const SFONDO = '#EBEFE8';
const ALTRO = {...MURATORE, pelle: '#C98A62', ombra: '#B27650', maglia: '#CFE0D6', pantaloni: '#5A6B5C'};
const testo: React.CSSProperties = {fontFamily: FONT, color: C.nero, letterSpacing: '-0.02em', lineHeight: 1.1};
const scheda: React.CSSProperties = {...testo, position: 'absolute', boxSizing: 'border-box', background: C.bianco, borderRadius: 36, boxShadow: '0 14px 40px #26302922'};
const Tela: React.FC<{children: React.ReactNode}> = ({children}) => <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>{children}</svg>;
const appare = (f: number, da: number, n = 12) => va(f, da, da + n, 0, 1, esce);

const Cornetta: React.FC<{k?: number; colore?: string}> = ({k = 1, colore = C.bianco}) => (
  <path transform={`scale(${k})`} d="M-22 -28L-8 -30L-1 -12L-10 -4Q-4 9 8 14L16 5L33 13L30 27Q24 34 12 30Q-20 18 -30 -14Q-32 -24 -22 -28Z" fill={colore} />
);

const PASSI = ['Ricerca', 'Dubbio', 'Scelta'];
/** Il percorso del cliente: resta fermo in alto mentre le scene cambiano. */
const Percorso: React.FC<{passo: number}> = ({passo}) => {
  const X = (i: number) => 250 + i * 290;
  return (
    <>
      <Tela>
        <path d={`M${X(0)} 556H${X(2)}`} stroke="#C9D1C7" strokeWidth={8} strokeLinecap="round" />
        <path d={`M${X(0)} 556H${X(0) + passo * 290}`} stroke={C.bosco} strokeWidth={8} strokeLinecap="round" />
        {PASSI.map((p, i) => { const si = passo >= i - 0.02; return <g key={p}><circle cx={X(i)} cy={556} r={si ? 19 : 14} fill={si ? C.bosco : '#C9D1C7'} />{si && <circle cx={X(i)} cy={556} r={7} fill={C.bianco} />}</g>; })}
      </Tela>
      {PASSI.map((p, i) => <div key={p} style={{...testo, position: 'absolute', left: X(i) - 105, width: 210, top: 586, textAlign: 'center', fontSize: 36, fontWeight: Math.round(passo) === i ? 850 : 600, color: passo >= i - 0.02 ? C.nero : GRIGIO}}>{p}</div>)}
    </>
  );
};

const Registro: React.FC = () => {
  const f = useCurrentFrame();
  const {durata} = useScena();
  // Nei primi tre secondi si decide tutto: le sagome partono subito, la domanda scritta arriva entro il primo secondo.
  const t0 = 8;
  const fantasmi: [number, number, number][] = [[150, 1790, 0.66], [930, 1770, 0.62], [15, 1850, 0.76], [1070, 1850, 0.74]];
  return (
    <AbsoluteFill style={{background: SFONDO}}>
      <Tela>
        <rect y={1700} width={W} height={220} fill="#DCE2D8" />
        {/* Quelli che non hanno chiamato: sagome che si voltano e se ne vanno. */}
        {fantasmi.map(([x, y, k], i) => {
          const o = appare(f, t0 + i * 5, 14) * va(f, durata - 26, durata, 1, 0.45);
          const via = va(f, t0 + 24, durata + 10, 0, 90) * (x < 540 ? -1 : 1);
          return <g key={x} transform={`translate(${x + via} ${y}) scale(${k})`} opacity={o} fill="#26302914" stroke={C.bosco} strokeWidth={8} strokeDasharray="26 20" strokeLinecap="round"><circle cy={-800} r={125} /><path d="M-150 -40V-470Q-140 -640 0 -640T150 -470V-40Q0 0 -150 -40Z" /></g>;
        })}
        <g transform={`translate(540 0) scale(${va(f, 0, durata, 1, 1.03, (n) => n)}) translate(-540 0)`}><rect x={250} y={630} width={580} height={1130} rx={80} fill={C.nero} /><rect x={274} y={654} width={532} height={1082} rx={60} fill={C.bianco} /><rect x={450} y={676} width={180} height={34} rx={17} fill={C.nero} />
          <g transform="translate(540 1400)"><circle r={86} fill={VERDE_CHIARO} /><Cornetta k={1.7} colore={VERDE} /></g>
          {[1540, 1610].map((y, i) => <rect key={y} x={i ? 430 : 370} y={y} width={i ? 220 : 340} height={30} rx={15} fill="#E6EAE4" />)}
        </g>
      </Tela>
      <div style={{...testo, position: 'absolute', left: 280, width: 520, top: 760, textAlign: 'center'}}>
        <div style={{fontSize: 46, fontWeight: 700, color: GRIGIO}}>Chiamate perse</div>
        <div style={{fontSize: 260, fontWeight: 900, lineHeight: 1}}>0</div>
      </div>
      <div style={{...testo, position: 'absolute', left: 300, width: 480, top: 1110, textAlign: 'center', fontSize: 50, fontWeight: 850, color: C.rosso, opacity: appare(f, 20, 6), transform: `scale(${va(f, 20, 29, 0.7, 1, molla)})`}}>E quelle mai<br />arrivate?</div>
    </AbsoluteFill>
  );
};

const Ricerca: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const cerca = Math.max(quando(/^cerca/i, 0.25) - 10, 4);
  const nulla = Math.max(quando(/^non/i, 0.6), cerca + 24);
  const no = f >= nulla;
  const parole = 'il nome della tua impresa'.slice(0, Math.round(va(f, cerca, nulla - 4, 0, 25, (n) => n)));
  return (
    <AbsoluteFill style={{background: SFONDO}}>
      <Tela>
        <rect y={1700} width={W} height={220} fill="#DCE2D8" />
        <Persona a={CLIENTE} x={540} terra={1850} k={0.84} bocca={no ? 'triste' : 'sorriso'} sopracciglia={va(f, nulla, nulla + 10, 0, 0.8)} sguardo={[0.5, 0.6]} testa={va(f, nulla, nulla + 14, oscilla(f, 2, 45), 7)} manoD={[190, -460]} gomiti={[1, 1]}
          oggetto={<g transform="rotate(-8)"><rect x={-40} y={-104} width={80} height={150} rx={15} fill={C.nero} /><rect x={-32} y={-92} width={64} height={124} rx={7} fill="#EAF3F6" /></g>} />
      </Tela>
      <Percorso passo={0} />
      <div style={{...scheda, left: 170, top: 700, width: 740, padding: 30}}>
        <div style={{height: 96, borderRadius: 48, background: '#EEF1F2', display: 'flex', alignItems: 'center', padding: '0 36px', fontSize: 46, fontWeight: 650, whiteSpace: 'pre'}}>{parole}<span style={{width: 5, height: 50, marginLeft: 4, background: C.bosco, opacity: Math.floor(f / 12) % 2}} /></div>
        <div style={{height: 190, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: appare(f, nulla, 8)}}><div style={{fontSize: 62, fontWeight: 900}}>Nessun sito</div><div style={{fontSize: 40, fontWeight: 600, color: GRIGIO}}>Niente foto, niente contatti</div></div>
      </div>
    </AbsoluteFill>
  );
};

const DUBBI = ['Lavora ancora?', 'Che lavori fa?', 'Mi posso fidare?'];
const Dubbi: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const t = [quando(/^lavora/i, 0.05), quando(/^che/i, 0.35), quando(/^mi$/i, 0.65)];
  const n = t.filter((q) => f >= q).length;
  // Qui parla lei: la bocca si muove con la sua voce.
  const parla = t.some((q) => f >= q && f < q + 24) && Math.floor(f / 4) % 2 === 0;
  const peso = t.reduce((s, q) => s + va(f, q, q + 14, 0, 1), 0);
  return (
    <AbsoluteFill style={{background: SFONDO}}>
      <Tela>
        <Persona a={CLIENTE} x={540} terra={2170} k={1.12} bocca={parla ? 'fischio' : n > 1 ? 'triste' : 'dritta'} sopracciglia={peso * 0.35} palpebre={0.12 + peso * 0.06} sguardo={[[0.5, 0.8], [-0.6, -0.8], [0.6, -0.8], [0, 0.2]][n] as [number, number]} testa={-3 + peso * 3.4 + oscilla(f, 1.5, 50)} manoS={[-165, -330]} manoD={[195, -470]} gomiti={[1, 1]}
          oggetto={<g transform="rotate(-8)"><rect x={-40} y={-104} width={80} height={150} rx={15} fill={C.nero} /><rect x={-32} y={-92} width={64} height={124} rx={7} fill="#EAF3F6" /></g>} />
      </Tela>
      <Percorso passo={va(f, -6, 12, 0, 1)} />
      {DUBBI.map((d, i) => (
        <div key={d} style={{...scheda, top: 676 + i * 116, left: [170, 400, 250][i], height: 100, borderRadius: 50, padding: '0 44px', display: 'flex', alignItems: 'center', fontSize: 54, fontWeight: 850, whiteSpace: 'nowrap', opacity: appare(f, t[i]), transform: `scale(${va(f, t[i], t[i] + 12, 0.8, 1, esce)})`}}>{d}</div>
      ))}
    </AbsoluteFill>
  );
};

/** Tre piccole foto di lavori, disegnate. */
const Foto: React.FC<{x: number; y: number; w: number; tipo: number}> = ({x, y, w, tipo}) => (
  <g transform={`translate(${x} ${y}) scale(${w / 100})`}>
    <rect width={100} height={84} rx={10} fill={['#BFD9DC', '#F2DDB8', '#D8CFE6'][tipo]} />
    {tipo === 0 && <g><path d="M14 46L50 18L86 46Z" fill="#B65A3C" /><rect x={24} y={46} width={52} height={38} fill="#F8F5EF" /><rect x={44} y={58} width={14} height={26} fill="#8A5A3A" /></g>}
    {tipo === 1 && <g><rect x={16} y={40} width={68} height={34} rx={5} fill="#FFFFFF" /><path d="M66 40V22H54" fill="none" stroke="#5E6B62" strokeWidth={7} /><rect x={12} y={36} width={76} height={9} rx={4} fill="#5E6B62" /></g>}
    {tipo === 2 && <g><path d="M10 84V62H32V46H54V30H76V84Z" fill="#8E7FB0" /><path d="M10 62H32V46H54V30H76" fill="none" stroke="#FFFFFF" strokeWidth={5} /></g>}
  </g>
);

const Confronto: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const t = [quando(/^foto/i, 0.35), quando(/^zone/i, 0.45), quando(/^numero/i, 0.55)];
  const chiama = quando(/^chiama/i, 0.75);
  const s = appare(f, chiama, 14);
  const colonna = (io: boolean) => (
    <div style={{...scheda, left: io ? 150 : 550, top: 676, width: 380, height: 556, padding: '26px 28px', transform: `scale(${io ? 1 - s * 0.05 : 1})`, opacity: io ? 1 - s * 0.4 : 1, outline: io ? undefined : `${s * 10}px solid ${VERDE}`}}>
      <div style={{fontSize: 52, fontWeight: 900, textAlign: 'center', marginBottom: 22}}>{io ? 'Tu' : 'Un altro'}</div>
      {['Foto', 'Zone', 'Numero'].map((r, i) => {
        const o = io ? 0 : appare(f, t[i]);
        return (
          <div key={r} style={{position: 'relative', height: 110, marginBottom: 14}}>
            <div style={{position: 'absolute', inset: 0, borderRadius: 22, border: '5px dashed #C9D1C7', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 850, color: '#B4BDB3', opacity: 1 - o}}>?</div>
            <div style={{position: 'absolute', inset: 0, borderRadius: 22, background: VERDE_CHIARO, display: 'flex', alignItems: 'center', gap: 18, paddingLeft: 20, fontSize: 44, fontWeight: 800, opacity: o, transform: `scale(${0.85 + o * 0.15})`}}>
              <svg width={92} height={80} viewBox="0 0 100 84">{i === 0 ? <Foto x={0} y={0} w={100} tipo={0} /> : i === 1 ? <g><path d="M50 82C22 50 18 40 18 30A32 32 0 0 1 82 30C82 40 78 50 50 82Z" fill={C.rosso} /><circle cx={50} cy={31} r={12} fill={C.bianco} /></g> : <g transform="translate(50 42)"><circle r={40} fill={VERDE} /><Cornetta k={0.78} /></g>}</svg>{r}
            </div>
          </div>
        );
      })}
    </div>
  );
  const onda = ((f - chiama) % 34) / 34;
  return (
    <AbsoluteFill style={{background: SFONDO}}>
      <Percorso passo={va(f, -6, 12, 1, 2)} />
      <Tela>
        {f >= chiama && [0, 0.5].map((q) => { const r = (onda + q) % 1; return <circle key={q} cx={740} cy={1130} r={210 + r * 170} fill="none" stroke={VERDE} strokeWidth={10} opacity={(1 - r) * 0.6} />; })}
        <Persona a={CLIENTE} x={440} terra={2140} k={0.86} bocca={f >= t[0] ? 'sorriso' : 'dritta'} sguardo={[va(f, 0, t[0], -0.6, 0.7), -0.8]} testa={va(f, 0, t[0], -4, 5)} manoD={f >= chiama ? [178, va(f, chiama, chiama + 14, -430, -745, esce)] : [190, -430]} gomiti={[1, 1]}
          oggetto={<g transform={`rotate(${10})`}><rect x={-40} y={-104} width={80} height={150} rx={15} fill={C.nero} /><rect x={-32} y={-92} width={64} height={124} rx={7} fill={f >= chiama ? VERDE : '#EAF3F6'} /></g>} />
      </Tela>
      {colonna(true)}{colonna(false)}
    </AbsoluteFill>
  );
};

const Barre: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const bravo = quando(/^bravo/i, 0.2);
  const facile = quando(/^facile/i, 0.65);
  const riga = (chi: string, quota: number, da: number, colore: string) => (
    <div style={{display: 'flex', alignItems: 'center', gap: 20, fontSize: 42, fontWeight: 750, marginTop: 14}}><div style={{width: 80}}>{chi}</div><div style={{flex: 1, height: 52, borderRadius: 26, background: '#E6EAE4', overflow: 'hidden'}}><div style={{height: '100%', width: `${va(f, da, da + 22, 0, quota, esce)}%`, borderRadius: 26, background: colore}} /></div></div>
  );
  return (
    <AbsoluteFill style={{background: SFONDO}}>
      <Tela>
        <rect y={1760} width={W} height={160} fill="#DCE2D8" />
        <Persona a={MURATORE} x={310} terra={1840} k={0.6} bocca={f >= facile ? 'dritta' : 'sorriso'} sopracciglia={f >= facile ? 0.7 : 0} sguardo={f >= facile ? [0.8, -0.2] : [0, -0.6]} testa={oscilla(f, 2, 44)} />
        <Persona a={ALTRO} x={770} terra={1840} k={0.6} bocca={f >= facile ? 'risata' : 'sorriso'} sguardo={f >= facile ? [0, -0.2] : [0, -0.6]} testa={oscilla(f + 20, 2, 44)} manoD={[185, va(f, facile, facile + 14, -330, -560, esce)]} gomiti={[1, f >= facile ? 1 : -1]}
          oggetto={f >= facile ? <g transform="rotate(8)"><rect x={-40} y={-104} width={80} height={150} rx={15} fill={C.nero} /><rect x={-32} y={-92} width={64} height={124} rx={7} fill={VERDE} /></g> : undefined} />
      </Tela>
      <div style={{...scheda, left: 150, top: 575, width: 780, height: 545, padding: '40px 44px'}}>
        <div style={{fontSize: 52, fontWeight: 900}}>Bravura</div>
        {riga('Tu', 92, bravo - 8, C.bosco)}{riga('Lui', 92, bravo - 4, GRIGIO)}
        <div style={{fontSize: 52, fontWeight: 900, marginTop: 42}}>Facile da scegliere</div>
        {riga('Tu', 13, facile - 4, C.rosso)}{riga('Lui', 92, facile, VERDE)}
      </div>
    </AbsoluteFill>
  );
};

const RISPOSTE = ['Sì, ecco i contatti', 'Guarda le foto', 'Ecco chi siamo'];
const Sito: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const da = quando(/^risponde/i, 0.2);
  const squilla = quando(/^squilli/i, 0.75);
  const s = appare(f, squilla, 12);
  const trema = f >= squilla ? oscilla(f, 5, 3.2) * (Math.floor((f - squilla) / 14) % 2 ? 0 : 1) : 0;
  return (
    <AbsoluteFill style={{background: SFONDO}}>
      <AbsoluteFill style={{transform: `translateX(${trema}px)`}}>
        <Tela>
          <rect x={146} y={540} width={788} height={1500} rx={84} fill={C.nero} /><rect x={170} y={564} width={740} height={1500} rx={62} fill={C.bianco} />
          <path d="M170 690V626A62 62 0 0 1 232 564H848A62 62 0 0 1 910 626V690Z" fill={C.bosco} />
          {[0, 1, 2].map((i) => <Foto key={i} x={200 + i * 232} y={1300} w={216} tipo={i} />)}
          {[0, 1, 2].map((i) => <Foto key={i} x={200 + i * 232} y={1500} w={216} tipo={(i + 1) % 3} />)}
          <rect x={200} y={1710} width={680} height={110} rx={55} fill={VERDE} /><g transform="translate(540 1765)"><Cornetta /></g>
        </Tela>
        <div style={{...testo, position: 'absolute', left: 170, width: 740, top: 602, textAlign: 'center', fontSize: 50, fontWeight: 850, color: C.bianco}}>La tua impresa</div>
        {DUBBI.map((d, i) => {
          const o = appare(f, da + i * 11);
          return (
            <div key={d} style={{...testo, position: 'absolute', left: 200, width: 680, top: 712 + i * 134, height: 122, boxSizing: 'border-box', borderRadius: 26, background: o > 0.5 ? VERDE_CHIARO : '#EEF1EC', display: 'flex', alignItems: 'center', gap: 22, padding: '0 26px'}}>
              <svg width={70} height={70} viewBox="-35 -35 70 70"><circle r={33} fill={o > 0.5 ? VERDE : '#B4BDB3'} />{o > 0.5 && <path d="M-15 1L-4 13L16 -11" fill="none" stroke={C.bianco} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - o} />}</svg>
              <div><div style={{fontSize: o > 0.5 ? 36 : 48, fontWeight: 650, color: o > 0.5 ? '#5C665E' : C.nero}}>{d}</div>{o > 0.5 && <div style={{fontSize: 48, fontWeight: 850}}>{RISPOSTE[i]}</div>}</div>
            </div>
          );
        })}
        <div style={{...scheda, left: 186, width: 708, top: 1106, height: 134, borderRadius: 40, background: C.nero, color: C.bianco, display: 'flex', alignItems: 'center', gap: 26, padding: '0 28px', opacity: s, transform: `scale(${va(f, squilla, squilla + 10, 0.8, 1, molla)})`}}>
          <svg width={88} height={88} viewBox="-44 -44 88 88"><circle r={42} fill={VERDE} /><g transform={`rotate(${oscilla(f, 14, 3)})`}><Cornetta k={0.85} /></g></svg>
          <div><div style={{fontSize: 48, fontWeight: 850}}>Nuovo cliente</div><div style={{fontSize: 36, fontWeight: 600, opacity: 0.8}}>ti sta chiamando</div></div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const nonChiamato: DefVideo = {
  id: '17-non-chiamato',
  voce,
  coda: 24,
  titolo: 'Chi non ti ha chiamato?',
  scene: [
    {C: Registro, suoni: () => [{da: 20, nome: 'pop', volume: 0.25}]},
    {
      C: Ricerca,
      suoni: (q) => { const c = Math.max(q(/^cerca/i, 0.25) - 10, 4); return [...Array.from({length: 6}, (_, i) => ({da: c + 2 + i * 4, nome: 'tasto' as const, volume: 0.1})), {da: Math.max(q(/^non/i, 0.6), c + 24), nome: 'giu', volume: 0.1}]; },
    },
    {C: Dubbi, suoni: (q) => [q(/^lavora/i, 0.05), q(/^che/i, 0.35), q(/^mi$/i, 0.65)].map((da) => ({da, nome: 'pop' as const, volume: 0.2}))},
    {C: Confronto, suoni: (q) => [...[q(/^foto/i, 0.35), q(/^zone/i, 0.45), q(/^numero/i, 0.55)].map((da) => ({da, nome: 'pop' as const, volume: 0.2})), {da: q(/^chiama/i, 0.75) + 6, nome: 'squillo', volume: 0.08}]},
    {C: Barre},
    {C: Sito, suoni: (q) => [...[0, 1, 2].map((i) => ({da: q(/^risponde/i, 0.2) + i * 11, nome: 'pop' as const, volume: 0.18})), {da: q(/^squilli/i, 0.75), nome: 'squillo', volume: 0.12}]},
    scenaFinale({
      omino: (f, scrivimi, salto) => {
        const via = f > scrivimi;
        return <Persona a={MURATORE} x={540} terra={1838 - salto + va(f, 4, 20, 700, 0, esce)} k={0.61} bocca={via ? 'risata' : 'sorriso'} sguardo={via ? [0, 0] : [0, -0.9]} manoD={via ? [235, -590 + oscilla(f, 18, 18)] : [165, -340]} gomiti={[1, via ? 1 : -1]} />;
      },
    }),
  ],
};
