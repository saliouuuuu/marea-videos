# Banca dei ganci: la serie del baffuto

Stile scelto dall'utente il 27/12: **cartone 2D**, il muratore coi baffi come personaggio fisso. Formula: un dolore che tutti conoscono, poi "non è quello che fa male", poi il dolore vero di chi ha un'impresa.

Regole: 12-15 secondi, massimo 45 parole, una sola idea, il sito si vede entro il secondo 8, chiusura "Commenta: bozza! Ti mostro il tuo. Gratis." Niente numeri, recensioni o risultati inventati. Il "dolore vero" cambia ogni volta: non sempre "cerca e trova un altro".

| Id | Si vede | Copione, una riga per scena | Cosa serve di nuovo |
|---|---|---|---|
| 26-rastrello (fatto) | pesta un rastrello, il manico gli arriva in faccia | Quando pesti un rastrello, non è il manico, che fa male. / È che l'hai già pestato l'anno scorso. E pure quello prima. / Come il sito. Lo faccio a gennaio, dicevi. / Commenta: bozza! Ti mostro il tuo. Gratis. | rastrello disegnato in SVG |
| 27-foglio | si taglia il dito con un foglio | Quando ti tagli con un foglio, non è il foglio, che fa male. / È il preventivo che c'era scritto sopra. E il cliente, sparito. / Con un sito, prima del prezzo, ha già visto i tuoi lavori. / Commenta: bozza! Ti mostro il tuo. Gratis. | foglio in SVG |
| 28-trapano | alle sette un trapano lo butta giù dal letto | Quando il trapano ti sveglia alle sette, non è il rumore, che dà fastidio. / È che lo sta usando un altro. Nel palazzo di fronte. / Con un sito fatto bene, quel palazzo trova anche te. / Commenta: bozza! Ti mostro il tuo. Gratis. | riusa la via |
| 29-caffe | si scotta la lingua col caffè | Quando ti scotti con il caffè, non è il caffè, che brucia. / È il furgone di un altro, parcheggiato dal tuo vicino. / Col tuo sito, il vicino sa che lo fai anche tu. / Commenta: bozza! Ti mostro il tuo. Gratis. | furgone in SVG, riusa la via |
| 30-cerotto | strappa un cerotto pianissimo | Il cerotto fa male se lo strappi piano. / Come dire a tutti: eh, il sito lo sto facendo. / Noi te lo mostriamo subito. Tu dici sì, o no. / Commenta: bozza! Gratis. | niente |
| 31-schiena | si piega e resta bloccato | Quando ti si blocca la schiena, non è la schiena, il problema. / È che se ti fermi tu, si ferma anche il telefono. / Il sito invece lavora pure mentre sei sul divano. / Commenta: bozza! Ti mostro il tuo. Gratis. | divano in SVG |
| 32-scossa | elettricista, prende la scossa | Quando prendi la scossa, non è la corrente, che fa male. / È il messaggio: grazie, ho già trovato. / Con un sito, il numero giusto è il tuo. A un tocco. / Commenta: bozza! Ti mostro il tuo. Gratis. | niente |
| 33-secchio | un secchio di vernice in testa | Quando ti cade la vernice in testa, non è la vernice, il guaio. / È che il lavoro più bello che hai fatto lo sa solo il tuo telefono. Quattromila foto. / Mettile dove le vede un cliente. / Commenta: bozza! Ti mostro il tuo. Gratis. | secchio in SVG |

Da rivedere prima di registrare: "quattromila foto" in 33 è un modo di dire, scrivere "tutte quelle foto".

## Come si costruisce un episodio

1. Copione dalla tabella, voce Julian (indicazione `[calm, low, serious, native Italian accent]`), `./scripts/pulisci_voce.sh`.
2. Copia `src/video/25-mattone/index.tsx` e cambia i dati. Pezzi in `src/formati/Cartone.tsx`: `Pupazzo` (pose `fischia`, `urlo`, `piange`, `telefono`, `indica`, `rivale`), `Fondale` (`cantiere`, `via`), `Raggi`, `Urto`, `Schegge`, `Onde`, `Note`, `Battute`, `Commento`.
3. Oggetti nuovi in SVG, contorno nero spesso 10-14 px. Un'immagine nuova (circa 1 credito) solo se senza non si capisce.
4. Ogni episodio cambia gesto, oggetto e colori: riusare il personaggio va bene, rifare lo stesso video no.
5. Da `26-rastrello` si possono riprendere: `Bernoccolo`, `Stelle`, `Neve`, `Foglio` (calendario), e i filtri che cambiano ora e stagione ai fondali (`Inverno`, `Notte`).
6. Pose nuove: tavola su verde pieno con la posa `urlo` come riferimento, poi chiave sul verde.
