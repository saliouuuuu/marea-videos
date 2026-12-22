import type {DefVideo} from '../../Video';
import {Martellata} from '../../scene/Martellata';
import {scenaDemo, scenaFinale, scenaRicerca} from '../../scene/comuni';
import voce from './voce.json';

export const martello: DefVideo = {
  id: '01-martello',
  voce,
  attesa: 12, // il tempo della martellata
  coda: 54,
  copertina: false,
  scene: [
    {
      C: Martellata,
      suoni: (q) => [
        {da: q(/./, 0.09) - 1, nome: 'colpo', volume: 0.5},
        {da: q(/./, 0.09) + 5, nome: 'boing', volume: 0.16},
      ],
    },
    scenaRicerca,
    scenaDemo,
    scenaFinale({cerotto: true}),
  ],
};
