#!/bin/bash
# Double-click to start. Close this window to stop.
cd "$(dirname "$0")" || exit 1
URL="http://localhost:8123"
if curl -s "$URL" | grep -q "Stylophone Quest"; then
  open "$URL"
  exit 0
fi
(sleep 1; open "$URL") &
echo "Stylophone Quest is running at $URL. Close this window to stop."
exec python3 -m http.server 8123 --bind 127.0.0.1
