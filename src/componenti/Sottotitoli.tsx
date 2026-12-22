import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, FONT, SICURA, molla, va} from '../tema';
import {PAROLE, Parola, SCENE} from '../tempi';

const MASSIMO = 28; // caratteri per schermata, su due righe
const APPESE = /^(il|lo|la|i|gli|le|un|uno|una|e|o|a|di|da|in|con|su|per|non|ti|mi|si|ci|può|più|che|ma|se|tuo|tua|tuoi|tue|poi|prima)$/i;

/**
 * Divide il parlato in schermate scegliendo i tagli migliori: dopo la punteggiatura,
 * mai dopo un articolo o una preposizione, mai a cavallo di una pausa o di una scena.
 */
const schermate = (() => {
  const lungo = (q: Parola[]) => q.map((p) => p.t).join(' ').length;
  const scena = (p: Parola) => SCENE.findIndex((s) => p.da < s.a);
  const n = PAROLE.length;
  const costo = [0, ...Array<number>(n).fill(Infinity)];
  const da = Array<number>(n + 1).fill(0);
  for (let a = 1; a <= n; a++) {
    for (let b = a - 1; b >= 0; b--) {
      const q = PAROLE.slice(b, a);
      const spezzata = q.some((p, i) => i > 0 && (p.da - q[i - 1].a > 11 || /[.!?:]$/.test(q[i - 1].t) || scena(p) !== scena(q[i - 1])));
      if (q.length > 1 && (spezzata || lungo(q) > MASSIMO)) break;
      const ultima = q[q.length - 1].t;
      const c = costo[b] + 2 + (/[.!?:,;]$/.test(ultima) ? 0 : 3) + (APPESE.test(ultima) ? 10 : 0) + (lungo(q) < 8 ? 3 : 0)
        + q.slice(0, -1).filter((p) => /[,;]$/.test(p.t)).length * 2.5 + (lungo(q) / MASSIMO) ** 2 / 2;
      if (c < costo[a]) [costo[a], da[a]] = [c, b];
    }
  }
  const gruppi: Parola[][] = [];
  for (let a = n; a > 0; a = da[a]) gruppi.unshift(PAROLE.slice(da[a], a));
  return gruppi.map((parole, i) => {
    // Una riga se è corta, altrimenti due righe il più possibile uguali.
    let righe = [parole];
    if (lungo(parole) > 13 && parole.length > 1) {
      const tagli = parole.slice(1).map((_, n) => [parole.slice(0, n + 1), parole.slice(n + 1)]);
      righe = tagli.reduce((a, b) => (Math.max(...b.map(lungo)) < Math.max(...a.map(lungo)) ? b : a));
    }
    const largo = Math.max(...righe.map(lungo));
    return {
      righe,
      da: parole[0].da,
      a: Math.min(gruppi[i + 1]?.[0].da ?? Infinity, parole[parole.length - 1].a + 12),
      corpo: Math.min(righe.length > 1 ? 104 : 170, 1330 / largo),
    };
  });
})();

/** `finoA`: da quel fotogramma tacciono, perché la scritta finale dice le stesse parole. */
export const Sottotitoli: React.FC<{finoA: number}> = ({finoA}) => {
  const f = useCurrentFrame();
  const s = schermate.find((q) => f >= q.da && f < q.a);
  if (!s || f >= finoA) return null;
  const entrata = va(f, s.da - 1, s.da + 5, 0.86, 1, molla);
  return (
    <div
      style={{
        position: 'absolute', left: SICURA.x, width: SICURA.w, top: SICURA.y + 8, height: 216,
        display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
        fontFamily: FONT, fontWeight: 850, fontStretch: '88%', fontSize: s.corpo, lineHeight: 1.08, letterSpacing: '-0.02em',
        color: C.nero, transform: `scale(${entrata})`,
      }}
    >
      {s.righe.map((riga, r) => (
        <div key={r} style={{display: 'flex', gap: 2}}>
          {riga.map((p, i) => {
            const fine = (riga[i + 1] ?? s.righe[r + 1]?.[0])?.da ?? s.a;
            const viva = f >= p.da && f < fine;
            return (
              <span
                key={i}
                style={{
                  padding: '0 11px', borderRadius: 18, whiteSpace: 'nowrap',
                  background: viva ? C.arancio : 'transparent', opacity: f >= p.da ? 1 : 0.42,
                }}
              >
                {p.t.replace(/'/g, '’')}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
