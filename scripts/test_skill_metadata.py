"""使用与基础检查独立的 YAML 解析，验证技能发现信息。"""
from pathlib import Path
import re

import yaml


class UniqueLoader(yaml.SafeLoader):
    def construct_mapping(self, node, deep=False):
        mapping = super().construct_mapping(node, deep)
        if len(mapping) != len(node.value):
            raise ValueError(f'重复的 YAML 键，行 {node.start_mark.line + 1}')
        return mapping


def read_mapping(text, path):
    try:
        data = yaml.load(text, Loader=UniqueLoader)
    except (yaml.YAMLError, ValueError) as error:
        raise ValueError(f'{path} 格式异常 {error}') from error
    assert isinstance(data, dict), path
    return data


root = Path(__file__).resolve().parents[1]
descriptions = {}
characters = {}
references = {}
for source in sorted((root / 'skills').glob('*/SKILL.md')):
    name = source.parent.name
    link = root / '.agents/skills' / name
    assert link.is_symlink() and not link.readlink().is_absolute(), link
    assert link.resolve(strict=True) == source.parent, link
    # 仅核对同一技能内的完整说明段，跳过代码、表格和可复用的小标题。
    prose = re.sub(r'(?ms)^```.*?^```[^\n]*', '', source.read_text())
    # 只统计源文件，保留同一文档中指向不同章节的链接。
    characters[name] = len(source.read_text())
    links = re.findall(r'\]\(([^)]*?\.md(?:#[^)]*)?)\)', prose)
    repeated = {link for link in links if links.count(link) > 1}
    assert not repeated, (source, '重复引用同一文档章节', repeated)
    references[name] = len(links)
    seen = set()
    for paragraph in re.split(r'\n\s*\n', prose):
        key = ' '.join(paragraph.split())
        if len(key) < 32 or key.startswith(('#', '|', '---')):
            continue
        assert key not in seen, (source, '重复说明段', key[:32])
        seen.add(key)
    header = re.match(r'^---\n(.*?)\n---\n', source.read_text(), re.S)
    assert header, source
    meta = read_mapping(header[1], source)
    assert meta['name'] == name and re.fullmatch(r'moka-[a-z0-9]+(?:-[a-z0-9]+)*', name), source
    description = meta['description']
    assert isinstance(description, str) and description.strip(), source
    key = ' '.join(description.split()).casefold()
    assert key not in descriptions, (source, descriptions.get(key))
    descriptions[key] = name
    config = source.parent / 'agents/openai.yaml'
    ui = read_mapping(config.read_text(), config)['interface']
    for field in ('display_name', 'short_description', 'default_prompt'):
        assert isinstance(ui[field], str) and ui[field].strip(), (config, field)
    assert 25 <= len(ui['short_description']) <= 64, config
    assert re.search(r'\$' + re.escape(name) + r'(?![\w-])', ui['default_prompt']), config
assert descriptions
print('技能正文含元数据', sum(characters.values()), '字符，最长', max(characters, key=characters.get),
      max(characters.values()), '字符，最多直接文档链接', max(references.values()))
print(f'PASS {len(descriptions)} skill headers, UI metadata, unique descriptions and relative links')
