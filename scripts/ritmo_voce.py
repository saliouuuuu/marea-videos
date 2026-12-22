#!/usr/bin/env python3
"""Dà alla voce il ritmo giusto: parole naturali, niente vuoti a metà frase, un respiro dopo ogni battuta.

Uso:  npm run ritmo -- 02-camino voce-originale.mp3 [--velocita 1.0] [--frase 0.45] [--scena 0.85] [--pausa secondi.=5.9]

Legge src/video/<id>/copione.txt per sapere dove finiscono frasi e scene.
Scrive public/voci/<id>.mp3. Va lanciato prima di `npm run voce`.
"""
import argparse, pathlib, subprocess
import numpy as np
from sincronizza_voce import correggi, trascrivi

RADICE = pathlib.Path(__file__).resolve().parent.parent
SR, PASSO = 44100, 441  # finestre da 10 ms


def tratti_di_voce(y):
    """Intervalli [inizio, fine] in secondi in cui si parla, con un piccolo margine."""
    n = len(y) // PASSO
    db = 20 * np.log10(np.sqrt((y[: n * PASSO].reshape(n, PASSO) ** 2).mean(1)) + 1e-6)
    tratti = []
    for i in np.where(db > np.percentile(db, 95) - 32)[0]:
        a, b = max(0, i - 3) / 100, min(n, i + 7) / 100
        if tratti and a <= tratti[-1][1] + 0.02:
            tratti[-1][1] = b
        else:
            tratti.append([a, b])
    return tratti


def respira(y, righe, audio, frase, scena, pause):
    parole = correggi(trascrivi(audio, "small")[0], " ".join(righe))
    fini, n = set(), 0
    for r in righe:
        n += len(r.split())
        fini.add(n - 1)
    tratti = tratti_di_voce(y)
    rampa = np.linspace(0, 1, PASSO // 2, dtype=np.float32)
    fuori = []
    for k, (a, b) in enumerate(tratti):
        t = y[int(a * SR) : int(b * SR)].copy()
        t[: len(rampa)] *= rampa
        t[-len(rampa) :] *= rampa[::-1]
        fuori.append(t)
        if k + 1 == len(tratti):
            break
        # Il silenzio cade tra due parole: quale delle due fini è più vicina?
        mezzo, vuoto = (b + tratti[k + 1][0]) / 2, tratti[k + 1][0] - b
        i = min(range(len(parole) - 1), key=lambda j: abs((parole[j]["e"] + parole[j + 1]["s"]) / 2 - mezzo))
        t = parole[i]["t"]
        if t in pause:
            vuoto = pause[t]
        elif i in fini:
            vuoto = scena
        elif t[-1] in ".!?":
            vuoto = frase
        else:
            vuoto = min(vuoto, 0.2 if t[-1] in ",:;" else 0.06)
        fuori.append(np.zeros(int(vuoto * SR), np.float32))
    return np.concatenate(fuori)


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("id")
    a.add_argument("originale", type=pathlib.Path)
    a.add_argument("--velocita", type=float, default=1.0)
    a.add_argument("--frase", type=float, default=0.45)
    a.add_argument("--scena", type=float, default=0.85)
    a.add_argument("--pausa", action="append", default=[], help="PAROLA=SECONDI: silenzio lungo dopo quella parola del copione")
    o = a.parse_args()
    grezzo = subprocess.run(["ffmpeg", "-v", "error", "-i", str(o.originale), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    y = np.frombuffer(grezzo, np.float32)
    righe = [r for r in (RADICE / "src/video" / o.id / "copione.txt").read_text("utf8").splitlines() if r.strip()]
    z = respira(y, righe, o.originale, o.frase * o.velocita, o.scena * o.velocita,
                {t: float(v) * o.velocita for t, v in (q.rsplit("=", 1) for q in o.pausa)})
    uscita = RADICE / "public/voci" / f"{o.id}.mp3"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    "-af", f"atempo={o.velocita},acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-15:TP=-1.5",
                    "-ar", str(SR), "-b:a", "160k", str(uscita)], input=z.tobytes(), check=True)
    print(f"{uscita.name}: da {len(y) / SR:.1f} a {len(z) / SR / o.velocita:.1f} secondi")
