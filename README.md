# Marea: un Reel al giorno

Video verticali 1080×1920 a 30 fps per Instagram, in Remotion. Ogni video ha voce, sottotitoli sincronizzati, effetti sonori, copertina e testi per il post.

- **Cosa pubblicare e quando:** [`piano/calendario.md`](piano/calendario.md), con copioni, descrizioni, hashtag, commento da fissare e storia.
- **Come nasce ogni video:** [`piano/procedura.md`](piano/procedura.md).
- **Diagnosi e formati proposti:** [`piano/strategia.md`](piano/strategia.md).
- **Video finiti:** `out/<id>.mp4` e copertina `out/<id>.jpg`.

## Comandi

| Comando | Cosa fa |
|---|---|
| `./scripts/prepara.sh` | installa ciò che serve (serve anche `ffmpeg`) |
| `npm run studio` | anteprima nel browser |
| `npm run ritmo -- 02-camino originale.mp3` | toglie i vuoti a metà frase e mette un respiro dopo ogni battuta |
| `npm run voce -- 02-camino` | ricava dalla voce i tempi delle parole e delle scene |
| `npm run voce-gratis -- 02-camino` | crea la voce senza costi, sul computer |
| `npm run fotogrammi -- 02-camino --margini` | foglio di prova con l'area sicura |
| `npm run margini -- 02-camino` | misura ogni testo e fallisce se uno esce dai margini |
| `npm run render -- 02-camino` | crea MP4 e copertina e ne controlla formato e volume |
| `node scripts/cattura_sito.mjs siti/esempio/nuovo.html public/siti/nuovo.jpg` | fotografa una pagina come la vede un telefono, per il componente `Telefono` |

Senza indicare un video, i comandi usano l'ultimo.

## Com'è fatto

- `src/video/<id>/`: `copione.txt` (una riga per scena), `voce.json` (tempi, ritoccabili a mano), `index.tsx` (le scene).
- `src/componenti/`: stickman con cappelli e vestiti diversi, sottotitoli, logo, neve, transizione a onda.
- `src/scene/`: scene riutilizzabili, compresa la chiusura "Scrivimi BOZZA".
- `src/tema.ts`: colori, font e area sicura.
- `public/voci/`, `public/sfx/`: voci e suoni.
