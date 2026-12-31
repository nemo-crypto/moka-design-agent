"""将 Storybook 样式快照转换为可独立使用的 CSS 和声明索引。"""
from pathlib import Path
import re, json, sys
dest = Path(__file__).resolve().parents[1]/'design-system/library'
files = ['colors','trade','typography','typography-responsive','spacing','radius','shadow','breakpoints','animations']
css = ['/* Storybook runtime font weights */', ':root { --font-weight-normal:400; --font-weight-medium:500; --font-weight-semibold:600; --font-weight-bold:700; }']
tokens = {}
for group in files:
    raw = (dest/'source'/f'{group}.css').read_text()
    browser = re.sub(r'@utility ([\w-]+)', r'.\1', raw.replace('@theme {',':root {'))
    css.append(f'/* {group}.css */\n'+browser.rstrip())
    stripped = re.sub(r'/\*.*?\*/','',browser,flags=re.S)
    for selector,body in re.findall(r'([^{}]+)\{([^{}]*)\}',stripped):
        context = selector.strip()
        for key,value in re.findall(r'(--[\w-]+):\s*([^;]+);',body):
            item = tokens.setdefault(key,dict(group=group,rules={}))
            if context == ':root' and group=='typography-responsive' and ':root' in item['rules']:
                context = '@media (max-width: 768px)'
            assert context not in item['rules'], (key,context)
            item['rules'][context] = value.strip()
assert len(tokens)==354 and sum(t['group']=='colors' for t in tokens.values())==224
index=json.dumps(tokens,ensure_ascii=False,indent=2)
for name,text in [('tokens.css','\n\n'.join(css)),('tokens.js','const library = '+index+';')]:
    path=dest/name
    if '--check' in sys.argv:
        assert path.read_text()==text+'\n', name
    else:
        path.write_text(text+'\n')
print(len(tokens),'tokens')
