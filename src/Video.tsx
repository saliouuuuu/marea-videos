import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Freeze, Sequence, staticFile} from 'remotion';
import {Marea} from './componenti/Marea';
import {Misura} from './componenti/Misura';
import {Sottotitoli} from './componenti/Sottotitoli';
import {TitoloCartone} from './formati/Cartone';
import {ContestoScena, DatiVoce, Quando, creaTempi} from './tempi';
import {SICURA} from './tema';

export type Suono = {da: number; nome: 'colpo' | 'boing' | 'onda' | 'pop' | 'tasto' | 'giu' | 'squillo' | 'ding' | 'goccia' | 'pioggia' | 'rintocco' | 'toc' | 'tonfo' | 'caduta' | 'fischietta' | 'trombone' | 'marcetta'; volume: number};
export type DefScena = {
  C: React.FC;
  /** Effetti sonori, con i fotogrammi contati dall'inizio della scena. */
  suoni?: (quando: Quando, durata: number) => Suono[];
  /** Da questo fotogramma i sottotitoli tacciono: la scena mostra già le stesse parole. */
  zitti?: (quando: Quando) => number;
};
export type DefVideo = {
  id: string;
  voce: DatiVoce;
  scene: DefScena[];
  attesa?: number;
  coda?: number;
  /** Fotogrammi di una prima scena senza voce, che non ha una riga nel copione. */
  prologo?: number;
  /** Copertina Instagram: titolo (se manca, resta il testo della scena) e fotogramma di sfondo. */
  titolo?: string;
  /** Titolo della copertina a righe, bianco col bordo nero e ultima riga gialla: per il format cartone. */
  titoloCartone?: string[];
  fotoCopertina?: number;
  /** false se la prima scena ha già il suo gancio scritto sul fotogramma zero. */
  copertina?: boolean;
  /** Scene al buio (indici da 0): lì i sottotitoli sono chiari. */
  buio?: number[];
  /** Stacchi secchi tra le scene, senza l'onda. */
  netto?: boolean;
};

/** La marea parte prima dello stacco, così a stacco avvenuto la scena è già leggibile. */
const ANTICIPO = 10;

export type VideoProps = {def: DefVideo; margini: boolean; misura?: boolean; copertina?: boolean};

export const Video: React.FC<VideoProps> = ({def, margini, misura, copertina}) => {
  const tempi = useMemo(() => creaTempi(def.voce, def.attesa, def.coda, def.prologo), [def]);
  if (tempi.scene.length !== def.scene.length) throw new Error(`${def.id}: ${tempi.scene.length} righe nel copione, ${def.scene.length} scene`);
  const contesti = useMemo(() => tempi.scene.map(({da, a}, i) => ({quando: tempi.quandoIn(i), durata: a - da, copertina})), [tempi, copertina]);
  const suoni = def.scene.flatMap((s, i) => [
    ...(i && !def.netto ? [{da: tempi.scene[i].da - ANTICIPO, nome: 'onda', volume: 0.3}] : []),
    ...(s.suoni?.(contesti[i].quando, contesti[i].durata) ?? []).map((q) => ({...q, da: q.da + tempi.scene[i].da})),
  ]);
  const finoA = Math.min(...def.scene.map((s, i) => (s.zitti ? tempi.scene[i].da + s.zitti(contesti[i].quando) : Infinity)));
  return (
    <AbsoluteFill data-tela>
      {def.scene.map(({C: Scena}, i) => {
        const {da, a} = tempi.scene[i];
        const prima = i && !def.netto ? ANTICIPO : 0;
        // Due Sequence: quella esterna tiene la marea, quella interna riporta la scena al suo tempo zero.
        return (
          <Sequence key={i} from={da - prima} durationInFrames={a - da + prima + 8} name={`Scena ${i + 1}`}>
            <ContestoScena.Provider value={contesti[i]}>
              <Marea attiva={prima > 0}>
                <Sequence from={prima} layout="none" name="contenuto" showInTimeline={false}><Scena /></Sequence>
                {/* Mentre sale la marea la scena è ferma sul suo primo fotogramma. */}
                {prima > 0 && (
                  <Sequence durationInFrames={prima} layout="none" showInTimeline={false}><Freeze frame={0}><Scena /></Freeze></Sequence>
                )}
              </Marea>
            </ContestoScena.Provider>
          </Sequence>
        );
      })}
      <Sottotitoli tempi={tempi} finoA={finoA} copertina={def.copertina ?? true} titolo={copertina ? def.titolo : undefined} buio={def.buio} />
      {copertina && def.titoloCartone && <TitoloCartone righe={def.titoloCartone} />}
      {misura && <Misura />}
      {margini && <div style={{position: 'absolute', left: SICURA.x, top: SICURA.y, width: SICURA.w, height: SICURA.h, outline: '6px dashed magenta'}} />}
      <Sequence from={tempi.attesa} name="Voce" layout="none"><Audio src={staticFile(def.voce.audio)} /></Sequence>
      {suoni.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.da))} name={`Suono: ${s.nome}`} layout="none">
          <Audio src={staticFile(`sfx/${s.nome}.wav`)} volume={s.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
