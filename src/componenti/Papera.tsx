import React from 'react';
import {C} from '../tema';

/** La papera di gomma: torna in più video. L'origine è il centro del corpo, guarda a destra. */
export const Papera: React.FC<{x: number; y: number; k?: number; gira?: number; specchio?: boolean; schiaccia?: number}> = ({x, y, k = 1, gira = 0, specchio, schiaccia = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${gira}) scale(${(specchio ? -k : k) * (1 + schiaccia)} ${k * (1 - schiaccia)})`} stroke={C.nero} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
    <path d="M-74 -34Q-60 34 0 34Q72 34 76 -24Q40 -6 18 -34Z" fill="#F2C14E" /><circle cx={30} cy={-62} r={42} fill="#F2C14E" />
    <path d="M66 -70L104 -58L66 -46Z" fill={C.arancio} /><circle cx={40} cy={-70} r={5} fill={C.nero} />
  </g>
);
