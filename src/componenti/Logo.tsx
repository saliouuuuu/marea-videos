import React from 'react';
import logo from '../data/logo.json';
import {C, molla, va, esce} from '../tema';

/** Simbolo di Marea: i quattro pezzi salgono uno dopo l'altro. */
export const Simbolo: React.FC<{f: number; larghezza: number}> = ({f, larghezza}) => {
  const pezzi = [
    {d: logo.nero[1], c: C.nero, t: 0},
    {d: logo.salvia[1], c: C.salvia, t: 4},
    {d: logo.nero[0], c: C.nero, t: 7},
    {d: logo.salvia[0], c: C.salvia, t: 11},
  ];
  return (
    <svg viewBox="0 0 714 352" width={larghezza} height={(larghezza * 352) / 714} style={{overflow: 'visible', display: 'block'}}>
      {pezzi.map(({d, c, t}, i) => (
        <path key={i} d={d} fill={c} fillRule="evenodd" opacity={va(f, t, t + 4, 0, 1)}
          transform={`translate(${va(f, t, t + 16, -70, 0, esce)} ${va(f, t, t + 16, 150, 0, molla)})`} />
      ))}
    </svg>
  );
};

export const Scritta: React.FC<{f: number; larghezza: number}> = ({f, larghezza}) => (
  <svg data-testo="MAREA Digital Growth Studio" viewBox="0 0 1071 304" width={larghezza} height={(larghezza * 304) / 1071}
    style={{display: 'block', clipPath: `inset(0 ${va(f, 0, 16, 100, 0)}% 0 0)`}}>
    <path d={logo.scritta.join('')} fill={C.nero} fillRule="evenodd" />
  </svg>
);
