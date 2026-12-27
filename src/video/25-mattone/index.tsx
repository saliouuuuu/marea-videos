import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {DefVideo} from '../../Video';
import {Scritta} from '../../componenti/Logo';
import {Pagina, Telefono, Tocco} from '../../componenti/Telefono';
import {Battute, Camera, Commento, Fondale, Note, Oggetto, Onde, POSE, Pupazzo, Raggi, Schegge, Urto, botta, dritto, testo} from '../../formati/Cartone';
import {creaTempi} from '../../tempi';
import {C, esce, molla, va} from '../../tema';
import voce from './voce.json';

const T = creaTempi(voce, 4, 26);
const da = (n: number) => T.parole[n].da - T.scene.reduce((i, s) => (T.parole[n].da >= s.da ? s.da : i), 0);
const inizio = (i: number) => T.scene[i].da;

/** Il mattone parte da qui nel fotogramma zero, e ci torna nell'ultimo: il video gira in tondo. */
const PARTE = {x: 292, y: 660, giro: -14};
const URTO = da(7) - 11;

/* 1. Fischietta, il mattone gli cade sul piede. */
const PIEDE = {x: 352, y: 1330};
const Mattone: React.FC = () => {
  const f = useCurrentFrame();
  const primo = da(7) + 3, sasso = da(10) - 2, dolore = da(11) - 1;
  const q = va(f, 0, URTO, 0, 1, dritto);
  const caduta = q * 0.28 + q ** 4 * 0.72;
  const piedeU = {x: 540 + (0.845 - POSE.urlo.piedi) * 900 * (POSE.urlo.w / POSE.urlo.h), y: 1430 - 900 * 0.33};
  const trema = f < URTO + 5 ? 0 : Math.sin(f * 2.1) * va(f, URTO + 5, URTO + 40, 16, 5);
  const urlo = (
    <>
      <Pupazzo posa="urlo" x={540 + trema} y={1430} h={900} f={f} entra={URTO + 4} su={Math.abs(Math.sin(((f - URTO - 4) / 15) * Math.PI)) * va(f, URTO + 4, URTO + 34, 90, 20)} giro={Math.sin(f * 0.9) * 2} />
      {f < primo && <Oggetto file="casco" x={430 + (f - URTO) * 3.2} y={480 - (f - URTO) * 21 + (f - URTO) ** 2 * 0.62} w={330} giro={(f - URTO) * 9} />}
    </>
  );
  return (
    <AbsoluteFill>
      {f < URTO + 4 ? (
        <Camera z={va(f, 0, URTO, 1.02, 1.2, dritto)} cx={va(f, 0, URTO, 540, 470)} cy={1130} px={540} py={va(f, 0, URTO, 1130, 1110)}>
          <Fondale file="cantiere" />
          <Pupazzo posa="fischia" x={680} y={1420} h={880} f={f} giro={Math.sin(f / 4.6) * 2.4} su={Math.abs(Math.sin(f / 4.6)) * 10} />
          <Note f={f} x={800} y={820} />
          <div style={{position: 'absolute', left: PIEDE.x - 100 * caduta, top: PIEDE.y + 58, width: 200 * caduta, height: 34 * caduta, borderRadius: '50%', background: '#2A0F05', opacity: 0.5 * caduta}} />
          <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute'}}>{[-92, 0, 92].map((dx, i) => <path key={dx} d={`M${PARTE.x + 40 * caduta + dx} ${PARTE.y + (PIEDE.y - PARTE.y) * caduta - 150 - i * 12}v${-60 - 330 * q ** 3}`} stroke={C.bianco} strokeWidth={11} strokeLinecap="round" opacity={0.75} />)}</svg>
          <Oggetto file="mattone" x={PARTE.x + 46 * caduta} y={PARTE.y + (PIEDE.y - 60 - PARTE.y) * caduta} w={250} giro={PARTE.giro + 200 * q ** 2} />
        </Camera>
      ) : f < primo ? (
        <Camera z={va(f, URTO + 4, primo, 1.0, 1.06)} cx={540} cy={1000} dx={botta(f, URTO + 4, 30)} dy={botta(f, URTO + 4, 44)} giro={botta(f, URTO + 4, 3)}>
          <Fondale file="cantiere" />{urlo}<Schegge f={f} t={URTO + 2} x={360} y={1380} />
          <Oggetto file="ciabatta" x={300 - (f - URTO) * 4} y={1300 - (f - URTO) * 20 + (f - URTO) ** 2 * 0.9} w={210} giro={(f - URTO) * -13} />
        </Camera>
      ) : f < sasso ? (
        <Camera z={va(f, primo, sasso, 1.62, 1.75, dritto)} cx={530} cy={715} px={540} py={930} dx={trema} giro={-4 + Math.sin(f * 1.4) * 1.2}><Fondale file="cantiere" />{urlo}</Camera>
      ) : f < dolore ? (
        <Camera z={va(f, sasso, dolore, 1.7, 1.85, dritto)} cx={300} cy={1390} px={540} py={930}>
          <Fondale file="cantiere" />
          <div style={{position: 'absolute', left: 170, top: 1452, width: 270, height: 36, borderRadius: '50%', background: '#3A1C0A', opacity: 0.4}} />
          <Oggetto file="mattone" x={300} y={1396 - Math.abs(botta(f, sasso, 60, 4))} w={290} giro={botta(f, sasso, 14)} />
        </Camera>
      ) : (
        <Camera z={va(f, dolore, dolore + 34, 1.8, 2.0, esce) * (1 + Math.max(0, Math.sin(f / 1.9)) * 0.025)} cx={piedeU.x} cy={piedeU.y} px={560} py={890} dx={trema * 0.7}>
          <Fondale file="cantiere" />
          <Pupazzo posa="urlo" x={540} y={1430} h={900} f={0} giro={Math.sin(f * 0.9) * 1.2} />
          <Onde f={f} x={piedeU.x} y={piedeU.y} r={125} />
        </Camera>
      )}
      <Urto f={f} t={URTO} x={400} y={1150} dura={4} />
      <Battute f={f} inizio={inizio(0)} T={T} battute={[
        {righe: [[0, 2], [3, 4]], corpo: 98, gialle: [4], da: -5, y: 274}, {righe: [[5, 6]], corpo: 132, gialle: [6], a: URTO},
        {righe: [[7, 9]], corpo: 146}, {righe: [[10, 10]], corpo: 168, gialle: [10]}, {righe: [[11, 13]], corpo: 124, gialle: [13]},
      ]} />
    </AbsoluteFill>
  );
};

/* 2. Il cantiere sotto casa, col cartello di un altro. */
const STRISCIONE = {x: 306, y: 700, w: 472, h: 268};
const Via: React.FC = () => {
  const f = useCurrentFrame();
  const casa = da(18) - 3, col = da(20) - 3, timbro = da(21) - 1, altro = da(22) - 3;
  const mondo = (
    <>
      <Fondale file="via" />
      {f >= timbro && (
        <div style={{...testo, position: 'absolute', left: STRISCIONE.x, top: STRISCIONE.y, width: STRISCIONE.w, height: STRISCIONE.h, display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center', color: '#1D5FB5', mixBlendMode: 'multiply', transform: `scale(${va(f, timbro, timbro + 5, 1.1, 1, esce)}) rotate(-0.6deg)`}}>
          <div style={{fontSize: 74}}>Un’altra</div><div style={{fontSize: 96, lineHeight: 0.98}}>impresa</div>
        </div>
      )}
    </>
  );
  return (
    <AbsoluteFill>
      {f < col ? (
        <Camera z={va(f, 0, col, 1.24, 1.0, esce)} cx={540} cy={1180} py={1080}>
          {mondo}
          <Pupazzo posa="rivale" x={770} y={1500} h={640} f={f} />
          {f >= casa && <><Pupazzo posa="piange" x={350} y={1610} h={800} f={f} entra={casa} giro={Math.sin(f / 3) * 1.6} su={Math.max(0, 90 - (f - casa) * 14)} /></>}
        </Camera>
      ) : f < altro ? (
        <Camera z={va(f, col, altro, 1.5, 1.66, dritto)} cx={540} cy={835} px={540} py={860} dx={botta(f, timbro, 16)} dy={botta(f, timbro, 26)}>{mondo}</Camera>
      ) : (
        <Camera z={va(f, altro, altro + 40, 1.0, 1.12, dritto)} cx={600} cy={900} py={900}>
          {mondo}
          <Pupazzo posa="piange" x={246} y={1600} h={690} f={f} entra={altro} giro={Math.sin(f / 2.4) * 2.2} />
          <Pupazzo posa="rivale" x={886 + va(f, altro, altro + 8, 420, 0, esce)} y={1730} h={960} f={f} giro={Math.sin(f / 6) * 1.2} />
        </Camera>
      )}
      <Battute f={f} inizio={inizio(1)} T={T} battute={[
        {righe: [[14, 16]], corpo: 124, gialle: [16]}, {righe: [[17, 19]], corpo: 100, gialle: [18, 19]}, {righe: [[20, 21]], corpo: 128, gialle: [21]}, {righe: [[22, 24]], corpo: 140, gialle: [24]},
      ]} />
    </AbsoluteFill>
  );
};

/** Il bottone "Chiama ora" che salta fuori dallo schermo del sito. */
const ChiamaOra: React.FC<{k?: number}> = ({k = 1}) => (
  <div style={{position: 'absolute', left: 36, top: 420, width: 386, height: 112, borderRadius: 30, background: '#1F6B57', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, transform: `scale(${k})`, boxShadow: '0 10px 26px #0B0B0A55', color: C.bianco, ...testo, fontSize: 46, fontWeight: 800}}>
    <svg width={36} height={36} viewBox="0 0 24 24"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02Z" fill="#FFF" /></svg>Chiama ora
  </div>
);

/* 3. Il sito giusto, e il telefono che squilla. */
const Sito: React.FC = () => {
  const f = useCurrentFrame();
  const vedono = da(30) - 2, tocco = da(35), chiama = da(36) - 1;
  const scorri = va(f, vedono, vedono + 14, 0, 620, esce) + va(f, vedono + 18, vedono + 30, 0, 270, esce);
  return (
    <AbsoluteFill>
      {f < chiama ? (
        <Camera>
          <Raggi f={f} />
          <Telefono posa={{x: 540, y: va(f, 0, 9, 1500, 470, esce), k: va(f, vedono, vedono + 10, 1.22, 1.34), ry: va(f, 0, 16, 40, 0, esce) + Math.sin(f / 15) * 7, rx: 3, rz: botta(f, 6, 5)}} ombra="#7A3D0A66"
            sopra={f >= tocco - 12 && <><ChiamaOra k={va(f, tocco - 12, tocco - 4, 0, 1.24, molla) * (f >= tocco && f < tocco + 4 ? 0.9 : 1)} /><Tocco f={f} da={tocco} x={330} y={486} /></>}>
            <Pagina file="tuo.jpg" barra="#F8F4EC" scorri={scorri} />
          </Telefono>
        </Camera>
      ) : (
        <Camera z={va(f, chiama, chiama + 40, 1.12, 1.0, esce)} cx={540} cy={900} py={900} dy={botta(f, chiama, 24)}>
          <Raggi f={f} a="#8FD3E8" b="#74C3DC" />
          <Pupazzo posa="telefono" x={620} y={1440} h={960} f={f} entra={chiama} su={Math.abs(Math.sin((f - chiama) / 5)) * 70} giro={Math.sin(f / 5) * 3} />
          <Onde f={f} x={196} y={700 - Math.abs(Math.sin((f - chiama) / 5)) * 70} r={120} colore={C.bianco} />
        </Camera>
      )}
      <Battute f={f} inizio={inizio(2)} T={T} battute={[
        {righe: [[25, 27]], corpo: 128, gialle: [27]}, {righe: [[28, 29]], corpo: 132, gialle: [29]}, {righe: [[30, 30]], corpo: 146}, {righe: [[31, 33]], corpo: 116, gialle: [33]}, {righe: [[34, 36]], corpo: 104, gialle: [36]}, {righe: [[37, 39]], corpo: 108, gialle: [39]},
      ]} />
    </AbsoluteFill>
  );
};

/* 4. Commenta BOZZA. E il mattone sta gia' ricadendo. */
const Invito: React.FC = () => {
  const f = useCurrentFrame();
  const bozza = da(41), mostro = da(42) - 2, gratis = da(46) - 1, fine = T.durata - inizio(3) - 1;
  const via = va(f, mostro, mostro + 9, 0, 1, esce);
  return (
    <AbsoluteFill>
      <Raggi f={f} cy={1000} />
      <Telefono posa={{x: 540 + (1 - via) * 760 + 205, y: 690, k: 0.92, ry: -16 + Math.sin(f / 16) * 6, rz: 5, rx: 2}} ombra="#7A3D0A66"><Pagina file="tuo.jpg" barra="#F8F4EC" scorri={va(f, mostro + 14, fine, 0, 420)} /></Telefono>
      <Pupazzo posa="indica" x={540 - via * 235} y={1500} h={870 - via * 60} f={f} entra={0} giro={Math.sin(f / 6) * 2} su={f >= bozza && f < bozza + 12 ? Math.sin(((f - bozza) / 12) * Math.PI) * 70 : 0} />
      <Commento f={f} da={2} t={bozza} y={278} />
      {f >= gratis && (
        <div style={{position: 'absolute', left: 480, top: 890, width: 440, height: 196, transform: `rotate(-8deg) scale(${va(f, gratis, gratis + 6, 0.3, 1, molla)})`}}>
          <div style={{...testo, position: 'absolute', inset: 0, borderRadius: 40, background: '#E5402F', border: `14px solid ${C.nero}`, boxSizing: 'border-box', display: 'grid', placeItems: 'center', fontSize: 120, color: C.bianco}}>Gratis</div>
        </div>
      )}
      <div style={{position: 'absolute', left: 590, top: 1118, padding: '18px 24px', borderRadius: 26, background: C.crema, border: `8px solid ${C.nero}`, opacity: f >= gratis + 6 ? 1 : 0, transform: `scale(${va(f, gratis + 6, gratis + 13, 0, 1, molla)})`}}><Scritta f={f - gratis - 6} larghezza={236} /></div>
      {f >= fine - 9 && <Oggetto file="mattone" x={PARTE.x} y={va(f, fine - 9, fine, -200, PARTE.y - 20, dritto)} w={255} giro={PARTE.giro - (fine - f) * 5} />}
    </AbsoluteFill>
  );
};

export const mattone: DefVideo = {
  id: '25-mattone',
  voce,
  netto: true,
  attesa: 4,
  coda: 26,
  titoloCartone: ['Non è il mattone', 'che fa male'],
  fotoCopertina: da(9),
  scene: [
    {C: Mattone, zitti: () => 0, suoni: () => [{da: 2, nome: 'fischietta', volume: 0.14}, {da: URTO - 50, nome: 'caduta', volume: 0.16}, {da: URTO, nome: 'tonfo', volume: 0.75}, {da: URTO, nome: 'colpo', volume: 0.55}, {da: URTO + 4, nome: 'boing', volume: 0.35}, {da: da(10) - 2, nome: 'toc', volume: 0.4}, {da: da(11) - 1, nome: 'pop', volume: 0.3}]},
    {C: Via, suoni: () => [{da: 0, nome: 'onda', volume: 0.25}, {da: da(18) - 3, nome: 'boing', volume: 0.22}, {da: da(21) - 1, nome: 'tonfo', volume: 0.5}, {da: da(22) - 3, nome: 'onda', volume: 0.25}, {da: da(24) + 6, nome: 'trombone', volume: 0.16}]},
    {C: Sito, suoni: () => [{da: 0, nome: 'marcetta', volume: 0.15}, {da: 1, nome: 'onda', volume: 0.3}, {da: da(35) - 12, nome: 'pop', volume: 0.25}, {da: da(35), nome: 'tasto', volume: 0.45}, {da: da(36) - 1, nome: 'squillo', volume: 0.2}, {da: da(36) - 1, nome: 'boing', volume: 0.18}]},
    {C: Invito, suoni: () => { const b = da(41), g = da(46) - 1, fine = T.durata - inizio(3) - 1; return [{da: 2, nome: 'pop', volume: 0.35}, ...[0, 2, 4, 6, 8].map((n) => ({da: b + n, nome: 'tasto' as const, volume: 0.32})), {da: b + 12, nome: 'ding', volume: 0.22}, {da: da(42) - 2, nome: 'onda', volume: 0.25}, {da: g, nome: 'tonfo', volume: 0.45}, {da: fine - 9, nome: 'onda', volume: 0.25}]; }},
  ],
};
