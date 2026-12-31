#!/bin/sh
cd "$(dirname "$0")" || exit 1
if curl -fsS 'http://127.0.0.1:5196/design-system/catalog/' | grep -q 'Moka UI'; then
  url='http://127.0.0.1:5196/design-system/catalog/'
  if [ -f artifacts/react-ui/out/index.html ]; then url="${url}?react=1"; fi
  open "$url"
else
  exec python3 scripts/catalog_server.py --open
fi
