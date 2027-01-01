import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Martello, Ombra, Posa, Raggi, Stickman, inPiedi, oscilla, posa, salta, smorza} from '../componenti/Stickman';
import {useScena} from '../tempi';
import {C, FONT, H, SICURA, W, entra, esce, molla, va} from '../tema';

const TERRA = 1660;
const BANCO = 1190;
const K = 1.62;

const Cantiere: React.FC = () => (
  <g>
    {/* più larga dello schermo: la scossa non deve scoprire i bordi */}
    <rect x={-60} y={-60} width={W + 120} height={H + 120} fill={C.salviaChiara} />
    <g stroke="#BDC5B3" strokeWidth={12} fill="none">
      <path d={`M70 ${TERRA}V640M330 ${TERRA}V640M590 ${TERRA}V640M850 ${TERRA}V640M1050 ${TERRA}V640`} />
      <path d="M20 900H1080M20 1240H1080" strokeWidth={22} />
      <path d="M70 900L330 1240M590 900L850 1240" strokeWidth={8} />
    </g>
    <rect x={-60} y={TERRA} width={W + 120} height={H - TERRA + 60} fill={C.salvia} />
    <path d={`M-60 ${TERRA}H${W + 60}`} stroke={C.nero} strokeWidth={9} />
  </g>
);

const Banco: React.FC<{botta: number}> = ({botta}) => (
  <g stroke={C.nero} strokeWidth={10} strokeLinejoin="round">
    <path d={`M600 ${BANCO + 50}L560 ${TERRA}M960 ${BANCO + 50}L1000 ${TERRA}`} strokeWidth={46} strokeLinecap="round" />
    <path d={`M600 ${BANCO + 50}L560 ${TERRA}M960 ${BANCO + 50}L1000 ${TERRA}`} stroke={C.legnoScuro} strokeWidth={27} strokeLinecap="round" />
    <rect x={500} y={BANCO + 26 + botta} width={540} height={46} rx={8} fill={C.legnoScuro} />
    <rect x={545} y={BANCO - 14 + botta} width={450} height={42} rx={6} fill={C.legno} />
    <path d={`M690 ${BANCO + 8 + botta}h110M850 ${BANCO + 6 + botta}h70`} strokeWidth={5} stroke={C.legnoScuro} />
    <path d={`M706 ${BANCO - 14 + botta}v-52M690 ${BANCO - 68 + botta}h32`} strokeWidth={11} strokeLinecap="round" />
  </g>
);

export const Martellata: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const botta = quando(/./, 0.09) - 1; // il colpo cade sulla prima parola
  const calma = Math.max(quando(/^ma$/i, 0.5), botta + 34);
  const fine = Math.max(quando(/^più$|^peggio$/i, 0.75), calma + 14);

  const base: Posa = {
    ...inPiedi(285, TERRA, K), busto: 13, testa: 5,
    manoS: [672, BANCO - 24], manoD: [560, 855], martello: -38, piedeS: [215, TERRA], piedeD: [375, TERRA],
  };
  const p = posa(f, base, [
    [0, {}],
    [botta - 5, {manoD: [540, 800], martello: -62, busto: 6}, esce],
    [botta, {manoD: [478, 1052], martello: 88, busto: 16, testa: 9}, entra],
    [botta + 3, {}],
    [botta + 9, {anca: [360, 1310], manoS: [185, 925], manoD: [600, 890], busto: -10, testa: -10}, esce],
    [botta + 18, {manoS: [175, 905], manoD: [585, 1010], busto: 5, testa: 8}],
    [calma, {}],
    [calma + 12, {anca: [400, TERRA - 196 * K], manoS: [205, 960], manoD: [520, 1240], piedeS: [335, TERRA], piedeD: [470, TERRA], busto: 0, testa: 0}],
    [fine, {}],
    [fine + 9, {manoD: [630, 1000], testa: 5, busto: 3}, molla],
  ]);

  const dopo = f >= botta;
  const salto = dopo && f < calma ? salta(f - botta, 11, 62) * smorza(f, botta + 6, calma - botta) : 0;
  const scossa = dopo ? smorza(f, botta, 12) * 17 : 0;
  const pulsa = dopo ? va(f, botta, botta + 8, 0, 0.85, molla) + oscilla(f, 0.11, 13) : 0;
  const zoom = va(f, calma - 2, fine + 10, 1, 1.2);
  const volo = f - botta - 3;
  const voloCasco = dopo ? Math.max(0, Math.sin(Math.min(1, (f - botta) / 20) * Math.PI)) : 0;
  const faccia = f < botta ? 'concentrato' : f < calma ? 'dolore' : f < fine ? 'sereno' : 'triste';

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <g transform={`translate(${oscilla(f, scossa, 3)} ${oscilla(f, scossa, 4)}) translate(430 1050) scale(${zoom}) translate(-430 -1050)`}>
          <Cantiere />
          <Ombra x={p.anca[0] + 10} y={TERRA + 12} r={150 - salto * 0.6} />
          {volo >= 0 && (
            <g transform={`translate(${Math.min(500 + volo * 34, 880)} ${Math.min(1030 - volo * 26 + volo * volo * 1.55, TERRA - 34)}) rotate(${Math.min(88 + volo * 11, 270)}) scale(${K})`}>
              <Martello />
            </g>
          )}
          <Banco botta={dopo ? oscilla(f - botta, smorza(f, botta, 10) * 12, 5) : 0} />
          <g transform={`translate(0 ${-salto})`}>
            <Stickman p={p} k={K} faccia={faccia} conMartello={f < botta + 3} pollice={pulsa} sguardo={f < calma ? [0.9, 0.6] : [0, 0]}
              gomiti={f < botta + 4 ? [1, 1] : [-1, f < calma || f > fine + 3 ? 1 : -1]} casco={{su: voloCasco * 85, gira: voloCasco * 24}} />
            {f > botta + 9 && <Raggi x={p.manoS[0]} y={p.manoS[1] - 48} r={78 + oscilla(f, 8, 13)} lungo={34} n={7} da={-80} arco={160} colore={C.rosso} spesso={12} />}
          </g>
          {dopo && f < botta + 11 && (
            <g>
              <Raggi x={690} y={BANCO - 60} r={va(f, botta, botta + 9, 40, 165, esce)} lungo={95} n={12} colore={C.arancio} spesso={26} opaco={smorza(f, botta + 5, 6)} />
              <Raggi x={690} y={BANCO - 60} r={va(f, botta, botta + 9, 25, 125, esce)} lungo={60} n={12} da={15} spesso={12} opaco={smorza(f, botta + 5, 6)} />
            </g>
          )}
        </g>
      </svg>
      {/* Gancio leggibile già sul primo fotogramma, che fa anche da copertina */}
      {!dopo && (
        <div style={{position: 'absolute', top: SICURA.y + 8, left: SICURA.x, width: SICURA.w, textAlign: 'center', fontFamily: FONT, fontWeight: 850, fontStretch: '88%', fontSize: 118, lineHeight: 1.02, letterSpacing: '-0.02em', color: C.nero}}>
          Hai un’impresa<br />edile?
        </div>
      )}
      {dopo && <div style={{position: 'absolute', top: SICURA.y + 250, left: SICURA.x, width: SICURA.w, display: 'flex', justifyContent: 'center', transform: `scale(${va(f, botta, botta + 8, 0.7, 1, molla)})`}}>
        <div style={{background: C.nero, color: C.crema, fontFamily: FONT, fontWeight: 750, fontSize: 43, padding: '15px 32px 17px', borderRadius: 999, letterSpacing: '-0.01em'}}>
          Hai un’impresa edile? Guarda qui.
        </div>
      </div>}
    </AbsoluteFill>
  );
};
