import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import {C, FONT, SICURA, molla, va} from '../tema';
import {Parola, Tempi} from '../tempi';

const MASSIMO = 28; // caratteri per schermata, su due righe
const APPESE = /^(il|lo|la|i|gli|le|un|uno|una|e|o|a|di|da|in|con|su|per|non|ti|mi|si|ci|può|più|che|ma|se|tuo|tua|tuoi|tue|poi|prima)$/i;

/**
 * Divide il parlato in schermate scegliendo i tagli migliori: dopo la punteggiatura,
 * mai dopo un articolo o una preposizione, mai a cavallo di una pausa o di una scena.
 * Con `intera` la prima frase (il gancio) resta tutta sulla prima schermata, su tre righe.
 */
const dividi = ({parole: PAROLE, scene: SCENE}: Tempi, intera: boolean) => {
  const lungo = (q: Parola[]) => q.map((p) => p.t).join(' ').length;
  const scena = (p: Parola) => SCENE.findIndex((s) => p.da < s.a);
  const n = PAROLE.length;
  const frase = PAROLE.findIndex((p) => /[.!?]$/.test(p.t)) + 1;
  const gancio = intera && frase > 0 && lungo(PAROLE.slice(0, frase)) <= 48 ? frase : 0;
  const costo = [0, ...Array<number>(n).fill(Infinity)];
  const da = Array<number>(n + 1).fill(0);
  if (gancio) costo[gancio] = 0;
  for (let a = gancio + 1; a <= n; a++) {
    for (let b = a - 1; b >= gancio; b--) {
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
    if (i === 0 && gancio && lungo(parole) > MASSIMO) {
      const tre = parole.flatMap((_, x) => parole.slice(x + 1).map((__, y) => [parole.slice(0, x + 1), parole.slice(x + 1, x + 1 + y), parole.slice(x + 1 + y)])).filter((r) => r.every((q) => q.length));
      righe = tre.reduce((a, b) => (Math.max(...b.map(lungo)) < Math.max(...a.map(lungo)) ? b : a));
    }
    return {
      righe,
      da: parole[0].da,
      a: Math.min(gruppi[i + 1]?.[0].da ?? Infinity, parole[parole.length - 1].a + 20),
      corpo: Math.min([170, 104, 92][righe.length - 1], 1330 / Math.max(...righe.map(lungo))),
    };
  });
};

/** Titolo della copertina: due righe equilibrate, ultima parola in evidenza. */
const Titolo: React.FC<{testo: string; colore: string}> = ({testo, colore}) => {
  const parole = testo.split(' ');
  const tagli = parole.map((_, n) => [parole.slice(0, n), parole.slice(n)]).filter((r) => r[1].length);
  const lunga = (r: string[][]) => Math.max(...r.map((q) => q.join(' ').length));
  const righe = tagli.reduce((a, b) => (lunga(b) < lunga(a) ? b : a)).filter((r) => r.length);
  return (
    <div style={{position: 'absolute', left: SICURA.x, width: SICURA.w, top: SICURA.y + 8, height: 240, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', fontFamily: FONT, fontWeight: 850, fontStretch: '88%', fontSize: Math.min(128, 1400 / lunga(righe)), lineHeight: 1.06, letterSpacing: '-0.02em', color: colore, whiteSpace: 'pre'}}>
      {righe.map((r, i) => {
        const ultima = i === righe.length - 1;
        return <div key={i}>{(ultima ? r.slice(0, -1) : r).join(' ')}{ultima && <span style={{background: C.arancio, color: C.nero, borderRadius: 18, padding: '0 14px', marginLeft: 16}}>{r[r.length - 1]}</span>}</div>;
      })}
    </div>
  );
};

/** `finoA`: da quel fotogramma tacciono, perché la scritta finale dice le stesse parole. */
export const Sottotitoli: React.FC<{tempi: Tempi; finoA: number; copertina: boolean; titolo?: string; buio?: number[]}> = ({tempi, finoA, copertina, titolo, buio = []}) => {
  const f = useCurrentFrame();
  const schermate = useMemo(() => dividi(tempi, copertina), [tempi, copertina]);
  // Con `copertina` la prima frase è già tutta leggibile sul fotogramma zero.
  const prima = copertina && f < schermate[0].da;
  const s = prima ? schermate[0] : schermate.find((q) => f >= q.da && f < q.a);
  const colore = buio.includes(tempi.scene.findIndex((q) => f < q.a)) ? C.crema : C.nero;
  if (titolo) return <Titolo testo={titolo} colore={colore} />;
  if (!s || f >= finoA) return null;
  const piena = copertina && s === schermate[0];
  const entrata = piena ? 1 : va(f, s.da - 1, s.da + 5, 0.86, 1, molla);
  return (
    <div
      style={{
        position: 'absolute', left: SICURA.x, width: SICURA.w, top: SICURA.y + 8, minHeight: 216,
        display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
        fontFamily: FONT, fontWeight: 850, fontStretch: '88%', fontSize: s.corpo, lineHeight: 1.08, letterSpacing: '-0.02em',
        color: colore, transform: `scale(${entrata})`,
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
                  background: viva ? C.arancio : 'transparent', color: viva ? C.nero : colore, opacity: piena || f >= p.da ? 1 : 0.42,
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
