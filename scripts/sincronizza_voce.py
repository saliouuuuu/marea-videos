#!/usr/bin/env python3
"""Ricava dalla voce i tempi di ogni parola e l'inizio delle 4 scene.

Uso:  npm run voce                               (usa public/voce1.mp3)
      npm run voce -- --testo scripts/testo.txt  (corregge l'ortografia col copione)
      npm run voce -- --audio public/altra.mp3

Serve una volta sola:  pip install faster-whisper numpy   (e ffmpeg installato)
Scrive src/data/voce.json: parole e tempi si possono ritoccare a mano.
"""
import argparse, difflib, json, pathlib, re, subprocess, sys, unicodedata
import numpy as np

RADICE = pathlib.Path(__file__).resolve().parent.parent
# Parole che fanno partire le scene 2, 3 e 4 (dalla frase che le contiene).
ANCORE = [r"client|google|cerc", r"\bsito\b|telefono|\bdemo\b", r"marea|bozza|scrivi(mi|ci)|scrivete"]
RIPIEGO = [0.22, 0.50, 0.78]
PAUSA = 0.3   # secondi di silenzio che separano due frasi
MINIMO = 2.0  # durata minima di una scena


def norma(p):
    p = unicodedata.normalize("NFKD", p.lower())
    return re.sub(r"[^a-z0-9]", "", p)


def trascrivi(audio, modello):
    from faster_whisper import WhisperModel
    grezzo = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(audio), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
        check=True, capture_output=True).stdout
    onda = np.frombuffer(grezzo, np.float32)
    segmenti, _ = WhisperModel(modello, compute_type="int8").transcribe(onda, language="it", word_timestamps=True,
        initial_prompt="Marea crea siti per imprese. Guarda: un cliente ti cerca, ti trova e ti chiama. Scrivimi BOZZA!")
    parole = []
    for s in segmenti:
        for w in s.words:
            if parole and not w.word.startswith(" "):   # "un" + "'impresa"
                parole[-1]["t"] += w.word
                parole[-1]["e"] = float(w.end)
            else:
                parole.append({"t": w.word.strip(), "s": float(w.start), "e": float(w.end)})
    return parole, len(onda) / 16000


def correggi(parole, testo):
    """Tiene i tempi dell'audio e le parole del copione."""
    giuste = testo.split()
    m = difflib.SequenceMatcher(None, [norma(p["t"]) for p in parole], [norma(g) for g in giuste], autojunk=False)
    uscita = []
    for op, a1, a2, b1, b2 in m.get_opcodes():
        if op == "equal":
            uscita += [{**parole[a1 + i], "t": giuste[b1 + i]} for i in range(a2 - a1)]
        elif b2 > b1:
            s = parole[a1]["s"] if a2 > a1 else (uscita[-1]["e"] if uscita else 0)
            e = parole[a2 - 1]["e"] if a2 > a1 else (parole[a1]["s"] if a1 < len(parole) else s + 0.3)
            tot = sum(len(g) for g in giuste[b1:b2])
            for g in giuste[b1:b2]:
                d = (e - s) * len(g) / tot if tot else 0
                uscita.append({"t": g, "s": s, "e": s + d})
                s += d
    return uscita


def scene(parole, durata):
    inizi = [0.0]
    da = next((j for j in range(1, len(parole)) if parole[j]["s"] >= 1.5), len(parole))
    for ancora, quota in zip(ANCORE, RIPIEGO):
        i = next((i for i in range(da, len(parole)) if re.search(ancora, parole[i]["t"], re.I)), None)
        if i is None:
            print(f"ATTENZIONE: nessuna parola per /{ancora}/, uso il {quota:.0%} della durata.", file=sys.stderr)
            inizi.append(max(inizi[-1] + 1, durata * quota))
            continue
        # Risale all'inizio della frase: un punto oppure una pausa (la punteggiatura può mancare).
        while i > da and not re.search(r"[.!?]$", parole[i - 1]["t"]) and parole[i]["s"] - parole[i - 1]["e"] < PAUSA:
            i -= 1
        inizi.append(parole[i]["s"])
        # Ogni scena dura almeno MINIMO secondi: le parole chiave della prossima si cercano da lì.
        da = next((j for j in range(i + 1, len(parole)) if parole[j]["s"] >= inizi[-1] + MINIMO), len(parole))
    return inizi


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("--audio", default="public/voce1.mp3")
    a.add_argument("--testo")
    a.add_argument("--modello", default="small")
    o = a.parse_args()
    audio = RADICE / o.audio
    if not audio.exists():
        sys.exit(f"Manca {o.audio}: metti lì il file della voce e rilancia.")
    parole, durata = trascrivi(audio, o.modello)
    if not parole:
        sys.exit("Nessuna parola riconosciuta nell'audio.")
    if o.testo:
        parole = correggi(parole, (RADICE / o.testo).read_text("utf8"))
    for p in parole:
        p["s"], p["e"] = round(p["s"], 3), round(p["e"], 3)
    dati = {"audio": audio.relative_to(RADICE / "public").as_posix(), "durata": round(durata, 3),
            "scene": [round(s, 3) for s in scene(parole, durata)], "parole": parole}
    (RADICE / "src/data/voce.json").write_text(json.dumps(dati, ensure_ascii=False, indent=1) + "\n", "utf8")
    print("Scene:", dati["scene"], "\nTesto:", " ".join(p["t"] for p in parole))
