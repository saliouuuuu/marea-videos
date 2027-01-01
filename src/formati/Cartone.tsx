import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {type Tempi, useScena} from '../tempi';
import {C, FONT, H, W, molla, va} from '../tema';

/*
 * Il format "cartone": il baffuto come burattino a pose, fondali dipinti, stacchi secchi, una battuta alla volta.
 * Un episodio nuovo riusa pose e fondali: servono solo il copione, la voce e al massimo un fondale.
 */

/** Pose pronte in public/baffo: larghezza e altezza del ritaglio, `piedi` = dove sta il centro dei piedi, da 0 a 1. */
export const POSE = {
  fischia: {w: 674, h: 1083, piedi: 0.62},
  urlo: {w: 916, h: 1553, piedi: 0.34},
  piange: {w: 697, h: 1024, piedi: 0.5},
  telefono: {w: 828, h: 1107, piedi: 0.6},
  indica: {w: 696, h: 1159, piedi: 0.52},
  rivale: {w: 424, h: 1179, piedi: 0.6},
};
export type Posa = keyof typeof POSE;

export const caso = (n: number) => { const q = Math.sin(n * 127.1) * 43758.5453; return q - Math.floor(q); };
export const dritto = (n: number) => n;
/** Scossa smorzata dal fotogramma `t`. */
export const botta = (f: number, t: number, k = 18, d = 5) => (f < t ? 0 : Math.exp(-(f - t) / d) * Math.cos((f - t) * 1.35) * k);

/** La macchina da presa: il punto `cx, cy` del mondo (1080x1920) finisce in `px, py`, senza scoprire i bordi. */
export const Camera: React.FC<{z?: number; cx?: number; cy?: number; px?: number; py?: number; dx?: number; dy?: number; giro?: number; children: React.ReactNode}> = ({z = 1, cx = 540, cy = 960, px = 540, py = 960, dx = 0, dy = 0, giro = 0, children}) => {
  const k = z * (1 + Math.abs(giro) * 0.02 + (Math.abs(dx) + Math.abs(dy)) / 900);
  const x = Math.min(0, Math.max(W - W * k, px - cx * k + dx)), y = Math.min(0, Math.max(H - H * k, py - cy * k + dy));
  return <AbsoluteFill style={{overflow: 'hidden'}}><div style={{position: 'absolute', width: W, height: H, transformOrigin: '0 0', transform: `translate(${x}px, ${y}px) scale(${k})`}}><div style={{position: 'absolute', inset: 0, transformOrigin: `${cx}px ${cy}px`, transform: `rotate(${giro}deg)`}}>{children}</div></div></AbsoluteFill>;
};

export const Fondale: React.FC<{file: 'cantiere' | 'via'}> = ({file}) => <Img src={staticFile(`fondali/${file}.jpg`)} style={{position: 'absolute', left: 0, top: 0, width: W, height: H}} />;

/** Raggi da fumetto che girano piano: lo sfondo delle scene "belle". */
export const Raggi: React.FC<{f: number; a?: string; b?: string; cy?: number}> = ({f, a = '#FFD25E', b = '#FFB52E', cy = 900}) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', background: a}}>
    <g transform={`rotate(${f * 0.35} 540 ${cy})`}>{Array.from({length: 12}, (_, i) => <path key={i} d={`M540 ${cy}L330 ${cy - 1700}H750Z`} fill={b} transform={`rotate(${i * 30} 540 ${cy})`} />)}</g>
  </svg>
);

/** Il burattino. `x, y`: dove poggiano i piedi. `entra`: fotogramma in cui scatta in scena, con schiaccia e allunga. */
export const Pupazzo: React.FC<{posa: Posa; x: number; y: number; h: number; f: number; entra?: number; giro?: number; su?: number; specchio?: boolean; ombra?: boolean; children?: React.ReactNode}> = ({posa, x, y, h, f, entra = -99, giro = 0, su = 0, specchio, ombra = true, children}) => {
  const p = POSE[posa], w = (h * p.w) / p.h, g = f - entra;
  const respiro = Math.sin(f / 7) * 0.008;
  const sy = 1 + respiro + (g < 0 ? 0 : Math.exp(-g / 4.2) * Math.cos(g * 0.95 + 2.6) * 0.3), sx = 1 / Math.sqrt(Math.max(0.4, sy)) ** 1.5;
  return (
    <>
      {ombra && <div style={{position: 'absolute', left: x - w * 0.42, top: y - h * 0.032, width: w * 0.84, height: h * 0.06, borderRadius: '50%', background: '#3A1C0A', opacity: 0.34 * Math.max(0.25, 1 - su / 400), transform: `scale(${Math.max(0.5, 1 - su / 600)})`}} />}
      <div style={{position: 'absolute', left: x - w * (specchio ? 1 - p.piedi : p.piedi), top: y - h - su, width: w, height: h, transformOrigin: `${(specchio ? 1 - p.piedi : p.piedi) * 100}% 100%`, transform: `rotate(${giro}deg) scale(${sx}, ${sy})`}}>
        <div style={{position: 'absolute', inset: 0, transform: specchio ? 'scaleX(-1)' : undefined}}>
          <Img src={staticFile(`baffo/${posa}.png`)} style={{width: '100%', height: '100%', display: 'block'}} />
          {children}
        </div>
      </div>
    </>
  );
};

/** Un oggetto ritagliato: `x, y` è il centro. */
export const Oggetto: React.FC<{file: string; x: number; y: number; w: number; giro?: number; k?: number; children?: React.ReactNode}> = ({file, x, y, w, giro = 0, k = 1}) => (
  <Img src={staticFile(`baffo/${file}.png`)} style={{position: 'absolute', left: x - w / 2, top: y, width: w, transform: `translateY(-50%) rotate(${giro}deg) scale(${k})`}} />
);

const punte = (n: number, r1: number, r2: number, s = 0) => Array.from({length: n * 2}, (_, i) => { const a = (i / (n * 2)) * Math.PI * 2 + s, r = (i % 2 ? r2 : r1) * (0.82 + caso(i + n) * 0.36); return `${i ? 'L' : 'M'}${Math.cos(a) * r} ${Math.sin(a) * r}`; }).join('') + 'Z';
/** L'esplosione da fumetto che riempie lo schermo per pochi fotogrammi. */
export const Urto: React.FC<{f: number; t: number; x: number; y: number; dura?: number}> = ({f, t, x, y, dura = 5}) => {
  const g = f - t;
  if (g < 0 || g >= dura) return null;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', background: g < 2 ? '#FFFFFF' : '#E5402F'}}>
      <g transform={`translate(${x} ${y}) rotate(${g * 9}) scale(${1 + g * 0.16})`} stroke={C.nero} strokeWidth={16} strokeLinejoin="round"><path d={punte(17, 1250, 640)} fill="#FF8A3D" /><path d={punte(15, 860, 440, 0.3)} fill="#FFD52E" /><path d={punte(13, 480, 250, 0.7)} fill="#FFFFFF" /></g>
    </svg>
  );
};
/** Stelle, briciole e polvere che schizzano dal punto colpito. */
export const Schegge: React.FC<{f: number; t: number; x: number; y: number; n?: number}> = ({f, t, x, y, n = 14}) => {
  const g = f - t;
  if (g < 0 || g > 40) return null;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      {Array.from({length: n}, (_, i) => {
        const a = Math.PI * (1.02 + 0.96 * caso(i + 4)), v = 14 + caso(i + 1) * 24, r = 10 + caso(i + 7) * 20;
        return <path key={i} transform={`translate(${x + Math.cos(a) * v * g} ${y + Math.sin(a) * v * g + g * g * 0.8}) rotate(${g * (caso(i) * 40 - 20)})`} d={i % 3 ? `M${-r} ${-r * 0.6}H${r}V${r * 0.6}H${-r}Z` : 'M0 -30L9 -10L30 -8L14 7L19 28L0 17L-19 28L-14 7L-30 -8L-9 -10Z'} fill={i % 3 ? '#C2502F' : '#FFD52E'} stroke={C.nero} strokeWidth={5} strokeLinejoin="round" />;
      })}
    </svg>
  );
};

/** Note musicali che escono dal fischio. */
export const Note: React.FC<{f: number; x: number; y: number; ogni?: number}> = ({f, x, y, ogni = 13}) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
    {[0, 1, 2, 3, 4].map((i) => { const g = f - i * ogni + 14; return g < 0 || g > 34 ? null : <g key={i} transform={`translate(${x + g * 5.5} ${y - g * 5 + Math.sin(g / 4) * 14}) rotate(${Math.sin(g / 5) * 16}) scale(${va(g, 0, 7, 0.2, 1.25, molla)})`} opacity={va(g, 24, 34, 1, 0)} fill={C.nero}><ellipse cx={0} cy={0} rx={17} ry={13} transform="rotate(-20)" /><path d="M10 -4V-66H17V-4Z M17 -66C22 -48 42 -46 36 -22C36 -36 24 -38 17 -42Z" /></g>; })}
  </svg>
);

/** Onde di dolore, o di squillo, intorno a un punto. */
export const Onde: React.FC<{f: number; x: number; y: number; r: number; colore?: string}> = ({f, x, y, r, colore = '#E5402F'}) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
    {[0, 1].map((k) => { const q = ((f + k * 6) % 12) / 12; return <g key={k} transform={`translate(${x} ${y})`} opacity={1 - q} stroke={colore} strokeWidth={14} strokeLinecap="round" fill="none">{Array.from({length: 9}, (_, i) => { const a = (i / 9) * Math.PI * 2 + k * 0.35, d = r * (1 + q * 0.6); return <path key={i} d={`M${Math.cos(a) * d} ${Math.sin(a) * d}L${Math.cos(a) * (d + 46)} ${Math.sin(a) * (d + 46)}`} />; })}</g>; })}
  </svg>
);

export const testo: React.CSSProperties = {fontFamily: FONT, fontWeight: 900, letterSpacing: '-0.01em', lineHeight: 1.06, whiteSpace: 'pre'};
export type Battuta = {righe: [number, number][]; corpo: number; gialle?: number[]; da?: number; a?: number; y?: number};
/** Le parole della voce, a battute: ogni parola scatta quando viene detta. `n` conta le parole di tutto il copione. */
export const Battute: React.FC<{f: number; inizio: number; T: Tempi; battute: Battuta[]; y?: number}> = ({f, inizio, T, battute, y = 292}) => {
  const {copertina} = useScena();
  const quando = (n: number) => T.parole[n].da - inizio;
  const via = battute.map((b) => b.da ?? quando(b.righe[0][0]) - 2);
  const i = Math.max(0, via.filter((v) => f >= v).length - 1), b = battute[i];
  if (copertina || f < via[0] || (b.a !== undefined && f >= b.a)) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: b.y ?? y, textAlign: 'center'}}>
      {b.righe.map(([p, q]) => (
        <div key={p} style={{...testo, fontSize: b.corpo, wordSpacing: '0.1em'}}>
          {T.parole.slice(p, q + 1).map((w, j) => {
            const n = p + j, t = b.da === undefined ? quando(n) - 1 : -9;
            return <React.Fragment key={n}><span style={{display: 'inline-block', color: b.gialle?.includes(n) ? '#FFD52E' : C.bianco, WebkitTextStroke: `${b.corpo * 0.21}px ${C.nero}`, paintOrder: 'stroke fill', opacity: f >= t ? 1 : 0, transform: `scale(${va(f, t, t + 5, 0.6, 1, molla)})`}}>{w.t.replace(/[,.:]$/, '').replace(/'/g, '’')}</span>{n < q ? ' ' : ''}</React.Fragment>;
          })}
        </div>
      ))}
    </div>
  );
};

/** Titolo della copertina, nello stesso stile delle battute: l'ultima riga è gialla. */
export const TitoloCartone: React.FC<{righe: string[]}> = ({righe}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center'}}>
    {righe.map((r, i) => <div key={r} style={{...testo, fontSize: 92, wordSpacing: '0.08em', color: i === righe.length - 1 ? '#FFD52E' : C.bianco, WebkitTextStroke: `20px ${C.nero}`, paintOrder: 'stroke fill'}}>{r}</div>)}
  </div>
);

/** Nuvoletta da commento con la parola da scrivere, battuta lettera per lettera dal fotogramma `t`. */
export const Commento: React.FC<{f: number; da: number; t: number; y: number}> = ({f, da, t, y}) => {
  const n = Math.max(0, Math.min(5, Math.floor((f - t) / 2) + 1));
  return f < da ? null : (
    <div style={{...testo, position: 'absolute', left: 150, top: y, width: 780, height: 330, boxSizing: 'border-box', borderRadius: 64, background: C.bianco, border: `16px solid ${C.nero}`, textAlign: 'center', paddingTop: 26, transformOrigin: '50% 110%', transform: `scale(${va(f, da, da + 9, 0, 1, molla) * (1 + Math.max(0, Math.sin((f - t - 14) / 4)) * (f > t + 14 ? 0.025 : 0))}) rotate(${botta(f, da, 4)}deg)`}}>
      <svg width={120} height={90} viewBox="0 0 120 90" style={{position: 'absolute', left: 300, bottom: -88}}><path d="M10 -10L36 74L104 -10" fill={C.bianco} stroke={C.nero} strokeWidth={16} strokeLinejoin="round" /></svg>
      <div style={{fontSize: 76, color: C.nero, lineHeight: 1}}>Commenta</div>
      <div style={{fontSize: 178, lineHeight: 1.02, height: 182, color: '#E5402F'}}>{'BOZZA'.slice(0, n)}</div>
    </div>
  );
};
