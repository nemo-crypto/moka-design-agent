"""从离线目录生成 GitHub 索引，--check 用于检查收录和文档一致性。"""
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
source = (root / 'motion-studio/growth-sources.js').read_text()
rows = json.loads(source.split(' = ', 1)[1])
groups = {}
seen = set()
for repo, group, tech, use, license_id in rows:
    if not re.fullmatch(r'[\w.-]+/[\w.-]+', repo) or repo.lower() in seen:
        raise ValueError(repo)
    if not all([group, tech, use, license_id]):
        raise ValueError(repo)
    seen.add(repo.lower())
    groups.setdefault(group, []).append(
        f'| [{repo}](https://github.com/{repo}) | {use} | {tech} | {license_id} |')

lines = [f'共 {len(rows)} 个项目，按 {len(groups)} 个用途分类。']
for name, entries in groups.items():
    lines.extend(['', f'### {name}（{len(entries)}）', '',
                  '| 仓库 | 用途 | 技术栈 | 许可 |', '|---|---|---|---|', *entries])
doc = root / 'workflows/web-growth.md'
original = doc.read_text()
before, tail = original.split('<!-- catalog -->')
_, after = tail.split('<!-- /catalog -->')
updated = before + '<!-- catalog -->\n' + '\n'.join(lines) + '\n<!-- /catalog -->' + after
if '--check' in sys.argv:
    if original != updated:
        sys.exit('请先运行 python3 scripts/growth_catalog.py 更新索引')
else:
    doc.write_text(updated)
print(lines[0])
