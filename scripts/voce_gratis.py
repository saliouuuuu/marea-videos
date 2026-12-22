#!/usr/bin/env python3
"""Voce di riserva senza costi: Kokoro-82M (Apache 2.0) sul computer locale.

Uso:  npm run voce-gratis -- 02-camino        legge src/video/<id>/copione.txt, scrive public/voci/<id>.mp3
"""
import pathlib, re, subprocess, sys, urllib.request
import numpy as np

RADICE = pathlib.Path(__file__).resolve().parent.parent
CACHE = pathlib.Path.home() / ".cache/marea-voce"
FONTE = "https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main"
VOCE = "im_nicola"
# Parole che il modello legge male, scritte come vanno pronunciate.
PRONUNCIA = {"Google": "gùgol", "Marea": "Marèa", "Scrivimi": "Scrìvimi", "WhatsApp": "uàzzap"}


def main(nome):
    from kokoro_onnx import Kokoro
    CACHE.mkdir(parents=True, exist_ok=True)
    for f, u in (("k.onnx", "onnx/model.onnx"), (f"{VOCE}.bin", f"voices/{VOCE}.bin")):
        if not (CACHE / f).exists():
            urllib.request.urlretrieve(f"{FONTE}/{u}", CACHE / "parziale")
            (CACHE / "parziale").rename(CACHE / f)
    stile = np.fromfile(CACHE / f"{VOCE}.bin", dtype=np.float32).reshape(-1, 1, 256)
    np.savez(CACHE / "voci.npz", **{VOCE: stile})
    k = Kokoro(str(CACHE / "k.onnx"), str(CACHE / "voci.npz"))
    pezzi = []
    for riga in (RADICE / "src/video" / nome / "copione.txt").read_text("utf8").splitlines():
        for frase in re.findall(r"[^.!?]+[.!?]+", riga):
            for scritta, detta in PRONUNCIA.items():
                frase = frase.replace(scritta, detta)
            a, sr = k.create(frase.strip(), voice=VOCE, speed=1.08, lang="it")
            pieno = np.where(np.abs(a) > 0.012)[0]
            pezzi += [a[max(0, pieno[0] - 400):pieno[-1] + 900], np.zeros(int(0.25 * sr), np.float32)]
        pezzi.append(np.zeros(int(0.25 * sr), np.float32))
    onda = np.concatenate(pezzi)
    uscita = RADICE / "public/voci" / f"{nome}.mp3"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-",
                    "-af", "loudnorm=I=-15:TP=-1.5", "-ar", "44100", "-b:a", "160k", str(uscita)],
                   input=onda.astype(np.float32).tobytes(), check=True)
    print(f"{uscita.relative_to(RADICE)}: {len(onda) / sr:.1f} s")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else sys.exit(__doc__))
