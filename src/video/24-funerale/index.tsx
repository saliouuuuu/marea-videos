import {loadFont} from '@remotion/fonts';
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import type {DefVideo} from '../../Video';
import {Scritta} from '../../componenti/Logo';
import {Pagina, Telefono, Tocco} from '../../componenti/Telefono';
import {creaTempi} from '../../tempi';
import {C, H, W, esce, molla, va} from '../../tema';
import voce from './voce.json';

loadFont({family: 'Bodoni', url: staticFile('fonts/bodoni.woff2'), weight: '700'});
loadFont({family: 'Bodoni', url: staticFile('fonts/bodoni-corsivo.woff2'), weight: '700', style: 'italic'});
loadFont({family: 'Pennarello', url: staticFile('fonts/pennarello.woff2')});

const CODA = 62;
const T = creaTempi(voce, 6, CODA);
/** Fotogramma, dentro la sua scena, in cui viene detta la parola numero `n`. */
const da = (n: number) => T.parole[n].da - T.scene.reduce((i, s) => (T.parole[n].da >= s.da ? s.da : i), 0);
const fino = (n: number) => da(n) + T.parole[n].a - T.parole[n].da;

const NEBBIA = '#B9C2C6';
const CARTA = '#F6F2E9';
const lineare = (n: number) => n;

/** Scossa smorzata dal fotogramma `t`. */
const botta = (f: number, t: number, k = 18) => (f < t ? 0 : Math.exp(-(f - t) / 5) * Math.cos((f - t) * 1.3) * k);

type Camera = {z?: number; cx?: number; cy?: number; px?: number; py?: number; scossa?: number};
/** Il punto `cx, cy` dell'immagine (da 0 a 1) sta in `px, py`, senza scoprire i lati. In alto può scoprire: lì continua la nebbia. */
const inquadra = (f: number, {z = 1, cx = 0.5, cy = 0.5, px = W / 2, py = H / 2, scossa = 0}: Camera) => {
  const w = W * z, h = H * z, mano = Math.min(1, (z - 1) * 12);
  const x = Math.min(0, Math.max(W - w, px - cx * w + Math.sin(f / 23) * 4 * mano)), y = Math.max(H - h, py - cy * h + Math.sin(f / 17) * 3 * mano) + scossa;
  return {x, y, w, h};
};

const Foto: React.FC<Camera & {file: string; f: number; sopra?: (w: number) => React.ReactNode}> = ({file, f, sopra, ...cam}) => {
  const {x, y, w, h} = inquadra(f, cam);
  const src = staticFile(`funerale/${file}.jpg`);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: NEBBIA}}>
      {y > 0 && <Img src={src} style={{position: 'absolute', left: x, top: y - h + 1, width: w, height: h, transform: 'scaleY(-1)'}} />}
      <Img src={src} style={{position: 'absolute', left: x, top: y, width: w, height: h}} />
      {sopra && <div style={{position: 'absolute', left: x, top: y, width: w, height: h}}>{sopra(w)}</div>}
    </AbsoluteFill>
  );
};

/** Una ripresa in movimento che parte al fotogramma `t` della scena, saltando i primi `salta`. */
const Ripresa: React.FC<Camera & {file: string; f: number; t: number; salta?: number; vel?: number}> = ({file, f, t, salta = 0, vel = 1, ...cam}) => {
  const {x, y, w, h} = inquadra(f, cam);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: NEBBIA}}>
      <Sequence from={t} layout="none">
        <OffthreadVideo muted src={staticFile(`funerale/${file}.mp4`)} trimBefore={salta} playbackRate={vel} style={{position: 'absolute', left: x, top: y, width: w, height: h}} />
      </Sequence>
    </AbsoluteFill>
  );
};

const caso = (n: number) => { const q = Math.sin(n * 127.1) * 43758.5453; return q - Math.floor(q); };
/** Pioggia sottile e un velo di nebbia: danno aria alle foto e le legano alle riprese. */
const Pioggia: React.FC<{f: number}> = ({f}) => (
  <>
    <div style={{position: 'absolute', left: -500 + ((f * 2.2) % 1400), top: 560, width: 1300, height: 420, borderRadius: '50%', background: 'radial-gradient(closest-side, #E4EAEC66, #E4EAEC00)'}} />
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
      {Array.from({length: 54}, (_, i) => {
        const l = 34 + caso(i + 9) * 50, y = ((caso(i + 3) * 2300 + f * (44 + caso(i) * 30)) % 2300) - 200, x = caso(i + 5) * 1200 - 60 - y * 0.05;
        return <path key={i} d={`M${x} ${y}l${-l * 0.05} ${l}`} stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" opacity={0.16 + caso(i + 2) * 0.24} />;
      })}
    </svg>
  </>
);

/** Il fregio del manifesto: al posto della croce, una cazzuola. */
const Cazzuola: React.FC = () => (
  <svg viewBox="0 0 560 60" width={560} height={60}>
    <path d="M0 30H214M346 30H560" stroke={C.nero} strokeWidth={3} /><path d="M222 30l8 -7l8 7l-8 7Z M322 30l8 -7l8 7l-8 7Z" fill={C.nero} />
    <g transform="translate(280 30) rotate(90)"><path d="M-27 0L4 -17Q9 -18 9 -12V12Q9 18 4 17Z" fill={C.nero} /><path d="M9 0H15" stroke={C.nero} strokeWidth={5} /><rect x={14} y={-5.5} width={16} height={11} rx={5} fill={C.nero} /></g>
  </svg>
);

const Y = 212;
/** Il manifesto funebre incollato sopra ogni scena: è anche il sottotitolo. */
const Manifesto: React.FC<{alto?: number; giro?: number; marea?: number; children: React.ReactNode}> = ({alto = 420, giro = 0, marea, children}) => (
  <div style={{position: 'absolute', left: 84, top: Y, width: 912, height: alto, boxSizing: 'border-box', background: `linear-gradient(94deg, #0000000A, #00000000 30%, #0000000D 50%, #00000000 52%, #00000008), ${CARTA}`, border: `16px solid ${C.nero}`, boxShadow: '0 26px 54px #0000006B', transform: `rotate(${giro}deg)`, transformOrigin: '50% 0'}}>
    <div style={{position: 'absolute', inset: 11, border: `3px solid ${C.nero}`}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: marea === undefined ? 26 : 46, height: 60, display: 'grid', placeItems: 'center'}}>{marea === undefined ? <Cazzuola /> : <Scritta f={marea} larghezza={250} />}</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: marea === undefined ? 84 : 112, bottom: 22, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: 'Bodoni', fontWeight: 700, color: C.nero, textAlign: 'center', whiteSpace: 'pre', letterSpacing: '-0.01em', wordSpacing: '0.1em'}}>{children}</div>
  </div>
);

type Riga = {p: [number, number]; corpo: number; corsivo?: boolean; prima?: string; dopo?: string; colore?: string};
/** Righe che si leggono con la voce. `tutte`: già stampate. */
const Righe: React.FC<{f: number; righe: Riga[]; tutte?: boolean}> = ({f, righe, tutte}) => (
  <>
    {righe.map(({p: [a, b], corpo, corsivo, prima = '', dopo = '', colore}) => (
      <div key={a} style={{fontSize: corpo, lineHeight: 1.1, fontStyle: corsivo ? 'italic' : 'normal', color: colore}}>
        {T.parole.slice(a, b + 1).map((p, i) => {
          const n = a + i, t = (i ? '' : prima) + p.t.replace(/'/g, '’').replace('passaparola', 'Passaparola') + (n === b ? dopo : '');
          return <span key={n} style={{opacity: tutte || f >= da(n) ? 1 : 0.17}}>{t}{n < b ? ' ' : ''}</span>;
        })}
      </div>
    ))}
  </>
);

/** Tratto di pennarello rosso che si disegna dal fotogramma `t`. */
const Tratto: React.FC<{f: number; t: number; d: string; spesso?: number}> = ({f, t, d, spesso = 15}) => (f < t ? null : (
  <path d={d} fill="none" stroke={C.rosso} strokeWidth={spesso} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - va(f, t, t + 7, 0, 1, esce)} />
));
const Pennarello: React.FC<{f: number; t: number; x: number; y: number; w: number; corpo: number; giro?: number; children: string}> = ({f, t, x, y, w, corpo, giro = -4, children}) => (f < t ? null : (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: 'center', whiteSpace: 'pre', fontFamily: 'Pennarello', fontSize: corpo, lineHeight: 1, color: C.rosso, transform: `rotate(${giro}deg) scale(${va(f, t, t + 7, 1.35, 1, esce)})`, opacity: va(f, t, t + 2, 0, 1)}}>{children}</div>
));

const Annuncio: React.FC = () => (
  <>
    <div style={{fontSize: 92, lineHeight: 1}}>È morto</div>
    <div style={{fontSize: 111, lineHeight: 1.12}}>il Passaparola</div>
    <div style={{fontSize: 38, lineHeight: 1.1, fontStyle: 'italic', marginTop: 14}}>Ne danno il triste annuncio le imprese</div>
  </>
);

/* 1. Il corteo, il baffo che piange, poi qualcuno bussa. */
const BUSSA = fino(14) + 5;
const COLPI = [BUSSA + 5, BUSSA + 13, BUSSA + 21];
const Corteo: React.FC = () => {
  const f = useCurrentFrame();
  const ci = da(4) - 3, e = da(8) - 3;
  const colpo = COLPI.filter((c) => f >= c).length;
  return (
    <AbsoluteFill>
      {f < ci ? <Ripresa file="corteo" f={f} t={0} z={va(f, 0, ci, 1.02, 1.1, lineare)} cx={0.5} cy={0.45} py={864} />
        : f < e ? <Foto file="piange" f={f} z={va(f, ci, e, 1.02, 1.1, lineare)} cx={0.55} cy={0.52} py={1130} />
          : f < BUSSA ? <Ripresa file="corteo" f={f} t={e} salta={66} z={va(f, e, BUSSA, 1.5, 1.58, lineare)} cx={0.47} cy={0.46} py={960} />
            : <Foto file="chiusa" f={f} z={[1.02, 1.2, 1.45, 1.75][colpo]} cx={0.5} cy={0.62} py={1190} scossa={COLPI.reduce((s, c) => s + botta(f, c, 14), 0)} />}
      <Pioggia f={f} />
      {COLPI.map((c, i) => <div key={c} style={{position: 'absolute', left: [180, 640, 380][i], top: [900, 780, 690][i], fontFamily: 'Pennarello', fontSize: 130, lineHeight: 1, color: C.bianco, textShadow: '0 6px 0 #0B0B0A', transform: `rotate(${[-9, 8, -4][i]}deg) scale(${va(f, c, c + 5, 0.4, 1, molla)})`, opacity: f < c ? 0 : 1}}>toc</div>)}
      <Manifesto giro={COLPI.reduce((s, c) => s + botta(f, c, 0.9), 0)}>
        {f < ci || f >= BUSSA ? <Annuncio /> : f < e ? <Righe f={f} righe={[{p: [4, 6], corpo: 100}, {p: [7, 7], corpo: 150}]} /> : <Righe f={f} righe={[{p: [8, 11], corpo: 100}, {p: [12, 14], corpo: 104}]} />}
      </Manifesto>
    </AbsoluteFill>
  );
};

/* 2. La bara si apre. */
const APRE = da(17) - 11; // la ripresa parte qui; il coperchio salta cinque fotogrammi dopo
const SALTO = APRE + 5;
const Viva: React.FC = () => {
  const f = useCurrentFrame();
  const no = da(19), bene = da(20);
  return (
    <AbsoluteFill>
      {f < APRE ? <Foto file="chiusa" f={f} z={va(f, 0, APRE, 1.75, 1.95, lineare)} cx={0.5} cy={0.62} py={1190} />
        : <Ripresa file="apre" f={f} t={APRE} salta={28} z={f < bene ? va(f, APRE, bene, 1.02, 1.16) : va(f, bene, bene + 60, 1.5, 1.66, lineare)} cx={f < bene ? 0.5 : 0.52} cy={f < bene ? 0.6 : 0.55} py={f < bene ? 1160 : 1060} scossa={botta(f, SALTO, 30)} />}
      <Pioggia f={f} />
      <Manifesto giro={botta(f, SALTO, 3)}>
        {f < SALTO ? <Righe f={f} righe={[{p: [15, 15], corpo: 118, corsivo: true}, {p: [16, 16], corpo: 118, corsivo: true}]} /> : (
          <>
            <div style={{fontSize: 92, lineHeight: 1}}>È morto</div>
            <div style={{fontSize: 111, lineHeight: 1.12}}>il Passaparola</div>
            <div style={{height: 56}} />
          </>
        )}
        {f >= SALTO && (
          <>
            <svg viewBox="0 0 880 310" width={880} height={310} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}><Tratto f={f} t={no} d="M396 74Q470 40 640 62M410 52Q520 84 636 34" /></svg>
            <Pennarello f={f} t={bene + 2} x={60} y={206} w={760} corpo={72}>Io sto benissimo!</Pennarello>
          </>
        )}
      </Manifesto>
    </AbsoluteFill>
  );
};

/* 3. Il passaparola al lavoro. */
const Lavoro: React.FC = () => {
  const f = useCurrentFrame();
  const chiama = da(29) - 3, carla = da(33) - 3;
  return (
    <AbsoluteFill>
      {f < chiama ? <Foto file="telefona" f={f} z={va(f, 0, chiama, 1.02, 1.1, lineare)} cx={0.5} cy={0.5} py={1040} />
        : f < carla ? <Foto file="telefona" f={f} z={va(f, chiama, carla, 1.32, 1.4, lineare)} cx={0.49} cy={0.56} py={1060} scossa={botta(f, chiama, 10)} />
          : <Foto file="viva" f={f} z={va(f, carla, carla + 40, 2.1, 2.25, lineare)} cx={0.24} cy={0.44} py={900} scossa={botta(f, carla, 10)} />}
      <Pioggia f={f} />
      <Manifesto>
        {f < chiama ? <Righe f={f} righe={[{p: [23, 24], corpo: 76, prima: '«'}, {p: [25, 28], corpo: 92}]} />
          : f < carla ? <Righe f={f} righe={[{p: [29, 30], corpo: 112, prima: '«'}, {p: [31, 32], corpo: 106, dopo: '»'}]} />
            : <Righe f={f} righe={[{p: [33, 34], corpo: 166, corsivo: true}]} />}
      </Manifesto>
    </AbsoluteFill>
  );
};

/* 4. Carla cerca, non trova, chiama un altro. */
const CERCA = 'La tua impresa';
const Schermo: React.FC<{w: number; f: number; scrive: number; niente: number}> = ({w, f, scrive, niente}) => {
  // Lo schermo del telefono dentro la foto, che è larga 1152.
  const k = w / 1152, u = (160 * k) / 390;
  const n = Math.round(va(f, scrive, scrive + 20, 0, CERCA.length, lineare));
  return (
    <div style={{position: 'absolute', left: 407 * k, top: 1006 * k, width: 390, height: 846, transform: `scale(${u})`, transformOrigin: '0 0', borderRadius: 46, overflow: 'hidden', fontFamily: 'Archivo', letterSpacing: '-0.02em', color: C.nero, opacity: va(w, 1500, 2100, 0, 1, lineare)}}>
      <div style={{position: 'absolute', left: 22, right: 22, top: 74, height: 84, borderRadius: 42, background: '#DCE0E4', display: 'flex', alignItems: 'center', paddingLeft: 24, gap: 12, whiteSpace: 'pre', fontSize: 38, fontWeight: 700}}>
        <svg viewBox="0 0 40 40" width={34} height={34}><circle cx={16} cy={16} r={11} fill="none" stroke="#6B7075" strokeWidth={6} /><path d="M25 25L36 36" stroke="#6B7075" strokeWidth={6} strokeLinecap="round" /></svg>
        {CERCA.slice(0, n)}{n < CERCA.length && f % 12 < 7 ? '|' : ''}
      </div>
      {f < niente ? [0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 26, right: 26 + i * 40, top: 210 + i * 78, height: 46, borderRadius: 14, background: '#ECEEF0', opacity: n < CERCA.length ? 0 : 0.5 + 0.5 * Math.sin(f / 3 - i)}} />) : (
        <div style={{position: 'absolute', left: 0, right: 0, top: 196, textAlign: 'center', fontSize: 66, fontWeight: 850, lineHeight: 1.04, transform: `scale(${va(f, niente, niente + 7, 0.6, 1, molla)})`}}>
          <svg viewBox="0 0 100 100" width={124} height={124} style={{display: 'block', margin: '0 auto 14px'}}><circle cx={50} cy={50} r={44} fill={C.rosso} /><path d="M33 33L67 67M67 33L33 67" stroke={C.bianco} strokeWidth={13} strokeLinecap="round" /></svg>
          Nessun<br />risultato
        </div>
      )}
    </div>
  );
};
const Carla: React.FC = () => {
  const f = useCurrentFrame();
  const niente = da(39) - 1, altro = da(41) - 3;
  const q = va(f, da(37) - 4, da(37) + 14, 0, 1);
  return (
    <AbsoluteFill>
      {f < altro ? <Foto file="cercato" f={f} z={1.06 + q * 2.1 + va(f, niente, altro, 0, 0.12, lineare)} cx={0.5 - q * 0.077} cy={0.44 + q * 0.136} py={960 + q * 212} scossa={botta(f, niente, 12)} sopra={(w) => <Schermo w={w} f={f} scrive={da(37) + 6} niente={niente} />} />
        : <Foto file="altro" f={f} z={va(f, altro, altro + 60, 1.04, 1.16, lineare)} cx={0.55} cy={0.5} py={1010} />}
      {/* Col telefono in primo piano, il viso sopra il manifesto resta in ombra. */}
      {f < altro && <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 760, background: 'linear-gradient(#17100A, #17100AF2 38%, #17100A00)', opacity: q}} />}
      <Manifesto>
        {f < niente ? <Righe f={f} righe={[{p: [35, 37], corpo: 100}, {p: [38, 38], corpo: 150}]} />
          : f < altro ? <Righe f={f} righe={[{p: [39, 40], corpo: 156}]} />
            : <Righe f={f} righe={[{p: [41, 43], corpo: 100}, {p: [44, 45], corpo: 150}]} />}
      </Manifesto>
    </AbsoluteFill>
  );
};

/* 5. Il punto: il consiglio arriva, poi muore lì. */
const MUORE = da(62) - 2;
const Punto: React.FC = () => {
  const f = useCurrentFrame();
  const il = da(47) - 3, ma = da(51) - 3, se = da(57) - 3;
  const buio = va(f, MUORE, MUORE + 5, 0, 1);
  return (
    <AbsoluteFill>
      {f < ma ? <Ripresa file="apre" f={f} t={0} salta={80} z={f < il ? 1.5 : va(f, il, ma, 1.02, 1.1, lineare)} cx={f < il ? 0.52 : 0.5} cy={f < il ? 0.55 : 0.6} py={f < il ? 1060 : 1160} />
        : f < se ? <Foto file="telefona" f={f} z={va(f, ma, se, 1.06, 1.6)} cx={0.5} cy={0.5} py={920} />
          : <Ripresa file="chiude" f={f} t={se} vel={46 / (MUORE - se)} z={f < MUORE ? va(f, se, MUORE, 1.3, 1.5) : va(f, MUORE, MUORE + 40, 1.62, 1.7, lineare)} cx={0.5} cy={0.62} py={1130} scossa={botta(f, MUORE, 26)} />}
      <Pioggia f={f} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 62%, #0B0B0A66, #0B0B0AD9 70%)', opacity: buio}} />
      <Manifesto giro={botta(f, MUORE, 1.4)}>
        {f < il ? <Righe f={f} righe={[{p: [46, 46], corpo: 190}]} />
          : f < ma ? (
            <>
              <Righe f={f} righe={[{p: [47, 48], corpo: 112}, {p: [49, 50], corpo: 150}]} />
              <svg viewBox="0 0 880 310" width={880} height={310} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}><Tratto f={f} t={da(50) + 4} d="M352 266Q470 246 612 262Q520 262 420 282" spesso={12} /></svg>
            </>
          ) : f < se ? <Righe f={f} righe={[{p: [51, 54], corpo: 70}, {p: [55, 56], corpo: 138}]} />
            : f < MUORE ? <Righe f={f} righe={[{p: [57, 59], corpo: 100}, {p: [60, 61], corpo: 140}]} />
              : <Righe f={f} righe={[{p: [62, 63], corpo: 172}]} />}
      </Manifesto>
    </AbsoluteFill>
  );
};

/* 6. Dalla bara esce il sito, e lei può riposare. */
const SITO = da(66) - 3, PACE = da(74) - 2, CHIUDE = fino(80) + 9;
const Pace: React.FC = () => {
  const f = useCurrentFrame();
  const bozza = da(65), gratis = da(73);
  const n = Math.round(va(f, bozza - 2, bozza + 10, 0, 5, lineare));
  const sale = va(f, SITO + 4, SITO + 26, 0, 1, esce);
  const scritta = <div style={{fontSize: 184, lineHeight: 0.98, color: '#E8641B', letterSpacing: '0.01em', height: 184}}>{'BOZZA'.slice(0, n)}{n < 5 && f % 12 < 7 ? '|' : ''}</div>;
  return (
    <AbsoluteFill>
      {f < SITO ? <Foto file="chiusa" f={f} z={va(f, 0, SITO, 1.62, 1.5)} cx={0.5} cy={0.62} py={1130} />
        : f < PACE ? <Ripresa file="apre" f={f} t={SITO} salta={29} z={va(f, SITO, PACE, 1.5, 1.7)} cx={0.5} cy={0.62} py={1190} scossa={botta(f, SITO + 4, 22)} />
          : f < CHIUDE ? <Foto file="riposa" f={f} z={va(f, PACE, CHIUDE, 1.86, 1.62)} cx={0.5} cy={0.3} py={955} />
            : <Foto file="chiusa" f={f} z={va(f, CHIUDE, CHIUDE + 60, 1.95, 1.85, lineare)} cx={0.5} cy={0.62} py={1130} scossa={botta(f, CHIUDE, 26)} />}
      {f >= SITO && f < PACE && (
        <>
          <AbsoluteFill style={{background: '#FFD9A0', opacity: va(f, SITO + 4, SITO + 14, 0, 0.42), mixBlendMode: 'soft-light'}} />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', opacity: sale * 0.62}}><g transform={`rotate(${f * 0.5} 540 1180)`}>{Array.from({length: 12}, (_, i) => <path key={i} d="M540 1180L430 -900H650Z" fill="#FFE9C4" transform={`rotate(${i * 30} 540 1180)`} />)}</g></svg>
          <Telefono ombra="#00000066" posa={{x: 540, y: 1220 - sale * 540, k: 0.18 + sale * 1.32, rx: 2, ry: Math.sin(f / 20) * 7 + (1 - sale) * 60, rz: Math.sin(f / 28)}} sopra={<Tocco f={f} da={gratis + 4} x={128} y={566} />}>
            <Pagina file="tuo.jpg" barra="#F8F4EC" />
          </Telefono>
        </>
      )}
      {(f < SITO || f >= PACE) && <Pioggia f={f} />}
      {(f < SITO || f >= CHIUDE) && <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 62%, #0B0B0A66, #0B0B0AD9 70%)', opacity: f < SITO ? va(f, 0, SITO, 1, 0.35) : 0.75}} />}
      <Manifesto alto={f < SITO ? 470 : f < PACE ? 440 : f < CHIUDE ? 440 : 520} marea={f < PACE ? f + 20 : 40} giro={botta(f, SITO + 4, 2) + botta(f, CHIUDE, 1.6)}>
        {f < SITO ? <><Righe f={f} righe={[{p: [64, 64], corpo: 92}]} />{scritta}</>
          : f < PACE ? (
            <>
              <Righe f={f} righe={[{p: [66, 68], corpo: 84}, {p: [69, 72], corpo: 84}]} />
              <div style={{height: 92}} />
              <Pennarello f={f} t={gratis - 1} x={180} y={196} w={520} corpo={104}>Gratis!</Pennarello>
            </>
          ) : f < CHIUDE ? <Righe f={f} righe={[{p: [74, 76], corpo: 100}, {p: [77, 80], corpo: 84, corsivo: true}]} />
            : <><div style={{fontSize: 92, lineHeight: 1.1}}>Commenta</div>{scritta}<div style={{fontSize: 40, lineHeight: 1.1, fontStyle: 'italic', marginTop: 12}}>Il tuo sito te lo mostro gratis.</div></>}
      </Manifesto>
    </AbsoluteFill>
  );
};

export const funerale: DefVideo = {
  id: '24-funerale',
  voce,
  coda: CODA,
  netto: true,
  fotoCopertina: 30,
  scene: [
    {C: Corteo, zitti: () => 0, suoni: () => [{da: 0, nome: 'rintocco', volume: 0.42}, {da: 0, nome: 'pioggia', volume: 0.07}, {da: da(8) - 8, nome: 'rintocco', volume: 0.22}, {da: 118, nome: 'pioggia', volume: 0.07}, ...COLPI.map((c) => ({da: c - 1, nome: 'toc' as const, volume: 0.8}))]},
    {C: Viva, suoni: () => [{da: SALTO - 2, nome: 'onda', volume: 0.4}, {da: SALTO, nome: 'tonfo', volume: 0.5}, {da: da(19), nome: 'tasto', volume: 0.3}, {da: da(20) + 2, nome: 'pop', volume: 0.3}]},
    {C: Lavoro, suoni: () => [{da: da(29) - 3, nome: 'pop', volume: 0.3}, {da: da(33) - 3, nome: 'pop', volume: 0.25}]},
    {C: Carla, suoni: () => [...[0, 3, 6, 9, 12, 15, 18].map((n) => ({da: da(37) + 6 + n, nome: 'tasto' as const, volume: 0.24})), {da: da(39) - 1, nome: 'colpo', volume: 0.26}, {da: da(41) - 4, nome: 'ding', volume: 0.2}]},
    {C: Punto, suoni: () => [{da: da(51) - 5, nome: 'onda', volume: 0.2}, {da: da(57) - 4, nome: 'giu', volume: 0.12}, {da: MUORE, nome: 'tonfo', volume: 0.6}, {da: MUORE, nome: 'rintocco', volume: 0.32}]},
    {C: Pace, suoni: () => [...[0, 3, 6, 9, 12].map((n) => ({da: da(65) - 2 + n, nome: 'tasto' as const, volume: 0.28})), {da: SITO + 2, nome: 'onda', volume: 0.4}, {da: SITO + 5, nome: 'ding', volume: 0.24}, {da: da(73) - 1, nome: 'pop', volume: 0.35}, {da: CHIUDE, nome: 'tonfo', volume: 0.6}, {da: CHIUDE + 3, nome: 'rintocco', volume: 0.3}]},
  ],
};
