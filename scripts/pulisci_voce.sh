#!/usr/bin/env bash
# Prepara una voce recitata: accorcia solo i silenzi vuoti e pareggia il volume. Parole e respiri restano intatti.
# Uso: ./scripts/pulisci_voce.sh 20-quattro voce-originale.mp3 [silenzio massimo in secondi, 0.42]
set -euo pipefail
cd "$(dirname "$0")/.."
m=${3:-0.42}
ffmpeg -v error -y -i "$2" -af "silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_duration=$m:stop_silence=$m:stop_threshold=-45dB,loudnorm=I=-15:TP=-1.5" -ar 44100 -b:a 160k "public/voci/$1.mp3"
npm run -s voce -- "$1"
