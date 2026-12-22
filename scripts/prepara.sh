#!/usr/bin/env bash
# Prepara la macchina: dipendenze di Remotion e della voce. Si può rilanciare senza danni.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -d node_modules/remotion ] || npm ci --silent
[ -x .venv/bin/python ] || python3 -m venv .venv
.venv/bin/python -c "import faster_whisper, kokoro_onnx" 2>/dev/null || .venv/bin/pip install -q faster-whisper kokoro-onnx numpy
command -v ffmpeg >/dev/null || { echo "Manca ffmpeg"; exit 1; }
echo "Pronto."
