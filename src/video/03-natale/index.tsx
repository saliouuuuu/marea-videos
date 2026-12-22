import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {DefVideo} from '../../Video';
import {Scritta, Simbolo} from '../../componenti/Logo';
import {Neve} from '../../componenti/Neve';
import {Ombra, P, Raggi, Stickman, inPiedi, oscilla, posa, salta} from '../../componenti/Stickman';
import {useScena} from '../../tempi';
import {C, FONT, H, W, entra, esce, molla, va} from '../../tema';
import voce from './voce.json';

const CIELO = '#A9C6CC';
const LUCI = ['#F2C14E', C.rosso, '#6EA8C9', '#7FB069'];
const contorno = {stroke: C.nero, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const TERRA = 1700;
const CODA = 80;

const Stella: React.FC<{x: number; y: number; k: number; gira?: number}> = ({x, y, k, gira = 0}) => (
  <path transform={`translate(${x} ${y}) rotate(${gira}) scale(${k})`} d="M0 -60L18 -20L60 -16L28 12L38 54L0 32L-38 54L-28 12L-60 -16L-18 -20Z" fill="#F2C14E" {...contorno} strokeWidth={9} />
);

const Albero: React.FC = () => (
  <g {...contorno} strokeWidth={9}>
    <rect x={-16} y={82} width={32} height={34} fill={C.legnoScuro} />
    <path d="M0 -96L58 -26H34L78 34H50L94 88H-94L-50 34H-78L-34 -26H-58Z" fill="#5E8F5A" />
    {([[-8, -30], [24, 20], [-32, 34], [50, 66], [-4, 68], [-56, 72]] as P[]).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={10} fill={LUCI[i % 4]} strokeWidth={5} />)}
  </g>
);

/** Il cartello "Super offerta" che si gira e diventa un albero di Natale. */
const Cartello: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const gira = quando(/vendo/i, 0.6);
  const q = va(f, gira, gira + 11, 0, 1);
  const dietro = q > 0.5;
  const largo = Math.max(0.03, Math.abs(Math.cos(q * Math.PI)));
  const salto = f > gira + 6 ? salta(f - gira - 6, 14, 36) : 0;
  const p = {...inPiedi(540, TERRA, 1.5), manoS: [540 - 262 * largo, 905] as P, manoD: [540 + 262 * largo, 905] as P, testa: oscilla(f, 3, 18)};
  return (
    <AbsoluteFill style={{background: '#F4D9A6'}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <g transform="translate(540 1000)" fill="#F0CD8D">
          {Array.from({length: 12}, (_, i) => <path key={i} transform={`rotate(${i * 30 + f * 0.35})`} d="M0 0L-190 -1500H190Z" />)}
        </g>
        <path d={`M-20 ${TERRA}H1100V1980H-20Z`} fill={C.bianco} {...contorno} strokeWidth={10} />
        <Ombra x={540} y={TERRA + 16} r={165 - salto} />
        {dietro && f < gira + 18 && <Raggi x={540} y={760} r={va(f, gira + 6, gira + 17, 250, 330, esce)} lungo={56} n={14} colore={C.arancio} spesso={16} />}
        <g transform={`translate(0 ${-salto})`}>
          <Stickman p={p} k={1.5} cappello="babbo" faccia={dietro ? 'felice' : 'concentrato'} gomiti={[1, -1]} />
        </g>
      </svg>
      <div style={{position: 'absolute', left: 260, top: 630 - salto, width: 560, height: 276, transform: `scaleX(${largo}) rotate(${oscilla(f, 1.4, 9)}deg)`, borderRadius: 30, border: `12px solid ${C.nero}`, background: dietro ? C.crema : C.rosso, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, color: C.bianco, fontWeight: 900, lineHeight: 0.95, letterSpacing: '-0.02em'}}>
        {dietro ? <svg viewBox="-120 -110 240 240" width={236} height={236}><Albero /></svg> : <><div style={{fontSize: 78}}>SUPER</div><div style={{fontSize: 94}}>OFFERTA</div></>}
      </div>
    </AbsoluteFill>
  );
};

const Betoniera: React.FC<{f: number; accesa: number; botto: number; stella: number}> = ({f, accesa, botto, stella}) => (
  <g transform={`translate(700 ${TERRA}) scale(${1 + botto * 0.03} ${1 - botto * 0.05})`} {...contorno}>
    <path d="M-150 -40L-40 -330M190 -40L60 -330M-170 -40H210" fill="none" strokeWidth={40} />
    <path d="M-150 -40L-40 -330M190 -40L60 -330M-170 -40H210" fill="none" stroke={C.arancio} strokeWidth={22} />
    <g transform="translate(10 -480) rotate(-28)">
      {stella > 0 && <Stella x={0} y={-250 - stella * 70} k={1.25 * Math.min(1, stella)} gira={28 + oscilla(f, 8, 16)} />}
      <clipPath id="fusto"><path d="M-104 -250H104L214 -30Q224 140 96 214H-96Q-224 140 -214 -30Z" /></clipPath>
      <path d="M-104 -250H104L214 -30Q224 140 96 214H-96Q-224 140 -214 -30Z" fill="#6E9C68" strokeWidth={12} />
      <g clipPath="url(#fusto)">
        {[0, 1, 2, 3].map((i) => {
          const x = (((f * 5 + i * 130) % 520) - 260);
          return <path key={i} d={`M${x} -260L${x + 70} 230`} stroke="#5A8755" strokeWidth={26} />;
        })}
        {[-150, -40, 80, 180].map((y, r) => {
          const l = [140, 206, 214, 130][r];
          return (
            <g key={y}>
              <path d={`M${-l} ${y - 10}Q0 ${y + 50} ${l} ${y - 10}`} fill="none" strokeWidth={6} />
              {Array.from({length: 10}, (_, i) => {
                const t = i * 0.63 + r * 0.3 + f * 0.055;
                if (Math.cos(t) < 0.12) return null;
                const x = Math.sin(t) * l * 0.94;
                const viva = accesa > 0 && (i + Math.floor(f / 6)) % 3 !== 0;
                return <circle key={i} cx={x} cy={y + 20 - (x / l) ** 2 * 30} r={viva ? 19 : 15} fill={viva ? LUCI[(i + r) % 4] : '#CFD3C6'} strokeWidth={6} />;
              })}
            </g>
          );
        })}
      </g>
      <ellipse cx={0} cy={-250} rx={106} ry={30} fill="#2C3B2D" strokeWidth={12} />
    </g>
    {[-130, 170].map((x) => <g key={x}><circle cx={x} cy={-46} r={54} fill="#3A3F3B" strokeWidth={12} /><circle cx={x} cy={-46} r={18} fill={C.crema} strokeWidth={8} /></g>)}
  </g>
);

const BOCCA: P = [592, 1010];
const NelFusto: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const lancia = quando(/telefono/i, 0.25);
  const cade = lancia + 13;
  const davvero = Math.max(quando(/davvero/i, 0.5), cade + 4);
  const accende = Math.max(quando(/betoniera/i, 0.65), davvero + 6);
  const mano: P = [440, 1275];
  const q = va(f, lancia, cade, 0, 1, (n) => n);
  const tel: P = [mano[0] + (BOCCA[0] - mano[0]) * q, mano[1] - 60 + (BOCCA[1] - mano[1] + 60) * q - Math.sin(q * Math.PI) * 300];
  const p = posa(f, {...inPiedi(230, TERRA, 1.25), manoD: mano}, [
    [lancia - 8, {}],
    [lancia - 2, {manoD: [330, 1400], busto: -8}],
    [lancia + 3, {manoD: [478, 1200], busto: 9}, esce],
    [accende - 2, {manoD: [420, 1340], busto: 0}],
    [accende + 8, {manoD: [372, 1070], manoS: [90, 1070]}, molla],
  ]);
  const salto = f > accende ? salta(f - accende, 14, 30) : 0;
  const botto = Math.max(va(f, cade, cade + 3, 0, 1) - va(f, cade + 3, cade + 12, 0, 1), va(f, accende, accende + 3, 0, 1) - va(f, accende + 3, accende + 12, 0, 1));
  return (
    <AbsoluteFill style={{background: CIELO}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <path d="M-60 1480Q240 1300 560 1430T1140 1330V1980H-60Z" fill="#C9DBDE" />
        <path d={`M-20 ${TERRA - 20}H1100V1980H-20Z`} fill={C.bianco} {...contorno} strokeWidth={10} />
        <Ombra x={230} y={TERRA + 14} r={130 - salto} />
        <Betoniera f={f} accesa={f >= accende ? 1 : 0} botto={botto} stella={va(f, davvero, davvero + 9, 0, 1, molla)} />
        <g transform={`translate(0 ${-salto})`}>
          <Stickman p={p} k={1.25} cappello="babbo" gomiti={[f > accende ? 1 : -1, -1]} faccia={f < lancia ? 'concentrato' : f < accende ? 'sorpreso' : 'felice'} sguardo={f < lancia ? [0.9, 0] : [0.9, -0.5]} />
          {f < lancia && (
            <g transform={`translate(${p.manoD[0]} ${p.manoD[1] - 60}) rotate(${oscilla(f, 9, 2)})`}>
              <rect x={-44} y={-76} width={88} height={152} rx={18} fill={C.nero} /><rect x={-32} y={-60} width={64} height={118} rx={8} fill="#7FB069" />
              {[-1, 1].map((l) => <path key={l} d={`M${l * 64} -34Q${l * 84} 0 ${l * 64} 34`} fill="none" {...contorno} strokeWidth={9} />)}
            </g>
          )}
        </g>
        {f >= lancia && f < cade && (
          <g transform={`translate(${tel[0]} ${tel[1]}) rotate(${q * 540}) scale(${1 - q * 0.25})`}>
            <rect x={-44} y={-76} width={88} height={152} rx={18} fill={C.nero} /><rect x={-32} y={-60} width={64} height={118} rx={8} fill="#7FB069" />
          </g>
        )}
        {f >= cade && f < cade + 10 && <Raggi x={BOCCA[0]} y={BOCCA[1] - 20} r={va(f, cade, cade + 9, 110, 200, esce)} lungo={44} n={12} colore={C.arancio} spesso={14} />}
        <Neve n={34} />
      </svg>
    </AbsoluteFill>
  );
};

const Finestra: React.FC<{x: number; y: number; w?: number; h?: number; q: number}> = ({x, y, w = 92, h = 112, q}) => (
  <g transform={`translate(${x} ${y})`} {...contorno}>
    <rect width={w} height={h} rx={6} fill="#8FA0A3" strokeWidth={9} />
    <rect width={w} height={h} rx={6} fill="#FFE08A" opacity={q} strokeWidth={9} />
    <path d={`M${w / 2} 0V${h}M0 ${h * 0.45}H${w}`} strokeWidth={6} />
  </g>
);

const LeCase: React.FC = () => {
  const f = useCurrentFrame();
  const {quando, durata} = useScena();
  const natale = quando(/natale/i, 0.15);
  const logo = durata - CODA + 14;
  const luce = (n: number) => va(f, natale + n * 6, natale + n * 6 + 5, 0, 1);
  const omino = (x: number, corpo: string, ritardo: number, dentro: 1 | -1) => {
    const p = posa(f, inPiedi(x, 1240, 0.8), [
      [natale - 6 + ritardo, {}],
      [natale + 5 + ritardo, {manoS: [x - 112, 862], manoD: [x + 112, 862]}, molla],
    ]);
    const saluta = f > natale + 6 + ritardo ? oscilla(f, 12, 6) : 0;
    const s = f > natale + ritardo ? salta(f - natale - ritardo, 16, 26) : 0;
    const alza = {...p, manoS: [p.manoS[0] + saluta, p.manoS[1]] as P, manoD: [p.manoD[0] + saluta, p.manoD[1]] as P};
    return <g transform={`translate(0 ${-s})`}><Stickman p={alza} k={0.8} corpo={corpo} cappello="babbo" faccia={f > natale ? 'felice' : 'sereno'} sguardo={[dentro * 0.5, 0]} gomiti={[1, -1]} /></g>;
  };
  return (
    <AbsoluteFill style={{background: CIELO}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <path d="M-60 1330Q240 1170 560 1280T1140 1190V1980H-60Z" fill="#C9DBDE" />
        {([[-50, '#D9896B', 0], [770, '#7C9AA5', 3]] as [number, string, number][]).map(([x, c, n]) => (
          <g key={x} {...contorno}>
            <rect x={x} y={1290} width={360} height={440} fill={c} strokeWidth={10} />
            <path d={`M${x - 46} 1300L${x + 180} 1110L${x + 406} 1300Z`} fill={C.bianco} strokeWidth={11} />
            <Finestra x={x + 72} y={1370} q={luce(n)} /><Finestra x={x + 206} y={1370} q={luce(n + 1)} />
            <Finestra x={x + 139} y={1560} w={104} h={120} q={luce(n + 0.5)} />
          </g>
        ))}
        <g {...contorno}>
          <rect x={330} y={1250} width={420} height={480} fill={C.crema} strokeWidth={10} />
          <path d="M296 1262Q300 1226 350 1236Q420 1218 480 1234Q560 1218 620 1236Q700 1220 784 1262Z" fill={C.bianco} strokeWidth={10} />
          <Finestra x={370} y={1330} q={luce(1)} /><Finestra x={618} y={1330} q={luce(2)} />
          <rect x={474} y={1500} width={132} height={230} rx={8} fill={C.rosso} strokeWidth={10} />
          <circle cx={540} cy={1580} r={34} fill="none" stroke="#5E8F5A" strokeWidth={20} />
        </g>
        {Array.from({length: 13}, (_, i) => {
          const x = 340 + i * 33.3;
          const viva = luce(1.5) > 0 && (i + Math.floor(f / 6)) % 3 !== 0;
          return <circle key={i} cx={x} cy={1288 + Math.sin((i / 12) * Math.PI * 3) ** 2 * 22} r={11} fill={viva ? LUCI[i % 4] : '#CFD3C6'} {...contorno} strokeWidth={5} />;
        })}
        {omino(405, C.arancio, 0, 1)}
        {omino(675, '#4F8FA8', 4, -1)}
        <path d={`M-20 1720H1100V1980H-20Z`} fill={C.bianco} {...contorno} strokeWidth={10} />
        <Neve n={46} />
      </svg>
      <div style={{position: 'absolute', left: 0, width: W, top: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, opacity: va(f, logo, logo + 2, 0, 1, entra)}}>
        <Simbolo f={f - logo} larghezza={430} />
        <Scritta f={f - logo - 12} larghezza={520} />
      </div>
    </AbsoluteFill>
  );
};

export const natale: DefVideo = {
  id: '03-natale',
  voce,
  coda: CODA,
  titolo: 'Oggi non ti vendo niente',
  scene: [
    {C: Cartello, suoni: (q) => [{da: q(/vendo/i, 0.6), nome: 'pop', volume: 0.4}, {da: q(/vendo/i, 0.6) + 6, nome: 'boing', volume: 0.14}]},
    {
      C: NelFusto,
      suoni: (q) => {
        const cade = q(/telefono/i, 0.25) + 13;
        return [
          {da: 0, nome: 'squillo', volume: 0.12},
          {da: cade, nome: 'colpo', volume: 0.3},
          {da: Math.max(q(/davvero/i, 0.5), cade + 4), nome: 'pop', volume: 0.35},
          {da: Math.max(q(/betoniera/i, 0.65), cade + 10), nome: 'ding', volume: 0.18},
        ];
      },
    },
    {C: LeCase, suoni: (q, durata) => [{da: q(/natale/i, 0.15), nome: 'ding', volume: 0.2}, {da: durata - CODA + 14, nome: 'pop', volume: 0.3}]},
  ],
};
