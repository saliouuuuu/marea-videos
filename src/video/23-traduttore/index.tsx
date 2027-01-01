import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import type {DefVideo} from '../../Video';
import {Scritta} from '../../componenti/Logo';
import {Pagina, Telefono, Tocco} from '../../componenti/Telefono';
import {creaTempi} from '../../tempi';
import {C, FONT, H, W, esce, molla, va} from '../../tema';
import voce from './voce.json';

const CODA = 58;
const T = creaTempi(voce, 6, CODA);
/** Fotogramma, dentro la sua scena, in cui viene detta la parola numero `n`. */
const da = (n: number) => T.parole[n].da - T.scene.reduce((i, s) => (T.parole[n].da >= s.da ? s.da : i), 0);
const fino = (n: number) => da(n) + T.parole[n].a - T.parole[n].da;

const testo: React.CSSProperties = {fontFamily: FONT, letterSpacing: '-0.02em', fontStretch: '88%', whiteSpace: 'pre'};
/** Parole che a schermo aprono una frase nuova. */
const MAIUSCOLE = [7, 39, 65];
const ALTO = 500; // da qui in giù comincia la foto
const LUNGO = H - ALTO;

/** La foto con la sua camera: il punto `cx, cy` (da 0 a 1) sta al centro, all'altezza `py`, senza mai scoprire i bordi. */
const Foto: React.FC<{file: string; z?: number; cx?: number; cy?: number; py?: number; scossa?: number; sopra?: (w: number) => React.ReactNode}> = ({file, z = 1, cx = 0.5, cy = 0.5, py = 700, scossa = 0, sopra}) => {
  const w = LUNGO * 0.8 * z, h = LUNGO * z;
  const x = Math.min(0, Math.max(W - w, W / 2 - cx * w)), y = Math.min(0, Math.max(LUNGO - h, py - cy * h));
  return (
    <div style={{position: 'absolute', left: 0, top: ALTO, width: W, height: LUNGO, borderRadius: '64px 64px 0 0', overflow: 'hidden', background: C.nero}}>
      <Img src={staticFile(`traduttore/${file}.jpg`)} style={{position: 'absolute', left: x, top: y + scossa, width: w, height: h}} />
      {sopra && <div style={{position: 'absolute', left: x, top: y + scossa, width: w, height: h}}>{sopra(w)}</div>}
    </div>
  );
};

/** Quello che si legge sul telefono di lei, quando la camera è abbastanza vicina. */
const Nessuno = (w: number) => (w < 2250 ? null : (
  <div style={{...testo, position: 'absolute', left: w * 0.168, top: w * 1.25 * 0.462, width: w * 0.08, textAlign: 'center', fontSize: w * 0.0162, fontWeight: 800, lineHeight: 1.05, color: '#3A3D40', opacity: va(w, 2250, 2400, 0, 1)}}>
    <svg viewBox="0 0 80 80" width={w * 0.036} height={w * 0.036} style={{display: 'block', margin: '0 auto', marginBottom: w * 0.004}}><circle cx={34} cy={34} r={24} fill="none" stroke={C.rosso} strokeWidth={9} /><path d="M52 52L72 72M25 25L43 43M43 25L25 43" stroke={C.rosso} strokeWidth={9} strokeLinecap="round" /></svg>
    Nessun<br />risultato
  </div>
));

/** Sopra: da che lingua a che lingua. `lato` 0 = parla il cliente, 1 = traduzione. */
const Lingue: React.FC<{f: number; giro: number; parla: boolean}> = ({f, giro, parla}) => {
  const q = va(f, giro, giro + 9, 0, 1, molla);
  return (
    <div style={{...testo, position: 'absolute', left: 140, top: 274, width: 800, height: 84}}>
      {['Cliente', 'Impresa'].map((l, i) => {
        const acceso = i ? q > 0.5 : q <= 0.5;
        return (
          <div key={l} style={{position: 'absolute', left: i * 454, width: 346, height: 84, borderRadius: 42, background: acceso ? C.nero : '#FFFFFF66', color: acceso ? C.crema : C.nero, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, fontSize: 50, fontWeight: 800}}>
            {l}
            {acceso && <div style={{display: 'flex', alignItems: 'center', gap: 6, height: 44}}>{[0, 1, 2, 3].map((n) => <i key={n} style={{display: 'block', width: 8, borderRadius: 4, background: C.arancio, height: parla ? 12 + Math.abs(Math.sin(f / 2.6 + n * 1.7)) * 32 : 8}} />)}</div>}
          </div>
        );
      })}
      <svg viewBox="0 0 84 84" width={84} height={84} style={{position: 'absolute', left: 358, transform: `rotate(${q * 180}deg)`}}>
        <path d="M14 32H68M54 16L70 32L54 48M70 56H16M30 40L14 56L30 72" fill="none" stroke={C.nero} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

/** Parole che si accendono con la voce. `righe`: [prima, ultima] parola di ogni riga. `nude`: compaiono solo quando vengono dette. */
const Righe: React.FC<{f: number; righe: [number, number][]; corpo: number; nude?: boolean; chiaro?: boolean; tutte?: boolean}> = ({f, righe, corpo, nude, chiaro, tutte}) => {
  const ultima = righe[righe.length - 1][1];
  return (
    <div style={{...testo, fontSize: corpo, fontWeight: 880, lineHeight: 1.09, textAlign: 'center', color: chiaro ? C.crema : C.nero}}>
      {righe.map(([a, b]) => (
        <div key={a}>
          {T.parole.slice(a, b + 1).map((p, i) => {
            const n = a + i, qui = da(n), detta = f >= qui, viva = detta && f < (n < ultima ? da(n + 1) : fino(n) + 3);
            return <span key={n} style={{display: 'inline-block', padding: `0 ${corpo * 0.11}px`, borderRadius: corpo * 0.2, background: viva && !chiaro ? C.arancio : 'transparent', color: viva && chiaro ? C.arancio : undefined, opacity: detta || tutte ? 1 : nude ? 0 : 0.35, transform: nude ? `scale(${va(f, qui, qui + 6, 0.6, 1, molla)})` : undefined}}>{p.t.replace(/'/g, '’').replace(/^bozza/i, 'bozza').replace(/^./, (l) => (MAIUSCOLE.includes(n) ? l.toUpperCase() : l))}</span>;
          })}
        </div>
      ))}
    </div>
  );
};

/** La frase del cliente: grande finché parla, piccola quando arriva la traduzione. */
const Detto: React.FC<{f: number; righe: [number, number][]; piccola: number; corpo?: number; tutte?: boolean}> = ({f, righe, piccola, corpo = 92, tutte}) => {
  const giu = f >= piccola;
  const nasce = tutte ? 1 : va(f, 0, 8, 0.86, 1, molla);
  return (
    <div style={{position: 'absolute', left: 100, top: 384, width: 880, height: giu ? 100 : 262, borderRadius: giu ? 34 : 52, background: C.bianco, boxShadow: '0 20px 40px #0000002E', display: 'grid', placeItems: 'center', transform: `scale(${giu ? va(f, piccola, piccola + 7, 1.05, 1, esce) : nasce})`}}>
      {giu ? <div style={{...testo, fontSize: 52, fontWeight: 700, color: '#5B5750'}}>«{T.parole.slice(righe[0][0], righe[righe.length - 1][1] + 1).map((p) => p.t).join(' ')}»</div> : <Righe f={f} righe={righe} corpo={corpo} tutte={tutte} />}
    </div>
  );
};

/** La traduzione, su nero. `da`: quando si apre. */
const Tradotto: React.FC<{f: number; apre: number; alto?: number; y?: number; children: React.ReactNode}> = ({f, apre, alto = 330, y = 506, children}) => (f < apre ? null : (
  <div style={{position: 'absolute', left: 100, top: y, width: 880, height: alto, borderRadius: 52, background: C.nero, boxShadow: '0 26px 50px #00000059', transform: `scale(${va(f, apre, apre + 9, 0.7, 1, molla)})`, transformOrigin: '50% 0'}}>
    <div style={{...testo, position: 'absolute', left: 0, right: 0, top: 24, textAlign: 'center', fontSize: 44, fontWeight: 700, color: C.arancio}}>Traduzione</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 78, bottom: 20, display: 'grid', placeItems: 'center'}}>{children}</div>
  </div>
));

const Puntini: React.FC<{f: number}> = ({f}) => (
  <div style={{display: 'flex', gap: 30}}>{[0, 1, 2].map((i) => <i key={i} style={{display: 'block', width: 46, height: 46, borderRadius: 23, background: C.crema, opacity: 0.35 + 0.65 * Math.max(0, Math.sin(f / 4 - i * 0.9)), transform: `translateY(${-Math.max(0, Math.sin(f / 4 - i * 0.9)) * 16}px)`}} />)}</div>
);

/** Colpo di camera: parte più stretta e si assesta. */
const botta = (f: number, t: number) => (f < t ? 0 : Math.exp(-(f - t) / 5) * Math.cos((f - t) * 1.3) * 16);

const Pigiama: React.FC = () => {
  const f = useCurrentFrame();
  const apre = da(6), scopre = da(7);
  // Lei fa "piccolissimo" con le dita; la camera scivola sul muro crollato.
  const q = va(f, da(2), da(6), 0, 1);
  return (
    <AbsoluteFill style={{background: C.arancio}}>
      {f < scopre ? <Foto file="cinque" z={1.04 + q * 0.22} cx={0.42 + q * 0.17} cy={0.5 + q * 0.05} py={760} />
        : <Foto file="pigiama" z={va(f, scopre, scopre + 60, 1.18, 1.36)} cx={0.5} cy={0.52} py={820} scossa={botta(f, scopre)} />}
      <Lingue f={f} giro={apre} parla={f < fino(9)} />
      <Detto f={f} righe={[[0, 3], [4, 5]]} piccola={apre} tutte />
      <Tradotto f={f} apre={apre} alto={424}>{f < scopre ? <Puntini f={f - apre} /> : <Righe f={f} righe={[[7, 8], [9, 9]]} corpo={144} nude chiaro />}</Tradotto>
    </AbsoluteFill>
  );
};

const Amico: React.FC = () => {
  const f = useCurrentFrame();
  const gratis = da(16), vuole = da(17);
  return (
    <AbsoluteFill style={{background: C.arancio}}>
      {f < gratis ? <Foto file="amico" z={va(f, 0, gratis, 1.02, 1.2)} cx={0.49} cy={0.52} py={800} />
        : f < vuole ? <Foto file="tasche" z={va(f, gratis, vuole, 1.42, 1.5)} cx={0.5} cy={0.42} py={760} scossa={botta(f, gratis)} />
          : <Foto file="tasche" z={va(f, vuole, vuole + 50, 1, 1.07)} cx={0.5} cy={0.62} py={900} scossa={botta(f, vuole)} />}
      <Lingue f={f} giro={gratis} parla={f < fino(19)} />
      <Detto f={f} righe={[[10, 13], [14, 15]]} piccola={gratis} />
      <Tradotto f={f} apre={gratis} alto={f < vuole ? 330 : 424}>{f < vuole ? <Righe f={f} righe={[[16, 16]]} corpo={210} nude chiaro /> : <Righe f={f} righe={[[17, 18], [19, 19]]} corpo={144} nude chiaro />}</Tradotto>
    </AbsoluteFill>
  );
};

const CiPenso: React.FC = () => {
  const f = useCurrentFrame();
  const addio = da(26);
  return (
    <AbsoluteFill style={{background: C.arancio}}>
      {f < addio ? <Foto file="penso" z={va(f, 0, addio, 1.35, 1.02)} cx={0.54} cy={0.5} py={780} />
        : <Foto file="scheletro" z={va(f, addio, addio + 60, 1.12, 1.5)} cx={0.43} cy={0.44} py={800} scossa={botta(f, addio)} />}
      <Lingue f={f} giro={addio} parla={f < fino(26)} />
      <Detto f={f} righe={[[20, 21], [22, 25]]} piccola={addio} />
      <Tradotto f={f} apre={addio}><Righe f={f} righe={[[26, 26]]} corpo={220} nude chiaro /></Tradotto>
    </AbsoluteFill>
  );
};

const Cercato: React.FC = () => {
  const f = useCurrentFrame();
  const eh = da(31), non = da(35), altro = da(39);
  const tel = va(f, da(30) + 2, da(30) + 22, 0, 1), pan = va(f, altro - 2, altro + 13, 0, 1);
  return (
    <AbsoluteFill style={{background: C.arancio}}>
      {f < eh ? <Foto file="cercato" z={1.02 + tel * 1.15} cx={0.5 - tel * 0.29} cy={0.5} py={800 - tel * 150} sopra={Nessuno} />
        : <Foto file="altro" z={f < non ? va(f, eh, non, 1.6, 1.75) : va(f, non, altro, 1.9, 2) - pan * 0.25 + va(f, altro + 13, altro + 50, 0, 0.12)} cx={0.33 + pan * 0.33} cy={0.43 + pan * 0.16} py={f < non ? 760 : 760 + pan * 60} scossa={botta(f, eh) + botta(f, non)} />}
      <Lingue f={f} giro={eh} parla={(f < fino(30) || f >= eh) && f < fino(43)} />
      <Detto f={f} righe={[[27, 29], [30, 30]]} piccola={eh} corpo={104} />
      <Tradotto f={f} apre={eh} alto={424}>
        {f < non ? <Righe f={f} righe={[[31, 32], [33, 34]]} corpo={144} nude chiaro /> : f < altro ? <Righe f={f} righe={[[35, 37], [38, 38]]} corpo={144} nude chiaro /> : <Righe f={f} righe={[[39, 41], [42, 43]]} corpo={118} nude chiaro />}
      </Tradotto>
    </AbsoluteFill>
  );
};

const TESSERE = [['pigiama', 0.5, 0.52, 1.7], ['tasche', 0.5, 0.45, 1.5], ['scheletro', 0.42, 0.46, 1.5], ['altro', 0.33, 0.46, 1.6]] as [string, number, number, number][];
const ETu: React.FC = () => {
  const f = useCurrentFrame();
  const qual = da(46), scrivi = da(53);
  const PROMPT = 'Scrivila qui sotto…';
  const n = Math.round(va(f, scrivi, scrivi + 24, 0, PROMPT.length, (t) => t));
  const batte = Math.abs(Math.sin((f - scrivi) / 6)) * 34;
  return (
    <AbsoluteFill style={{background: C.arancio}}>
      {TESSERE.map(([file, cx, cy, z], i) => {
        const w = 528, h = 520, iw = w * z, ih = iw * 1.25, t = i * 4;
        return (
          <div key={file} style={{position: 'absolute', left: 8 + (i % 2) * 536, top: 872 + Math.floor(i / 2) * 528, width: w, height: h, borderRadius: 40, overflow: 'hidden', transform: `scale(${va(f, t, t + 9, 0, 1, molla)}) rotate(${va(f, t, t + 9, i % 2 ? 9 : -9, 0, esce)}deg)`}}>
            <Img src={staticFile(`traduttore/${file}.jpg`)} style={{position: 'absolute', width: iw, height: ih, left: Math.min(0, Math.max(w - iw, w / 2 - cx * iw)), top: Math.min(0, Math.max(h - ih, h / 2 - cy * ih)) + Math.sin(f / 14 + i) * 6 - 6}} />
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 100, top: 278, width: 880, height: 370, borderRadius: 52, background: C.bianco, boxShadow: '0 20px 40px #0000002E', display: 'grid', placeItems: 'center', transform: `scale(${va(f, 0, 8, 0.86, 1, molla)})`}}>
        {f < qual ? <Righe f={f} righe={[[44, 45]]} corpo={250} nude /> : <Righe f={f} righe={[[46, 49], [50, 52]]} corpo={94} />}
      </div>
      {f >= scrivi - 6 && (
        <div style={{...testo, position: 'absolute', left: 100, top: 674, width: 880, height: 164, borderRadius: 82, background: C.nero, color: C.crema, display: 'flex', alignItems: 'center', paddingLeft: 58, boxSizing: 'border-box', fontSize: 74, fontWeight: 750, transform: `scale(${va(f, scrivi - 6, scrivi + 4, 0.6, 1, molla)})`}}>
          {PROMPT.slice(0, n)}{f % 16 < 9 && <i style={{display: 'block', width: 7, height: 82, marginLeft: 8, background: C.arancio}} />}
        </div>
      )}
      {f >= scrivi && (
        <svg viewBox="0 0 260 260" width={260} height={260} style={{position: 'absolute', left: 410, top: 1130 + batte, transform: `scale(${va(f, scrivi, scrivi + 9, 0, 1, molla)})`}}>
          <circle cx={130} cy={130} r={122} fill={C.arancio} stroke={C.bianco} strokeWidth={12} /><path d="M130 62V190M74 138L130 194L186 138" fill="none" stroke={C.nero} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </AbsoluteFill>
  );
};

const Bozza: React.FC = () => {
  const f = useCurrentFrame();
  const commenta = da(62), bozza = da(63), trad = da(64), mostro = da(65), gratis = da(72), stavolta = da(73);
  const n = Math.round(va(f, bozza - 2, bozza + 10, 0, 5, (t) => t));
  const sale = va(f, trad, trad + 18, 0, 1, esce);
  const y = 900 + (1 - sale) * 1100;
  return (
    <AbsoluteFill style={{background: C.arancio}}>
      {f < trad + 4 && <Foto file="cercato" z={va(f, 0, commenta, 2.17, 2.6)} cx={0.21} cy={0.51} py={660} sopra={Nessuno} />}
      {f >= trad && <AbsoluteFill style={{background: C.arancio, clipPath: `circle(${sale * 1600}px at 540px 1920px)`}}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}><g transform={`rotate(${f * 0.3} 540 1500)`}>{Array.from({length: 14}, (_, i) => <path key={i} d="M540 1500L360 -900H720Z" fill="#FFA768" opacity={0.75} transform={`rotate(${(i * 360) / 14} 540 1500)`} />)}</g></svg>
      </AbsoluteFill>}
      {f >= trad && (
        <Telefono ombra="#7A370055" posa={{x: 540, y, k: 1.5, rx: 2, ry: Math.sin(f / 22) * 7 + va(f, trad, trad + 22, 36, 0, esce), rz: Math.sin(f / 30) * 0.8}}
          sopra={<Tocco f={f} da={gratis + 8} x={128} y={566} />}>
          <Pagina file="tuo.jpg" barra="#F8F4EC" />
        </Telefono>
      )}
      <div style={{position: 'absolute', left: 380, top: 268, width: 320, height: 104, display: 'grid', placeItems: 'center'}}><Scritta f={f - 4} larghezza={300} /></div>
      <div style={{position: 'absolute', left: 100, top: 384, width: 880, height: f < trad ? 262 : 152, borderRadius: f < trad ? 52 : 40, background: C.bianco, boxShadow: '0 20px 40px #0000002E', display: 'grid', placeItems: 'center', transform: `scale(${f < trad ? va(f, 0, 8, 0.86, 1, molla) : 1 + Math.max(0, Math.sin((f - stavolta) / 5)) * (f > stavolta ? 0.025 : 0)})`}}>
        {f < commenta ? <Righe f={f} righe={[[56, 58], [59, 61]]} corpo={100} /> : f < trad ? (
          <div style={{...testo, textAlign: 'center', color: C.nero}}><div style={{fontSize: 62, fontWeight: 700, lineHeight: 1}}>Commenta</div><div style={{fontSize: 158, fontWeight: 900, lineHeight: 0.98, color: C.arancio, height: 155}}>{'BOZZA'.slice(0, n)}{f % 14 < 8 && n < 5 ? '|' : ''}</div></div>
        ) : <div style={{...testo, color: C.nero, fontSize: 88, fontWeight: 700}}>Commenta <b style={{fontWeight: 900, background: C.arancio, borderRadius: 20, padding: '0 16px'}}>BOZZA</b></div>}
      </div>
      <Tradotto f={f} apre={trad} y={556} alto={f < gratis ? 320 : 330}>
        {f < mostro ? <Puntini f={f - trad} /> : f < gratis ? <Righe f={f} righe={[[65, 68], [69, 71]]} corpo={90} nude chiaro /> : (
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0}}>
            <Righe f={f} righe={[[72, 72]]} corpo={f < stavolta ? 200 : 128} nude chiaro />
            {f >= stavolta && <Righe f={f} righe={[[73, 74]]} corpo={88} nude chiaro />}
          </div>
        )}
      </Tradotto>
    </AbsoluteFill>
  );
};

export const traduttore: DefVideo = {
  id: '23-traduttore',
  voce,
  coda: CODA,
  netto: true,
  fotoCopertina: T.scene[0].da + da(9) + 14,
  scene: [
    {C: Pigiama, zitti: () => 0, suoni: () => [{da: da(6), nome: 'pop', volume: 0.35}, {da: da(7) - 1, nome: 'colpo', volume: 0.26}, {da: da(9) + 2, nome: 'boing', volume: 0.16}]},
    {C: Amico, suoni: () => [{da: 0, nome: 'onda', volume: 0.2}, {da: da(16) - 1, nome: 'colpo', volume: 0.26}, {da: da(17) - 1, nome: 'pop', volume: 0.35}]},
    {C: CiPenso, suoni: () => [{da: 0, nome: 'onda', volume: 0.2}, {da: da(26) - 1, nome: 'colpo', volume: 0.28}, {da: da(26) + 8, nome: 'giu', volume: 0.16}]},
    {C: Cercato, suoni: () => [{da: 0, nome: 'onda', volume: 0.2}, {da: da(31) - 1, nome: 'pop', volume: 0.35}, {da: da(35) - 1, nome: 'colpo', volume: 0.24}, {da: da(39) - 2, nome: 'onda', volume: 0.28}]},
    {C: ETu, suoni: () => [...[0, 4, 8, 12].map((n) => ({da: n, nome: 'pop' as const, volume: 0.24})), ...[0, 4, 8, 12, 16, 20].map((n) => ({da: da(53) + n, nome: 'tasto' as const, volume: 0.24}))]},
    {C: Bozza, suoni: () => [{da: 0, nome: 'onda', volume: 0.2}, ...[0, 3, 6, 9, 12].map((n) => ({da: da(63) - 2 + n, nome: 'tasto' as const, volume: 0.28})), {da: da(64), nome: 'onda', volume: 0.3}, {da: da(72), nome: 'ding', volume: 0.24}, {da: da(73), nome: 'pop', volume: 0.3}]},
  ],
};
