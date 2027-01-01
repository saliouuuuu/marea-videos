#!/usr/bin/env python3
"""Unisce più registrazioni in un solo originale, a volume pari, da passare poi a `npm run ritmo`.

Uso:  .venv/bin/python scripts/unisci_voci.py uscita.wav narratore.mp3 [parola=]altra.mp3 ...

Con `parola=` il pezzo entra nel narratore, nel silenzio dopo quella parola; senza, va in coda.
"""
import subprocess, sys
import numpy as np, soundfile as sf
from sincronizza_voce import norma, trascrivi

SR = 44100


def leggi(f):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-af", "loudnorm=I=-16:TP=-2", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], check=True, capture_output=True).stdout, np.float32)


uscita, base, *altri = sys.argv[1:]
y, vuoto = leggi(base), np.zeros(int(0.3 * SR), np.float32)
W, _ = trascrivi(base, "small")
print("Narratore:", " ".join(w["t"] for w in W))
tagli, coda = [], []
for a in altri:
    parola, _, f = a.rpartition("=")
    print("Pezzo:", " ".join(w["t"] for w in trascrivi(f, "small")[0]))
    if not parola:
        coda += [vuoto, leggi(f)]
        continue
    i = next(k for k, w in enumerate(W) if norma(w["t"]) == norma(parola))
    k = np.arange(int((W[i]["e"] - 0.1) * SR), int((W[i + 1]["s"] + 0.15) * SR), 441)
    tagli.append((int(k[int(np.argmin([np.abs(y[q : q + 882]).mean() for q in k]))]), leggi(f)))
pezzi, da = [], 0
for t, z in sorted(tagli, key=lambda q: q[0]):
    pezzi += [y[da:t], vuoto, z, vuoto]
    da = t
sf.write(uscita, np.concatenate(pezzi + [y[da:]] + coda), SR)
