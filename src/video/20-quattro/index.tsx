import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {DefVideo} from '../../Video';
import {Scritta} from '../../componenti/Logo';
import {Confronto, Detective, LARGA, tra, vicino, Vista} from '../../componenti/Sospettati';
import {useScena} from '../../tempi';
import {C, FONT, H, W, entra, esce, molla, va} from '../../tema';
import voce from './voce.json';

const testo: React.CSSProperties = {fontFamily: FONT, letterSpacing: '-0.02em', lineHeight: 1};
const retta = (n: number) => n;
const batti = (f: number, ogni = 70) => (f % ogni < 4 ? 1 : 0);
/** Un neon che parte: due guizzi, poi resta acceso. */
const accende = (f: number, da: number) => (f < da ? 0 : f < da + 7 ? [0.9, 0.2, 0.2, 0.8, 0.8, 0.3, 0.9][f - da] : 1);
const scossa = (v: Vista, f: number, da: number, forza = 16): Vista => {
  const q = f < da ? 0 : va(f, da, da + 9, forza, 0);
  return {...v, x: v.x + Math.sin(f * 2.7) * q, base: v.base + Math.cos(f * 3.1) * q};
};

const Timbro: React.FC<{f: number; da: number; scritta?: string; colore?: string}> = ({f, da, scritta = 'INNOCENTE', colore = C.arancio}) => (f < da ? null : (
  <div style={{position: 'absolute', left: 0, width: W, top: 1054, display: 'flex', justifyContent: 'center'}}>
    <div style={{...testo, fontSize: 92, fontWeight: 900, color: colore, border: `14px solid ${colore}`, borderRadius: 24, padding: '20px 26px', background: '#1C1815E6', transform: `rotate(-7deg) scale(${va(f, da, da + 4, 1.14, 1, entra)})`, opacity: va(f, da, da + 3, 0, 1)}}>{scritta}</div>
  </div>
));

/** Quando tutto è spento restano solo le sagome: è il primo e l'ultimo fotogramma. */
const Presenta: React.FC = () => {
  const f = useCurrentFrame();
  const {quando, durata} = useScena();
  const uno = quando(/^uno$/i, 0.65);
  // Una lampada alla volta, poi tutte.
  const giro = (n: number) => Math.max(va(f, 6 + n * 9, 9 + n * 9, 0, 1) * va(f, 17 + n * 9, 25 + n * 9, 1, 0.35), va(f, uno + n * 3, uno + n * 3 + 4, 0, 1));
  const cam = {...LARGA, k: LARGA.k * va(f, 0, durata, 1, 1.07, retta)};
  return (
    <AbsoluteFill>
      <Confronto f={f} vista={cam} luci={[Math.max(giro(0), 0.65), Math.max(giro(1), 0.65), Math.max(giro(2), 0.65), giro(3) * 0.34]}
        atti={[{sguardo: [0.7, 0.2], sopracciglia: -0.3}, {agita: 0.6, sguardo: [Math.sin(f / 7), 0], sopracciglia: 0.6}, {sguardo: [Math.sin(f / 13), 0], palpebre: batti(f + 30)}]} />
      <Detective f={f} gira={va(f, 6, 36, -7, 7) + va(f, uno, uno + 14, 0, -7)} />
    </AbsoluteFill>
  );
};

const Concorrente: React.FC = () => {
  const f = useCurrentFrame();
  const {quando, durata} = useScena();
  const no = quando(/^no/i, 0.5), meno = quando(/^meno/i, 0.7);
  const cam = scossa({...tra(LARGA, vicino(1), va(f, 0, 12, 0, 1, esce)), k: tra(LARGA, vicino(1), va(f, 0, 12, 0, 1, esce)).k * va(f, 12, durata, 1, 1.06, retta)}, f, no);
  return (
    <AbsoluteFill>
      <Confronto f={f} vista={cam} luci={[1, 0, 0, 0]} atti={[{agita: f < no ? 0.5 : 0, bocca: f < no ? 'dritta' : f < meno ? 'sorriso' : 'triste', palpebre: Math.max(batti(f + 20), f > no && f < meno ? 0.35 : 0), sbarrati: f > meno, sguardo: f < no ? [Math.sin(f / 6) * 0.9, 0] : [0, 0], sopracciglia: f < meno ? 0.3 : 1}]} />
      <Detective f={f} giu={va(f, 0, 10, 0, 700)} />
      <Timbro f={f} da={no} />
    </AbsoluteFill>
  );
};

const IlPrezzo: React.FC = () => {
  const f = useCurrentFrame();
  const {quando, durata} = useScena();
  const visto = quando(/^mai/i, 0.75);
  const v = tra(vicino(1), vicino(2), va(f, 0, 10, 0, 1, esce));
  return (
    <AbsoluteFill>
      <Confronto f={f} vista={scossa({...v, k: v.k * va(f, 10, durata, 1, 1.06, retta)}, f, visto)} luci={[0, accende(f, 2), 0, 0]} atti={[{}, {agita: f < visto ? 1 : 0, bocca: f < visto ? 'triste' : 'risata', sbarrati: f < visto && f > 24, palpebre: batti(f + 10), sopracciglia: f < visto ? 1 : 0, sguardo: [Math.sin(f / 5) * (f < visto ? 0.8 : 0), 0]}]} />
      <Timbro f={f} da={visto} />
    </AbsoluteFill>
  );
};

const Sfortuna: React.FC = () => {
  const f = useCurrentFrame();
  const {quando, durata} = useScena();
  const dai = quando(/^ma$/i, 0.6), fuori = quando(/^fuori/i, 0.8);
  const v = tra(vicino(2), vicino(3), va(f, 0, 10, 0, 1, esce));
  return (
    <AbsoluteFill>
      <Confronto f={f} vista={scossa({...v, k: v.k * va(f, 10, durata, 1, 1.06, retta)}, f, fuori)} luci={[0, 0, accende(f, 2), 0]} atti={[{}, {}, {sguardo: f < dai ? [0, 0] : [0.9, 0.2], palpebre: f > dai && f < fuori ? 0.5 : batti(f + 12, 40)}]} />
      <Timbro f={f} da={fuori} />
    </AbsoluteFill>
  );
};

const Vuoto: React.FC = () => {
  const f = useCurrentFrame();
  const {quando, durata} = useScena();
  const quattro = quando(/^quattro/i, 0.35), vuoto = quando(/^vuoto/i, 0.75);
  // Si torna indietro a contare, poi la torcia va sull'ultimo posto.
  const v = f < quattro + 8 ? tra(vicino(3), LARGA, va(f, 0, 14, 0, 1)) : tra(LARGA, {...vicino(4), k: 0.9}, va(f, quattro + 8, vuoto - 2, 0, 1));
  const conta = (n: number) => va(f, quattro - 12 + n * 5, quattro - 9 + n * 5, 0.12, 0.8) * va(f, vuoto - 6, vuoto, 1, 0);
  return (
    <AbsoluteFill>
      <Confronto f={f} vista={scossa({...v, k: v.k * va(f, vuoto, durata, 1, 1.04, retta)}, f, vuoto, 10)} luci={[conta(0), conta(1), conta(2), f < vuoto ? 0.05 : accende(f, vuoto)]} atti={[{sguardo: [1, 0], sbarrati: true}, {sguardo: [1, 0], sbarrati: true}, {sguardo: [1, 0]}]} />
      <Detective f={f} giu={f < quattro + 8 ? va(f, 0, 14, 700, 0) : va(f, quattro + 8, quattro + 20, 0, 700)} gira={va(f, quattro - 6, quattro + 8, 0, 8)} />
    </AbsoluteFill>
  );
};

const Colpevole: React.FC = () => {
  const f = useCurrentFrame();
  const {quando, durata} = useScena();
  const sito = quando(/^sito/i, 0.5), non = quando(/^non/i, 0.75);
  return (
    <AbsoluteFill>
      <Confronto f={f} vista={scossa({...vicino(4), k: 0.9 * va(f, 0, durata, 1.04, 1.12, retta)}, f, non)} luci={[0, 0, 0, 1]} gesso={va(f, 3, sito + 6, 0, 1)} />
      <Timbro f={f} da={non} scritta="ASSENTE" colore="#FF5A45" />
    </AbsoluteFill>
  );
};

/** La ricostruzione: il telefono del cliente, quella sera. */
const Ricostruzione: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const cerca = quando(/^cercato/i, 0.25), niente = quando(/^niente/i, 0.5), chiama = quando(/^chiamato/i, 0.75);
  const scritta = 'la tua impresa'.slice(0, Math.max(0, Math.floor((f - 4) / 1.4)));
  const gira = chiama - 5;
  return (
    <AbsoluteFill style={{background: '#14110F'}}>
      <AbsoluteFill style={{background: `radial-gradient(760px 900px at 540px 1150px, ${f > gira ? '#2F6B4A' : '#6E5638'}, #14110F00)`}} />
      <div style={{...testo, position: 'absolute', left: 170, top: 560, width: 740, height: 1500, borderRadius: 90, background: '#0A0908', padding: 22, boxSizing: 'border-box', boxShadow: '0 0 0 5px #3A322B, 0 40px 90px #000000AA', transform: `translateY(${va(f, 0, 11, 900, 0, esce)}px) rotate(${va(f, 0, 11, 9, -2) + (f > gira ? Math.sin(f * 2.4) * 1.4 : 0)}deg)`}}>
        <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 70, overflow: 'hidden', background: f > gira ? '#1E9E5A' : '#F6F1E7'}}>
          {f <= gira ? (
            <>
              <div style={{position: 'absolute', left: 36, right: 36, top: 70, height: 118, borderRadius: 59, background: C.bianco, border: '5px solid #D8CFBF', boxSizing: 'border-box', display: 'flex', alignItems: 'center', paddingLeft: 30, gap: 20, fontSize: 56, fontWeight: 750, color: C.nero, whiteSpace: 'pre'}}>
                <svg width={54} height={54} viewBox="-27 -27 54 54"><circle cx={-4} cy={-4} r={17} fill="none" stroke="#7A7266" strokeWidth={7} /><path d="M9 9L23 23" stroke="#7A7266" strokeWidth={8} strokeLinecap="round" /></svg>{scritta}
              </div>
              {f > cerca && f < niente && [0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 240 + i * 80, top: 330 - Math.abs(Math.sin(f / 4 - i * 0.7)) * 36, width: 48, height: 48, borderRadius: 24, background: '#C9BFAE'}} />)}
              {f >= niente - 2 && <div style={{position: 'absolute', left: 0, right: 0, top: 258, textAlign: 'center', transform: `scale(${va(f, niente - 2, niente + 7, 0.5, 1, molla)})`}}>
                <svg width={170} height={170} viewBox="-85 -85 170 170"><circle r={78} fill="none" stroke="#C9BFAE" strokeWidth={12} /><circle cx={-28} cy={-16} r={10} fill="#7A7266" /><circle cx={28} cy={-16} r={10} fill="#7A7266" /><path d="M-32 38Q0 8 32 38" fill="none" stroke="#7A7266" strokeWidth={11} strokeLinecap="round" /></svg>
                <div style={{fontSize: 74, fontWeight: 850, color: C.nero, marginTop: 22}}>Nessun sito</div>
              </div>}
            </>
          ) : (
            <div style={{position: 'absolute', left: 0, right: 0, top: 80, textAlign: 'center', color: C.bianco}}>
              <div style={{fontSize: 52, fontWeight: 650, opacity: 0.85}}>Chiamata a</div><div style={{fontSize: 116, fontWeight: 900, marginTop: 14}}>Un altro</div>
              <svg width={330} height={330} viewBox="-165 -165 330 330" style={{marginTop: 34}}>{[0, 1].map((i) => { const q = ((f / 26 + i * 0.5) % 1); return <circle key={i} r={86 + q * 74} fill="none" stroke={C.bianco} strokeWidth={8} opacity={1 - q} />; })}<circle r={86} fill={C.bianco} /><path transform={`rotate(${Math.sin(f * 1.8) * 9}) scale(1)`} d="M-44 -34L-24 -40L-10 -12L-26 0Q-14 24 10 34L22 18L50 32L44 54Q30 66 10 58Q-34 40 -50 -6Q-54 -26 -44 -34Z" fill="#1E9E5A" /></svg>
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Riempi: React.FC = () => {
  const f = useCurrentFrame();
  const {quando, durata} = useScena();
  const comm = quando(/^commenta/i, 0.25) - 4, bozza = quando(/^bozza/i, 0.35), nasce = bozza + 17, prima = quando(/^dai/i, 0.65);
  const n = Math.max(0, Math.min(5, Math.floor((f - bozza) / 3) + 1));
  const fine = durata - 13;
  const festa = f >= nasce && f < fine;
  const v = f < nasce ? {...vicino(4), k: 0.9 * va(f, 0, nasce, 1, 1.08, retta)} : f < fine ? scossa(tra(vicino(4), {...LARGA, k: 0.46, base: 1360}, va(f, nasce + 12, nasce + 34, 0, 1)), f, nasce, 24) : LARGA;
  return (
    <AbsoluteFill>
      <Confronto f={f} vista={v} luci={festa ? [1, 1, 1, 1] : f >= fine ? [0.65, 0.65, 0.65, 0] : [0, 0, 0, 1]} gesso={f < fine ? 1 : 0} sito={festa ? va(f, nasce, nasce + 12, 0.01, 1, molla) : 0} festa={festa ? va(f, nasce, nasce + 8, 0, 1) : 0} atti={f >= fine ? [{sguardo: [0.7, 0.2], sopracciglia: -0.3}, {sopracciglia: 0.6}, {}] : [{}, {}, {}]} />
      {festa && <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>{Array.from({length: 40}, (_, i) => { const g = f - nasce, a = (i * 137.5 * Math.PI) / 180, d = va(g, 0, 26, 0, 300 + (i % 6) * 100, esce); return <rect key={i} x={-13} y={-20} width={26} height={40} rx={7} fill={[C.arancio, '#7FB069', '#7CC4EA', '#FFC93C', '#E5402F'][i % 5]} opacity={va(g, 34, 60, 1, 0)} transform={`translate(${540 + Math.cos(a) * d} ${1150 + Math.sin(a) * d + g * g * 0.2}) rotate(${i * 40 + g * 9})`} />; })}</svg>}
      {f >= comm && f < nasce + 2 && (
        <div style={{...testo, position: 'absolute', left: 140, top: 560, width: 800, height: 210, boxSizing: 'border-box', borderRadius: 105, background: C.crema, display: 'flex', alignItems: 'center', paddingLeft: 40, gap: 26, whiteSpace: 'pre', fontSize: n ? 128 : 52, fontWeight: n ? 900 : 650, color: n ? C.nero : '#8A8072', transform: `scale(${va(f, comm, comm + 9, 0.7, 1, molla)})`, boxShadow: `0 0 ${n * 24}px ${C.arancio}`}}>
          <svg width={104} height={104} viewBox="-52 -52 104 104"><circle r={52} fill={C.salvia} /><circle cy={-12} r={18} fill={C.crema} /><path d="M-34 36Q-30 10 0 10T34 36Z" fill={C.crema} /></svg>
          {n ? 'BOZZA'.slice(0, n) : 'Aggiungi un commento'}
        </div>
      )}
      {f >= nasce + 14 && f < fine && (
        <>
          <div style={{...testo, position: 'absolute', left: 150, width: 780, top: 540, height: 250, boxSizing: 'border-box', borderRadius: 60, background: C.nero, color: C.crema, textAlign: 'center', paddingTop: 26, transform: `scale(${va(f, nasce + 14, nasce + 24, 0, 1, molla) * (f > prima ? 1 + Math.max(0, Math.sin((f - prima) / 4)) * 0.03 : 1)})`}}>
            <div style={{fontSize: 62, fontWeight: 750}}>Commenta</div><div style={{fontSize: 146, fontWeight: 900, lineHeight: 0.92, color: C.arancio}}>BOZZA</div>
          </div>
          <div style={{position: 'absolute', left: 400, top: 806, padding: '14px 22px', borderRadius: 24, background: C.crema, opacity: va(f, nasce + 20, nasce + 28, 0, 1)}}><Scritta f={f - nasce - 18} larghezza={236} /></div>
        </>
      )}
      {f >= fine && <Detective f={f} gira={-7} />}
    </AbsoluteFill>
  );
};

export const quattro: DefVideo = {
  id: '20-quattro',
  voce,
  netto: true,
  buio: [0, 1, 2, 3, 4, 5, 6, 7],
  attesa: 4,
  coda: 30,
  titolo: 'Chi ti ha rubato il cliente?',
  fotoCopertina: 0,
  scene: [
    {C: Presenta, suoni: (q) => [{da: 6, nome: 'tasto', volume: 0.3}, {da: 15, nome: 'tasto', volume: 0.3}, {da: 24, nome: 'tasto', volume: 0.3}, {da: q(/^uno$/i, 0.65), nome: 'tasto', volume: 0.4}]},
    {C: Concorrente, suoni: (q) => [{da: q(/^no/i, 0.5), nome: 'colpo', volume: 0.35}]},
    {C: IlPrezzo, suoni: (q) => [{da: 2, nome: 'tasto', volume: 0.35}, {da: q(/^mai/i, 0.75), nome: 'colpo', volume: 0.35}]},
    {C: Sfortuna, suoni: (q) => [{da: 2, nome: 'tasto', volume: 0.35}, {da: q(/^fuori/i, 0.8), nome: 'colpo', volume: 0.35}]},
    {C: Vuoto, suoni: (q) => [{da: q(/^vuoto/i, 0.75), nome: 'tasto', volume: 0.5}]},
    {C: Colpevole, suoni: (q) => [{da: q(/^non/i, 0.75), nome: 'colpo', volume: 0.4}]},
    {C: Ricostruzione, suoni: (q) => [{da: q(/^niente/i, 0.5), nome: 'giu', volume: 0.25}, {da: q(/^chiamato/i, 0.75) - 4, nome: 'squillo', volume: 0.16}]},
    {C: Riempi, suoni: (q, d) => { const b = q(/^bozza/i, 0.35); return [...[0, 3, 6, 9, 12].map((n) => ({da: b + n, nome: 'tasto' as const, volume: 0.25})), {da: b + 17, nome: 'ding', volume: 0.3}, {da: b + 31, nome: 'pop', volume: 0.3}, {da: d - 13, nome: 'tasto', volume: 0.5}]; }},
  ],
};
