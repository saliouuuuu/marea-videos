import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {DefVideo} from '../../Video';
import {BoccaForma, CLIENTE, Cervello, MURATORE, Occhi, Persona} from '../../componenti/Persona';
import {Raggi, oscilla, salta} from '../../componenti/Stickman';
import {scenaFinale} from '../../scene/comuni';
import {useScena} from '../../tempi';
import {C, FONT, H, W, entra, esce, molla, va} from '../../tema';
import voce from './voce.json';

const ROSSO = '#E5402F';
const LEGNO = '#8A5A3A';
const VERDE = '#7FB069';
const testo: React.CSSProperties = {fontFamily: FONT, color: C.nero, letterSpacing: '-0.02em', lineHeight: 1.08};

/** Il piede visto da vicino. Il mignolo ha una faccia e un suo casco. `botta`: 0-1, `gonfio`: 0-1. */
const Piede: React.FC<{f: number; schiaccia?: number; gonfio?: number; raggix?: boolean; paura?: boolean; urla?: boolean}> = ({f, schiaccia = 0, gonfio = 0, raggix, paura, urla}) => {
  const pelle = raggix ? '#9DB9CC' : MURATORE.pelle;
  const ombra = raggix ? '#8AA9BE' : MURATORE.ombra;
  const dita: [number, number, number][] = [[-190, 1450, 195], [95, 1470, 150], [320, 1485, 132], [525, 1495, 124]];
  const rosso = (n: number) => `rgb(${237 - n * 8} ${180 - n * 105} ${138 - n * 82})`;
  const col = raggix ? '#E9776A' : rosso(gonfio);
  const r = 128 * (1 + gonfio * 0.2 + (gonfio ? oscilla(f, 0.03, 9) : 0));
  return (
    <g>
      <path d="M-420 1560V640L-60 560C120 760 420 960 640 1150C800 1270 850 1380 850 1500V1600H-420Z" fill={pelle} />
      <path d="M-60 560C120 760 420 960 640 1150C800 1270 850 1380 850 1500L760 1480C700 1300 420 1160 200 1010C60 900 -60 760 -160 580Z" fill={ombra} opacity={0.5} />
      {!raggix && <path d="M-420 760V380H40L-20 600Q-180 700 -420 760Z" fill={MURATORE.pantaloni} />}
      {raggix && (
        <g stroke="#F7FBFD" strokeLinecap="round" fill="none">
          {dita.map(([x, y, w], i) => <g key={x}><path d={`M${-230 + i * 95} ${690 + i * 95}L${x + 10} ${y - w * 0.95}`} strokeWidth={44 - i * 5} /><path d={`M${x} ${y - w * 0.45}V${y + w * 0.35}`} strokeWidth={48 - i * 5} /></g>)}
          <path d="M260 1040L690 1330" strokeWidth={26} />
        </g>
      )}
      {!raggix && dita.map(([x, y, w]) => <g key={x}><ellipse cx={x} cy={y} rx={w * 0.86} ry={w} fill={pelle} /><path d={`M${x + w * 0.5} ${y - w * 0.8}Q${x + w * 1.05} ${y} ${x + w * 0.4} ${y + w * 0.88}Q${x + w * 0.72} ${y} ${x + w * 0.5} ${y - w * 0.8}Z`} fill={ombra} /><path d={`M${x - w * 0.42} ${y + w * 0.1}Q${x} ${y - w * 0.16} ${x + w * 0.42} ${y + w * 0.1}V${y + w * 0.44}Q${x} ${y + w * 0.74} ${x - w * 0.42} ${y + w * 0.44}Z`} fill="#F9DCC6" /></g>)}
      <g transform={`translate(${735 - gonfio * 10} 1500) scale(${(r / 128) * (1 - schiaccia * 0.36)} ${(r / 128) * (1 + schiaccia * 0.22)})`}>
        <ellipse rx={118} ry={132} fill={col} /><path d="M58 -114Q122 0 48 121Q88 0 58 -114Z" fill="#00000020" />
        <g transform="translate(0 -14)"><Occhi pelle={ombra} dist={42} r={33} sbarrati={paura || urla} sguardo={urla ? [0, -0.3] : [1, 0.1]} sopracciglia={paura || urla ? 1 : 0.2} palpebre={0} /></g>
        <g transform={`translate(0 ${urla ? 56 : 66}) scale(${urla ? 0.95 : 0.8})`}><BoccaForma b={urla ? 'urlo' : paura ? 'triste' : 'sorriso'} /></g>
        <g transform="translate(0 -52) scale(0.86)"><path d="M-110 -34C-112 -158 112 -158 110 -34Z" fill={C.arancio} /><path d="M-20 -124Q0 -140 20 -124L16 -34H-16Z" fill="#FFB27C" /><rect x={-134} y={-50} width={268} height={28} rx={14} fill="#E56F22" /></g>
        {urla && [-1, 1].map((l) => { const t = (f / 13 + (l > 0 ? 0.5 : 0)) % 1; return <path key={l} transform={`translate(${l * (70 + t * 90)} ${-10 + t * t * 130}) rotate(${-l * 28})`} opacity={1 - t * 0.7} d="M0 -22Q17 4 0 14Q-17 4 0 -22Z" fill="#6FB9E0" />; })}
      </g>
    </g>
  );
};

const Stanza: React.FC<{muro?: string}> = ({muro = '#CFE3DF'}) => (
  <g><rect width={W} height={H} fill={muro} /><rect y={1640} width={W} height={280} fill="#D9B48C" /><rect y={1604} width={W} height={42} fill="#F5F1E8" /></g>
);

const Botta: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const t0 = quando(/^spigolo/i, 0.45) + 12;
  // Al rallentatore fino all'ultimo, poi di colpo.
  const x = f < t0 - 3 ? va(f, 0, t0 - 3, -330, -120, (n) => n) : f < t0 ? va(f, t0 - 3, t0, -120, 12, entra) : va(f, t0 + 2, t0 + 11, 12, -90, esce);
  const dopo = f - t0;
  const trema = dopo >= 0 && dopo < 16 ? oscilla(dopo, 26 * (1 - dopo / 16), 3.4) : 0;
  const zoom = va(f, 0, t0, 1, 1.07, (n) => n);
  return (
    <AbsoluteFill style={{background: '#CFE3DF'}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <g transform={`translate(${trema} ${-trema * 0.5}) translate(800 1500) scale(${zoom}) translate(-800 -1500)`}>
          <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#CFE3DF" /><rect x={-100} y={1640} width={W + 200} height={380} fill="#D9B48C" /><rect x={-100} y={1600} width={W + 200} height={44} fill="#F5F1E8" />
          <ellipse cx={440 + x} cy={1652} rx={520} ry={26} fill="#00000022" />
          {/* Lo spigolo: la gamba del mobile. */}
          <g><path d="M868 640H1200V1660H868Z" fill={LEGNO} /><path d="M868 640H914V1660H868Z" fill="#A8734C" /><path d="M820 600H1200V712H820Z" fill="#74492D" /><path d="M820 600H1200V632H820Z" fill="#9A6742" /><circle cx={1000} cy={860} r={26} fill="#F2C14E" /></g>
          <g transform={`translate(${x} 0)`}><Piede f={f} paura={dopo < 0} urla={dopo >= 0} gonfio={va(f, t0, t0 + 12, 0, 1, molla)} schiaccia={dopo >= -1 ? va(f, t0, t0 + 9, 1, 0, esce) : 0} /></g>
          {dopo >= 0 && dopo < 18 && <Raggi x={852} y={1480} r={va(dopo, 0, 14, 60, 300, esce)} lungo={100} n={14} colore={ROSSO} spesso={24} opaco={va(dopo, 10, 18, 1, 0)} />}
        </g>
        {dopo >= 0 && dopo < 4 && <rect width={W} height={H} fill={C.bianco} opacity={0.75 - dopo * 0.19} />}
      </svg>
      {dopo >= 3 && <div style={{...testo, position: 'absolute', left: 206, top: 650, fontSize: 168, fontWeight: 900, color: ROSSO, transform: `rotate(-8deg) scale(${va(dopo, 3, 11, 0, 1, molla) + oscilla(f, 0.02, 7)})`}}>AHIA!</div>}
    </AbsoluteFill>
  );
};

const Etichetta: React.FC<{x: number; y: number; k: number; colore?: string; children: React.ReactNode}> = ({x, y, k, colore = C.bianco, children}) => (
  <div style={{...testo, position: 'absolute', left: x, top: y, background: colore, borderRadius: 24, padding: '14px 28px 18px', fontSize: 56, fontWeight: 850, whiteSpace: 'nowrap', transform: `scale(${k})`, boxShadow: '0 10px 0 #0000001f'}}>{children}</div>
);

const Spiega: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const ciccia = quando(/^ciccia/i, 0.35);
  const botta = Math.max(quando(/^botta/i, 0.6), ciccia + 10);
  const spinta = f >= botta ? Math.abs(Math.sin((f - botta) / 5)) : 0;
  return (
    <AbsoluteFill style={{background: '#DCE9EF'}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        {Array.from({length: 13}, (_, i) => <path key={i} d={`M${i * 90} 0V${H}M0 ${i * 160}H${W}`} stroke="#C8DAE3" strokeWidth={4} />)}
        <g transform={`translate(${-60 - spinta * 8} 0)`}>
          <Piede f={f} raggix urla gonfio={0.7} schiaccia={spinta * 0.25} />
          <circle cx={735} cy={1500} r={205 + oscilla(f, 10, 16)} fill="none" stroke={ROSSO} strokeWidth={14} strokeDasharray="34 26" opacity={0.85} />
        </g>
        {f >= ciccia && <path d="M250 800Q330 1130 560 1370" fill="none" stroke={C.nero} strokeWidth={10} strokeLinecap="round" strokeDasharray="600" strokeDashoffset={va(f, ciccia + 3, ciccia + 13, 600, 0)} />}
        {/* Tutta la forza finisce sullo stesso punto. */}
        {f >= botta && [-46, -23, 0, 23, 46].map((g, i) => (
          <g key={g} transform={`translate(690 1500) rotate(${g}) translate(${330 - va(f, botta + i, botta + i + 8, 260, 0, esce) * -1 - spinta * 46} 0)`}>
            <path d="M-120 0L-52 -46V-19H60V19H-52V46Z" fill={ROSSO} />
          </g>
        ))}
      </svg>
      {f >= ciccia && <Etichetta x={160} y={680} k={va(f, ciccia, ciccia + 8, 0, 1, molla)}>Poca ciccia</Etichetta>}
      {f >= botta && <Etichetta x={478} y={900} k={va(f, botta, botta + 8, 0, 1, molla)} colore="#F6B7AE">Tutta la botta</Etichetta>}
    </AbsoluteFill>
  );
};

/** La sala comandi nella testa. */
const Cabina: React.FC<{f: number; acceso: number; titolo: string; sotto: string; schermo: string; children?: React.ReactNode; premi?: number}> = ({f, acceso, titolo, sotto, schermo, children, premi = 0}) => {
  const lampo = acceso * (0.5 + 0.5 * Math.sin(f / 2.6));
  return (
    <AbsoluteFill style={{background: '#E4DDF0'}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={i * 190 - 30} y={540} width={8} height={1000} fill="#D3C9E4" />)}
        <rect width={W} height={H} fill={ROSSO} opacity={lampo * 0.22} />
        <g transform="translate(540 1130)">{children}</g>
        {/* Il banco con il bottone. */}
        <path d="M60 1480H1020L1120 1960H-40Z" fill="#7C6BA0" /><path d="M60 1480H1020L1034 1540H46Z" fill="#9584B8" />
        {[0, 1, 2].map((i) => <g key={i}><circle cx={190 + i * 95} cy={1640} r={30} fill={acceso > 0 && (Math.floor(f / 4) + i) % 3 === 0 ? '#F2C14E' : '#5F5082'} /><rect x={158 + i * 95} y={1700} width={64} height={18} rx={9} fill="#5F5082" /></g>)}
        <ellipse cx={740} cy={1690} rx={165} ry={62} fill="#4B3E69" /><path d={`M610 ${1632 + premi * 34}V1682A130 48 0 0 0 870 1682V${1632 + premi * 34}Z`} fill="#A92B1E" /><ellipse cx={740} cy={1632 + premi * 34} rx={130} ry={48} fill={ROSSO} />
      </svg>
      <div style={{...testo, position: 'absolute', left: 170, top: 548, width: 740, height: 236, boxSizing: 'border-box', borderRadius: 34, background: schermo, border: `14px solid #4B3E69`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, textAlign: 'center'}}>
        <div style={{fontSize: 80, fontWeight: 900, transform: `scale(${1 + acceso * oscilla(f, 0.03, 8)})`}}>{titolo}</div><div style={{fontSize: 44, fontWeight: 650}}>{sotto}</div>
      </div>
    </AbsoluteFill>
  );
};

const Braccia: React.FC<{a: [number, number]; b: [number, number]}> = ({a, b}) => (
  <g stroke="#D9788A" strokeWidth={34} strokeLinecap="round" fill="none"><path d={`M-180 70Q-280 150 ${a[0]} ${a[1]}`} /><path d={`M180 70Q300 150 ${b[0]} ${b[1]}`} /><circle cx={a[0]} cy={a[1]} r={14} fill="#D9788A" /><circle cx={b[0]} cy={b[1]} r={14} fill="#D9788A" /></g>
);

const Allarme: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const suona = quando(/allarme/i, 0.35);
  const urla = suona + 26;
  if (f < urla) {
    const giu = va(f, suona - 5, suona, 0, 1, entra);
    return (
      <Cabina f={f} acceso={f >= suona ? 1 : 0} premi={f >= suona ? 1 : 0} titolo={f >= suona ? 'ALLARME!' : 'Messaggio'} sotto={f >= suona ? 'Mignolo colpito' : 'da: piede destro'} schermo={f >= suona ? '#F6A79C' : '#DDEBD2'}>
        <Cervello f={f} bocca={f >= suona ? 'urlo' : 'dritta'} sbarrati={f >= suona} sopracciglia={f >= suona ? 1 : -0.4} sguardo={f >= suona ? [0, 0] : [0, -1]} />
        <Braccia a={[-300, f >= suona ? -90 + oscilla(f, 30, 5) : 260]} b={[200, 330 + giu * 170]} />
      </Cabina>
    );
  }
  const g = f - urla;
  const su = salta(g, 11, 70);
  return (
    <AbsoluteFill style={{background: '#CFE3DF'}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <Stanza />
        <rect x={90} y={760} width={210} height={250} fill="#FFFFFF" /><path d="M106 994V776H284V994Z" fill="#A9CBD3" /><path d="M106 994L176 890L220 940L250 905L284 960V994Z" fill={VERDE} />
        <ellipse cx={540} cy={1790} rx={210 - su} ry={22} fill="#00000025" />
        <Raggi x={540 + oscilla(g, 26, 22)} y={1060 - su} r={250} lungo={60 + oscilla(g, 16, 6)} n={15} colore={ROSSO} spesso={16} />
        <Persona a={MURATORE} x={520 + oscilla(g, 26, 22)} terra={1780 - su} k={0.94} ruota={oscilla(g, 5, 22)} bocca="urlo" sbarrati sopracciglia={1} lacrime={g + 1} testa={oscilla(g, 7, 11)}
          piedeS={[-46, 0]} piedeD={[70, -215]} ginocchia={[1, -1]} manoS={[-22, -262]} manoD={[62, -300]} gomiti={[1, -1]} male />
      </svg>
    </AbsoluteFill>
  );
};

const Silenzio: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const cerca = Math.max(quando(/^cerca/i, 0.5), 12);
  const nulla = Math.max(quando(/^trova/i, 0.68), cerca + 14);
  const altro = Math.max(quando(/^altro/i, 0.92), nulla + 14);
  const cliente = quando(/^cliente/i, 0.42);
  const su = va(f, cliente - 12, cliente - 2, 1, 0, esce);
  const scritta = 'impresa edile vicina'.slice(0, Math.round(va(f, cerca - 8, nulla - 6, 0, 20, (t) => t)));
  const riga: React.CSSProperties = {borderRadius: 22, height: 104, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 42, fontWeight: 800};
  return (
    <AbsoluteFill style={{background: '#F0E2CC'}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        {/* Sotto: lui sul divano, beato. */}
        <g transform={`translate(0 ${-su * 200}) `}>
          <rect y={1000} width={W} height={920} fill="#F0E2CC" /><rect y={1810} width={W} height={400} fill="#D9B48C" />
          <g><rect x={90} y={1400} width={640} height={340} rx={70} fill="#5E8C7A" /><rect x={60} y={1540} width={110} height={270} rx={48} fill="#4C7565" /><rect x={650} y={1540} width={110} height={270} rx={48} fill="#4C7565" /><rect x={130} y={1640} width={560} height={150} rx={40} fill="#6C9C89" /></g>
          <Persona a={MURATORE} x={380} terra={1838} k={0.66} anca={[0, -250]} piedeS={[190, 0]} piedeD={[560, -120]} ginocchia={[-1, -1]} manoS={[-170, -300]} manoD={[215, -440]} gomiti={[1, 1]} benda palpebre={0.52} bocca="fischio" sguardo={[0.4, 0.2]} testa={oscilla(f, 3, 40)}
            oggetto={<g transform="translate(34 -20)"><path d="M-34 -44H42V30Q4 50 -34 30Z" fill={C.arancio} /><path d="M42 -26Q78 -10 42 16" fill="none" stroke={C.arancio} strokeWidth={13} /><path d={`M-10 -66Q${oscilla(f, 14, 30)} -96 -6 -122M20 -66Q${30 + oscilla(f, 14, 30)} -96 22 -122`} fill="none" stroke="#B9A78C" strokeWidth={8} strokeLinecap="round" /></g>} />
          <g><rect x={690} y={1738} width={170} height={82} rx={30} fill="#C9785A" /></g>
          {[0, 1].map((i) => { const t = ((f + i * 20) % 40) / 40; return <g key={i} transform={`translate(${560 + t * 120 + i * 30} ${1330 - t * 110}) scale(1.3)`} opacity={Math.sin(t * Math.PI)}><path d="M0 0V-46L26 -54V-8" fill="none" stroke={C.nero} strokeWidth={7} /><ellipse cx={-8} cy={0} rx={10} ry={8} fill={C.nero} /><ellipse cx={18} cy={-8} rx={10} ry={8} fill={C.nero} /></g>; })}
        </g>
        {/* Sopra: intanto, da un'altra parte. */}
        <g transform={`translate(0 ${-su * 1200})`}>
          <clipPath id="sopra"><rect x={0} y={0} width={W} height={1110} /></clipPath>
          <g clipPath="url(#sopra)"><rect width={W} height={1110} fill="#C9DDE6" /><path d="M0 860H120V760H250V900H380V700H520V1110H0Z" fill="#B7CFDB" />
            <Persona a={CLIENTE} x={300} terra={1530} k={0.84} bocca={f < nulla ? 'dritta' : f < altro ? 'triste' : 'sorriso'} sguardo={[0.9, 0.2]} palpebre={0.15} sopracciglia={f >= nulla && f < altro ? 0.8 : 0} manoD={f < altro ? [205, -560] : [176, -740]} gomiti={[1, 1]}
              oggetto={<g transform={`rotate(${f < altro ? -12 : 14})`}><rect x={-38} y={-88} width={76} height={136} rx={14} fill={C.nero} /><rect x={-30} y={-76} width={60} height={110} rx={6} fill={f < altro ? '#EAF3F6' : VERDE} /></g>} />
          </g>
          <rect y={1104} width={W} height={16} fill={C.nero} />
        </g>
      </svg>
      <div style={{...testo, position: 'absolute', left: 490, top: 574 - su * 1200, width: 440, boxSizing: 'border-box', background: C.bianco, borderRadius: 36, border: `12px solid ${C.nero}`, padding: 20, display: 'flex', flexDirection: 'column', gap: 18, height: 480}}>
        <div style={{...riga, justifyContent: 'flex-start', padding: '0 22px', background: '#EEF1F2', borderRadius: 52, fontSize: 38, fontWeight: 650, whiteSpace: 'pre'}}>{scritta}<span style={{width: 5, height: 44, marginLeft: 3, background: C.arancio}} /></div>
        {f >= nulla && <div style={{...riga, height: 128, flexDirection: 'column', background: '#F9D5CF', transform: `scale(${va(f, nulla, nulla + 7, 0.6, 1, molla)})`}}><div>Tu</div><div style={{fontSize: 36, fontWeight: 650, color: '#B02A1C'}}>non trovato</div></div>}
        {f >= altro && <div style={{...riga, height: 134, flexDirection: 'column', background: VERDE, transform: `scale(${va(f, altro, altro + 7, 0.6, 1, molla)})`}}><div>Un altro</div><div style={{fontSize: 36, fontWeight: 650}}>sta squillando</div></div>}
      </div>
    </AbsoluteFill>
  );
};

const Dorme: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Cabina f={f} acceso={0} titolo="Tutto bene" sotto="Clienti persi: chi lo sa?" schermo="#CFCBD8">
      <g transform={`translate(0 ${120 + oscilla(f, 6, 50)}) rotate(9)`}><Cervello f={f} palpebre={1} bocca="fischio" /></g>
      <Braccia a={[-250, 350]} b={[250, 350]} />
      {[0, 1, 2].map((i) => { const t = ((f + i * 16) % 48) / 48; return <path key={i} transform={`translate(${190 + t * 150} ${-90 - t * 190}) scale(${0.7 + t * 0.9})`} opacity={Math.sin(t * Math.PI)} d="M-24 -26H24L-24 26H24" fill="none" stroke="#4B3E69" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />; })}
    </Cabina>
  );
};

const Trovato: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const t0 = quando(/^trovarti/i, 0.5);
  const felice = f >= t0;
  const su = felice ? salta(f - t0, 14, 60) : 0;
  return (
    <AbsoluteFill style={{background: '#CFE3DF'}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <Stanza />
        {felice && <Raggi x={540} y={1130 - su} r={230 + oscilla(f, 14, 12)} lungo={70} n={16} colore={C.bianco} spesso={20} />}
        <ellipse cx={540} cy={1826} rx={200 - su * 0.8} ry={22} fill="#00000025" />
        <Persona a={MURATORE} x={540} terra={1816 - su} k={0.88} benda bocca={felice ? 'risata' : 'sorriso'} palpebre={felice ? 0 : 0.25} sguardo={felice ? [0.4, -0.7] : [1, 0]} testa={felice ? oscilla(f, 6, 14) : 4}
          manoS={felice ? [-215, -760 + oscilla(f, 26, 9)] : [-160, -330]} manoD={felice ? [225, -740] : [180, -470]} gomiti={felice ? [-1, 1] : [1, 1]} piedeD={[62 + (felice ? 26 : 0), 0]}
          oggetto={<g transform={`rotate(${8 + (felice ? oscilla(f, 12, 3) : 0)})`}><rect x={-44} y={-112} width={88} height={160} rx={16} fill={C.nero} /><rect x={-35} y={-98} width={70} height={132} rx={8} fill={felice ? VERDE : '#7E8A8C'} /></g>} />
      </svg>
      {felice && (
        <div style={{...testo, position: 'absolute', left: 200, top: 556, width: 680, boxSizing: 'border-box', background: C.bianco, borderRadius: '44px 44px 44px 12px', padding: '26px 36px 32px', boxShadow: '0 12px 0 #0000001f', transform: `scale(${va(f, t0, t0 + 9, 0, 1, molla)})`, transformOrigin: '70% 100%'}}>
          <div style={{fontSize: 44, fontWeight: 650}}>Ho visto il tuo sito.</div><div style={{fontSize: 68, fontWeight: 900}}>Sei libero?</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const mignolo: DefVideo = {
  id: '08-mignolo',
  voce,
  titolo: 'Perché fa così male?',
  scene: [
    {C: Botta, suoni: (q) => { const t = q(/^spigolo/i, 0.45) + 12; return [{da: t, nome: 'colpo', volume: 0.5}, {da: t + 3, nome: 'boing', volume: 0.2}]; }},
    {
      C: Spiega,
      suoni: (q) => {
        const c = q(/^ciccia/i, 0.35);
        const b = Math.max(q(/^botta/i, 0.6), c + 10);
        return [{da: c, nome: 'pop', volume: 0.34}, {da: b, nome: 'pop', volume: 0.34}, {da: b + 5, nome: 'colpo', volume: 0.22}, {da: b + 21, nome: 'colpo', volume: 0.16}];
      },
    },
    {C: Allarme, suoni: (q) => { const s = q(/allarme/i, 0.35); return [{da: s, nome: 'pop', volume: 0.4}, {da: s + 2, nome: 'squillo', volume: 0.2}, {da: s + 26, nome: 'boing', volume: 0.22}, {da: s + 37, nome: 'boing', volume: 0.16}]; }},
    {
      C: Silenzio,
      suoni: (q) => {
        const cerca = Math.max(q(/^cerca/i, 0.5), 12);
        const nulla = Math.max(q(/^trova/i, 0.68), cerca + 14);
        const altro = Math.max(q(/^altro/i, 0.92), nulla + 14);
        return [...Array.from({length: 7}, (_, i) => ({da: cerca - 8 + i * 3, nome: 'tasto' as const, volume: 0.16})), {da: nulla, nome: 'giu', volume: 0.18}, {da: altro, nome: 'pop', volume: 0.34}, {da: altro + 5, nome: 'squillo', volume: 0.08}];
      },
    },
    {C: Dorme},
    {C: Trovato, suoni: (q) => [{da: q(/^trovarti/i, 0.5), nome: 'squillo', volume: 0.16}, {da: q(/^trovarti/i, 0.5) + 3, nome: 'pop', volume: 0.34}]},
    scenaFinale({
      omino: (f, scrivimi, salto) => {
        const via = f > scrivimi;
        return <Persona a={MURATORE} x={540} terra={1838 - salto + va(f, 4, 18, 700, 0, molla)} k={0.61} benda bocca={via ? 'risata' : 'sorriso'} sguardo={via ? [0, 0] : [0, -0.9]} testa={via ? oscilla(f, 4, 24) : 0}
          manoS={via ? [-235, -560 + oscilla(f, 24, 14)] : [-165, -340]} manoD={via ? [235, -600] : [165, -340]} gomiti={via ? [-1, 1] : [1, -1]} />;
      },
    }),
  ],
};
