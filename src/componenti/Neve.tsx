import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {C, H, W} from '../tema';

export const Neve: React.FC<{n?: number}> = ({n = 46}) => {
  const f = useCurrentFrame();
  return (
    <g fill={C.bianco}>
      {Array.from({length: n}, (_, i) => {
        const v = 3 + random(`v${i}`) * 4;
        const y = (random(`y${i}`) * H + f * v) % (H + 40);
        return <circle key={i} cx={random(`x${i}`) * W + Math.sin(f / 22 + i) * 22} cy={y - 20} r={4 + random(`r${i}`) * 7} opacity={0.9} />;
      })}
    </g>
  );
};
