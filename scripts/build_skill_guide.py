"""从技能正文生成可离线使用的交付要求索引。"""
import argparse
import json
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
output = root / 'design-system/guide/skill-guide.js'


def build():
    records = {}
    for path in sorted((root / 'skills').glob('*/SKILL.md')):
        text = path.read_text(encoding='utf-8')
        blocks = re.findall(r'^## 本次交付要求\n\n((?:- .+\n)+)', text, re.M)
        if len(blocks) != 1:
            raise ValueError(f'{path} 需要一组交付要求')
        values = []
        for label, line in zip(('输入', '产物', '验收'), blocks[0].splitlines(), strict=True):
            prefix = f'- **{label}** '
            if not line.startswith(prefix) or not line[len(prefix):].strip():
                raise ValueError(f'{path} 缺少{label}')
            values.append(line[len(prefix):].strip())
        records[path.parent.name] = values
    if not records:
        raise ValueError('未找到技能')
    return ('// 由 scripts/build_skill_guide.py 生成，请修改对应 SKILL.md。\n'
            'const skillGuide=' + json.dumps(records, ensure_ascii=False, indent=2) + '\n')


def check():
    if output.read_text(encoding='utf-8') != build():
        raise ValueError('技能交付要求有更新，请执行 python3 scripts/build_skill_guide.py')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true')
    if parser.parse_args().check:
        check()
    else:
        output.write_text(build(), encoding='utf-8')
