# Procedura del video quotidiano

1. `./scripts/prepara.sh`. Prendi dal calendario il video **di oggi** (ora di Roma). Se è già `pronto`, salta alla consegna. Deve essere consegnato prima delle 14:00, l'ora di pubblicazione.
2. Crea `src/video/<id>/copione.txt`: una riga per scena. Puoi migliorare il copione, non inventare dati, recensioni o clienti.
3. **Voce** in `public/voci/<id>.mp3`.
   - ElevenLabs tramite Higgsfield: `text2speech_v2`, variante `elevenlabs`, voce preset `6b528d43-c056-4a2f-9d82-1591a7ba13b0` (la stessa dei primi video), testo del copione con "bozza" minuscolo. Prima il preventivo: massimo 1 credito a video.
   - Se i crediti non bastano: `npm run voce-gratis -- <id>` e dillo nel messaggio. Mai comprare crediti o cambiare abbonamento.
4. `npm run voce -- <id>`: le parole riconosciute devono essere almeno l'80%.
5. Scrivi `src/video/<id>/index.tsx` e aggiungilo a `src/video/index.ts`. Scene nuove, disegnate per quel copione: personaggio in `componenti/Stickman`, tempi con `useScena().quando(/parola/, quota)`, chiusura con `scenaFinale()`. Modello da seguire: `02-camino`.
   - Il fotogramma zero deve già mostrare la situazione assurda e il gancio. Qualcosa cambia almeno ogni 2 secondi.
   - Sottotitoli da y 270 a 500 (nella prima scena fino a 590, perché il gancio sta tutto su una schermata): lì niente disegni importanti. Testo sempre dentro `SICURA`, mai sotto i 34 px.
6. `npm run controllo`, `npm run fotogrammi -- <id> --margini` e **guarda** `provini/<id>.png`: arti davanti ai visi, testi coperti, schermate vuote. Correggi.
7. `npm run margini -- <id>` (deve dire 0) e `npm run render -- <id>` (crea MP4 e copertina, segnala i difetti). Guarda anche la copertina.
8. Aggiorna lo stato in `calendario.md`. Se restano meno di 4 video `da fare`, scrivine altri 7 nello stesso formato, diversi per pubblico e leva, tenendo conto dei risultati che l'utente ha riferito.
9. Commit e push, poi consegna: MP4, copertina, descrizione con hashtag, commento da fissare, storia. Messaggio corto, leggibile dal telefono.
