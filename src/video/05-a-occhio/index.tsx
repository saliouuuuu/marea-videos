import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {DefVideo, Suono} from '../../Video';
import {Ombra, Posa, Stickman, inPiedi, oscilla, posa} from '../../componenti/Stickman';
import {scenaFinale} from '../../scene/comuni';
import {useScena} from '../../tempi';
import {C, FONT, H, W, esce, molla, va} from '../../tema';
import voce from './voce.json';

const PROLOGO = 405;
const MIO = '#CFE3C4';
const contorno = {stroke: C.nero, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

type Messaggio = {da: number; mio?: boolean; righe?: string[]; h: number; corpo?: number; punti?: number};
/** `punti`: da quando compaiono i tre puntini che annunciano il messaggio. */
const CHAT: Messaggio[] = [
  {da: -20, righe: ['Quanto costa un bagno?', 'Così, a occhio.'], h: 200, corpo: 62},
  {da: 84, mio: true, righe: ['Quanto è grande?'], h: 112},
  {da: 126, punti: 98, righe: ['Normale.'], h: 112},
  {da: 180, mio: true, righe: ['Hai due foto?'], h: 112},
  {da: 214, punti: 192, h: 270},
  {da: 262, punti: 246, righe: ['Si vede tutto, no?'], h: 112},
  {da: 356, punti: 338, righe: ['Allora?', 'Mi serve entro stasera.'], h: 180},
];
const SECONDA_FOTO = 230;
/** Ciò che il muratore scrive: inizio, fine, testo; `via` = quando comincia a cancellare. */
const SCRIVE = [
  {da: 56, a: 78, invia: 84, testo: 'Quanto è grande?'},
  {da: 156, a: 174, invia: 180, testo: 'Hai due foto?'},
  {da: 290, a: 308, via: 320, invia: 334, testo: 'Dipende da...'},
];
const CIMA = 440;
const FONDO = 1112;
const SPAZIO = 22;
const posti = CHAT.map((_, i) => CIMA + CHAT.slice(0, i).reduce((s, m) => s + m.h + SPAZIO, 0));

const scritto = (f: number) => {
  const s = SCRIVE.find((q) => f >= q.da && f < q.invia);
  if (!s) return '';
  const n = s.via && f >= s.via ? va(f, s.via, s.invia - 2, s.testo.length, 0, (t) => t) : va(f, s.da, s.a, 0, s.testo.length, (t) => t);
  return s.testo.slice(0, Math.round(n));
};

const Foto: React.FC<{n: number}> = ({n}) => (
  <svg viewBox="0 0 340 250" width={340} height={250} style={{display: 'block', borderRadius: 24}}>
    <rect width={340} height={250} fill={n ? '#C9B79C' : '#B9CDD0'} />
    <g style={{filter: 'blur(9px)'}}>
      {n ? (
        <g transform="rotate(-16 170 125)">
          <path d="M-60 60H420M-60 150H420M60 -60V320M190 -60V320M310 -60V320" stroke="#A58F70" strokeWidth={10} />
          <path d="M120 270V165Q120 120 165 120T212 165V270Z" fill="#7A4F2C" stroke={C.nero} strokeWidth={10} />
        </g>
      ) : (
        <g transform="rotate(11 170 125)">
          <path d="M40 130H300Q296 215 230 215H110Q44 215 40 130Z" fill={C.bianco} stroke={C.nero} strokeWidth={10} />
          <path d="M66 130V60Q66 34 98 40" fill="none" stroke={C.nero} strokeWidth={14} />
        </g>
      )}
    </g>
    {!n && <ellipse cx={318} cy={228} rx={130} ry={104} fill="#E3A98A" style={{filter: 'blur(7px)'}} />}
  </svg>
);

const Puntini: React.FC<{f: number}> = ({f}) => (
  <div style={{display: 'flex', gap: 14, padding: '34px 34px'}}>
    {[0, 1, 2].map((i) => <div key={i} style={{width: 22, height: 22, borderRadius: 11, background: C.nero, opacity: 0.3 + 0.6 * Math.max(0, Math.sin(f / 3 - i * 0.9))}} />)}
  </div>
);

const bolla = (mio?: boolean): React.CSSProperties => ({
  border: `7px solid ${C.nero}`, background: mio ? MIO : C.bianco, boxSizing: 'border-box',
  borderRadius: mio ? '40px 40px 10px 40px' : '40px 40px 40px 10px', transformOrigin: mio ? '100% 100%' : '0% 100%',
});

const Tastiera: React.FC<{f: number}> = ({f}) => {
  const batte = SCRIVE.some((q) => (f >= q.da && f < q.a) || (q.via && f >= q.via && f < q.invia));
  const cancella = SCRIVE.some((q) => q.via && f >= q.via && f < q.invia);
  const premuto = batte ? (Math.floor(f / 3) * 7) % 26 : -1;
  let n = -1;
  return (
    <svg viewBox={`0 0 ${W} 640`} width={W} height={640} style={{position: 'absolute', left: 0, top: 1280}}>
      <rect width={W} height={640} fill="#C3C8BB" /><path d={`M0 0H${W}`} stroke={C.nero} strokeWidth={8} />
      {[10, 9, 7].map((tasti, r) => Array.from({length: tasti}, (_, i) => {
        n++;
        const giu = n === premuto && !cancella;
        return <rect key={`${r}-${i}`} x={(W - tasti * 104) / 2 + i * 104 + 8} y={36 + r * 142 + (giu ? 8 : 0)} width={88} height={118} rx={18} fill={giu ? C.arancio : C.bianco} {...contorno} strokeWidth={6} />;
      }))}
      <g transform={`translate(${W - 132} ${320 + (cancella && f % 4 < 2 ? 8 : 0)})`}>
        <rect width={110} height={118} rx={18} fill={cancella ? C.rosso : C.salvia} {...contorno} strokeWidth={6} />
        <path d="M30 59L50 38H84V80H50ZM60 51L74 67M74 51L60 67" fill="none" {...contorno} strokeWidth={6} />
      </g>
      <rect x={250} y={462} width={580} height={110} rx={18} fill={C.bianco} {...contorno} strokeWidth={6} />
    </svg>
  );
};

const Chat: React.FC = () => {
  const f = useCurrentFrame();
  // La chat scorre quando il prossimo messaggio (o i suoi puntini) non ci sta più.
  const scorre = CHAT.reduce((s, m, i) => {
    const prima = i ? Math.max(0, posti[i - 1] + CHAT[i - 1].h - FONDO) : 0;
    const dopo = Math.max(0, posti[i] + m.h - FONDO);
    const da = m.punti ?? m.da;
    return s + va(f, da - 2, da + 7, 0, dopo - prima, esce);
  }, 0);
  const risponde = CHAT.some((m) => m.punti !== undefined && f >= m.punti && f < m.da);
  const testo = scritto(f);
  const trema = f >= 356 && f < 372 ? oscilla(f, 9, 1.3) : 0;
  return (
    <AbsoluteFill style={{background: '#E9E3D6', fontFamily: FONT, color: C.nero}}>
      <div style={{position: 'absolute', left: 140, top: 424, width: 800, height: FONDO + 8 - 424, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: -140, top: -424 - scorre, width: W, transform: `translateX(${trema}px)`}}>
          {CHAT.map((m, i) => {
            const base: React.CSSProperties = {position: 'absolute', top: posti[i], [m.mio ? 'right' : 'left']: 140};
            if (m.punti !== undefined && f >= m.punti && f < m.da) {
              return <div key={i} style={{...base, ...bolla(), transform: `scale(${va(f, m.punti, m.punti + 6, 0.4, 1, molla)})`}}><Puntini f={f} /></div>;
            }
            if (f < m.da) return null;
            const k = va(f, m.da, m.da + 7, 0.5, 1, molla);
            if (!m.righe) {
              return (
                <div key={i} style={{...base, display: 'flex', gap: 20}}>
                  {[0, 1].map((n) => {
                    const da = n ? SECONDA_FOTO : m.da;
                    return f >= da && <div key={n} style={{...bolla(), padding: 3, transform: `scale(${va(f, da, da + 7, 0.5, 1, molla)})`}}><Foto n={n} /></div>;
                  })}
                </div>
              );
            }
            return (
              <div key={i} style={{...base, ...bolla(m.mio), height: m.h, padding: '0 34px', display: 'flex', flexDirection: 'column', justifyContent: 'center', fontSize: m.corpo ?? 54, fontWeight: 700, letterSpacing: '-0.015em', lineHeight: 1.2, whiteSpace: 'nowrap', transform: `scale(${k})`}}>
                {m.righe.map((r) => <div key={r}>{r}</div>)}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 412, background: C.salvia, borderBottom: `8px solid ${C.nero}`, boxSizing: 'border-box'}}>
        <svg viewBox="0 0 110 110" width={110} height={110} style={{position: 'absolute', left: 140, top: 276}}>
          <circle cx={55} cy={55} r={50} fill={C.crema} {...contorno} strokeWidth={7} />
          <circle cx={55} cy={43} r={17} fill={C.nero} /><path d="M24 90Q28 66 55 66T86 90Q72 102 55 102T24 90Z" fill={C.nero} />
        </svg>
        <div style={{position: 'absolute', left: 276, top: 276, fontSize: 54, fontWeight: 850, letterSpacing: '-0.02em', lineHeight: 1.1}}>Nuovo cliente</div>
        <div style={{position: 'absolute', left: 276, top: 338, fontSize: 38, fontWeight: 600, lineHeight: 1.1}}>{risponde ? 'sta scrivendo...' : 'online'}</div>
      </div>
      <div style={{position: 'absolute', left: 0, top: FONDO + 12, width: W, height: 160, background: '#D9D6C9'}} />
      <div style={{position: 'absolute', left: 140, top: 1140, width: 800, height: 104, boxSizing: 'border-box', borderRadius: 52, border: `7px solid ${C.nero}`, background: C.bianco, display: 'flex', alignItems: 'center', padding: '0 36px', fontSize: 50, fontWeight: 600}}>
        <span>{testo}</span>
        <span style={{width: 6, height: 56, marginLeft: 5, background: C.arancio, opacity: testo || f % 30 < 18 ? 1 : 0}} />
      </div>
      <Tastiera f={f} />
    </AbsoluteFill>
  );
};

const suoniChat = (): Suono[] => [
  {da: 0, nome: 'ding', volume: 0.22},
  ...SCRIVE.flatMap((q) => [
    ...Array.from({length: Math.floor((q.a - q.da) / 3)}, (_, i) => ({da: q.da + i * 3, nome: 'tasto' as const, volume: 0.2})),
    ...(q.via ? Array.from({length: 4}, (_, i) => ({da: q.via + i * 3, nome: 'tasto' as const, volume: 0.26})) : [{da: q.invia, nome: 'pop' as const, volume: 0.32}]),
  ]),
  ...CHAT.slice(1).filter((m) => !m.mio).map((m) => ({da: m.da, nome: 'ding' as const, volume: 0.2})),
  {da: SECONDA_FOTO, nome: 'ding', volume: 0.2},
  {da: 268, nome: 'giu', volume: 0.16},
];

const Spunta: React.FC<{k: number}> = ({k}) => (
  <svg viewBox="0 0 80 80" width={80} height={80} style={{transform: `scale(${k})`}}>
    <circle cx={40} cy={40} r={34} fill="#7FB069" {...contorno} strokeWidth={7} /><path d="M24 41L36 53L57 29" fill="none" {...contorno} strokeWidth={9} />
  </svg>
);

const Modulo: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const metri = quando(/^metri/i, 0.6);
  const campi = [
    {nome: 'Metri', da: metri},
    {nome: 'Foto', da: Math.max(quando(/^foto/i, 0.7), metri + 6)},
    {nome: 'Zona', da: Math.max(quando(/^zona/i, 0.8), metri + 12)},
  ];
  // "Eh, lo so": prima è lì che si gratta il casco, poi tira su il sito.
  const sito = quando(/^domande/i, 0.4);
  const su = va(f, sito, sito + 12, 1420, 0, esce);
  const pronto = 1 - va(su, 0, 14, 0, 1); // le scritte solo a scheda ferma
  const p = posa(f, {...inPiedi(540, 1830, 1.15), manoD: [640, 1330], testa: 7}, [
    [sito - 4, {}],
    [sito + 3, {testa: 0, manoS: [380, 1500], manoD: [700, 1500]}],
    [sito + 13, {manoS: [380, 1246], manoD: [700, 1246]}, molla],
  ]);
  const gratta: Posa = f < sito - 4 ? {...p, manoD: [p.manoD[0] + oscilla(f, 9, 7), p.manoD[1]], testa: 7 + oscilla(f, 3, 26)} : p;
  return (
    <AbsoluteFill style={{background: C.cielo, fontFamily: FONT, color: C.nero}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <rect y={1830} width={W} height={90} fill={C.salvia} /><path d={`M0 1830H${W}`} stroke={C.nero} strokeWidth={9} />
        <Ombra x={540} y={1842} r={130} />
        <Stickman p={gratta} k={1.15} faccia={f < sito ? 'triste' : 'felice'} sguardo={[0, -0.6]} gomiti={[1, f < sito + 3 ? 1 : -1]} />
      </svg>
      <div style={{position: 'absolute', left: 160, top: 540 + su, width: 760, height: 700, boxSizing: 'border-box', borderRadius: 40, border: `9px solid ${C.nero}`, background: C.bianco, overflow: 'hidden'}}>
        {su < 14 && <div style={{opacity: pronto}}>
        <div style={{height: 108, background: C.salviaChiara, borderBottom: `7px solid ${C.nero}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 32px'}}>
          <span style={{fontSize: 46, fontWeight: 850, letterSpacing: '-0.02em'}}>Il tuo bagno</span><span style={{fontSize: 30, fontWeight: 600}}>Sito di esempio</span>
        </div>
        {campi.map((c, i) => {
          const k = va(f, c.da, c.da + 7, 0, 1, molla);
          return (
            <div key={c.nome} style={{position: 'absolute', left: 28, right: 28, top: 140 + i * 180, height: 156, boxSizing: 'border-box', borderRadius: 28, border: `6px solid ${C.nero}`, background: f >= c.da ? C.crema : C.bianco, display: 'flex', alignItems: 'center', padding: '0 26px'}}>
              <span style={{width: 170, fontSize: 48, fontWeight: 800}}>{c.nome}</span>
              <div style={{flex: 1, fontSize: 48, fontWeight: 600, opacity: Math.min(1, k)}}>
                {i === 0 ? '2 x 3 metri' : i === 2 ? 'Centro città' : (
                  <svg viewBox="0 0 310 110" width={310} height={110} style={{display: 'block'}} {...contorno} strokeWidth={6}>
                    <rect x={4} y={4} width={142} height={102} rx={14} fill="#A9CBD3" /><path d="M24 56H126Q124 88 98 88H52Q26 88 24 56Z" fill={C.bianco} /><path d="M36 56V32Q36 22 48 24" fill="none" />
                    <rect x={162} y={4} width={142} height={102} rx={14} fill="#E8D3B4" /><rect x={206} y={18} width={54} height={34} rx={6} fill="#CFE6EA" /><path d="M190 66H276L264 88H202Z" fill={C.bianco} />
                  </svg>
                )}
              </div>
              {f >= c.da && <Spunta k={k} />}
            </div>
          );
        })}
        </div>}
      </div>
    </AbsoluteFill>
  );
};

export const aOcchio: DefVideo = {
  id: '05-a-occhio',
  voce,
  prologo: PROLOGO,
  copertina: false,
  fotoCopertina: 140,
  scene: [
    {C: Chat, suoni: suoniChat},
    {
      C: Modulo,
      suoni: (q) => [
        {da: q(/^domande/i, 0.4), nome: 'boing', volume: 0.16},
        {da: q(/^metri/i, 0.6), nome: 'pop', volume: 0.35},
        {da: q(/^foto/i, 0.7), nome: 'pop', volume: 0.35},
        {da: q(/^zona/i, 0.8), nome: 'pop', volume: 0.35},
      ],
    },
    scenaFinale(),
  ],
};
