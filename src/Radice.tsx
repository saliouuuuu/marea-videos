import React, {Fragment} from 'react';
import {Composition} from 'remotion';
import {creaTempi} from './tempi';
import {FPS, H, W} from './tema';
import {Video} from './Video';
import {VIDEO} from './video';

export const Radice: React.FC = () => (
  <>
    {VIDEO.map((def) => {
      // La definizione contiene componenti: resta nel codice, non passa dalle proprietà serializzate.
      const Montaggio: React.FC<{margini: boolean; misura?: boolean; copertina?: boolean}> = (p) => <Video def={def} {...p} />;
      return (
        <Fragment key={def.id}>
        <Composition id={def.id} component={Montaggio} width={W} height={H} fps={FPS}
          durationInFrames={creaTempi(def.voce, def.attesa, def.coda, def.prologo).durata} defaultProps={{margini: false}} />
        {/* La copertina è l'ultimo fotogramma di questa composizione (still --frame=-1). */}
        <Composition id={`${def.id}-copertina`} component={Montaggio} width={W} height={H} fps={FPS}
          durationInFrames={(def.fotoCopertina ?? 0) + 1} defaultProps={{margini: false, copertina: true}} />
        </Fragment>
      );
    })}
  </>
);
