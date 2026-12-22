import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Ombra, Raggi, Stickman, inPiedi, oscilla, posa, salta} from '../componenti/Stickman';
import {useScena} from '../tempi';
import {C, FONT, H, W, esce, molla, va} from '../tema';

const TERRA = 1815;
const K = 1.1;
const CARTA = {x: 140, y: 512, w: 800, h: 728};
const RICERCA = 'impresa edile vicino a me';

const Casa: React.FC<{w: number; h: number}> = ({w, h}) => (
  <svg viewBox="0 0 200 160" width={w} height={h} style={{borderRadius: 20, display: 'block', flexShrink: 0}}>
    <rect width={200} height={160} fill={C.cielo} />
    <rect y={126} width={200} height={34} fill={C.salvia} />
    <rect x={48} y={70} width={104} height={64} fill={C.crema} stroke={C.nero} strokeWidth={6} />
    <path d="M34 74L100 26L166 74Z" fill={C.arancio} stroke={C.nero} strokeWidth={6} strokeLinejoin="round" />
    <path d="M88 134V98H112V134" fill={C.bosco} stroke={C.nero} strokeWidth={5} />
  </svg>
);

export const Ricerca: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const scrive = quando(/cerc/i, 0.15);
  const google = Math.max(quando(/google/i, 0.38), scrive + 14);
  const manca = Math.max(quando(/^non$/i, 0.5), google + 8);
  const sceglie = Math.max(quando(/scegl|chiam/i, 0.75), manca + 12);
  const tocco = sceglie + 8;

  const lettere = Math.round(va(f, scrive - 12, google, 0, RICERCA.length, (n) => n));
  const pigia = va(f, tocco - 2, tocco + 2, 0, 1) - va(f, tocco + 3, tocco + 9, 0, 1);
  const scelto = f >= tocco;

  const cliente = posa(f, {...inPiedi(745, TERRA, K), manoS: [645, 1500], manoD: [845, 1600]}, [
    [0, {}],
    [sceglie - 6, {}],
    [tocco - 1, {manoS: [610, 1196], busto: -6, testa: -6}, esce],
    [tocco + 7, {}],
    [tocco + 18, {manoS: [645, 1345], manoD: [845, 1345], busto: 0, testa: 0}],
  ]);
  const onda = f < manca ? oscilla(f, 34, 12) : 0;
  const mura = posa(f, {...inPiedi(275, TERRA, K), manoS: [165, 1345], manoD: [385, 1345]}, [
    [0, {}],
    [manca, {}],
    [manca + 9, {manoS: [203, 1372], manoD: [347, 1372], testa: 4}],
    [tocco + 2, {}],
    [tocco + 14, {manoS: [215, 1640], manoD: [335, 1640], busto: 9, testa: 13, anca: [270, TERRA - 178 * K]}],
  ]);
  mura.manoS = [mura.manoS[0] + onda, mura.manoS[1]];
  mura.manoD = [mura.manoD[0] + onda, mura.manoD[1]];
  const salto = f < manca ? salta(f, 13, 30) : 0;

  return (
    <AbsoluteFill style={{background: C.crema}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <rect y={TERRA} width={W} height={H} fill={C.salviaChiara} />
        <path d={`M0 ${TERRA}H${W}`} stroke={C.nero} strokeWidth={9} />
        <rect x={CARTA.x + 14} y={CARTA.y + 16} width={CARTA.w} height={CARTA.h} rx={44} fill={C.salvia} />
      </svg>
      <div style={{
        position: 'absolute', left: CARTA.x, top: CARTA.y, width: CARTA.w, height: CARTA.h, boxSizing: 'border-box', borderRadius: 44,
        border: `9px solid ${C.nero}`, background: C.bianco, padding: '20px 34px', fontFamily: FONT, color: C.nero, overflow: 'hidden',
      }}>
        <div style={{textAlign: 'center', fontSize: 62, fontWeight: 700, letterSpacing: '-0.05em', lineHeight: 1.1}}>
          {['#4285F4', '#EA4335', '#FBBC05', '#4285F4', '#34A853', '#EA4335'].map((c, i) => <span key={i} style={{color: c}}>{'Google'[i]}</span>)}
        </div>
        <div style={{marginTop: 12, height: 84, borderRadius: 42, border: `5px solid ${C.nero}`, display: 'flex', alignItems: 'center', gap: 18, padding: '0 28px', fontSize: 43, fontWeight: 560, letterSpacing: '-0.01em', boxSizing: 'border-box'}}>
          <svg width={38} height={38} viewBox="0 0 38 38"><path d="M25 25L35 35M28 16A12 12 0 1 1 4 16A12 12 0 0 1 28 16Z" stroke={C.nero} strokeWidth={5.5} fill="none" strokeLinecap="round" /></svg>
          <span style={{whiteSpace: 'pre'}}>{RICERCA.slice(0, lettere)}<span style={{opacity: f % 16 < 9 && !scelto ? 1 : 0, color: C.arancio}}>|</span></span>
        </div>

        {/* risultati in caricamento mentre il cliente scrive */}
        {f < google + 6 && [214, 388].map((top, i) => (
          <div key={top} style={{position: 'absolute', left: 34, right: 34, top, height: i ? 292 : 152, borderRadius: 26, background: '#F0EEE8', opacity: 0.75 + oscilla(f + i * 5, 0.25, 24)}} />
        ))}
        <div style={{
          position: 'relative', marginTop: 22, height: 152, borderRadius: 26, border: `5px dashed ${f >= manca ? C.rosso : '#C9C7BF'}`, boxSizing: 'border-box', padding: '0 28px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: va(f, google, google + 6, 0, 1),
          transform: `translateX(${f >= manca ? oscilla(f, 11 * Math.max(0, 1 - (f - manca) / 12), 5) : 0}px)`,
        }}>
          <div>
            <div style={{fontSize: 48, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.1}}>La tua impresa</div>
            <div style={{fontSize: 36, fontWeight: 560, color: '#5B5E58', opacity: va(f, manca, manca + 5, 0, 1)}}>Nessun sito trovato</div>
          </div>
          <svg width={92} height={92} viewBox="-46 -46 92 92" style={{transform: `scale(${va(f, manca, manca + 8, 0, 1, molla)})`}}>
            <circle r={40} fill={C.rosso} /><path d="M-15 -15L15 15M15 -15L-15 15" stroke={C.bianco} strokeWidth={11} strokeLinecap="round" />
          </svg>
        </div>

        <div style={{
          position: 'relative', marginTop: 20, height: 292, borderRadius: 26, border: `6px solid ${C.nero}`, boxSizing: 'border-box', padding: 22, background: scelto ? C.salviaChiara : C.bianco,
          opacity: va(f, google + 4, google + 10, 0, 1), transform: `scale(${1 + va(f, tocco, tocco + 9, 0, 0.02, molla)})`,
        }}>
          <div style={{display: 'flex', gap: 26, alignItems: 'center'}}>
            <Casa w={170} h={136} />
            <div>
              <div style={{fontSize: 48, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.1}}>Un’altra impresa</div>
              <div style={{fontSize: 36, fontWeight: 560, color: '#5B5E58'}}>Sito, lavori, contatti</div>
            </div>
          </div>
          <div style={{
            marginTop: 16, height: 84, borderRadius: 42, background: scelto ? C.nero : C.arancio, color: scelto ? C.crema : C.nero, fontSize: 44, fontWeight: 800,
            display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 - pigia * 0.06})`,
          }}>
            {scelto ? 'Sto chiamando…' : 'Chiama'}
          </div>
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <Ombra x={275} y={TERRA + 12} r={105 - salto} />
        <Ombra x={745} y={TERRA + 12} r={105} />
        <g transform={`translate(0 ${-salto})`}>
          <Stickman p={mura} k={K} gomiti={f < tocco + 5 ? [-1, 1] : [1, -1]} faccia={f < manca ? 'felice' : f < tocco ? 'sorpreso' : 'triste'} sguardo={f < tocco ? [0.7, -0.9] : [0.2, 0.9]} />
        </g>
        {f >= tocco && f < tocco + 9 && <Raggi x={610} y={1180} r={va(f, tocco, tocco + 9, 26, 90, esce)} lungo={34} n={10} colore={C.arancio} spesso={13} />}
        <Stickman p={cliente} k={K} tipo="cliente" gomiti={[f < sceglie - 4 ? 1 : -1, f < tocco + 12 ? -1 : 1]} faccia={f < google ? 'sereno' : scelto ? 'felice' : 'concentrato'} sguardo={[-0.7, -0.9]} />
      </svg>
    </AbsoluteFill>
  );
};
