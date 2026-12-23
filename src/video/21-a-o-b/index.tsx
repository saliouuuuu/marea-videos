import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import type {DefVideo} from '../../Video';
import {Scritta, Simbolo} from '../../componenti/Logo';
import {Cielo, Goccia, Pagina, Posa, TEL, Telefono, traPose} from '../../componenti/Telefono';
import {useScena} from '../../tempi';
import {C, FONT, H, W, esce, molla, va} from '../../tema';
import voce from './voce.json';

const testo: React.CSSProperties = {fontFamily: FONT, letterSpacing: '-0.02em', lineHeight: 1};
const retta = (n: number) => n;
const VECCHIO = '#9FB6D8';
const FUORI = 1100;

/** Le pose ricorrenti: i due telefoni affiancati e quello in primo piano. */
const SX = {x: 304, y: 706, k: 0.98, ry: 17, rx: 3, rz: -1.5}, DX = {x: 776, y: 706, k: 0.98, ry: -17, rx: 3, rz: 1.5};
const PIENO = {x: 540, y: 548, k: 1.5, ry: 0, rx: 0, rz: 0};
const vive = (p: Posa, f: number, s = 0): Posa => ({...p, y: p.y + Math.sin(f / 21 + s) * 7, ry: (p.ry ?? 0) + Math.sin(f / 27 + s) * 2.5});

const Lettera: React.FC<{l: string; x: number; y: number; acceso: number; k?: number}> = ({l, x, y, acceso, k = 1}) => (
  <div style={{...testo, position: 'absolute', left: x - 70, top: y - 70, width: 140, height: 140, borderRadius: 44, display: 'grid', placeItems: 'center', fontSize: 108, fontWeight: 900, background: acceso > 0.5 ? C.arancio : C.nero, color: acceso > 0.5 ? C.nero : C.crema, boxShadow: '0 14px 30px #22303555', transform: `scale(${k * (1 + Math.sin(Math.min(1, acceso) * Math.PI) * 0.3)}) rotate(${Math.sin(acceso * Math.PI) * -8}deg)`}}>{l}</div>
);

const Scelta: React.FC = () => {
  const f = useCurrentFrame();
  const {quando, durata} = useScena();
  const a = quando(/^A$/, 0.65), b = quando(/^B/, 0.85);
  const spinta = (da: number) => va(f, da - 2, da + 5, 0, 1, molla) * va(f, da + 12, da + 22, 1, 0);
  const avanti = va(f, 0, durata, 1, 1.045, retta);
  return (
    <AbsoluteFill>
      <Cielo f={f} />
      <Telefono posa={vive({...SX, k: SX.k * avanti + spinta(a) * 0.06, y: SX.y - spinta(a) * 26}, f)}><Pagina file="vecchio.jpg" barra={VECCHIO} /></Telefono>
      <Telefono posa={vive({...DX, k: DX.k * avanti + spinta(b) * 0.06, y: DX.y - spinta(b) * 26}, f, 2)}><Pagina file="nuovo.jpg" /></Telefono>
      {[[8, 170], [30, 905], [47, 440], [70, 640], [92, 160]].map(([da, x]) => <Goccia key={da} f={f} da={da} x={x} y={712} />)}
      <Lettera l="A" x={304} y={676 - spinta(a) * 26} acceso={va(f, a - 1, a + 7, 0, 1)} />
      <Lettera l="B" x={776} y={676 - spinta(b) * 26} acceso={va(f, b - 1, b + 7, 0, 1)} />
    </AbsoluteFill>
  );
};

/** Il dito di chi guarda. */
const Tocco: React.FC<{f: number; da: number; x: number; y: number}> = ({f, da, x, y}) => (f < da - 12 ? null : (
  <>
    <div style={{position: 'absolute', left: x - 46, top: y - 46, width: 92, height: 92, borderRadius: 46, background: '#FFFFFFB8', border: '5px solid #FFFFFF', boxSizing: 'border-box', boxShadow: '0 6px 18px #0005', opacity: va(f, da - 12, da - 7, 0, 1) * va(f, da + 7, da + 14, 1, 0), transform: `translateY(${va(f, da - 12, da - 2, 110, 0, esce)}px) scale(${f >= da && f < da + 5 ? 0.78 : 1})`}} />
    {f >= da && <div style={{position: 'absolute', left: x - 60, top: y - 60, width: 120, height: 120, borderRadius: 60, border: '8px solid #FFFFFF', boxSizing: 'border-box', opacity: va(f, da, da + 14, 0.9, 0), transform: `scale(${va(f, da, da + 14, 0.5, 2.2, esce)})`}} />}
  </>
));

const LaB: React.FC = () => {
  const f = useCurrentFrame();
  const {quando, durata} = useScena();
  const tetti = quando(/^vedi/i, 0.38), zone = quando(/^le$/i, 0.55), chiami = quando(/^chiami/i, 0.72), tocco = quando(/^tocco/i, 0.85);
  const q = va(f, 0, 14, 0, 1, esce);
  const scorri = va(f, tetti - 6, tetti + 8, 0, 622, esce) + va(f, zone - 5, zone + 9, 0, 1382 - 622, esce) + va(f, chiami - 5, chiami + 9, 0, 1812 - 1382, esce);
  // La foto dei lavori esce dallo schermo, poi torna al suo posto.
  const fuori = va(f, tetti + 5, tetti + 15, 0, 1, molla) * va(f, zone - 7, zone, 1, 0);
  const posa = traPose(vive(DX, 0, 2), {...PIENO, ry: Math.sin(f / 24) * 5, rx: 2, k: PIENO.k * va(f, 14, durata, 1, 1.03, retta)}, q);
  return (
    <AbsoluteFill>
      <Cielo f={f + 116} />
      {f < 14 && <Telefono posa={traPose(vive(SX, 0), {x: -420, y: 760, k: 0.8, ry: 50}, q)}><Pagina file="vecchio.jpg" barra={VECCHIO} /></Telefono>}
      <Telefono posa={posa} sopra={fuori > 0.01 && f < zone + 2 && (
        <div style={{position: 'absolute', left: TEL.bordo + 22, top: TEL.bordo + TEL.barra + 716 - scorri, width: 386, height: 330, borderRadius: 22, overflow: 'hidden', boxShadow: `0 ${fuori * 34}px ${fuori * 50}px #1B1109${fuori > 0.4 ? '88' : '33'}`, transform: `translateZ(${fuori * 150}px) translateY(${fuori * 20}px) rotateZ(${fuori * -3}deg) scale(${1 + fuori * 0.16})`}}>
          <Img src={staticFile('siti/squadra.jpg')} style={{width: 386, height: 330, objectFit: 'cover'}} />
        </div>
      )}>
        <Pagina file="nuovo.jpg" scorri={scorri} />
        {f >= zone && <div style={{position: 'absolute', left: 192 - 92, top: TEL.barra + 1560 - scorri - 92, width: 184, height: 184, borderRadius: 92, border: '6px solid #B4401F', boxSizing: 'border-box', opacity: va(f, zone + 4, zone + 26, 1, 0), transform: `scale(${va(f, zone + 4, zone + 26, 0.3, 1.5, esce)})`}} />}
        <Tocco f={f} da={tocco} x={215} y={TEL.barra + 2082 - scorri} />
        {f >= tocco + 3 && (
          <div style={{...testo, position: 'absolute', left: 14, right: 48, top: 58, height: 104, borderRadius: 34, background: '#1E9E5A', color: C.bianco, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 32, fontWeight: 800, boxShadow: '0 12px 30px #0006', transform: `translateY(${va(f, tocco + 3, tocco + 12, -190, 0, molla)}px)`}}>
            <svg width={48} height={48} viewBox="0 0 24 24" style={{transform: `rotate(${Math.sin(f * 1.8) * 12}deg)`}}><path fill={C.bianco} d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.400 3 4c0-.6.4-1 1-1h3.500c.6 0 1 .4 1 1 0 1.300.2 2.500.6 3.600.1.3 0 .7-.2 1z" /></svg>
            Chiamata in corso
          </div>
        )}
      </Telefono>
      <Lettera l="B" x={866} y={604} acceso={1} k={va(f, 0, 10, 0, 1, molla)} />
    </AbsoluteFill>
  );
};

const LaA: React.FC = () => {
  const f = useCurrentFrame();
  const {quando, durata} = useScena();
  const scritte = quando(/^scritte/i, 0.3), numero = quando(/^e$/i, 0.55), boh = quando(/^boh/i, 0.82);
  const posa = {...PIENO, ry: Math.sin(f / 24) * 5 - 2, rx: 2, y: PIENO.y + va(f, 0, 14, FUORI, 0, esce), k: PIENO.k * va(f, 14, durata, 1, 1.03, retta)};
  // Le due dita cercano il numero in giro per la pagina, e trovano il cantiere.
  const passi: [number, number, number, number][] = [[numero - 2, 1, 215, 0], [numero + 6, 2.9, 84, 74], [numero + 13, 3.1, 330, 60], [numero + 20, 2.8, 120, 232], [boh - 2, 1.62, 215, 250]];
  const vista = passi.slice(1).reduce(([z, x, y], [a, z1, x1, y1], i) => { const q = va(f, Math.max(passi[i][0], a - 7), a, 0, 1); return [z + (z1 - z) * q, x + (x1 - x) * q, y + (y1 - y) * q]; }, passi[0].slice(1));
  const s = f < boh ? 0 : va(f, boh, boh + 9, 16, 0);
  const lente = va(f, scritte - 3, scritte + 6, 0, 1, molla) * va(f, numero - 6, numero, 1, 0);
  const lx = va(f, scritte, numero - 4, 150, 285), ly = 118 + Math.sin(f / 7) * 12, R = 118, Z = 3.1;
  return (
    <AbsoluteFill style={{transform: `translate(${Math.sin(f * 2.7) * s}px, ${Math.cos(f * 3.1) * s}px)`}}>
      <Cielo f={f + 270} />
      <Telefono posa={posa} sopra={lente > 0.02 && (
        <div style={{position: 'absolute', left: TEL.bordo + lx - R, top: TEL.bordo + TEL.barra + ly - R, width: R * 2, height: R * 2, borderRadius: R, transform: `translateZ(80px) scale(${lente})`, boxShadow: '0 24px 44px #1B110977'}}>
          <div style={{position: 'absolute', left: R * 1.62, top: R * 1.62, width: 150, height: 34, borderRadius: 17, background: C.nero, transformOrigin: '0 50%', transform: 'rotate(45deg)'}} />
          <div style={{position: 'absolute', inset: 0, borderRadius: R, overflow: 'hidden', background: C.bianco, border: `13px solid ${C.nero}`, boxSizing: 'border-box'}}>
            <Img src={staticFile('siti/vecchio.jpg')} style={{position: 'absolute', left: 0, top: 0, width: 430, maxWidth: 'none', transformOrigin: '0 0', transform: `translate(${R - 13 - lx * Z}px, ${R - 13 - ly * Z}px) scale(${Z})`}} />
          </div>
        </div>
      )}>
        <Pagina file="vecchio.jpg" barra={VECCHIO} zoom={vista[0]} cx={vista[1]} cy={vista[2]} />
      </Telefono>
      <Lettera l="A" x={220} y={620} acceso={1} k={va(f, 0, 10, 0, 1, molla)} />
    </AbsoluteFill>
  );
};

/** L'intestazione di un sito staccata dal telefono: si vede solo il nome. */
const Striscia: React.FC<{file: string; top: number; q: number; da: -1 | 1; evidenzia: number; vista: {k: number; x: number; y: number}; riga: {x: number; y: number; w: number}}> = ({file, top, q, da, evidenzia, vista, riga}) => (
  <div style={{position: 'absolute', left: 140, top, width: 800, height: 260, borderRadius: 44, overflow: 'hidden', background: C.bianco, boxShadow: '0 30px 60px #1B110955, 0 0 0 10px #FFFFFF', transform: `perspective(1600px) translate(${(1 - q) * da * 760}px, ${(1 - q) * 160}px) rotateY(${(1 - q) * da * -60}deg) rotateZ(${da * 1.4 * q}deg) scale(${0.5 + q * 0.5})`, opacity: Math.min(1, q * 3)}}>
    <Img src={staticFile(`siti/${file}`)} style={{position: 'absolute', left: 0, top: 0, width: 430, transformOrigin: '0 0', transform: `translate(${-vista.x * vista.k}px, ${-vista.y * vista.k}px) scale(${vista.k})`}} />
    <svg width={800} height={260} style={{position: 'absolute', left: 0, top: 0, mixBlendMode: 'multiply'}}><path d={`M${riga.x} ${riga.y}h${riga.w}`} stroke={C.arancio} strokeWidth={128} opacity={0.85} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - evidenzia} /></svg>
  </div>
);

const NOME_A = {file: 'vecchio.jpg', vista: {k: 3.1, x: 86, y: 6}, riga: {x: 60, y: 104, w: 680}};
const NOME_B = {file: 'nuovo.jpg', vista: {k: 3.35, x: 8, y: 0}, riga: {x: 208, y: 128, w: 520}};

const IlNome: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const leggi = quando(/^leggi/i, 0.5), nome = quando(/^nome/i, 0.7);
  const q = va(f, 0, 13, 0, 1, esce), via = va(f, leggi - 6, leggi + 4, 0, 1);
  const lato = (p: Posa, s: number) => vive({...p, x: p.x + s * (1 - q) * 700}, f, s);
  return (
    <AbsoluteFill>
      <Cielo f={f + 398} />
      <AbsoluteFill style={{filter: `blur(${via * 9}px)`, opacity: 1 - via * 0.25}}>
        <Telefono posa={lato(SX, -1)}><Pagina file="vecchio.jpg" barra={VECCHIO} /></Telefono>
        <Telefono posa={lato(DX, 1)}><Pagina file="nuovo.jpg" /></Telefono>
      </AbsoluteFill>
      {f > leggi - 6 && <>
        <Striscia {...NOME_A} top={620} da={-1} q={va(f, leggi - 6, leggi + 6, 0, 1, esce)} evidenzia={va(f, nome - 1, nome + 7, 0, 1)} />
        <Striscia {...NOME_B} top={934} da={1} q={va(f, leggi - 1, leggi + 11, 0, 1, esce)} evidenzia={va(f, nome + 4, nome + 12, 0, 1)} />
      </>}
    </AbsoluteFill>
  );
};

const Stessa: React.FC = () => {
  const f = useCurrentFrame();
  const {quando, durata} = useScena();
  const urto = quando(/^impresa/i, 0.16), gente = quando(/^gente/i, 0.42), numero = quando(/^numero/i, 0.6), cambia = quando(/^cambia/i, 0.7), sito = quando(/^sito/i, 0.88);
  // I due nomi restano fermi il tempo di leggerli, poi si scontrano.
  const q = va(f, urto - 9, urto + 1, 0, 1, retta) ** 2;
  // Il cursore divide lo stesso telefono: a sinistra il sito vecchio, a destra quello nuovo.
  const taglio = 215 + va(f, urto + 10, gente, 0, -80) + va(f, gente + 2, numero, 0, 165) + va(f, numero + 6, cambia, 0, 65) + va(f, cambia, sito + 5, 0, -365);
  const sole = va(f, cambia, sito + 10, 0, 1);
  const s = f < urto ? 0 : va(f, urto, urto + 11, 22, 0);
  const uno = {...PIENO, y: 570, ry: Math.sin(f / 22) * 6, rx: 2, k: 1.45 * va(f, urto, durata, 1, 1.04, retta)};
  return (
    <AbsoluteFill style={{transform: `translate(${Math.sin(f * 2.7) * s}px, ${Math.cos(f * 3.1) * s}px)`}}>
      <Cielo f={f + 466} sole={sole} />
      {f < urto ? <>
        <AbsoluteFill style={{filter: 'blur(9px)', opacity: 0.75}}>
          <Telefono posa={traPose(vive(SX, f + 68, -1), uno, q)}><Pagina file="vecchio.jpg" barra={VECCHIO} /></Telefono>
          <Telefono posa={traPose(vive(DX, f + 68, 1), uno, q)}><Pagina file="nuovo.jpg" /></Telefono>
        </AbsoluteFill>
        <Striscia {...NOME_A} top={620 + q * 157} da={-1} q={1} evidenzia={1} />
        <Striscia {...NOME_B} top={934 - q * 157} da={1} q={1} evidenzia={1} />
      </> : (
        <Telefono posa={uno} ombra={sole > 0.5 ? '#8A5A2044' : undefined} sopra={taglio > 2 && (
          <div style={{position: 'absolute', left: TEL.bordo + taglio - 6, top: TEL.bordo, width: 12, height: 900, background: C.crema, transform: 'translateZ(6px)', boxShadow: '0 0 24px #0007'}}>
            <div style={{position: 'absolute', left: -60, top: 292, width: 132, height: 132, borderRadius: 66, background: C.crema, border: `7px solid ${C.arancio}`, boxSizing: 'border-box', display: 'grid', placeItems: 'center', boxShadow: '0 12px 30px #0006'}}><Simbolo f={60} larghezza={78} /></div>
          </div>
        )}>
          <Pagina file="nuovo.jpg" />
          <div style={{position: 'absolute', left: 0, top: 0, width: Math.max(0, taglio), height: 900, overflow: 'hidden'}}><div style={{position: 'absolute', left: 0, top: 0, width: 430, height: 900}}><Pagina file="vecchio.jpg" barra={VECCHIO} /></div></div>
        </Telefono>
      )}
      {f >= urto && f < urto + 14 && <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>{Array.from({length: 16}, (_, i) => { const a = (i * Math.PI) / 8, d = va(f, urto, urto + 12, 380, 780, esce); return <path key={i} d={`M${540 + Math.cos(a) * d} ${960 + Math.sin(a) * d * 1.2}l${Math.cos(a) * 90} ${Math.sin(a) * 108}`} stroke={C.arancio} strokeWidth={18} strokeLinecap="round" opacity={va(f, urto + 5, urto + 13, 1, 0)} />; })}</svg>}
      <AbsoluteFill style={{background: C.bianco, opacity: f < urto ? 0 : va(f, urto, urto + 6, 0.8, 0)}} />
    </AbsoluteFill>
  );
};

/** Il sito di chi guarda: i blocchi si montano, poi arriva l'invito. */
const IlTuo: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const tuo = quando(/^il$/i, 0.22), comm = quando(/^commenta/i, 0.36), bozza = quando(/^bozza/i, 0.55), mostro = quando(/^mostro/i, 0.75);
  const n = Math.max(0, Math.min(5, Math.floor((f - bozza) / 3) + 1));
  const giu = va(f, comm - 8, comm + 8, 0, 1), pronto = va(f, bozza + 6, bozza + 24, 0, 1);
  const nome = 'La tua impresa'.slice(0, Math.max(0, Math.floor((f - 7) / 1.7)));
  const blocco = (i: number): React.CSSProperties => ({position: 'absolute', transform: `translateY(${va(f, tuo - 8 + i * 4, tuo + 4 + i * 4, 90, 0, molla)}px) scale(${va(f, tuo - 8 + i * 4, tuo + 4 + i * 4, 0.8, 1, molla)})`, opacity: va(f, tuo - 8 + i * 4, tuo - 3 + i * 4, 0, 1)});
  const posa = {x: 540, y: 570 + giu * 400, k: 1.5 - giu * 0.12, ry: va(f, 0, 14, 34, 0, esce) + Math.sin(f / 24) * 6, rx: 2 + giu * 4};
  return (
    <AbsoluteFill>
      <Cielo f={f + 604} sole={1} />
      <Telefono posa={posa} ombra="#8A5A2044">
        <div style={{position: 'absolute', inset: 0, background: '#FBF7F1'}}>
          <div style={{...testo, position: 'absolute', left: 24, top: 66, fontSize: 39, fontWeight: 900, color: C.nero, whiteSpace: 'pre'}}>{nome}<span style={{color: C.arancio, opacity: f % 16 < 9 && f < comm ? 1 : 0}}>|</span></div>
          <svg width={36} height={24} viewBox="0 0 30 20" style={{position: 'absolute', right: 24, top: 74}}><path d="M2 3H28M2 17H28" stroke={C.nero} strokeWidth={4} strokeLinecap="round" /></svg>
          <div style={{...blocco(0), left: 14, top: 132, width: 402, height: 300, borderRadius: 28, background: '#BFD9DC', overflow: 'hidden'}}>
            <svg width={402} height={300} viewBox="0 0 402 300"><circle cx={312} cy={74} r={36} fill="#FFD27A" /><path d="M-10 300L120 130L210 236L280 160L420 300Z" fill={C.salvia} /><path d="M-10 300L120 130L160 178L70 300Z" fill="#7F8D74" /></svg>
          </div>
          <div style={{...blocco(1), left: 14, top: 450, width: 402, height: 84, borderRadius: 24, background: C.arancio, display: 'grid', placeItems: 'center'}}><svg width={250} height={24}><path d="M12 12H238" stroke={C.nero} strokeWidth={20} strokeLinecap="round" /></svg></div>
          {[0, 1].map((i) => <div key={i} style={{...blocco(2 + i), left: 14 + i * 207, top: 554, width: 195, height: 170, borderRadius: 24, background: i ? '#E8D3B4' : C.salviaChiara}} />)}
          <div style={{...blocco(4), left: 14, top: 744, width: 402, height: 130, borderRadius: 24, background: C.bosco}} />
        </div>
        {/* Alla parola BOZZA lo schizzo diventa un sito finito, dall'alto in basso. */}
        <div style={{position: 'absolute', left: 0, top: 0, width: 430, height: 900 * pronto, overflow: 'hidden'}}><div style={{position: 'absolute', left: 0, top: 0, width: 430, height: 900}}><Pagina file="tuo.jpg" scorri={va(f, mostro + 6, mostro + 50, 0, 60)} /></div></div>
        {pronto > 0 && pronto < 1 && <div style={{position: 'absolute', left: 0, right: 0, top: 900 * pronto - 9, height: 18, background: C.arancio, boxShadow: `0 0 40px 10px ${C.arancio}`}} />}
      </Telefono>
      {f >= comm - 4 && (
        <div style={{...testo, position: 'absolute', left: 150, width: 780, top: 520, height: 262, boxSizing: 'border-box', borderRadius: 60, background: C.nero, color: C.crema, textAlign: 'center', paddingTop: 28, boxShadow: '0 24px 50px #1B110944', transform: `scale(${va(f, comm - 4, comm + 7, 0, 1, molla) * (f > mostro ? 1 + Math.max(0, Math.sin((f - mostro) / 4.5)) * 0.03 : 1)})`}}>
          <div style={{fontSize: 64, fontWeight: 750}}>Commenta</div>
          <div style={{fontSize: 152, fontWeight: 900, lineHeight: 0.94, color: C.arancio, height: 143}}>{'BOZZA'.slice(0, n)}</div>
        </div>
      )}
      {f >= bozza + 14 && <div style={{position: 'absolute', left: 390, top: 806, padding: '18px 26px', borderRadius: 28, background: C.crema, boxShadow: '0 10px 24px #1B110922', opacity: va(f, bozza + 14, bozza + 20, 0, 1), transform: `translateY(${va(f, bozza + 14, bozza + 24, 30, 0, molla)}px)`}}><Scritta f={f - bozza - 14} larghezza={248} /></div>}
    </AbsoluteFill>
  );
};

export const aOB: DefVideo = {
  id: '21-a-o-b',
  voce,
  netto: true,
  attesa: 4,
  coda: 32,
  titolo: 'Quale impresa chiami?',
  fotoCopertina: 2,
  scene: [
    {C: Scelta, suoni: (q) => [{da: 0, nome: 'pioggia', volume: 0.1}, {da: 8, nome: 'goccia', volume: 0.3}, {da: 30, nome: 'goccia', volume: 0.2}, {da: 47, nome: 'goccia', volume: 0.16}, {da: q(/^A$/, 0.65), nome: 'pop', volume: 0.3}, {da: q(/^B/, 0.85), nome: 'pop', volume: 0.35}]},
    {C: LaB, suoni: (q) => [{da: 0, nome: 'onda', volume: 0.25}, {da: q(/^vedi/i, 0.38) + 5, nome: 'pop', volume: 0.25}, {da: q(/^le$/i, 0.55) + 2, nome: 'pop', volume: 0.2}, {da: q(/^tocco/i, 0.85), nome: 'tasto', volume: 0.4}, {da: q(/^tocco/i, 0.85) + 4, nome: 'ding', volume: 0.18}]},
    {C: LaA, suoni: (q) => [{da: 0, nome: 'onda', volume: 0.25}, {da: q(/^scritte/i, 0.3) - 2, nome: 'pop', volume: 0.2}, {da: q(/^boh/i, 0.82), nome: 'giu', volume: 0.28}]},
    {C: IlNome, suoni: (q) => [{da: q(/^leggi/i, 0.5) - 6, nome: 'onda', volume: 0.25}, {da: q(/^nome/i, 0.7), nome: 'tasto', volume: 0.35}, {da: q(/^nome/i, 0.7) + 5, nome: 'tasto', volume: 0.35}]},
    {C: Stessa, suoni: (q) => [{da: q(/^impresa/i, 0.16), nome: 'colpo', volume: 0.4}, {da: q(/^cambia/i, 0.7) + 2, nome: 'onda', volume: 0.4}, {da: q(/^sito/i, 0.88) + 4, nome: 'ding', volume: 0.25}]},
    {C: IlTuo, suoni: (q) => { const t = q(/^il$/i, 0.22), b = q(/^bozza/i, 0.55); return [...[0, 1, 2, 3].map((i) => ({da: t - 6 + i * 4, nome: 'pop' as const, volume: 0.16})), ...[0, 3, 6, 9, 12].map((n) => ({da: b + n, nome: 'tasto' as const, volume: 0.28})), {da: b + 16, nome: 'ding', volume: 0.25}]; }},
  ],
};
