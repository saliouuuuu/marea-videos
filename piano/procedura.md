# Procedura del video quotidiano

> **Dal 28/12 lo stile è uno solo, scelto dall'utente il 27/12: il cartone 2D col muratore baffuto.** Copioni e istruzioni in `ganci.md`, pezzi in `src/formati/Cartone.tsx`, modello `src/video/25-mattone`. Durata 12-15 secondi, sito entro il secondo 8. Bocciato: il realistico. Dove i punti qui sotto parlano d'altro stile o di durate più lunghe, vale questa riga.

1. `./scripts/prepara.sh`. Prendi dal calendario il video **di oggi** (ora di Roma). Se è già `pronto`, salta alla consegna. Deve essere consegnato prima delle 14:00, l'ora di pubblicazione.
2. Crea `src/video/<id>/copione.txt`: una riga per scena. Il copione del calendario è la traccia: riscrivilo **come lo direbbe un amico al telefono**, non come un annuncio.
   - Massimo 200 caratteri in tutto, 13-20 secondi di video. Una sola idea per frase: chi guarda deve avere il tempo di capirla e di ridere.
   - Si parte con una reazione ("Oh no", "Ahia", "Aspetta"), frasi corte, "tu", punti esclamativi dove la voce deve salire. Niente parole che nessuno dice a voce.
   - La scena cambia mentre la voce parla, non dopo. Non inventare dati, recensioni o clienti.
3. **Voce**, stile UGC.
   - **Voce di tutti i video, scelta dall'utente il 23/12 ("perfetta, naturale, umana"):** Julian `95429266-c0ac-4137-a209-63b8812b0f23` su `elevenlabs_v4`, stability 0.3, tutto in `dialogue`. Il testo si apre con `[casual, ironic, native Italian accent]` e ha altre indicazioni dove cambia il tono: `[sighs]`, `[surprised]`, `[whispers]`, `[warm]`. La cliente, quando serve, è Nora `d081b915-6623-4a44-bacf-80d0f1c90a03` nello stesso `dialogue`. "Bozza" minuscolo. Circa 1-3 crediti a video: prima il preventivo.
   - Testo parlato, non scritto: "eh sì", "vabbè", "mmh", "ma dai", "però". Bocciati perché robotici: `qwen_audio_tts` e `text2speech_v2`.
   - Poi `./scripts/pulisci_voce.sh <id> <file>`: accorcia solo i silenzi vuoti e sincronizza. **Mai** `npm run ritmo` su questa voce: toglie i respiri.
   - Se i crediti non bastano: `npm run voce-gratis -- <id>` e dillo nel messaggio. Mai comprare crediti o cambiare abbonamento.
   - Solo con la voce gratuita: `npm run ritmo -- <id> <file originale>`: parole a velocità naturale, mezzo secondo dopo ogni frase, quasi uno tra le scene. Mai accelerare la voce: l'utente l'ha trovata troppo veloce. Con la voce gratuita copia prima l'mp3 altrove e usalo come originale.
   - Nei respiri l'immagine continua: è lì che cade la battuta visiva.
4. `npm run voce -- <id>`: parole riconosciute almeno all'80%, ritmo tra 2 e 3 parole al secondo, pause comprese.
5. Scrivi `src/video/<id>/index.tsx` e aggiungilo a `src/video/index.ts`. Scene nuove, disegnate per quel copione: personaggio in `componenti/Stickman`, tempi con `useScena().quando(/parola/, quota)`, chiusura con `scenaFinale()`. Modello da seguire: `02-camino`.
   - **Stile approvato dall'utente il 23/12:** siti di esempio veri su un telefono in 3D, foto realistiche, una sorpresa, invito concreto ("ti mostro come sarebbe il tuo, gratis"). Modelli: `21-a-o-b` e `22-tre-secondi`, con `componenti/Telefono` e `scripts/cattura_sito.mjs`. Riusa le foto in `siti/esempio/` prima di generarne altre. `23-traduttore` aggiunge due personaggi inventati, il muratore coi baffi e la cliente, in `public/traduttore/`: per rivederli in scene nuove usa una loro foto come riferimento. `24-funerale` è il primo con riprese in movimento: si parte da due foto (inizio e fine) e si chiede la ripresa con MAGI-2 a 1080p, 2,5 crediti al secondo. Il file esce a 25 fotogrammi al secondo: portarlo a 30 con `minterpolate`. Il componente `Ripresa` lo monta, e la stessa ripresa al contrario dà una seconda scena senza spesa. Ogni video cambia idea, sfondo e gioco visivo.
   - Il fotogramma zero deve già mostrare la situazione assurda e il gancio. Qualcosa cambia almeno ogni 2 secondi.
   - Sottotitoli da y 270 a 500 (nella prima scena fino a 590, perché il gancio sta tutto su una schermata): lì niente disegni importanti. Testo sempre dentro `SICURA`, mai sotto i 34 px.
6. `npm run controllo`, `npm run fotogrammi -- <id> --margini` e **guarda** `provini/<id>.png`: arti davanti ai visi, testi coperti, schermate vuote. Correggi.
7. `npm run margini -- <id>` (deve dire 0) e `npm run render -- <id>` (crea MP4 e copertina, segnala i difetti). Guarda anche la copertina.
8. Aggiorna lo stato in `calendario.md`. Se restano meno di 4 video `da fare`, scrivine altri 7 nello stesso formato, diversi per pubblico e leva, tenendo conto dei risultati che l'utente ha riferito.
9. Commit e push, poi consegna: MP4, copertina, descrizione con hashtag, commento da fissare, storia. Messaggio corto, leggibile dal telefono.
   - Ricorda sempre di attivare l'**etichetta AI** quando pubblica: le regole di Meta la chiedono per l'audio realistico generato, e senza un Reel può uscire dai consigliati. Secondo Instagram l'etichetta da sola non riduce la distribuzione.

## Video con un'apertura senza voce

Nella definizione metti `prologo: <fotogrammi>`: la prima scena non ha una riga nel copione e la voce parte dopo. Esempio: `src/video/05-a-occhio`. Alterna questo formato a quello con la voce narrante, così i video non si somigliano.

## Giochi e conti alla rovescia

`npm run ritmo -- <id> <file> --pausa parola.=5.9` mette un silenzio lungo dopo quella parola (scritta come nel copione). Esempio: `src/video/06-trova`. In questi video l'avviso sul ritmo sotto 2 parole al secondo è normale.

Quando l'idea è forte può durare di più (fino a 40 secondi): prima il gioco, poi la spiegazione, con una scena nuova ogni 5-8 secondi.

## Cosa dicono i numeri

Il primo Reel ha perso metà del pubblico nei primi 3 secondi e quasi tutti prima dell'invito finale. Quindi:
- entro il primo secondo si muove o compare qualcosa, senza aspettare la fine della frase;
- dopo il gancio, meno di mezzo secondo di pausa;
- l'invito è uno solo, **"Commenta BOZZA"** (scelta dell'utente del 23/12, per i video nuovi; quelli già pronti restano com'erano): sta nel video, nel commento fissato e nella prima riga della descrizione, non solo in fondo al video;
- a ogni nuovo dato dell'utente si aggiorna "Risultati" nel calendario e si confronta la quota a 3 secondi.

## Come si tiene attaccato chi guarda

Da ricerca del 23/12 (blog di settore, non dati ufficiali) e dai numeri del primo Reel:
- **gancio** nei primi 3 secondi: una promessa chiara con una domanda aperta;
- **qualcosa che avanza a vista**: sospettati che si eliminano, metri che calano, un conto alla rovescia;
- **ogni 3-5 secondi una piccola risposta** che apre la domanda dopo; il finale deve valere l'attesa;
- **indizio in vista dal primo fotogramma**, così si riguarda il video;
- **l'ultimo fotogramma uguale al primo**, così il video ricomincia senza stacco.
Esempio completo: `src/video/20-quattro`.
