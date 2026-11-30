#!/bin/bash
# Instalador del sistema de vídeos (Mac). Lo ejecuta tu asistente la primera vez:  bash instalar.sh
# Usa Homebrew (https://brew.sh) para instalar gratis Node.js, ffmpeg y eSpeak NG.
# Después instala el motor y baja la voz gratis (unos 400 MB, una sola vez).
set -e
cd "$(dirname "$0")"
if ! command -v brew >/dev/null; then
  echo "Falta Homebrew. Instálalo con la orden de https://brew.sh y vuelve a ejecutar esto."; exit 1
fi
command -v node >/dev/null || brew install node
command -v ffmpeg >/dev/null || brew install ffmpeg
command -v espeak-ng >/dev/null || brew install espeak-ng
(cd motor/explainroo && npm ci --no-audit --no-fund)
node herramientas/roo.mjs doctor --fetch || echo "El motor avisa de algo arriba."
node herramientas/comprobar.mjs
