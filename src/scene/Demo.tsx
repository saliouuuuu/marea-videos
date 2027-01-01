import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Chiave, Ombra, Raggi, Stickman, inPiedi, oscilla, posa, salta} from '../componenti/Stickman';
import {useScena} from '../tempi';
import {C, FONT, H, W, esce, molla, morbido, va} from '../tema';

const TERRA = 1840;
const K = 1.16;
const TEL = {x: 296, y: 514, w: 488, h: 734};
const SITO = TEL.w - 36;
const SEZ = TEL.h - 36 - 74; // altezza di ogni sezione

const Tetto = () => <g><rect width={200} height={170} fill={C.cielo} /><path d="M-10 130L100 40L210 130V180H-10Z" fill={C.arancio} stroke={C.nero} strokeWidth={6} /><path d="M40 118H160M70 92H130M20 146H180" stroke={C.nero} strokeWidth={5} /></g>;
const Bagno = () => <g><rect width={200} height={170} fill={C.crema} /><path d="M0 42H200M0 84H200M50 0V126M100 0V126M150 0V126" stroke={C.salvia} strokeWidth={4} /><path d="M30 92H170Q166 144 134 144H66Q34 144 30 92Z" fill={C.bianco} stroke={C.nero} strokeWidth={6} /><path d="M146 92V56H124" stroke={C.nero} strokeWidth={8} fill="none" /></g>;
const Facciata = () => <g><rect width={200} height={170} fill={C.salvia} /><rect x={36} y={22} width={128} height={160} fill={C.crema} stroke={C.nero} strokeWidth={6} />{[0, 1, 2, 3].map((i) => <rect key={i} x={i % 2 ? 112 : 58} y={i > 1 ? 102 : 46} width={30} height={38} fill={C.cielo} stroke={C.nero} strokeWidth={5} />)}</g>;
const Cucina = () => <g><rect width={200} height={170} fill={C.legno} /><rect y={100} width={200} height={80} fill={C.bosco} /><path d="M0 100H200" stroke={C.nero} strokeWidth={9} /><path d="M70 0V34M130 0V34" stroke={C.nero} strokeWidth={5} /><path d="M50 56Q70 20 90 56ZM110 56Q130 20 150 56Z" fill={C.crema} stroke={C.nero} strokeWidth={5} /></g>;

const Cornetta: React.FC<{size: number; colore: string}> = ({size, colore}) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path fill={colore} d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.500c.6 0 1 .4 1 1 0 1.300.2 2.500.6 3.600.1.300 0 .7-.2 1z" /></svg>
);

const titolo: React.CSSProperties = {fontSize: 52, fontWeight: 850, letterSpacing: '-0.03em', lineHeight: 1.02};

const Sito: React.FC<{f: number; lavori: number; servizi: number}> = ({f, lavori, servizi}) => (
  <div style={{fontFamily: FONT, color: C.nero}}>
    <div style={{height: SEZ, position: 'relative', background: C.cielo, overflow: 'hidden'}}>
      <svg viewBox="0 -64 452 624" width={SITO} height={SEZ} style={{position: 'absolute'}}>
        <circle cx={368} cy={270} r={40} fill={C.crema} />
        <rect y={470} width={452} height={90} fill={C.salvia} />
        <rect x={112} y={354} width={220} height={140} fill={C.crema} stroke={C.nero} strokeWidth={8} />
        <path d="M84 360L222 262L360 360Z" fill={C.arancio} stroke={C.nero} strokeWidth={8} strokeLinejoin="round" />
        <path d="M196 494V416H248V494" fill={C.bosco} stroke={C.nero} strokeWidth={7} />
        <path d="M136 392h36v36h-36zM272 392h36v36h-36z" fill={C.cielo} stroke={C.nero} strokeWidth={6} />
      </svg>
      <div style={{position: 'absolute', left: 28, right: 20, top: 26}}>
        <div style={{fontSize: 30, fontWeight: 800}}>La tua impresa</div>
        <div style={{...titolo, fontSize: 58, marginTop: 16}}>Costruiamo casa tua.</div>
      </div>
    </div>
    <div style={{height: SEZ, background: C.crema, padding: '34px 26px', boxSizing: 'border-box'}}>
      <div style={titolo}>I nostri lavori</div>
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px 16px', marginTop: 20}}>
        {([[Tetto, 'Tetti'], [Bagno, 'Bagni'], [Facciata, 'Facciate'], [Cucina, 'Cucine']] as const).map(([Img, nome], i) => (
          <div key={nome} style={{transform: `scale(${va(f, lavori + i * 3 - 4, lavori + i * 3 + 8, 0.7, 1, molla)})`}}>
            <svg viewBox="0 0 200 134" width="100%" style={{borderRadius: 16, border: `5px solid ${C.nero}`, boxSizing: 'border-box', display: 'block'}}><Img /></svg>
            <div style={{fontSize: 32, fontWeight: 700, marginTop: 4}}>{nome}</div>
          </div>
        ))}
      </div>
    </div>
    <div style={{height: SEZ, background: C.salviaChiara, padding: '34px 26px', boxSizing: 'border-box'}}>
      <div style={titolo}>Cosa facciamo</div>
      {['Ristrutturazioni', 'Case nuove', 'Rifacimento tetti'].map((s, i) => (
        <div key={s} style={{
          marginTop: 18, height: 96, borderRadius: 20, background: C.bianco, border: `5px solid ${C.nero}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 16, padding: '0 20px',
          fontSize: 37, fontWeight: 700, letterSpacing: '-0.02em', transform: `translateX(${va(f, servizi + i * 3 - 4, servizi + i * 3 + 9, 60, 0, esce)}px)`,
        }}>
          <div style={{width: 30, height: 30, borderRadius: 9, background: C.arancio, border: `5px solid ${C.nero}`, flexShrink: 0}} />{s}
        </div>
      ))}
    </div>
  </div>
);

export const Demo: React.FC = () => {
  const f = useCurrentFrame();
  const {quando} = useScena();
  const lavori = quando(/lavor/i, 0.32);
  const servizi = Math.max(quando(/serviz/i, 0.5), lavori + 12);
  const tocco = Math.max(quando(/tocc|scriv|contatt/i, 0.82), servizi + 24);

  const giu = va(f, lavori - 11, lavori + 3, 0, SEZ) + va(f, servizi - 9, servizi + 5, 0, SEZ);
  const pigia = va(f, tocco - 2, tocco + 2, 0, 1) - va(f, tocco + 3, tocco + 9, 0, 1);
  const chiamata = f >= tocco + 1;
  // Il dito: due scorrimenti e poi il tocco sul pulsante.
  const scorri = (da: number) => va(f, da, da + 14, 0, 1, morbido);
  const s1 = scorri(lavori - 11);
  const s2 = scorri(servizi - 9);
  const dito = f < lavori + 6
    ? {y: 1060 - s1 * 330, o: va(f, lavori - 15, lavori - 11, 0, 1) - va(f, lavori + 1, lavori + 5, 0, 1)}
    : f < servizi + 8
      ? {y: 1060 - s2 * 330, o: va(f, servizi - 11, servizi - 8, 0, 1) - va(f, servizi + 3, servizi + 7, 0, 1)}
      : {y: va(f, tocco - 13, tocco - 2, 1090, 1172), o: va(f, tocco - 13, tocco - 8, 0, 1) - va(f, tocco + 9, tocco + 14, 0, 1)};

  const squilla = f < 20 ? va(f, 0, 16, -5, 0, molla) : chiamata ? oscilla(f, 1.6 * Math.max(0, 1 - (f - tocco) / 30), 4) : 0;
  const salto = chiamata ? salta(f - tocco, 12, 26) : 0;
  const passi: Chiave[] = [[0, {}], [tocco, {}], [tocco + 8, {testa: -5}], [tocco + 18, {testa: 5}]];
  const p = posa(f, {...inPiedi(540, TERRA, K), manoS: [330, 1262], manoD: [750, 1262]}, passi);

  return (
    <AbsoluteFill style={{background: C.salvia}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <circle cx={540} cy={880} r={va(f, 0, 24, 200, 470, esce)} fill="#B4BDAA" />
        <rect y={TERRA} width={W} height={H} fill="#7F8A74" />
        <path d={`M0 ${TERRA}H${W}`} stroke={C.nero} strokeWidth={9} />
        {chiamata && [0, 1].map((i) => {
          const q = ((f - tocco + i * 13) % 26) / 26;
          return <rect key={i} x={TEL.x - q * 90} y={TEL.y - q * 90 - salto} width={TEL.w + q * 180} height={TEL.h + q * 180} rx={64 + q * 70} fill="none" stroke={C.crema} strokeWidth={13} opacity={(1 - q) * 0.9} />;
        })}
      </svg>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', transform: `translateY(${-salto}px)`}}>
        <Ombra x={540} y={TERRA + 12 + salto} r={115} />
        <Stickman p={p} k={K} gomiti={[-1, 1]} faccia={chiamata ? 'felice' : 'sereno'} sguardo={[0, -1]} />
      </svg>
      <div style={{position: 'absolute', left: TEL.x, top: TEL.y, width: TEL.w, height: TEL.h, transform: `translateY(${-salto}px) rotate(${squilla}deg)`, transformOrigin: '50% 100%'}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 62, background: C.nero, boxShadow: `0 0 0 5px ${C.crema}`}} />
        <div style={{position: 'absolute', inset: 18, borderRadius: 46, background: C.crema, overflow: 'hidden'}}>
          <div style={{position: 'absolute', top: 74, left: 0, width: SITO, transform: `translateY(${-giu}px)`}}><Sito f={f} lavori={lavori} servizi={servizi} /></div>
          <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 74, background: C.crema, borderBottom: `5px solid ${C.nero}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 30, fontWeight: 650, color: '#5B5E58'}}>
            Sito di esempio
          </div>
          <div style={{
            position: 'absolute', left: 22, right: 22, bottom: 20, height: 92, borderRadius: 46, background: chiamata ? C.bosco : C.arancio, border: `6px solid ${C.nero}`, boxSizing: 'border-box',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, whiteSpace: 'nowrap', fontFamily: FONT, fontWeight: 800, fontSize: 42, color: chiamata ? C.crema : C.nero,
            transform: `scale(${1 - pigia * 0.07})`,
          }}>
            <Cornetta size={42} colore={chiamata ? C.crema : C.nero} />{chiamata ? 'Ti chiama!' : 'Chiama ora'}
          </div>
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <circle cx={610} cy={dito.y} r={40 - pigia * 9} fill={C.nero} fillOpacity={0.28} stroke={C.bianco} strokeWidth={8} opacity={dito.o} />
        {chiamata && f < tocco + 11 && <Raggi x={610} y={1172} r={va(f, tocco, tocco + 10, 40, 120, esce)} lungo={36} n={12} colore={C.arancio} spesso={13} />}
        <g transform={`translate(0 ${-salto})`} fill={C.nero}>
          {/* le dita davanti al telefono */}
          {[-1, 1].map((l) => <circle key={l} cx={540 + l * 210} cy={1262} r={22} />)}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
