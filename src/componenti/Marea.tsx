import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, H, W, morbido, va} from '../tema';

export const SALITA = 16;

/** La scena nuova sale come una marea e copre la precedente. */
export const Marea: React.FC<{children: React.ReactNode; attiva: boolean}> = ({children, attiva}) => {
  const f = useCurrentFrame();
  if (!attiva || f > SALITA) return <AbsoluteFill>{children}</AbsoluteFill>;
  const livello = va(f, 0, SALITA, H + 130, -130, morbido);
  const onda = (y: number, fase: number) =>
    Array.from({length: 28}, (_, i) => {
      const x = (W / 27) * i;
      return `${i ? 'L' : 'M'}${x.toFixed(1)} ${(y + Math.sin(x / 150 + f / 3.2 + fase) * 42).toFixed(1)}`;
    }).join('');
  const chiudi = `L${W} ${H}L0 ${H}Z`;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <path d={onda(livello - 95, 1.1) + chiudi} fill={C.bosco} />
        <path d={onda(livello - 46, 0.5) + chiudi} fill={C.arancio} />
      </svg>
      <AbsoluteFill style={{clipPath: `path("${onda(livello, 0) + chiudi}")`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
