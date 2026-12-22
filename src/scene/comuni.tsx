import type {DefScena} from '../Video';
import type {Cappello} from '../componenti/Stickman';
import {Demo} from './Demo';
import {Finale, invito} from './Finale';
import {Ricerca} from './Ricerca';

/** Scene pronte, con i loro suoni, da infilare in qualunque video. */
export const scenaRicerca: DefScena = {
  C: Ricerca,
  suoni: (q) => [
    ...Array.from({length: 7}, (_, i) => ({da: q(/cerc/i, 0.15) - 10 + i * 4, nome: 'tasto' as const, volume: 0.14})),
    {da: q(/^non$/i, 0.5), nome: 'giu', volume: 0.2},
    {da: q(/scegl|chiam/i, 0.75) + 8, nome: 'pop', volume: 0.35},
  ],
};
export const scenaDemo: DefScena = {
  C: Demo,
  suoni: (q) => [
    {da: q(/tocc|scriv|contatt/i, 0.82), nome: 'pop', volume: 0.35},
    {da: q(/tocc|scriv|contatt/i, 0.82) + 4, nome: 'squillo', volume: 0.12},
  ],
};
/** Logo e "Scrivimi BOZZA": chiude ogni video. */
export const scenaFinale = (p: {cappello?: Cappello; cerotto?: boolean} = {}): DefScena => ({
  C: () => <Finale {...p} />,
  zitti: (q) => invito(q) - 7, // il logo comincia a salire dove stavano i sottotitoli
  suoni: (q) => [{da: invito(q) + 14, nome: 'ding', volume: 0.2}],
});
