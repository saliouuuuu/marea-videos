import React from 'react';
import {Composition} from 'remotion';
import {DURATA} from './tempi';
import {FPS, H, W} from './tema';
import {Video} from './Video';

export const Radice: React.FC = () => (
  <Composition id="Martello" component={Video} width={W} height={H} fps={FPS} durationInFrames={DURATA} defaultProps={{margini: false}} />
);
