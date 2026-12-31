#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
command -v node >/dev/null || { echo "需要安装 Node.js 20+"; exit 1; }
npm ci --ignore-scripts --no-audit --no-fund
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m playwright install webkit firefox
.venv/bin/python -c 'from playwright.sync_api import sync_playwright
with sync_playwright() as w:
    w.chromium.launch(channel="chrome").close()' || { echo '请安装 Google Chrome 后重试'; exit 1; }
