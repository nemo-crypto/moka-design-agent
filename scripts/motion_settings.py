"""将动效参数和项目视口同步到离线工作台。"""
import json
from pathlib import Path

root=Path(__file__).resolve().parents[1]
tokens=(root/'design-system/motion/tokens.json').read_text()
json.loads(tokens)
screens=json.loads((root/'moka.json').read_text())['screens']
(root/'motion-studio/settings.js').write_text('const TOKENS='+tokens+';const SCREENS='+json.dumps(screens)+';\n')
