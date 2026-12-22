# Marea · video verticali

Video per Reels e TikTok fatti con [Remotion](https://remotion.dev): 1080×1920, 30 fps, stile 2D piatto.

**Video pronto:** `out/marea-martello.mp4` · **Fotogrammi:** `out/fotogrammi/`

> La voce attuale (`public/voce-guida-provvisoria.mp3`) è sintetica e serve solo da guida.
> Prima di pubblicare va sostituita con `voce1.mp3`.

## Mettere la voce vera

1. Copia il file in `public/voce1.mp3`.
2. Una volta sola: `npm install` e `pip install faster-whisper numpy` (serve anche `ffmpeg`).
3. `npm run voce`: ricava i tempi delle parole e l'inizio delle scene, e li scrive in `src/data/voce.json`.
   Se hai il copione, `npm run voce -- --testo scripts/testo-guida.txt` ne usa l'ortografia.
4. `npm run margini`, poi `npm run render`.

Sottotitoli, stacchi, martellata e tocchi seguono le parole della voce. Le scene 2, 3 e 4 partono dalla frase
che contiene, nell'ordine, "cliente/Google/cerca", "sito/telefono/demo", "Marea/bozza/scrivimi".
Tempi e parole si possono ritoccare a mano in `voce.json`.

## Comandi

| Comando | Cosa fa |
| --- | --- |
| `npm run studio` | anteprima nel browser |
| `npm run fotogrammi` | un fotogramma per scena (`-- 12,40 --margini` per sceglierli e vedere l'area sicura) |
| `npm run margini` | misura ogni testo e fallisce se esce dall'area sicura |
| `npm run render` | crea l'MP4 |

## Riusare il muratore

`src/componenti/Stickman.tsx`: si indicano mani e piedi sulla scena, gomiti e ginocchia si piegano da soli.

```tsx
const p = posa(frame, inPiedi(540, 1700, 1.2), [
  [0, {}],
  [15, {manoD: [700, 1200], testa: 5}],
]);
<Stickman p={p} k={1.2} faccia="felice" conMartello />
```

Espressioni: `sereno`, `concentrato`, `dolore`, `triste`, `felice`, `sorpreso`. Con `tipo="cliente"` diventa il cliente.

## Area sicura

Testi tra x 140–940 e y 270–1248 (`SICURA` in `src/tema.ts`): 14% in alto e 35% in basso, come da guida Meta per i Reels, e 140 px ai lati per i pulsanti di TikTok.

## Materiali

- Logo: tracciato vettoriale dei file originali, in `src/data/logo.json`.
- Font Archivo: licenza OFL, in `public/fonts/`.
- Effetti sonori: sintetizzati da `scripts/genera_effetti.py`.
- Voce guida: modello Kokoro-82M (Apache 2.0).
