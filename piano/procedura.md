# Procedura del video quotidiano

1. `./scripts/prepara.sh`. Prendi dal calendario il video **di oggi** (ora di Roma). Se è già `pronto`, salta alla consegna. Deve essere consegnato prima delle 14:00, l'ora di pubblicazione.
2. Crea `src/video/<id>/copione.txt`: una riga per scena. Il copione del calendario è la traccia: riscrivilo **come lo direbbe un amico al telefono**, non come un annuncio.
   - Massimo 200 caratteri in tutto, 13-20 secondi di video. Una sola idea per frase: chi guarda deve avere il tempo di capirla e di ridere.
   - Si parte con una reazione ("Oh no", "Ahia", "Aspetta"), frasi corte, "tu", punti esclamativi dove la voce deve salire. Niente parole che nessuno dice a voce.
   - La scena cambia mentre la voce parla, non dopo. Non inventare dati, recensioni o clienti.
3. **Voce**, stile UGC.
   - Prima scelta: Julian e Nora, vedi "Voci da racconto" in fondo. Riserva, ElevenLabs tramite Higgsfield: `text2speech_v2`, variante `elevenlabs`, voce preset "Kevin" `f1373f24-3b96-433f-9a68-e595810ef608`, testo del copione con "bozza" minuscolo. Prima il preventivo: massimo 1 credito a video.
- **Voce naturale (chiesta dall'utente il 23/12):** `qwen_audio_tts` e `text2speech_v2` elevenlabs bocciati, suonano robotici. Si prova `elevenlabs_v4` con stability 0,3, indicazioni di recitazione tra parentesi quadre in inglese e testo parlato ("eh sì", "vabbè", "però"), circa 2 crediti a video; in attesa del parere dell'utente. Niente `npm run ritmo`, che toglie i respiri: solo `silenceremove` di ffmpeg oltre 0,42 s a -45 dB, poi `loudnorm`.
   - Se i crediti non bastano: `npm run voce-gratis -- <id>` e dillo nel messaggio. Mai comprare crediti o cambiare abbonamento.
   - Sempre, dopo: `npm run ritmo -- <id> <file originale>`: parole a velocità naturale, mezzo secondo dopo ogni frase, quasi uno tra le scene. Mai accelerare la voce: l'utente l'ha trovata troppo veloce. Con la voce gratuita copia prima l'mp3 altrove e usalo come originale.
   - Nei respiri l'immagine continua: è lì che cade la battuta visiva.
4. `npm run voce -- <id>`: parole riconosciute almeno all'80%, ritmo tra 2 e 3 parole al secondo, pause comprese.
5. Scrivi `src/video/<id>/index.tsx` e aggiungilo a `src/video/index.ts`. Scene nuove, disegnate per quel copione: personaggio in `componenti/Stickman`, tempi con `useScena().quando(/parola/, quota)`, chiusura con `scenaFinale()`. Modello da seguire: `02-camino`.
   - Il fotogramma zero deve già mostrare la situazione assurda e il gancio. Qualcosa cambia almeno ogni 2 secondi.
   - Sottotitoli da y 270 a 500 (nella prima scena fino a 590, perché il gancio sta tutto su una schermata): lì niente disegni importanti. Testo sempre dentro `SICURA`, mai sotto i 34 px.
6. `npm run controllo`, `npm run fotogrammi -- <id> --margini` e **guarda** `provini/<id>.png`: arti davanti ai visi, testi coperti, schermate vuote. Correggi.
7. `npm run margini -- <id>` (deve dire 0) e `npm run render -- <id>` (crea MP4 e copertina, segnala i difetti). Guarda anche la copertina.
8. Aggiorna lo stato in `calendario.md`. Se restano meno di 4 video `da fare`, scrivine altri 7 nello stesso formato, diversi per pubblico e leva, tenendo conto dei risultati che l'utente ha riferito.
9. Commit e push, poi consegna: MP4, copertina, descrizione con hashtag, commento da fissare, storia. Messaggio corto, leggibile dal telefono.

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

## Voci da racconto (scelte dall'utente il 23/12)

`qwen_audio_tts`, `voice_type` preset, `language` it, 44100 Hz, circa 0,2 crediti a video:
- narratore **Julian** `95429266-c0ac-4137-a209-63b8812b0f23`, `instruction` "Calm, warm, intimate Italian storyteller. Relaxed pace, expressive intonation, rising on questions."
- cliente **Nora** `d081b915-6623-4a44-bacf-80d0f1c90a03`, `instruction` "A doubtful Italian customer thinking aloud. Hesitant, natural, clearly rising on each question."

Per i video nuovi si usano queste due, insieme (lui racconta, lei fa il cliente) o da sole; Kevin non piace. Si generano separate e si uniscono nel silenzio tra due frasi, a volume pari. Evita "gli": lo pronunciano "li". Poi `ritmo` con `--frase 0.25 --scena 0.36`. Esempio: `src/video/17-non-chiamato`.
