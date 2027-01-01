import React from 'react';
import {C} from '../tema';

/** Aereo di carta, come il pulsante "invia" di Instagram. La punta guarda a destra: `gira` in gradi. */
export const Aereo: React.FC<{x: number; y: number; gira: number; k?: number}> = ({x, y, gira, k = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${gira}) scale(${k})`} stroke={C.nero} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
    <path d="M70 0L-70 -62L-34 0L-70 62Z" fill={C.bianco} /><path d="M70 0L-34 0" /><path d="M70 0L-34 0L-52 22Z" fill="#CBD8DC" />
  </g>
);
