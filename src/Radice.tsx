import React, {Fragment} from 'react';
import {Composition, Freeze, Still} from 'remotion';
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
          durationInFrames={creaTempi(def.voce, def.attesa, def.coda).durata} defaultProps={{margini: false}} />
        <Still id={`${def.id}-copertina`} width={W} height={H} component={() => <Freeze frame={def.fotoCopertina ?? 0}><Video def={def} margini={false} copertina /></Freeze>} />
        </Fragment>
      );
    })}
  </>
);
