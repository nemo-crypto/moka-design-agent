#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
python_bin=${PYTHON:-python3}
if ! "$python_bin" -c 'import sys; sys.exit(sys.version_info < (3, 11))'; then
  echo "Pillow 13 需要 Python 3.11 或以上。可用 PYTHON=python3.12 sh scripts/setup.sh 指定解释器。" >&2
  exit 1
fi
command -v node >/dev/null || { echo "需要安装 Node.js 20+"; exit 1; }
npm ci --ignore-scripts --no-audit --no-fund
"$python_bin" -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m playwright install webkit firefox
.venv/bin/python -c 'from playwright.sync_api import sync_playwright
with sync_playwright() as w:
    w.chromium.launch(channel="chrome").close()' || { echo '请安装 Google Chrome 后重试'; exit 1; }
