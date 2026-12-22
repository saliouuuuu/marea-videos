#!/usr/bin/env python3
"""Dà alla voce il ritmo di un video UGC: via i silenzi, un po' più veloce, volume da social.

Uso:  npm run ritmo -- 02-camino voce-originale.mp3 [--velocita 1.12] [--pausa 0.1]

Scrive public/voci/<id>.mp3. Va lanciato prima di `npm run voce`.
"""
import argparse, pathlib, subprocess
import numpy as np

RADICE = pathlib.Path(__file__).resolve().parent.parent
SR, PASSO = 44100, 441  # finestre da 10 ms


def stringi(y, pausa):
    """Accorcia ogni silenzio a `pausa` secondi, senza toccare attacchi e code delle parole."""
    n = len(y) // PASSO
    db = 20 * np.log10(np.sqrt((y[: n * PASSO].reshape(n, PASSO) ** 2).mean(1)) + 1e-6)
    voce = np.where(db > np.percentile(db, 95) - 32)[0]
    # 30 ms di margine prima dell'attacco, 60 ms dopo la coda
    tratti = []
    for i in voce:
        a, b = max(0, i - 3), min(n, i + 7)
        if tratti and a <= tratti[-1][1] + pausa * 100:
            tratti[-1][1] = max(tratti[-1][1], b)
        else:
            tratti.append([a, b])
    vuoto = np.zeros(int(max(0, pausa - 0.09) * SR), np.float32)
    rampa = np.linspace(0, 1, PASSO // 2, dtype=np.float32)
    fuori = []
    for a, b in tratti:
        t = y[a * PASSO : b * PASSO].copy()
        t[: len(rampa)] *= rampa
        t[-len(rampa) :] *= rampa[::-1]
        fuori += [t, vuoto]
    return np.concatenate(fuori[:-1])


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("id")
    a.add_argument("originale", type=pathlib.Path)
    a.add_argument("--velocita", type=float, default=1.12)
    a.add_argument("--pausa", type=float, default=0.12)
    a.add_argument("--uscita", type=pathlib.Path)
    o = a.parse_args()
    grezzo = subprocess.run(["ffmpeg", "-v", "error", "-i", str(o.originale), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    y = np.frombuffer(grezzo, np.float32)
    z = stringi(y, o.pausa * o.velocita)
    uscita = o.uscita or RADICE / "public/voci" / f"{o.id}.mp3"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    "-af", f"atempo={o.velocita},acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-15:TP=-1.5",
                    "-ar", str(SR), "-b:a", "160k", str(uscita)], input=z.tobytes(), check=True)
    print(f"{uscita}: da {len(y) / SR:.1f} a {len(z) / SR / o.velocita:.1f} secondi")
