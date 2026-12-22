import React, {useLayoutEffect} from 'react';
import {continueRender, delayRender, useCurrentFrame} from 'remotion';
import {SICURA} from '../tema';

/** Strumento di controllo: scrive in console i testi visibili fuori dall'area sicura. */
export const Misura: React.FC = () => {
  const f = useCurrentFrame();
  useLayoutEffect(() => {
    const attesa = delayRender('misura dei margini');
    let vivo = true;
    // Al primo montaggio la pagina è ancora nascosta e il font non è caricato: aspetta.
    const prova = () => {
      if (!vivo) return;
      if (!document.fonts.check('850 100px Archivo') || !document.querySelector('[data-tela]')?.getBoundingClientRect().width) {
        setTimeout(prova, 20);
        return;
      }
      misura(f);
      continueRender(attesa);
    };
    prova();
    return () => {
      vivo = false;
      continueRender(attesa);
    };
  }, [f]);
  return null;
};

const misura = (f: number) => {
  const testi: {testo: string; r: number[]}[] = [];
  const aggiungi = (el: Element, r: DOMRect, testo: string) => {
    let [x1, y1, x2, y2] = [r.left, r.top, r.right, r.bottom];
    for (let g: Element | null = el; g; g = g.parentElement) {
      const s = getComputedStyle(g);
      if (Number(s.opacity) < 0.02) return;
      if (s.overflow === 'hidden') {
        const b = g.getBoundingClientRect();
        [x1, y1, x2, y2] = [Math.max(x1, b.left), Math.max(y1, b.top), Math.min(x2, b.right), Math.min(y2, b.bottom)];
      }
    }
    if (x2 - x1 > 2 && y2 - y1 > 2) testi.push({testo, r: [x1, y1, x2, y2]});
  };
  const giro = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (giro.nextNode()) {
    const n = giro.currentNode;
    if (!n.textContent?.trim() || !n.parentElement || ['STYLE', 'SCRIPT'].includes(n.parentElement.tagName)) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) aggiungi(n.parentElement, r, n.textContent.trim());
  }
  document.querySelectorAll('[data-testo]').forEach((el) => aggiungi(el, el.getBoundingClientRect(), el.getAttribute('data-testo') ?? ''));
  // Il browser può scalare la pagina: riporta tutto a 1080 px di larghezza.
  const tela = document.querySelector('[data-tela]')?.getBoundingClientRect();
  if (!tela) return;
  const k = 1080 / tela.width;
  const m = testi.map(({testo, r}) => ({testo, r: [(r[0] - tela.left) * k, (r[1] - tela.top) * k, (r[2] - tela.left) * k, (r[3] - tela.top) * k].map(Math.round)}));
  const fuori = m.filter(({r}) => r[0] < SICURA.x - 1 || r[1] < SICURA.y - 1 || r[2] > SICURA.x + SICURA.w + 1 || r[3] > SICURA.y + SICURA.h + 1);
  console.log('MARGINI ' + JSON.stringify({f, testi: m.length, fuori}));
};
