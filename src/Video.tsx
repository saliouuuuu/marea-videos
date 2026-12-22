import React from 'react';
import {AbsoluteFill, Audio, Freeze, Sequence, staticFile} from 'remotion';
import {Marea} from './componenti/Marea';
import {Misura} from './componenti/Misura';
import {Sottotitoli} from './componenti/Sottotitoli';
import {Demo} from './scene/Demo';
import {Finale, invito} from './scene/Finale';
import {Martellata} from './scene/Martellata';
import {Ricerca} from './scene/Ricerca';
import {ATTESA, SCENE, VOCE, quando} from './tempi';
import {SICURA} from './tema';

const COMPONENTI = [Martellata, Ricerca, Demo, Finale];
/** La marea parte prima dello stacco, così a stacco avvenuto la scena è già leggibile. */
const ANTICIPO = 10;

const Suono: React.FC<{da: number; nome: string; volume: number}> = ({da, nome, volume}) => (
  <Sequence from={Math.max(0, Math.round(da))} name={`Suono: ${nome}`} layout="none">
    <Audio src={staticFile(`sfx/${nome}.wav`)} volume={volume} />
  </Sequence>
);

export type VideoProps = {margini: boolean; misura?: boolean};

export const Video: React.FC<VideoProps> = ({margini, misura}) => {
  const [s1, s2, s3, s4] = SCENE;
  const colpo = quando(0, /./, 0.09) - 1;
  const digita = s2.da + quando(1, /cerc/i, 0.15) - 10;
  return (
    <AbsoluteFill data-tela>
      {COMPONENTI.map((Scena, i) => {
        const da = SCENE[i].da;
        const prima = i ? ANTICIPO : 0;
        // Due Sequence: quella esterna tiene la marea, quella interna riporta la scena al suo tempo zero.
        return (
          <Sequence key={i} from={da - prima} durationInFrames={SCENE[i].a - da + prima + 8} name={`Scena ${i + 1}`}>
            <Marea attiva={i > 0}>
              <Sequence from={prima} layout="none" name="contenuto" showInTimeline={false}>
                <Scena />
              </Sequence>
              <PrimoFotogramma finoA={prima}><Scena /></PrimoFotogramma>
            </Marea>
          </Sequence>
        );
      })}
      <Sottotitoli finoA={s4.da + invito()} />
      {misura && <Misura />}
      {margini && <div style={{position: 'absolute', left: SICURA.x, top: SICURA.y, width: SICURA.w, height: SICURA.h, outline: '6px dashed magenta'}} />}

      <Sequence from={ATTESA} name="Voce" layout="none"><Audio src={staticFile(VOCE.audio)} /></Sequence>
      <Suono da={s1.da + colpo} nome="colpo" volume={0.5} />
      <Suono da={s1.da + colpo + 6} nome="boing" volume={0.16} />
      {[s2, s3, s4].map((s) => <Suono key={s.da} da={s.da - ANTICIPO} nome="onda" volume={0.3} />)}
      {Array.from({length: 7}, (_, i) => <Suono key={i} da={digita + i * 4} nome="tasto" volume={0.14} />)}
      <Suono da={s2.da + quando(1, /^non$/i, 0.5)} nome="giu" volume={0.2} />
      <Suono da={s2.da + quando(1, /scegl|chiam/i, 0.75) + 8} nome="pop" volume={0.35} />
      <Suono da={s3.da + quando(2, /tocc|scriv|contatt/i, 0.82)} nome="pop" volume={0.35} />
      <Suono da={s3.da + quando(2, /tocc|scriv|contatt/i, 0.82) + 4} nome="squillo" volume={0.12} />
      <Suono da={s4.da + invito() + 14} nome="ding" volume={0.2} />
    </AbsoluteFill>
  );
};

/** Mentre sale la marea la scena è ferma sul suo primo fotogramma. */
const PrimoFotogramma: React.FC<{finoA: number; children: React.ReactNode}> = ({finoA, children}) =>
  finoA ? (
    <Sequence durationInFrames={finoA} layout="none" showInTimeline={false}>
      <Freeze frame={0}>{children}</Freeze>
    </Sequence>
  ) : null;
