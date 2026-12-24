#!/usr/bin/env python3
"""Ricava dalla voce i tempi di ogni parola e l'inizio delle scene.

Uso:  npm run voce -- 02-camino

Legge  src/video/<id>/copione.txt   una riga = una scena
       public/voci/<id>.mp3         la voce che legge quel copione
Scrive src/video/<id>/voce.json     parole e tempi, ritoccabili a mano
"""
import argparse, difflib, json, pathlib, re, subprocess, sys, unicodedata
import numpy as np

RADICE = pathlib.Path(__file__).resolve().parent.parent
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
        initial_prompt="Marea crea siti per imprese. Guarda: un cliente ti cerca, ti trova e ti chiama. Commenta: BOZZA!")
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


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("id")
    a.add_argument("--modello", default="small")
    o = a.parse_args()
    cartella = RADICE / "src/video" / o.id
    audio = RADICE / "public/voci" / f"{o.id}.mp3"
    for f in (cartella / "copione.txt", audio):
        if not f.exists():
            sys.exit(f"Manca {f.relative_to(RADICE)}")
    righe = [r for r in (cartella / "copione.txt").read_text("utf8").splitlines() if r.strip()]
    sentite, durata = trascrivi(audio, o.modello)
    if not sentite:
        sys.exit("Nessuna parola riconosciuta nell'audio.")
    parole = correggi(sentite, " ".join(righe))
    uguali = difflib.SequenceMatcher(None, [norma(p["t"]) for p in sentite], [norma(p["t"]) for p in parole], autojunk=False)
    quota = sum(b.size for b in uguali.get_matching_blocks()) / len(parole)
    print("Sentito:", " ".join(p["t"] for p in sentite))
    print(f"Parole riconosciute come da copione: {quota:.0%}")
    if quota < 0.8:
        print("ATTENZIONE: la voce non sembra leggere questo copione.", file=sys.stderr)
    ritmo = len(parole) / durata
    print(f"Ritmo: {ritmo:.1f} parole al secondo")
    if not 2 <= ritmo <= 3:
        print("ATTENZIONE: il ritmo giusto sta tra 2 e 3 parole al secondo, pause comprese.", file=sys.stderr)
    for p in parole:
        p["s"], p["e"] = round(p["s"], 3), round(p["e"], 3)
    scene, n = [], 0
    for r in righe:
        scene.append(parole[n]["s"] if n else 0.0)
        n += len(r.split())
    dati = {"audio": f"voci/{o.id}.mp3", "durata": round(durata, 3), "scene": scene, "parole": parole}
    (cartella / "voce.json").write_text(json.dumps(dati, ensure_ascii=False, indent=1) + "\n", "utf8")
    print("Scene:", scene, "Durata voce:", dati["durata"])
