#!/bin/sh
# Erzeugt den Lebenslauf als PDF aus der gebauten Seite (Druckansicht des Lebenslaufs).
# Aufruf: tools/make-cv.sh <public-Ordner> [chromium-Befehl]
# Schlägt etwas fehl, bleibt das vorhandene static/cv.pdf unverändert im Ergebnis.
set -u
PUB="$1"; CHROME="${2:-chromium}"; PORT=8931
OUT="$(mktemp -d)/cv.pdf"
python3 -m http.server "$PORT" --bind 127.0.0.1 -d "$PUB" >/dev/null 2>&1 &
SRV=$!
sleep 1
"$CHROME" --headless --no-sandbox --disable-gpu --no-pdf-header-footer \
  --virtual-time-budget=5000 --print-to-pdf="$OUT" "http://127.0.0.1:$PORT/#lebenslauf" >/dev/null 2>&1
kill "$SRV" 2>/dev/null
if [ -s "$OUT" ] && head -c 4 "$OUT" | grep -q '%PDF'; then
  cp "$OUT" "$PUB/cv.pdf" && echo "cv.pdf aus der Seite erzeugt ($(wc -c <"$OUT") Bytes)"
else
  echo "cv.pdf konnte nicht erzeugt werden, das statische bleibt" >&2
fi
exit 0
