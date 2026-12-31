#!/bin/zsh
cd "$(dirname "$0")" || exit 1
if [[ -x .venv/bin/python ]]; then source .venv/bin/activate; fi
echo "此窗口运行期间，同一网络可访问动效工作台。请在可信局域网使用，结束时按 Control+C。"
python3 scripts/motion.py --lan --port 5174 --open
