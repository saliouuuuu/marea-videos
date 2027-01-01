import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import type {DefVideo} from '../../Video';
import {Scritta} from '../../componenti/Logo';
import {Pagina, Posa, TEL, Telefono, Tocco} from '../../componenti/Telefono';
import {useScena} from '../../tempi';
import {C, FONT, H, W, entra, esce, molla, va} from '../../tema';
import voce from './voce.json';

const testo: React.CSSProperties = {fontFamily: FONT, letterSpacing: '-0.02em', lineHeight: 1};
const retta = (n: number) => n;
const PANNA = '#F8F4EC';
const PETROLIO = '#1D5566';
const VERDE = '#1E9E5A';
const BASE: Posa = {x: 540, y: 606, k: 1.41};
const viva = (f: number, p: Partial<Posa> = {}): Posa => ({...BASE, rx: 2, ry: Math.sin(f / 26) * 4, rz: Math.sin(f / 33) * 0.6, ...p});

/** Lo sfondo è il cronometro: `q` da 0 a 1 è il tempo passato. `vinto`: il giallo si allarga dal telefono. */
const Quadrante: React.FC<{q?: number; vinto?: number}> = ({q = 0, vinto = 0}) => (
  <AbsoluteFill style={{background: `conic-gradient(from 0deg at 540px 1010px, ${q > 0.667 ? '#F7CBB8' : '#A9C09B'} ${q * 360}deg, #D6E1CB ${q * 360}deg)`}}>
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
      {Array.from({length: 12}, (_, i) => <path key={i} d="M540 160V250" stroke="#FFFFFF" strokeWidth={i % 3 ? 10 : 18} strokeLinecap="round" opacity={0.75} transform={`rotate(${i * 30} 540 1010)`} />)}
      {vinto > 0 && <circle cx={540} cy={1010} r={vinto * 1250} fill="#FBE4AE" />}
      {vinto > 0 && [0.62, 0.36].map((r, i) => <circle key={i} cx={540} cy={1010} r={vinto * 1250 * r} fill={i ? '#FFF3D2' : '#FDECC2'} />)}
    </svg>
  </AbsoluteFill>
);

/** Il conto alla rovescia in alto a destra. `via`: il fotogramma in cui parte. */
const Conto: React.FC<{f: number; via: number; fermo?: number; k?: number}> = ({f, via, fermo = 9999, k = 1}) => {
  const t = Math.min(f, fermo) - via, n = Math.max(0, 3 - Math.max(0, Math.floor(t / 30)));
  const colpo = t >= 0 && f < fermo ? va(t % 30, 0, 9, 1.22, 1, esce) : 1;
  const fatto = va(f, fermo + 3, fermo + 12, 0, 1, molla);
  return (
    <div style={{position: 'absolute', left: 742, top: 566, width: 190, height: 190, transform: `scale(${k * colpo})`}}>
      <svg viewBox="0 0 190 190" width={190} height={190} style={{position: 'absolute', filter: 'drop-shadow(0 14px 18px #22303555)'}}>
        <circle cx={95} cy={95} r={90} fill={C.nero} />
        <circle cx={95} cy={95} r={76} fill="none" stroke={n < 2 ? C.rosso : C.arancio} strokeWidth={14} strokeDasharray={478} strokeDashoffset={478 * Math.min(1, Math.max(0, t / 90))} transform="rotate(-90 95 95)" />
      </svg>
      {fatto < 0.3 && <div style={{...testo, position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: 118, fontWeight: 900, color: C.crema}}>{n}</div>}
      {f > fermo && <svg viewBox="0 0 190 190" width={190} height={190} style={{position: 'absolute', left: 0, top: 0, transform: `scale(${fatto})`}}><circle cx={95} cy={95} r={92} fill={VERDE} /><path d="M54 98L84 128L138 66" fill="none" stroke={C.bianco} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" /></svg>}
    </div>
  );
};

/** Evidenziatore sulle righe della pagina, in coordinate della pagina. */
const Riga: React.FC<{y: number; w: number; q: number}> = ({y, w, q}) => (
  <svg width={430} height={900} style={{position: 'absolute', left: 0, top: TEL.barra, mixBlendMode: 'multiply'}}><path d={`M26 ${y}h${w}`} stroke={C.arancio} strokeWidth={60} opacity={0.8} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - q} /></svg>
);

const Domanda: React.FC = () => {
  const f = useCurrentFrame();
  const {durata} = useScena();
  const via = durata - 84;
  // A ogni secondo l'occhio cerca in un punto diverso: titolo, poi pulsante e foto.
  const uno = va(f, via + 30, via + 38, 0, 1, esce), due = va(f, via + 60, via + 68, 0, 1, esce);
  const z = 1 + uno * 0.72 - due * 0.12;
  return (
    <AbsoluteFill>
      <Quadrante q={va(f, via, via + 90, 0, 1, retta)} />
      <Telefono posa={viva(f, {k: 1.41 * va(f, 0, durata, 1, 1.035, retta), ry: Math.sin(f / 26) * 4 - uno * 7 + due * 13})}>
        <Pagina file="bello-mani.jpg" barra={PANNA} zoom={z} cx={215 - uno * 82 + due * 6} cy={uno * 62 + due * 190} />
      </Telefono>
      <Conto f={f} via={via} />
      {/* Mentre la voce tace la domanda resta scritta. */}
      {f >= via && <div style={{...testo, position: 'absolute', left: 140, width: 800, top: 400, textAlign: 'center', fontSize: 104, fontWeight: 900, transform: `scale(${va(f, via, via + 8, 0.8, 1, molla)})`}}>Che lavoro fa?</div>}
    </AbsoluteFill>
  );
};

/** Il telefono di chi ha chiuso la pagina: icone e basta. */
const Casa: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(160deg, #7FA7A6, #C9D8BE 55%, #F2C9A1)'}}>
    {['#F8F5EF', '#FF8A3D', '#263029', '#4F8FA8', '#E5402F', '#F8F5EF', '#F2C14E', '#9EA893', '#263029', '#FF8A3D', '#F8F5EF', '#4F8FA8'].map((c, i) => <div key={i} style={{position: 'absolute', left: 40 + (i % 4) * 94, top: 110 + Math.floor(i / 4) * 104, width: 68, height: 68, borderRadius: 19, background: c, opacity: 0.92}} />)}
  </div>
);

const Boh: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const boh = quando(/^boh/i, 0.2), e = quando(/^e$/i, 0.75, true), chiuso = quando(/^chiuso/i, 0.84);
  const s = va(f, 6, 18, 20, 0);
  const presa = va(f, e - 8, chiuso, 0, 1), via = va(f, chiuso, chiuso + 8, 0, 1, entra);
  const segni = [[215, 760, 230, -14], [880, 900, 300, 12], [190, 1130, 330, 9], [905, 1290, 210, -10], [300, 1500, 260, -16], [820, 1610, 340, 14]];
  return (
    <AbsoluteFill>
      <Quadrante q={1} />
      <Telefono posa={viva(f + 176, {x: 540 + (f > 6 ? Math.sin(f * 2.7) * s : 0), k: 1.46})}>
        <Casa />
        <div style={{position: 'absolute', inset: 0, borderRadius: 58 * Math.min(1, presa * 4), overflow: 'hidden', transformOrigin: '50% 60%', transform: `translateY(${-presa * 60 - via * 1050}px) scale(${1 - presa * 0.3})`, boxShadow: presa > 0 ? '0 30px 60px #0007' : undefined}}>
          <Pagina file="bello-mani.jpg" barra={PANNA} zoom={va(f, 6, 16, 1.6, 1, esce)} cx={va(f, 6, 16, 139, 215, esce)} cy={va(f, 6, 16, 240, 0, esce)} />
        </div>
        <Tocco f={f} da={e} x={215} y={va(f, e - 4, chiuso + 6, 850, 330)} />
      </Telefono>
      {segni.map(([x, y, g, r], i) => {
        const da = boh - 2 + i * 3, q = va(f, da, da + 8, 0, 1, molla) * va(f, e - 8 + i, e + i, 1, 0);
        return q > 0.01 && <div key={i} style={{...testo, position: 'absolute', left: x - 150, top: y - g / 2, width: 300, textAlign: 'center', fontSize: g, fontWeight: 900, color: i % 2 ? C.arancio : C.nero, transform: `rotate(${r + Math.sin(f / 6 + i) * 6}deg) scale(${q})`}} aria-hidden><svg width={g * 0.72} height={g} viewBox="0 0 72 100"><path d="M14 32C14 8 60 8 60 34C60 52 37 50 37 70" fill="none" stroke={i % 2 ? C.arancio : C.nero} strokeWidth={17} strokeLinecap="round" /><circle cx={37} cy={91} r={9.5} fill={i % 2 ? C.arancio : C.nero} /></svg></div>;
      })}
      {f < boh + 4 && <Conto f={f} via={-84} k={va(f, boh - 4, boh + 4, 1, 0)} />}
    </AbsoluteFill>
  );
};

const RULLO = ['bello-mani.jpg', 'bello-idraulico.jpg', 'bello-dentista.jpg', 'bello-pizzeria.jpg'];
const Bello: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const bello = quando(/^bello/i, 0.1), pas = quando(/^passione/i, 0.24), qua = quando(/^qualit/i, 0.36);
  const cambi = [quando(/^idraulico/i, 0.56), quando(/^dentista/i, 0.7), quando(/^pizzeria/i, 0.84)].map((n) => n - 2);
  // Le parole restano ferme, la foto gira come in una slot: vanno bene per tutti, quindi per nessuno.
  const giro = cambi.reduce((s, da) => s + va(f, da - 5, da + 5, 0, 1, molla), 0);
  const ora = cambi.filter((da) => f >= da).length;
  const calcio = cambi.reduce((s, da, i) => s + va(f, da - 3, da + 1, 0, 1) * va(f, da + 1, da + 14, 1, 0) * (i % 2 ? -1 : 1), 0);
  return (
    <AbsoluteFill>
      <Quadrante />
      <Telefono posa={viva(f, {y: BASE.y + va(f, 0, 13, 900, 0, esce), k: 1.41 + Math.abs(calcio) * 0.05, ry: va(f, 0, 16, -40, 0, esce) + Math.sin(f / 26) * 4 + calcio * 11})}>
        <Pagina file={RULLO[ora]} barra={PANNA} />
        <div style={{position: 'absolute', left: 0, top: TEL.barra + 414, width: 430, height: 440, overflow: 'hidden', background: PANNA}}>
          {RULLO.map((file, i) => Math.abs(i - giro) < 1.2 && <div key={file} style={{position: 'absolute', left: 0, top: (i - giro) * 440, width: 430, height: 441, overflow: 'hidden'}}><Img src={staticFile(`siti/${file}`)} style={{position: 'absolute', left: 0, top: -414, width: 430}} /></div>)}
        </div>
        <Riga y={138} w={222} q={va(f, pas - 2, pas + 7, 0, 1)} />
        <Riga y={208} w={212} q={va(f, qua - 2, qua + 7, 0, 1)} />
      </Telefono>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        {[[170, 690, 70], [905, 760, 96], [150, 1120, 84], [930, 1230, 64], [190, 1480, 92], [900, 1590, 78]].map(([x, y, r], i) => {
          const q = va(f, bello - 2 + i * 2, bello + 7 + i * 2, 0, 1, molla) * va(f, pas + 4 + i * 2, pas + 14 + i * 2, 1, 0);
          return <path key={i} transform={`translate(${x} ${y}) rotate(${f * 1.5 + i * 20}) scale(${(q * r) / 100})`} d="M0 -100C10 -28 28 -10 100 0C28 10 10 28 0 100C-10 28 -28 10 -100 0C-28 -10 -10 -28 0 -100Z" fill={i % 2 ? C.arancio : C.bianco} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

const Riprova: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const ri = quando(/^riproviamo/i, 0.12), tre = quando(/^tre$/i, 0.36), via = quando(/^secondi/i, 0.4) + 15;
  const esci = va(f, ri - 8, ri + 5, 0, 1, entra), arriva = va(f, ri + 2, ri + 16, 1, 0, esce), alza = va(f, via - 3, via + 7, 0, 1, esce);
  return (
    <AbsoluteFill>
      <Quadrante q={va(f, via, via + 90, 0, 1, retta)} />
      {esci < 1 && <Telefono posa={viva(f + 185, {x: 540 - esci * 1000, rz: esci * -16})}><Pagina file="bello-pizzeria.jpg" barra={PANNA} /><Riga y={138} w={222} q={1} /><Riga y={208} w={212} q={1} /></Telefono>}
      {arriva < 1 && (
        <Telefono posa={viva(f, {x: 540 + arriva * 1000, rz: arriva * 16, k: 1.41 + va(f, via - 2, via + 4, 0, 0.05) * va(f, via + 4, via + 18, 1, 0)})}>
          <Pagina file="chiaro.jpg" barra={PANNA} />
          <div style={{...testo, position: 'absolute', left: 0, top: 0, width: 430, height: 900, background: PETROLIO, transform: `translateY(${-alza * 900}px)`}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 236, textAlign: 'center', fontSize: 80, fontWeight: 900, color: C.crema, transform: `scale(${va(f, ri + 11, ri + 19, 0.3, 1, molla) * va(f, tre - 3, tre + 5, 1, 1.12, molla)})`}}>{f >= ri + 11 && 'Pronto?'}</div>
          </div>
        </Telefono>
      )}
      <Conto f={f} via={via} k={va(f, tre - 3, tre + 7, 0, 1, molla)} />
    </AbsoluteFill>
  );
};

const Chiaro: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const torino = quando(/^torino/i, 0.4), qui = quando(/^qui/i, 0.75);
  const pugno = va(f, 4, 8, 0, 1) * va(f, 8, 22, 1, 0);
  const batti = f >= qui ? Math.sin((f - qui) * 1.9) * va(f, qui, qui + 16, 2.2, 0) : 0;
  return (
    <AbsoluteFill>
      <Quadrante q={0.47} vinto={va(f, 4, 22, 0, 1, esce)} />
      <Telefono ombra="#8A5A2044" posa={viva(f + 98, {k: 1.41 + pugno * 0.06, rz: batti})}>
        <Pagina file="chiaro.jpg" barra={PANNA} />
        <Riga y={138} w={222} q={va(f, 5, 13, 0, 1)} />
        <Riga y={208} w={214} q={va(f, torino - 5, torino + 4, 0, 1)} />
        {f >= qui - 10 && <div style={{position: 'absolute', left: 24, top: TEL.barra + 342, width: 237, height: 70, borderRadius: 35, boxSizing: 'border-box', border: `6px solid ${C.arancio}`, transform: `scale(${va(f, qui - 10, qui, 1.6, 1.06, molla)})`, opacity: va(f, qui - 10, qui - 5, 0, 1)}} />}
        <Tocco f={f} da={qui + 2} x={180} y={TEL.barra + 380} />
      </Telefono>
      <Conto f={f} via={-44} fermo={5} />
    </AbsoluteFill>
  );
};

/** Le tre cose che contano si staccano dalla pagina. Misure in coordinate della pagina. */
const PEZZI = [
  {x: 14, y: 97, w: 240, h: 70, dx: 58, dy: -30, rz: -3},
  {x: 14, y: 169, w: 240, h: 70, dx: 118, dy: 26, rz: 2.5},
  {x: 24, y: 342, w: 237, h: 70, dx: 62, dy: -24, rz: -2},
];
const TreCose: React.FC = () => {
  const f = useCurrentFrame();
  const {quando, durata} = useScena();
  const quali = [quando(/^cosa/i, 0.46), quando(/^dove/i, 0.66), quando(/^come/i, 0.82)];
  const gira = va(f, 2, 24, 0, 1);
  return (
    <AbsoluteFill>
      <Quadrante vinto={1} />
      <Telefono ombra="#8A5A2044" posa={viva(f + 175, {ry: Math.sin((f + 175) / 26) * 4 * (1 - gira) - gira * (17 + Math.sin(f / 20) * 3), rx: 2 + gira * 5, k: 1.41 * va(f, 0, durata, 1, 1.03, retta)})} sopra={PEZZI.map(({x, y, w, h, dx, dy, rz}, i) => {
        const q = va(f, quali[i] - 3, quali[i] + 9, 0, 1, molla);
        const tondo = i === 2 ? 35 : 20;
        return (
          <React.Fragment key={i}>
            {q > 0.02 && <div style={{position: 'absolute', left: TEL.bordo + x, top: TEL.bordo + TEL.barra + y, width: w, height: h, boxSizing: 'border-box', borderRadius: tondo, background: PANNA, border: `4px dashed ${PETROLIO}66`, transform: 'translateZ(1px)'}} />}
            {q > 0.02 && (
              <div style={{position: 'absolute', left: TEL.bordo + x, top: TEL.bordo + TEL.barra + y, width: w, height: h, transformOrigin: '0 50%', transform: `translateZ(${2 + q * 110 + i * 3}px) translate(${q * dx}px, ${q * dy}px) rotateZ(${q * rz}deg) scale(${1 + q * 0.18})`}}>
                <div style={{position: 'absolute', inset: 0, borderRadius: tondo, overflow: 'hidden', background: C.bianco, boxShadow: `0 ${q * 22}px ${q * 32}px #3B270F66`}}><Img src={staticFile('siti/chiaro.jpg')} style={{position: 'absolute', left: -x, top: -y, width: 430, maxWidth: 'none'}} /></div>
                <div style={{...testo, position: 'absolute', left: -54, top: h / 2 - 30, width: 60, height: 60, borderRadius: 30, background: C.arancio, color: C.nero, display: 'grid', placeItems: 'center', fontSize: 42, fontWeight: 900, boxShadow: '0 8px 16px #3B270F55', transform: `scale(${q})`}}>{i + 1}</div>
              </div>
            )}
          </React.Fragment>
        );
      })}>
        <Pagina file="chiaro.jpg" barra={PANNA} />
      </Telefono>
    </AbsoluteFill>
  );
};

const TUOI = ['tuo-idraulico.jpg', 'tuo-dentista.jpg', 'tuo-pizzeria.jpg'];
const IlTuo: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const comm = quando(/^commenta/i, 0.3), bozza = quando(/^bozza/i, 0.44), mostro = quando(/^mostro/i, 0.58);
  const giu = va(f, comm - 8, comm + 8, 0, 1), scopri = va(f, bozza + 12, bozza + 24, 0, 1);
  const n = Math.max(0, Math.min(5, Math.floor((f - bozza) / 3) + 1));
  const inviato = va(f, bozza + 17, bozza + 25, 0, 1, molla);
  // Dopo l'invito, un mestiere al secondo: il sito cambia, la chiarezza resta.
  const turno = Math.max(0, f - mostro - 4) / 24, i = Math.floor(turno), passa = va((turno - i) * 24, 17, 24, 0, 1);
  return (
    <AbsoluteFill>
      <Quadrante vinto={1} />
      <Telefono ombra="#8A5A2044" posa={viva(f, {y: BASE.y + va(f, 0, 14, 1000, 0, esce) + giu * 226, k: 1.41 - giu * 0.1, ry: va(f, 0, 16, 30, 0, esce) + Math.sin(f / 24) * 5})}>
        {scopri < 1 && <div style={{...testo, position: 'absolute', inset: 0, background: PANNA, color: C.nero}}>
          {['Cosa fai', 'Dove', 'Come chiamarti'].map((r, j) => {
            const da = 8 + j * 6;
            return (
              <div key={r} style={{position: 'absolute', left: 22, top: 92 - giu * 36 + j * (126 - giu * 44), width: 386, height: 110 - giu * 36, borderRadius: 28, background: C.bianco, boxShadow: '0 8px 22px #3B270F1F', display: 'flex', alignItems: 'center', gap: 16, paddingLeft: 18, boxSizing: 'border-box', fontSize: 34, whiteSpace: 'nowrap', fontWeight: 850, transform: `translateX(${va(f, da, da + 10, 430, 0, molla)}px)`}}>
                <div style={{width: 58 - giu * 4, height: 58 - giu * 4, flex: 'none', borderRadius: 17, border: `6px solid ${C.arancio}`, boxSizing: 'border-box', display: 'grid', placeItems: 'center', fontSize: 38, fontWeight: 900, color: C.nero, transform: `rotate(${Math.sin(f / 5 + j) * 7}deg)`}}>?</div>
                {r}
              </div>
            );
          })}
          <svg width={430} height={400} viewBox="0 0 430 400" style={{position: 'absolute', left: 0, top: 480 - giu * 160}}><g transform={`translate(215 200) rotate(${Math.sin(f / 9) * 5}) scale(${va(f, 20, 32, 0, 3.4, molla)}) translate(-37 -52)`}><path d="M14 32C14 8 60 8 60 34C60 52 37 50 37 70" fill="none" stroke={C.salviaChiara} strokeWidth={17} strokeLinecap="round" /><circle cx={37} cy={91} r={9.5} fill={C.salviaChiara} /></g></svg>
        </div>}
        <div style={{position: 'absolute', left: 0, top: 0, width: 430, height: 900 * scopri, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 430, height: 900}}>
            {[0, 1].map((d) => <div key={d} style={{position: 'absolute', left: 0, top: 0, width: 430, height: 900, transform: `translateX(${(d - passa) * 430}px)`}}><Pagina file={TUOI[(i + d) % 3]} barra={PANNA} /></div>)}
          </div>
        </div>
        {scopri > 0 && scopri < 1 && <div style={{position: 'absolute', left: 0, right: 0, top: 900 * scopri - 9, height: 18, background: C.arancio}} />}
      </Telefono>
      {f >= comm - 6 && (
        <div style={{...testo, position: 'absolute', left: 140, top: 540, width: 800, height: 158, borderRadius: 79, background: C.bianco, boxShadow: `0 22px 44px #3B270F33, 0 0 0 ${inviato * 9}px ${C.arancio}`, transform: `scale(${va(f, comm - 6, comm + 6, 0, 1, molla) * (f > mostro ? 1 + Math.max(0, Math.sin((f - mostro) / 4.5)) * 0.025 : 1)})`}}>
          <svg width={118} height={118} viewBox="0 0 118 118" style={{position: 'absolute', left: 20, top: 20}}><circle cx={59} cy={59} r={59} fill={C.salviaChiara} /><circle cx={59} cy={47} r={21} fill={C.bosco} /><path d="M20 103C24 76 94 76 98 103A59 59 0 0 1 20 103Z" fill={C.bosco} /></svg>
          <div style={{position: 'absolute', left: 166, top: 0, height: 158, display: 'flex', alignItems: 'center', fontSize: n ? 108 : 58, fontWeight: n ? 900 : 600, color: n ? C.nero : '#5F645C', whiteSpace: 'pre'}}>{n ? 'BOZZA'.slice(0, n) : 'Commenta…'}{f % 16 < 9 && n < 5 && <i style={{display: 'block', width: 7, height: 92, marginLeft: 8, background: C.arancio}} />}</div>
          <div style={{position: 'absolute', right: 20, top: 20, width: 118, height: 118, borderRadius: 59, background: inviato > 0.4 ? VERDE : C.arancio, display: 'grid', placeItems: 'center', transform: `scale(${f >= bozza + 15 && f < bozza + 19 ? 0.8 : 1})`}}>
            <svg width={64} height={64} viewBox="0 0 64 64" fill="none" stroke={inviato > 0.4 ? C.bianco : C.nero} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round">{inviato > 0.4 ? <path d="M12 34L27 48L52 18" /> : <path d="M32 54V12M14 29L32 11L50 29" />}</svg>
          </div>
        </div>
      )}
      {f >= bozza + 14 && <div style={{position: 'absolute', left: 398, top: 726, padding: '14px 22px', borderRadius: 26, background: C.crema, boxShadow: '0 10px 24px #1B110922', opacity: va(f, bozza + 14, bozza + 20, 0, 1), transform: `translateY(${va(f, bozza + 14, bozza + 24, 30, 0, molla)}px)`}}><Scritta f={f - bozza - 14} larghezza={240} /></div>}
    </AbsoluteFill>
  );
};

export const treSecondi: DefVideo = {
  id: '22-tre-secondi',
  voce,
  netto: true,
  attesa: 4,
  coda: 40,
  titolo: 'Che lavoro fa? Hai 3 secondi',
  fotoCopertina: 2,
  scene: [
    {C: Domanda, suoni: (_, d) => [...[0, 1, 2].map((i) => ({da: d - 84 + i * 30, nome: 'tasto' as const, volume: 0.45})), ...[0, 1, 2].map((i) => ({da: d - 69 + i * 30, nome: 'tasto' as const, volume: 0.18}))]},
    {C: Boh, suoni: (q) => [{da: 6, nome: 'colpo', volume: 0.3}, ...[0, 2, 4].map((i) => ({da: q(/^boh/i, 0.2) + i * 3, nome: 'pop' as const, volume: 0.2})), {da: q(/^chiuso/i, 0.84) - 2, nome: 'onda', volume: 0.35}]},
    {C: Bello, suoni: (q) => [{da: 0, nome: 'onda', volume: 0.22}, {da: q(/^bello/i, 0.1) + 2, nome: 'ding', volume: 0.16}, ...[/^idraulico/i, /^dentista/i, /^pizzeria/i].map((r, i) => ({da: q(r, 0.56 + i * 0.14) - 3, nome: 'pop' as const, volume: 0.32}))]},
    {C: Riprova, suoni: (q) => { const v = q(/^secondi/i, 0.4) + 15; return [{da: q(/^riproviamo/i, 0.12) - 4, nome: 'onda', volume: 0.3}, {da: v, nome: 'tasto', volume: 0.45}, {da: v + 15, nome: 'tasto', volume: 0.18}, {da: v + 30, nome: 'tasto', volume: 0.45}]; }},
    {C: Chiaro, suoni: (q) => [{da: 6, nome: 'ding', volume: 0.22}, {da: q(/^torino/i, 0.4), nome: 'pop', volume: 0.22}, {da: q(/^qui/i, 0.75) + 2, nome: 'tasto', volume: 0.4}, {da: q(/^qui/i, 0.75) + 6, nome: 'squillo', volume: 0.12}]},
    {C: TreCose, suoni: (q) => [/^cosa/i, /^dove/i, /^come/i].map((r, i) => ({da: q(r, 0.46 + i * 0.18), nome: 'pop' as const, volume: 0.32}))},
    {C: IlTuo, suoni: (q) => { const b = q(/^bozza/i, 0.44); return [{da: 0, nome: 'onda', volume: 0.22}, ...[0, 3, 6, 9, 12].map((n) => ({da: b + n, nome: 'tasto' as const, volume: 0.28})), {da: b + 18, nome: 'ding', volume: 0.25}]; }},
  ],
};
