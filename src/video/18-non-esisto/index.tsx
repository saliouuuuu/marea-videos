import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {DefVideo} from '../../Video';
import {Scritta} from '../../componenti/Logo';
import {CLIENTE, MURATORE, Persona} from '../../componenti/Persona';
import {Neon, Sito, sfarfallio, testoNeon} from '../../componenti/Sito';
import {oscilla, salta} from '../../componenti/Stickman';
import {useScena} from '../../tempi';
import {C, FONT, H, W, entra, esce, molla, morbido, va} from '../../tema';
import voce from './voce.json';

const NOTTE = '#0C1512';
const LUCE = '#CFF3E4';
const CALDO = '#FFC46B';
const testo: React.CSSProperties = {fontFamily: FONT, letterSpacing: '-0.02em', lineHeight: 1.1};
const Tela: React.FC<{children: React.ReactNode}> = ({children}) => <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>{children}</svg>;
const batti = (f: number, ogni = 74) => (f % ogni < 5 ? 1 : 0);

/** Il buio, con un alone freddo attorno al protagonista e polvere che galleggia. */
const Buio: React.FC<{f: number; x?: number; y?: number; r?: number; luce?: number; colore?: string}> = ({f, x = 540, y = 1100, r = 760, luce = 1, colore = '#2B5A4B'}) => (
  <AbsoluteFill style={{background: NOTTE}}>
    <AbsoluteFill style={{background: `radial-gradient(${r}px ${r}px at ${x}px ${y}px, ${colore}, ${NOTTE}00)`, opacity: luce * (0.92 + Math.sin(f / 17) * 0.08)}} />
    <Tela>{Array.from({length: 26}, (_, i) => { const px = (i * 397) % W; const py = H - ((i * 211 + f * (0.7 + (i % 4) * 0.35)) % H); return <circle key={i} cx={px + Math.sin(f / 40 + i) * 18} cy={py} r={2.5 + (i % 3) * 1.6} fill={LUCE} opacity={(0.1 + (i % 5) * 0.06) * luce} />; })}</Tela>
  </AbsoluteFill>
);

const Presenta: React.FC = () => {
  const f = useCurrentFrame();
  const {quando, durata} = useScena();
  const no = quando(/^non/i, 0.6);
  const saluta = va(f, 2, 14, 0, 1, molla) * va(f, no - 12, no - 2, 1, 0);
  const guarda = va(f, no - 4, no + 6, 0, 1);
  // Su "non esisto" la mano gli passa attraverso.
  const buco = va(f, no + 6, no + 20, 0, 1);
  const svanisce = f > no + 14 ? 0.55 + 0.45 * Math.abs(Math.sin((f - no) / 5)) : 1;
  return (
    <AbsoluteFill>
      <Buio f={f} y={1180} r={820} />
      <Tela>
        <Sito f={f} x={540} y={1190 + oscilla(f, 16, 46)} k={1.42 * va(f, 0, durata, 1, 1.05, (n) => n)} ruota={oscilla(f, 1.6, 60)} opaco={svanisce}
          bocca={f < no - 2 ? 'parla' : 'triste'} palpebre={batti(f + 40)} sguardo={[guarda * 0.7, guarda * 0.9]}
          manoS={[-270, 150]} manoD={[285 - guarda * 130 - buco * 190, 130 - saluta * 230 + oscilla(f, 30 * saluta, 7) - guarda * 10]} gomiti={[1, saluta > 0.4 ? 1 : -1]} />
      </Tela>
    </AbsoluteFill>
  );
};

/** La porta dell'impresa: `lato` dentro (al buio) o fuori (in strada). */
const Porta: React.FC<{x: number; luce?: number; occhi?: React.ReactNode; fuori?: boolean}> = ({x, luce = 0, occhi, fuori}) => (
  <g transform={`translate(${x} 0)`}>
    <rect x={-215} y={690} width={430} height={1010} rx={16} fill={fuori ? '#3A5349' : '#1C302A'} /><rect x={-185} y={720} width={370} height={980} rx={8} fill={fuori ? '#24443A' : '#14231F'} />
    <circle cy={940} r={118} fill={fuori ? '#3A5349' : '#1C302A'} /><circle cy={940} r={96} fill={fuori ? '#060B09' : '#24443A'} />
    {occhi}
    <rect x={-140} y={1190} width={280} height={400} rx={10} fill="none" stroke={fuori ? '#3A5349' : '#1F3630'} strokeWidth={12} />
    <circle cx={-140} cy={1130} r={26} fill="#E0A94A" /><circle cx={-147} cy={1122} r={9} fill="#FFE3A6" />
    {luce > 0 && <path d="M-185 1690H185L330 1800H-330Z" fill={CALDO} opacity={luce * 0.5} />}
  </g>
);

const Maniglia: React.FC = () => {
  const f = useCurrentFrame();
  const {quando, durata} = useScena();
  const apre = quando(/^aprire/i, 0.6);
  const va1 = va(f, apre - 20, apre - 4, 0, 1, morbido);
  // Tre tentativi: la mano attraversa la maniglia ogni volta.
  const colpi = f > apre - 4 ? Math.sin((f - apre + 4) / 5.2) : -1;
  const arriva = va(f, 6, 40, 0, 1);
  return (
    <AbsoluteFill>
      <Buio f={f} x={360} y={1200} />
      <Tela>
        <rect y={1700} width={W} height={220} fill="#0F1C18" />
        <Porta x={760} luce={arriva * (0.75 + oscilla(f, 0.12, 9))} />
        {/* I piedi del cliente, visti da sotto la porta. */}
        {[0, 1].map((i) => <ellipse key={i} cx={va(f, 6, 40, 1010, 745, (n) => n) + i * 72} cy={1716 - (f < 40 ? Math.abs(Math.sin(f / 5 + i * 1.6)) * 8 : 0)} rx={30} ry={14} fill={NOTTE} opacity={arriva} />)}
        <Sito f={f} x={300 + va1 * 40} y={1210 + oscilla(f, 12, 46)} k={0.95} ruota={va1 * 5} palpebre={batti(f + 60, 97)} bocca={f > apre + 16 ? 'triste' : 'parla'} sguardo={[0.9, va1 * 0.2]}
          manoS={[-250, 160]} manoD={[210 + va1 * 72 + (colpi + 1) * 42, 60 - va1 * 134]} gomiti={[1, 1]} />
        {f > apre - 4 && <g opacity={va(f, apre - 4, apre + 4, 0, 1)}>{[-1, 0, 1].map((q) => <path key={q} d={`M${620 + q * 40} ${1064 - Math.abs(q) * -10}V${1034 - Math.abs(q) * -14}`} stroke={LUCE} strokeWidth={8} strokeLinecap="round" opacity={colpi > 0 ? 1 : 0.15} />)}</g>}
      </Tela>
      <div style={{...testoNeon(CALDO), position: 'absolute', left: 560, width: 380, top: 600, textAlign: 'center', fontSize: 50, opacity: va(f, 0, 8, 0.3, 1) * va(f, durata, durata + 1, 1, 1)}}>La tua impresa</div>
    </AbsoluteFill>
  );
};

const Fuori: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const chi = quando(/^nessuno/i, 0.6);
  const bussa = f < 26 ? Math.max(0, Math.sin(f / 2.1)) : 0;
  return (
    <AbsoluteFill style={{background: '#16283A'}}>
      <AbsoluteFill style={{background: `radial-gradient(560px 620px at 380px 1250px, #3F6E8C, #16283A00)`}} />
      <Tela>
        {Array.from({length: 16}, (_, i) => <circle key={i} cx={(i * 263) % 520} cy={560 + ((i * 97) % 380)} r={3 + (i % 3)} fill={C.bianco} opacity={0.35 + 0.3 * Math.sin(f / 9 + i)} />)}
        <rect x={500} y={560} width={580} height={1160} fill="#2C4038" /><path d="M500 560H1080V600H500Z" fill="#385046" />
        <rect y={1700} width={W} height={220} fill="#0E1A26" />
        <Porta x={790} fuori occhi={<g transform={`translate(${va(f, 0, 12, 0, -10)} ${940 + va(f, 4, 16, 90, 0, molla)})`}><clipPath id="oblo"><circle cy={-va(f, 4, 16, 90, 0, molla)} r={96} /></clipPath><g clipPath="url(#oblo)"><Sito f={f} x={0} y={22} k={0.62} soloOcchi={0.75} palpebre={batti(f + 12, 40)} sguardo={[-0.9, 0.3]} /></g></g>} />
        <Persona a={CLIENTE} x={385} terra={1800} k={0.86} bocca={f % 10 < 5 && f > quando(/^buon/i, 0.05) ? 'fischio' : 'dritta'} sguardo={[0.8, f > chi - 6 ? -0.5 : 0]} sopracciglia={0.5} testa={f > chi - 6 ? va(f, chi - 6, chi + 6, 0, 9) : 0} manoS={[-150, -330]} manoD={[218 + bussa * 30, -580]} gomiti={[1, 1]} />
        {bussa > 0.6 && [-28, 0, 28].map((a) => <path key={a} transform={`translate(622 1296) rotate(${a})`} d="M12 0H52" stroke={C.crema} strokeWidth={10} strokeLinecap="round" />)}
      </Tela>
      <div style={{...testoNeon('#8FA59B'), position: 'absolute', left: 590, width: 350, top: 616, textAlign: 'center', fontSize: 46, textShadow: 'none'}}>La tua impresa</div>
    </AbsoluteFill>
  );
};

const FOTO = 'M190 590H470Q490 590 490 610V830Q490 850 470 850H190Q170 850 170 830V610Q170 590 190 590Z';
const CASA = 'M220 850V740L330 645L440 740V850M300 850V775H360V850';
const MAPPA = 'M610 590H890Q910 590 910 610V830Q910 850 890 850H610Q590 850 590 830V610Q590 590 610 590Z';
const SPILLO = 'M750 815C700 755 692 735 692 712A58 58 0 0 1 808 712C808 735 800 755 750 815ZM750 730A18 18 0 1 0 749 730';
const NUMERO = 'M230 940H850Q910 940 910 1000V1060Q910 1120 850 1120H230Q170 1120 170 1060V1000Q170 940 230 940Z';
const CORNETTA = 'M250 992L270 988L282 1016L266 1030Q276 1052 298 1062L312 1046L340 1058L334 1080Q322 1092 304 1086Q262 1068 244 1026Q238 1002 250 992Z';
const Insegne: React.FC<{f: number; t: [number, number, number]; via?: number}> = ({f, t, via}) => {
  const a = t.map((q, i) => (via === undefined ? va(f, q, q + 16, 0, 1) : sfarfallio(f, via + i * 7)));
  const s = (n: number) => (via === undefined ? va(a[n], 0.5, 1, 0, 1) : a[n]);
  const op = (n: number) => (via === undefined ? 1 : a[n]);
  const e = (n: number) => (via === undefined ? a[n] : 1);
  const riga: React.CSSProperties = {position: 'absolute', textAlign: 'center', fontSize: 46};
  return (
    <>
      <Tela>
        <g opacity={op(0)}><Neon d={FOTO} colore="#7CC4EA" acceso={e(0)} f={f} /><Neon d={CASA} colore="#7CC4EA" acceso={e(0)} f={f} /></g>
        <g opacity={op(1)}><Neon d={MAPPA} colore="#FF7A66" acceso={e(1)} f={f} /><Neon d={SPILLO} colore="#FF7A66" acceso={e(1)} f={f} /></g>
        <g opacity={op(2)}><Neon d={NUMERO} colore={CALDO} acceso={e(2)} f={f} w={11} /><Neon d={CORNETTA} colore={CALDO} acceso={e(2)} f={f} /></g>
      </Tela>
      <div style={{...testoNeon('#7CC4EA'), ...riga, left: 170, width: 320, top: 872, opacity: s(0)}}>I tuoi lavori</div>
      <div style={{...testoNeon('#FF7A66'), ...riga, left: 590, width: 320, top: 872, opacity: s(1)}}>Le tue zone</div>
      <div style={{...testoNeon(CALDO), ...riga, left: 360, width: 530, top: 993, fontSize: 76, opacity: s(2)}}>Il tuo numero</div>
    </>
  );
};

const Sogno: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const t: [number, number, number] = [quando(/^foto/i, 0.1), quando(/^zone/i, 0.4), quando(/^numero/i, 0.7)];
  const n = t.filter((q) => f >= q - 4).length;
  const luce = 0.7 + n * 0.12;
  const S: [number, number][] = [[-270, 130], [-250, -190], [-250, 0], [-250, -150]];
  const D: [number, number][] = [[270, 130], [260, 40], [250, -190], [250, -150]];
  const p = (l: [number, number][]) => { const da = t[n - 1] ?? 0; const q = va(f, da - 4, da + 8, 0, 1, molla); const a = l[Math.max(0, n - 1)], b = l[n]; return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q] as [number, number]; };
  return (
    <AbsoluteFill>
      <Buio f={f} y={1300} r={900} luce={luce} colore={n > 2 ? '#5A5A34' : '#2B5A4B'} />
      <Insegne f={f} t={t} />
      <Tela><Sito f={f} x={540} y={1505 + oscilla(f, 14, 46)} k={0.92} ruota={n === 1 ? -4 : n === 2 ? 4 : 0} palpebre={batti(f + 20, 66)} bocca={n === 0 ? 'parla' : 'risata'} sguardo={[[0, 0], [-0.7, -0.9], [0.7, -0.9], [0, -1]][n] as [number, number]} manoS={p(S)} manoD={p(D)} gomiti={[n === 1 || n === 3 ? -1 : 1, n >= 2 ? 1 : -1]} /></Tela>
    </AbsoluteFill>
  );
};

const Spento: React.FC = () => {
  const f = useCurrentFrame();
  const {quando, durata} = useScena();
  const buio = Math.max(quando(/^buio/i, 0.35) - 22, 4);
  const lei = quando(/^lei/i, 0.6);
  const nero = va(f, buio + 14, buio + 24, 0, 1);
  const apre = va(f, lei - 4, lei + 14, 0, 1);
  const cammina = va(f, lei - 2, durata, 470, 815, (n) => n);
  const passo = Math.sin(f / 4) * 60;
  return (
    <AbsoluteFill>
      <Buio f={f} y={1300} r={900} luce={1 - nero * 0.85} />
      <Insegne f={f} t={[0, 0, 0]} via={buio} />
      <Tela>
        {/* In fondo si apre un'altra porta, calda. */}
        <g opacity={apre}>
          <path d="M700 1500H930L1110 1920H420Z" fill={CALDO} opacity={0.22} /><rect x={700} y={900} width={230} height={600} fill={CALDO} /><rect x={724} y={924} width={182} height={576} fill="#FFE0A8" />
          <g transform={`translate(${cammina} ${1660 - va(f, lei, durata, 0, 150)}) scale(${va(f, lei, durata, 0.62, 0.46)})`} fill="#1B2A24"><circle cy={-790} r={140} /><path d="M-140 -780Q-170 -640 -120 -640H120Q170 -640 140 -780Z" /><path d="M-120 -600Q0 -660 120 -600L112 -300H-112Z" /><path d={`M-45 -320L${-45 + passo} -10M45 -320L${45 - passo} -10`} stroke="#1B2A24" strokeWidth={84} strokeLinecap="round" /></g>
        </g>
        <Sito f={f} x={va(f, lei - 10, lei + 8, 540, 290)} y={1505 + va(f, lei - 10, lei + 8, 0, -30) + oscilla(f, 14, 46)} k={0.92} soloOcchi={nero * 0.82} palpebre={nero * 0.16} sguardo={f < lei - 6 ? [0, -0.8] : [0.95, -0.4]} bocca="triste" lacrima={va(f, lei + 14, lei + 40, 0, 1, entra)} />
      </Tela>
      <div style={{...testoNeon(CALDO), position: 'absolute', left: 690, width: 250, top: 820, textAlign: 'center', fontSize: 50, opacity: apre}}>Un altro</div>
    </AbsoluteFill>
  );
};

const Barra: React.FC<{f: number; bozza: number}> = ({f, bozza}) => {
  const lettere = 'BOZZA'.slice(0, Math.max(0, Math.min(5, Math.floor((f - bozza) / 3) + 1)));
  const invia = f > bozza + 18;
  return (
    <div style={{...testo, position: 'absolute', left: 150, top: 640, width: 780, height: 190, boxSizing: 'border-box', borderRadius: 95, background: C.crema, display: 'flex', alignItems: 'center', padding: '0 30px', gap: 26, boxShadow: `0 0 ${60 + lettere.length * 26}px ${CALDO}${lettere ? 'AA' : '44'}`}}>
      <svg width={120} height={120} viewBox="-60 -60 120 120"><circle r={58} fill={C.salvia} /><circle cy={-12} r={20} fill={C.crema} /><path d="M-38 40Q-34 12 0 12T38 40Z" fill={C.crema} /></svg>
      <div style={{flex: 1, whiteSpace: 'pre', fontSize: lettere ? 118 : 46, fontWeight: lettere ? 900 : 600, color: lettere ? C.nero : '#8C938C', lineHeight: 1}}>{lettere || 'Aggiungi un commento'}<span style={{display: 'inline-block', width: 6, height: lettere ? 96 : 50, marginLeft: 6, verticalAlign: 'middle', background: C.arancio, opacity: Math.floor(f / 8) % 2}} /></div>
      <svg width={110} height={110} viewBox="-55 -55 110 110" style={{transform: `scale(${invia ? va(f, bozza + 18, bozza + 24, 0.8, 1, molla) : 1})`}}><circle r={53} fill={lettere ? C.arancio : '#D9DDD6'} /><path d="M0 28V-24M-22 -4L0 -27L22 -4" fill="none" stroke={C.bianco} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );
};

const Parola: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const barra = Math.max(quando(/^basta/i, 0.35) - 4, 6);
  const bozza = quando(/^bozza/i, 0.8);
  const n = Math.max(0, Math.min(5, Math.floor((f - bozza) / 3) + 1));
  const invia = bozza + 18;
  const scintilla = va(f, invia, invia + 12, 0, 1, entra);
  return (
    <AbsoluteFill>
      <Buio f={f} y={1350} r={760 + n * 60} luce={0.3 + va(f, barra, barra + 20, 0, 0.35) + n * 0.1} colore={n ? '#6B5426' : '#2B5A4B'} />
      <Tela>
        <Sito f={f} x={540 + (n ? oscilla(f, n * 1.6, 2.4) : 0)} y={1360 + oscilla(f, 14, 46)} k={1.12} soloOcchi={va(f, barra, barra + 24, 0.82, 0)} palpebre={batti(f + 14, 58)} sguardo={f < barra ? [0, 0.1] : [0, -1]} bocca={n ? 'risata' : f < barra ? 'triste' : 'sorriso'} manoS={[-262, 130 - n * 34]} manoD={[262, 130 - n * 34]} gomiti={[n > 2 ? -1 : 1, n > 2 ? 1 : -1]} />
        {f > invia && <g transform={`translate(${865 - scintilla * 325} ${735 + scintilla * 560})`}><circle r={60} fill={CALDO} opacity={0.25} /><circle r={26} fill={C.bianco} /></g>}
      </Tela>
      <div style={{opacity: va(f, barra, barra + 8, 0, 1), transform: `scale(${va(f, barra, barra + 12, 0.85, 1, molla)})`, transformOrigin: '540px 735px', position: 'absolute', inset: 0}}><Barra f={f} bozza={bozza} /></div>
    </AbsoluteFill>
  );
};

const Eccomi: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const invito = quando(/^gratis/i, 0.6) + 8;
  const r = va(f, 0, 14, 60, 1900, esce);
  const su = f < 40 ? salta(f, 13, 110) : salta(f, 16, 22);
  const col = [C.arancio, '#7FB069', '#7CC4EA', '#F2C14E', C.rosso];
  return (
    <AbsoluteFill style={{background: NOTTE}}>
      <AbsoluteFill style={{clipPath: `circle(${r}px at 540px 1300px)`, background: '#FCE9C8'}}>
        <Tela>
          <g transform={`translate(540 1300) rotate(${f * 0.35})`}>{Array.from({length: 14}, (_, i) => <path key={i} d="M0 0L-170 -1700H170Z" transform={`rotate(${(i * 360) / 14})`} fill="#FFDCA0" />)}</g>
          <path d={`M0 ${H}V1690Q540 1610 1080 1690V${H}Z`} fill="#A9C99A" /><path d={`M0 ${H}V1790Q540 1720 1080 1790V${H}Z`} fill="#8DB67D" />
          {Array.from({length: 30}, (_, i) => { const a = (i * 137.5 * Math.PI) / 180; const d = va(f, 0, 26, 0, 380 + (i % 6) * 95, esce); return <rect key={i} x={-13} y={-20} width={26} height={40} rx={7} fill={col[i % 5]} opacity={va(f, 34, 60, 1, 0)} transform={`translate(${540 + Math.cos(a) * d} ${1250 + Math.sin(a) * d + f * f * 0.22}) rotate(${i * 40 + f * 9})`} />; })}
          <Persona a={MURATORE} x={190} terra={1850} k={va(f, 8, 20, 0, 0.56, molla)} bocca="risata" sguardo={[0.8, -0.4]} manoS={[-170, -340]} manoD={[210, -700 + oscilla(f, 30, 7)]} gomiti={[1, 1]} />
          <Persona a={CLIENTE} x={895} terra={1850} k={va(f, 12, 24, 0, 0.56, molla)} bocca="risata" sguardo={[-0.8, -0.4]} manoS={[-205, -700 + oscilla(f, 30, 7)]} manoD={[170, -340]} gomiti={[-1, -1]} />
          <ellipse cx={540} cy={1826} rx={190 - su * 0.6} ry={24} fill="#00000022" />
          <Sito f={f} x={540} y={1400 - su} k={1.05} vivo={1} ruota={oscilla(f, 3, 13)} bocca="risata" palpebre={batti(f + 20, 60)} sguardo={[0, f < 30 ? -0.3 : 0]} manoS={[-268, -150 + oscilla(f, 30, 6)]} manoD={[268, -150 - oscilla(f, 30, 6)]} gomiti={[-1, 1]} />
        </Tela>
        <div style={{...testo, position: 'absolute', left: 150, width: 780, top: 600, height: 250, boxSizing: 'border-box', borderRadius: 60, background: C.nero, color: C.crema, textAlign: 'center', paddingTop: 26, transform: `scale(${va(f, invito, invito + 11, 0, 1, molla) * (f > invito + 16 ? 1 + Math.max(0, Math.sin((f - invito) / 4.5)) * 0.025 : 1)})`, transformOrigin: '50% 100%'}}>
          <div style={{fontSize: 62, fontWeight: 750}}>Commenta</div><div style={{fontSize: 146, fontWeight: 900, lineHeight: 0.92, color: C.arancio}}>BOZZA</div>
          <svg width={80} height={52} viewBox="0 0 80 52" style={{position: 'absolute', left: 350, bottom: -44}}><path d="M0 0H80L40 50Z" fill={C.nero} /></svg>
        </div>
        <div style={{position: 'absolute', left: 390, top: 535, opacity: 0}} />
        <div style={{position: 'absolute', left: 405, top: 905, opacity: va(f, invito + 6, invito + 14, 0, 1)}}><Scritta f={f - invito - 4} larghezza={270} /></div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const nonEsisto: DefVideo = {
  id: '18-non-esisto',
  voce,
  netto: true,
  buio: [0, 1, 2, 3, 4, 5],
  coda: 50,
  titolo: 'Il tuo sito non esiste',
  fotoCopertina: 12,
  scene: [
    {C: Presenta},
    {C: Maniglia, suoni: (q) => { const a = q(/^aprire/i, 0.6); return [{da: a + 4, nome: 'giu', volume: 0.1}]; }},
    {C: Fuori, suoni: () => [2, 15].map((da) => ({da, nome: 'colpo' as const, volume: 0.16}))},
    {C: Sogno, suoni: (q) => [q(/^foto/i, 0.1), q(/^zone/i, 0.4), q(/^numero/i, 0.7)].map((da) => ({da, nome: 'ding' as const, volume: 0.13}))},
    {C: Spento, suoni: (q) => { const b = Math.max(q(/^buio/i, 0.35) - 22, 4); return [0, 7, 14].map((d) => ({da: b + d, nome: 'giu' as const, volume: 0.14})); }},
    {C: Parola, suoni: (q) => { const b = q(/^bozza/i, 0.8); return [...[0, 3, 6, 9, 12].map((d) => ({da: b + d, nome: 'tasto' as const, volume: 0.22})), {da: b + 18, nome: 'pop', volume: 0.35}]; }},
    {C: Eccomi, suoni: (q) => [{da: 0, nome: 'ding', volume: 0.3}, {da: 2, nome: 'pop', volume: 0.35}, {da: q(/^gratis/i, 0.6) + 8, nome: 'pop', volume: 0.3}]},
  ],
};
