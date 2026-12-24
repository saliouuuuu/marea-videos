import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Scritta, Simbolo} from '../componenti/Logo';
import {Cappello, Ombra, Stickman, inPiedi, posa, salta} from '../componenti/Stickman';
import {Quando, useScena} from '../tempi';
import {C, FONT, H, W, esce, molla, va} from '../tema';

const TERRA = 1838;
const K = 1.2;

/** Da qui i sottotitoli lasciano il posto alla scritta grande. */
export const invito = (quando: Quando) => quando(/comment|scriv/i, 0.6);

/** `omino`: chi chiude il video al posto dello stickman. */
export type PropFinale = {cappello?: Cappello; cerotto?: boolean; omino?: (f: number, scrivimi: number, salto: number) => React.ReactNode};

export const Finale: React.FC<PropFinale> = ({cappello, cerotto, omino}) => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const scrivimi = invito(quando);
  const bozza = Math.max(quando(/bozza/i, 0.75, true), scrivimi + 6);
  // Il primo video, già pubblicato, dice "Scrivimi": la scritta segue la voce.
  const verbo = quando(/scriv/i, -1) < 0 ? 'Commenta' : 'Scrivimi';
  const sale = va(f, scrivimi - 6, scrivimi + 8, 0, 1);
  // Se la voce dice "gratis" dopo l'invito, si attacca un bollino alla scritta.
  const gratis = quando(/^gratis/i, -1, true);
  const bollino = gratis > bozza ? va(f, gratis, gratis + 9, 0, 1, molla) : 0;
  const lettere = Math.round(va(f, bozza - 1, bozza + 9, 0, 5, (n) => n));
  const battito = f > bozza + 16 ? 1 + Math.max(0, Math.sin(((f - bozza - 16) / 24) * Math.PI * 2)) * 0.025 : 1;

  const p = posa(f, {...inPiedi(540, TERRA + 420, K), manoS: [385, 1825]}, [
    [6, {}],
    [20, {...inPiedi(540, TERRA, K), manoS: [385, 1405]}, molla],
    [scrivimi - 4, {}],
    [scrivimi + 7, {manoS: [370, 1370], manoD: [710, 1370], testa: -4}, molla],
    [bozza + 8, {}],
    [bozza + 20, {testa: 5}],
  ]);
  const salto = f > bozza && f < bozza + 24 ? salta(f - bozza, 12, 34) : 0;

  return (
    <AbsoluteFill style={{background: C.crema}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <path d={`M0 ${H}V1560${Array.from({length: 28}, (_, i) => `L${i * 40} ${1560 + Math.sin(i / 3.4 + f / 16) * 26}`).join('')}V${H}Z`} fill={C.salviaChiara} />
        <path d={`M0 ${H}V1700${Array.from({length: 28}, (_, i) => `L${i * 40} ${1700 + Math.sin(i / 3 - f / 13) * 22}`).join('')}V${H}Z`} fill={C.salvia} />
        <Ombra x={540} y={TERRA + 14} r={135 - salto} />
        {omino ? omino(f, scrivimi, salto) : <g transform={`translate(0 ${-salto})`}>
          <Stickman p={p} k={K} faccia={f > scrivimi ? 'felice' : 'sereno'} sguardo={f > scrivimi ? [0, 0] : [0, -1]} gomiti={[-1, f > scrivimi ? 1 : -1]} cappello={cappello} cerotto={cerotto} pollice={cerotto ? 0.6 : 0} pollicesu={f > scrivimi} />
        </g>}
      </svg>
      <div style={{position: 'absolute', left: 0, width: W, top: 540 - sale * 250, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34, transform: `scale(${1 - sale * 0.14})`, transformOrigin: '50% 0'}}>
        <Simbolo f={f - 5} larghezza={520} />
        <Scritta f={f - 18} larghezza={620} />
      </div>
      <div style={{position: 'absolute', left: 140, width: 800, top: 800, display: 'flex', justifyContent: 'center', opacity: va(f, scrivimi - 1, scrivimi + 3, 0, 1), transform: `translateY(${va(f, scrivimi - 1, scrivimi + 9, 90, 0, esce)}px) scale(${battito})`}}>
        <div style={{position: 'relative', width: 740, height: 330, borderRadius: 60, background: C.nero, color: C.crema, fontFamily: FONT, textAlign: 'center', boxSizing: 'border-box', paddingTop: 34}}>
          <div style={{fontSize: 78, fontWeight: 700, lineHeight: 1, letterSpacing: '-0.02em'}}>{verbo}</div>
          <div style={{marginTop: 14, fontSize: 170, fontWeight: 900, lineHeight: 0.95, letterSpacing: '-0.02em', color: C.arancio, whiteSpace: 'pre'}}>
            {'BOZZA'.slice(0, lettere) || ' '}
          </div>
          <svg width={90} height={64} viewBox="0 0 90 64" style={{position: 'absolute', left: 325, bottom: -54}}><path d="M0 0H90L45 60Z" fill={C.nero} /></svg>
          {bollino > 0 && <div style={{position: 'absolute', right: -26, top: -66, padding: '12px 26px 16px', borderRadius: 30, background: C.rosso, color: C.bianco, fontSize: 62, fontWeight: 900, lineHeight: 1, letterSpacing: '-0.02em', transform: `rotate(${8 + (1 - bollino) * 30}deg) scale(${bollino})`}}>Gratis!</div>}
        </div>
      </div>
    </AbsoluteFill>
  );
};
