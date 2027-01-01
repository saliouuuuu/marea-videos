import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {DefVideo} from '../../Video';
import {Scritta} from '../../componenti/Logo';
import {Pagina, Telefono} from '../../componenti/Telefono';
import {Battute, Camera, Commento, Fondale, Note, Oggetto, Onde, Pupazzo, Raggi, Schegge, Urto, botta, caso, dritto, testo} from '../../formati/Cartone';
import {creaTempi} from '../../tempi';
import {C, H, W, esce, molla, va} from '../../tema';
import voce from './voce.json';

const T = creaTempi(voce, 4, 26);
const da = (n: number) => T.parole[n].da - T.scene.reduce((i, s) => (T.parole[n].da >= s.da ? s.da : i), 0);
const inizio = (i: number) => T.scene[i].da;
const Tela: React.FC<{children: React.ReactNode}> = ({children}) => <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>{children}</svg>;

/** Dove sta il baffuto e dove pesta: uguali in tutte e tre le pestate, e nell'ultimo fotogramma. */
const LUI = {x: 790, y: 1440, h: 800};
const PERNO = {x: 566, y: 1426};
const URTO = da(4) - 11, URTO_26 = da(17) + 7, TAGLIO = da(18) - 3, URTO_25 = da(21) + 3;

/** Il rastrello: `x, y` è la testa coi denti, il manico va a sinistra e con `giro` si alza in senso orario. */
const Rastrello: React.FC<{x?: number; y?: number; giro: number; k?: number}> = ({x = PERNO.x, y = PERNO.y, giro, k = 1}) => (
  <Tela>
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${k})`} stroke={C.nero} strokeWidth={11} strokeLinejoin="round" strokeLinecap="round">
      {[-2, -1, 0].map((i) => <path key={i} d={`M${i * 19 - 4} ${-i * 23}q8 -52 30 -104l2 108z`} fill="#AEB9BF" strokeWidth={8} />)}
      <rect x={-590} y={-15} width={596} height={30} rx={15} fill="#E2A24C" /><path d="M-560 -4H-330M-290 4H-90" stroke="#B87728" strokeWidth={6} />
      <rect x={-590} y={-15} width={92} height={30} rx={15} fill="#E5402F" />
      <path d="M-44 52L40 -52" strokeWidth={42} /><path d="M-44 52L40 -52" stroke="#AEB9BF" strokeWidth={21} />
      {[1, 2].map((i) => <path key={i} d={`M${i * 19 - 4} ${-i * 23}q8 -52 30 -104l2 108z`} fill="#D5DDE0" strokeWidth={8} />)}
    </g>
  </Tela>
);

/** Il bernoccolo e il segno del manico, sopra la posa `piange` (697x1024). */
const Bernoccolo: React.FC<{f: number; t: number}> = ({f, t}) => {
  const k = va(f, t + 5, t + 14, 0, 1, molla) * (1 + Math.max(0, Math.sin(f / 2.2)) * 0.07);
  return (
    <svg viewBox="0 0 697 1024" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible'}}>
      <defs><linearGradient id="bozzo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E5402F" /><stop offset="0.6" stopColor="#F08A66" /><stop offset="1" stopColor="#F0B48C" /></linearGradient></defs>
      <rect x={328} y={44} width={38} height={118} rx={19} fill="#E5402F" opacity={0.6} style={{mixBlendMode: 'multiply'}} />
      <g transform={`translate(347 34) scale(${1.05 - k * 0.05} ${k})`}><path d="M-98 4C-104 -126 104 -126 98 4" fill="url(#bozzo)" stroke={C.nero} strokeWidth={10} strokeLinecap="round" />{[34, -34].map((r) => <g key={r} transform={`translate(0 -50) rotate(${r})`}><rect x={-58} y={-17} width={116} height={34} rx={17} fill="#F7E3B5" stroke={C.nero} strokeWidth={8} /></g>)}<rect x={-15} y={-65} width={30} height={30} rx={6} fill="#EBCB8B" /></g>
    </svg>
  );
};
const Stelle: React.FC<{f: number; x: number; y: number; r?: number}> = ({f, x, y, r = 210}) => <>{[0, 1, 2, 3].map((i) => { const a = f / 5.5 + (i * Math.PI) / 2; return <Oggetto key={i} file="stella" x={x + Math.cos(a) * r} y={y + Math.sin(a) * r * 0.26} w={72 + Math.sin(a) * 20} giro={f * 9} />; })}</>;
const Neve: React.FC<{f: number}> = ({f}) => <Tela>{Array.from({length: 46}, (_, i) => <circle key={i} cx={(caso(i) * 1240 + Math.sin(f / 16 + i) * 34) - 60} cy={((caso(i + 30) * 2000 + f * (5 + caso(i + 8) * 6)) % 2000) - 40} r={6 + caso(i + 3) * 10} fill="#FFFFFF" opacity={0.9} />)}</Tela>;

/* I tre posti: gennaio di quest'anno con la neve, la via l'anno scorso, il cantiere di notte quello prima. */
const Inverno: React.FC = () => <><div style={{position: 'absolute', inset: 0, filter: 'hue-rotate(168deg) saturate(0.62) brightness(1.1)'}}><Fondale file="cantiere" /></div><div style={{position: 'absolute', inset: 0, background: 'linear-gradient(#FFFFFF00 60%, #F4FAFFB0 68%, #F4FAFFC8)'}} /></>;
const Notte: React.FC = () => <div style={{position: 'absolute', inset: 0, filter: 'hue-rotate(222deg) saturate(0.85) brightness(0.72)'}}><Fondale file="cantiere" /></div>;

/** La gag: fischietta, pesta, il manico sale e gli arriva in faccia al fotogramma `t`. */
const Pestata: React.FC<{f: number; t: number; fondo: React.ReactNode; specchio?: boolean; lui?: number; davanti?: React.ReactNode}> = ({f, t, fondo, specchio, lui = 600, davanti}) => {
  const q = Math.max(0, Math.min(1, (f - t + 7) / 7)) ** 2, g = f - t - 3, trema = Math.sin(f * 2.1) * va(f, t, t + 34, 15, 3);
  return (
    <AbsoluteFill style={{transform: specchio ? 'scaleX(-1)' : undefined}}>
      {f < t + 3 ? (
        <Camera z={va(f, t - 46, t, 1.0, 1.13, dritto)} cx={500} cy={1200} px={505} py={1180}>
          {fondo}
          <Pupazzo posa="fischia" {...LUI} f={f} giro={Math.sin(f / 4.6) * 2.2 * (1 - q) + q * 3} su={Math.abs(Math.sin(f / 4.6)) * 10 * (1 - q)} />
          <Note f={f - t + 42} x={880} y={860} />
          <div style={{position: 'absolute', left: 10, top: 1432, width: 560, height: 26, borderRadius: '50%', background: '#1B1410', opacity: 0.3 * (1 - q)}} />
          <Rastrello giro={4 + 100 * q} />
          {davanti}
        </Camera>
      ) : (
        <Camera z={va(f, t + 3, t + 40, 1.02, 1.09)} cx={540} cy={1000} dx={botta(f, t + 3, 32)} dy={botta(f, t + 3, 40)} giro={botta(f, t + 3, 3)}>
          {fondo}
          <Rastrello x={380} y={1470} giro={va(f, t + 3, t + 12, 84, 4) + Math.abs(botta(f, t + 12, 9, 4))} k={0.92} />
          <Pupazzo posa="piange" x={lui + trema} y={1460} h={840} f={f} entra={t + 3} su={Math.max(0, 70 - g * 12)} giro={Math.sin(f * 0.8) * 2}><Bernoccolo f={f} t={t} /></Pupazzo>
          <Stelle f={f} x={lui + trema} y={650} />
          <Schegge f={f} t={t + 2} x={lui} y={760} n={10} />
          {davanti}
        </Camera>
      )}
      <Urto f={f} t={t} x={640} y={900} dura={3} />
    </AbsoluteFill>
  );
};

/* 1. Pesta il rastrello. Non è il manico che fa male. */
const Primo: React.FC = () => {
  const f = useCurrentFrame();
  const manico = da(7) - 3, male = da(8) - 1;
  return (
    <AbsoluteFill>
      {f < manico ? <Pestata f={f} t={URTO} fondo={<Inverno />} davanti={<Neve f={f} />} />
        : f < male ? (
          <Camera z={va(f, manico, male, 1.3, 1.42, dritto)} cx={540} cy={1120} px={540} py={1060}>
            <Inverno />
            <div style={{position: 'absolute', left: 440, top: 1420, width: 260, height: 34, borderRadius: '50%', background: '#1B1410', opacity: 0.35}} />
            <Rastrello x={556} y={1426} giro={90 + Math.sin((f - manico) * 1.3) * va(f, manico, male + 6, 17, 3)} />
            <Neve f={f} />
          </Camera>
        ) : (
          <Camera z={va(f, male, male + 34, 1.72, 1.94, esce)} cx={560} cy={820} px={540} py={1010} dx={Math.sin(f * 2.1) * 6}>
            <Inverno />
            <Onde f={f} x={560} y={650} r={116} />
            <Pupazzo posa="piange" x={560} y={1500} h={840} f={0} giro={Math.sin(f * 0.8) * 1.5}><Bernoccolo f={f} t={-30} /></Pupazzo>
            <Neve f={f} />
          </Camera>
        )}
      <Battute f={f} inizio={inizio(0)} T={T} battute={[
        {righe: [[0, 1], [2, 3]], corpo: 112, gialle: [3], da: -5, a: URTO, y: 276}, {righe: [[4, 6]], corpo: 146},
        {righe: [[7, 7]], corpo: 176, gialle: [7]}, {righe: [[8, 10]], corpo: 128, gialle: [10]},
      ]} />
    </AbsoluteFill>
  );
};

/** Foglio di calendario: fascia rossa con gli anelli e una scritta grande. */
const Foglio: React.FC<{x: number; y: number; w: number; h: number; sopra?: string; sotto: string; corpo: number; corpoSopra?: number; giro?: number; k?: number; colore?: string}> = ({x, y, w, h, sopra, sotto, corpo, corpoSopra = 76, giro = 0, k = 1, colore = '#E5402F'}) => (
  <div style={{...testo, position: 'absolute', left: x - w / 2, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 34, overflow: 'hidden', background: C.bianco, border: `13px solid ${C.nero}`, transformOrigin: '50% 0', transform: `rotate(${giro}deg) scale(${k})`, textAlign: 'center', display: 'flex', flexDirection: 'column'}}>
    <div style={{flex: 'none', height: sopra ? corpoSopra * 1.7 : 62, background: colore, borderBottom: `11px solid ${C.nero}`, color: C.bianco, fontSize: corpoSopra, display: 'grid', placeItems: 'center'}}>{sopra}</div>
    <div style={{flex: 1, display: 'grid', placeItems: 'center', fontSize: corpo, lineHeight: 0.9, color: C.nero}}>{sotto}</div>
  </div>
);

/* 2. L'aveva già pestato l'anno scorso, e quello prima. */
const Ricordi: React.FC = () => {
  const f = useCurrentFrame();
  const prima = f >= TAGLIO;
  return (
    <AbsoluteFill>
      {prima ? <Pestata f={f} t={URTO_25} fondo={<Notte />} specchio lui={670} /> : <Pestata f={f} t={URTO_26} fondo={<Fondale file="via" />} lui={670} />}
      <Foglio x={prima ? 776 : 304} y={500} w={300} h={204} sotto={prima ? '2025' : '2026'} corpo={104} giro={(prima ? 5 : -5) + botta(f, prima ? TAGLIO : 2, 12)} k={va(f, prima ? TAGLIO : 0, (prima ? TAGLIO : 0) + 7, 0.3, 1, molla)} colore={prima ? '#6A4BC4' : '#E5402F'} />
      <Battute f={f} inizio={inizio(1)} T={T} battute={[
        {righe: [[11, 13]], corpo: 136}, {righe: [[14, 15]], corpo: 128, gialle: [15]}, {righe: [[16, 17]], corpo: 106, gialle: [16, 17]}, {righe: [[18, 19]], corpo: 146}, {righe: [[20, 21]], corpo: 116, gialle: [21]},
      ]} />
    </AbsoluteFill>
  );
};

/** La pagina che hanno in tanti: un cono, una ragnatela e una promessa. */
const InArrivo: React.FC<{f: number}> = ({f}) => (
  <div style={{position: 'absolute', inset: 0, background: '#F3E6C8', textAlign: 'center'}}>
    <svg viewBox="0 0 430 900" width={430} height={900} style={{position: 'absolute', left: 0, top: 0}} fill="none" stroke="#9A8C6C" strokeWidth={4}>
      <path d="M430 40L190 60M430 40L230 190M430 40L330 290M430 40L420 330M250 54Q270 130 292 146Q350 190 372 190Q410 220 424 214M200 60Q220 160 250 176Q300 250 346 256Q390 300 421 292" />
      <g transform={`translate(338 ${318 + Math.sin(f / 7) * 22})`}><path d={`M0 -128V-14`} /><ellipse rx={19} ry={22} fill={C.nero} stroke="none" /><path d="M-16 -8L-40 -24M-18 4L-44 4M-14 14L-36 32M16 -8L40 -24M18 4L44 4M14 14L36 32" stroke={C.nero} strokeWidth={6} strokeLinecap="round" /></g>
      <g transform="translate(190 418)" stroke={C.nero} strokeWidth={11} strokeLinejoin="round"><path d="M-34 -150H34L92 40H-92Z" fill="#FF8A3D" /><path d="M-52 -92H52L66 -46H-66Z" fill={C.bianco} /><path d="M-80 0H80L92 40H-92Z" fill={C.bianco} /><rect x={-122} y={40} width={244} height={34} rx={10} fill="#FF8A3D" /></g>
    </svg>
    <div style={{...testo, position: 'absolute', left: 0, right: 0, top: 500, fontSize: 54, color: C.nero, opacity: f < 9 ? 0 : 1}}>Sito in arrivo</div>
    <div style={{...testo, position: 'absolute', left: 0, right: 0, top: 556, fontSize: 40, color: '#E5402F', opacity: f < 13 ? 0 : 1}}>dal 2025</div>
  </div>
);

/* 3. Come il sito: a gennaio lo faccio. Ed è gennaio. */
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const Sito: React.FC = () => {
  const f = useCurrentFrame();
  const dico = da(25) - 3, ecco = da(30) - 3, mese = da(31) - 2, gira = da(28) + 2;
  const m = f < gira ? 0 : Math.min(11, Math.floor((f - gira) / 2.4) + 1);
  return (
    <AbsoluteFill>
      {f < dico ? (
        <Camera>
          <Raggi f={f} a="#B9A7EA" b="#A691E0" />
          <Telefono posa={{x: 540, y: va(f, 0, 9, 1500, 470, esce), k: 1.24, ry: va(f, 0, 16, -40, 0, esce) + Math.sin(f / 13) * 7, rx: 3, rz: botta(f, 6, 6)}} ombra="#3B256E66"><InArrivo f={f} /></Telefono>
        </Camera>
      ) : f < ecco ? (
        <Camera z={va(f, dico, ecco, 1.0, 1.05, dritto)} cy={1000} py={1000}>
          <Raggi f={f} a="#8EDBB4" b="#75CDA1" />
          <Foglio x={668} y={580} w={500} h={560} sopra={MESI[m]} corpoSopra={74} sotto="1" corpo={340} giro={2 + Math.sin(f / 9)} k={va(f, dico, dico + 8, 0.4, 1, molla)} />
          <Tela>{f >= gira && Array.from({length: 11}, (_, i) => { const g = f - gira - i * 2.4; return g < 0 || g > 20 ? null : <rect key={i} x={-170} y={-190} width={340} height={380} rx={24} fill={C.bianco} stroke={C.nero} strokeWidth={12} transform={`translate(${700 + g * (40 + caso(i) * 34)} ${900 - g * 34 + g * g * 2.3}) rotate(${g * (9 + caso(i + 3) * 12)}) scale(${1 - g * 0.026})`} />; })}</Tela>
          <Pupazzo posa="telefono" x={404} y={1650} h={770} f={f} entra={dico} giro={Math.sin(f / 5) * 2.4} su={Math.abs(Math.sin((f - dico) / 5)) * 26} />
        </Camera>
      ) : f < mese ? (
        <Camera z={va(f, ecco, mese, 1.8, 2.1, dritto)} cx={500} cy={1350} px={560} py={1080} dx={Math.sin(f * 1.9) * 3}>
          <Inverno />
          <Pupazzo posa="fischia" {...LUI} f={0} su={16 + Math.sin(f / 3) * 5} giro={-1} />
          <Rastrello giro={4} /><Neve f={f} />
        </Camera>
      ) : (
        <Camera dy={botta(f, mese + 5, 46)} dx={botta(f, mese + 5, 14)}>
          <Raggi f={f} a="#FF9A5A" b="#FF8440" />
          <Foglio x={540} y={va(f, mese, mese + 5, -500, 500, dritto)} w={690} h={650} sopra={f < mese + 5 ? '\u00A0' : 'gennaio'} corpoSopra={122} sotto={f < mese + 5 ? '' : '1'} corpo={440} giro={-3 + botta(f, mese + 5, 5)} />
          <Pupazzo posa="piange" x={280} y={1640} h={560} f={f} entra={mese + 5} giro={Math.sin(f / 2.4) * 2.4}><Bernoccolo f={f} t={-30} /></Pupazzo>
          <Rastrello x={900} y={1560} giro={74} k={0.9} />
        </Camera>
      )}
      <Battute f={f} inizio={inizio(2)} T={T} battute={[
        {righe: [[22, 24]], corpo: 122, gialle: [24]}, {righe: [[25, 26], [27, 28]], corpo: 118, gialle: [28], y: 276}, {righe: [[29, 29]], corpo: 146}, {righe: [[30, 30]], corpo: 170}, {righe: [[31, 32]], corpo: 138, gialle: [32]},
      ]} />
    </AbsoluteFill>
  );
};

/* 4. Commenta BOZZA. E il rastrello è di nuovo lì. */
const Invito: React.FC = () => {
  const f = useCurrentFrame();
  const bozza = da(34), mostro = da(35) - 2, gratis = da(39) - 1, fine = T.durata - inizio(3) - 1;
  const via = va(f, mostro, mostro + 9, 0, 1, esce);
  return (
    <AbsoluteFill>
      <Raggi f={f} cy={1000} a="#7CC8EE" b="#62B7E3" />
      <Telefono posa={{x: 540 + (1 - via) * 760 + 205, y: 690, k: 0.92, ry: -16 + Math.sin(f / 16) * 6, rz: 5, rx: 2}} ombra="#123F5C66"><Pagina file="tuo.jpg" barra="#F8F4EC" scorri={va(f, mostro + 14, fine, 0, 420)} /></Telefono>
      <Pupazzo posa="indica" x={540 - via * 235} y={1500} h={870 - via * 60} f={f} entra={0} giro={Math.sin(f / 6) * 2} su={f >= bozza && f < bozza + 12 ? Math.sin(((f - bozza) / 12) * Math.PI) * 70 : 0} />
      <Commento f={f} da={2} t={bozza} y={278} />
      {f >= gratis && (
        <div style={{position: 'absolute', left: 480, top: 890, width: 440, height: 196, transform: `rotate(-8deg) scale(${va(f, gratis, gratis + 6, 0.3, 1, molla)})`}}>
          <div style={{...testo, position: 'absolute', inset: 0, borderRadius: 40, background: '#FFD52E', border: `14px solid ${C.nero}`, boxSizing: 'border-box', display: 'grid', placeItems: 'center', fontSize: 120, color: C.nero}}>Gratis</div>
        </div>
      )}
      <div style={{position: 'absolute', left: 590, top: 1118, padding: '18px 24px', borderRadius: 26, background: C.crema, border: `8px solid ${C.nero}`, opacity: f >= gratis + 6 ? 1 : 0, transform: `scale(${va(f, gratis + 6, gratis + 13, 0, 1, molla)})`}}><Scritta f={f - gratis - 6} larghezza={236} /></div>
      {f >= fine - 10 && <Rastrello y={va(f, fine - 10, fine - 3, 2100, PERNO.y, esce)} giro={4 + botta(f, fine - 4, 5, 3)} />}
    </AbsoluteFill>
  );
};

export const rastrello: DefVideo = {
  id: '26-rastrello',
  voce,
  netto: true,
  attesa: 4,
  coda: 26,
  titoloCartone: ['Lo faccio', 'a gennaio'],
  fotoCopertina: da(10) + 8,
  scene: [
    {C: Primo, zitti: () => 0, suoni: () => [{da: 0, nome: 'fischietta', volume: 0.14}, {da: URTO - 7, nome: 'onda', volume: 0.35}, {da: URTO, nome: 'colpo', volume: 0.7}, {da: URTO, nome: 'tonfo', volume: 0.5}, {da: URTO + 5, nome: 'boing', volume: 0.3}, {da: da(7) - 3, nome: 'boing', volume: 0.3}, {da: da(8) - 1, nome: 'pop', volume: 0.3}]},
    {C: Ricordi, zitti: () => 0, suoni: () => [{da: 0, nome: 'pop', volume: 0.35}, {da: URTO_26 - 7, nome: 'onda', volume: 0.3}, {da: URTO_26, nome: 'colpo', volume: 0.38}, {da: URTO_26 + 5, nome: 'boing', volume: 0.25}, {da: TAGLIO, nome: 'pop', volume: 0.35}, {da: URTO_25 - 7, nome: 'onda', volume: 0.3}, {da: URTO_25, nome: 'colpo', volume: 0.42}]},
    {C: Sito, zitti: () => 0, suoni: () => { const e = da(30) - 3, m = da(31) - 2; return [{da: 1, nome: 'onda', volume: 0.3}, {da: da(25) - 3, nome: 'pop', volume: 0.25}, {da: da(28) + 2, nome: 'onda', volume: 0.3}, {da: da(28) + 14, nome: 'onda', volume: 0.25}, {da: e, nome: 'toc', volume: 0.4}, {da: m + 5, nome: 'tonfo', volume: 0.55}, {da: m + 10, nome: 'trombone', volume: 0.15}]; }},
    {C: Invito, zitti: () => 0, suoni: () => { const b = da(34), g = da(39) - 1, fine = T.durata - inizio(3) - 1; return [{da: 0, nome: 'marcetta', volume: 0.14}, {da: 2, nome: 'pop', volume: 0.35}, ...[0, 2, 4, 6, 8].map((n) => ({da: b + n, nome: 'tasto' as const, volume: 0.32})), {da: b + 12, nome: 'ding', volume: 0.22}, {da: da(35) - 2, nome: 'onda', volume: 0.25}, {da: g, nome: 'tonfo', volume: 0.45}, {da: fine - 4, nome: 'toc', volume: 0.4}]; }},
  ],
};
