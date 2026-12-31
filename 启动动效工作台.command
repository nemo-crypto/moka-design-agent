#!/bin/zsh
cd "$(dirname "$0")" || exit 1
if [[ -x .venv/bin/python ]]; then source .venv/bin/activate; fi
if curl -fsS http://127.0.0.1:5173/motion-studio/ | grep -q 'Moka · Motion Studio'; then
  open http://127.0.0.1:5173/motion-studio/
else
  python3 scripts/motion.py --open
fi
