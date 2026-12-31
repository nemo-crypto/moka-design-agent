"""Search, export or import local icons. No network or package manager required."""
import argparse
import base64
import gzip
import json
import re
import sys
from pathlib import Path
import xml.etree.ElementTree as ET
from build_icons import ROOT, check, write_pack


def index():
    return json.loads((ROOT / 'index.js').read_text().split('=', 1)[1].strip()[:-1])


def read_pack(key):
    encoded = (ROOT / (key + '.js')).read_text().split('=', 1)[1].strip()[:-1]
    return json.loads(gzip.decompress(base64.b64decode(json.loads(encoded))))


def custom(path):
    if path.stat().st_size > 128_000 or not re.fullmatch('[a-z][a-z0-9-]*', path.stem):
        raise ValueError('Use a lowercase kebab-case filename and at most 128 KB')
    raw = path.read_text(encoding='utf-8').strip()
    if '<!' in raw or '<?' in raw or 'xmlns:' in raw:
        raise ValueError('Declarations and external namespaces are not supported')
    root = ET.fromstring(raw.replace(' xmlns="http://www.w3.org/2000/svg"', ''))
    if root.tag != 'svg' or (root.text or '').strip():
        raise ValueError('Expected SVG')
    x, y, w, h = map(float, root.attrib.pop('viewBox').split())
    if x or y or not (0 < w <= 4096 and 0 < h <= 4096):
        raise ValueError('Expected a positive viewBox starting at 0 0')
    for attr in ('width', 'height'):
        root.attrib.pop(attr, None)
    root.tag = 'g'
    body = check(ET.tostring(root, encoding='unicode'))
    if re.search(r'\b(?:href|id|style)=|url\s*\(', body, re.I):
        raise ValueError('Custom icons require simple paths without styles or references')
    return [w, h, body]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('term', nargs='?', default='')
    parser.add_argument('--set', dest='key')
    parser.add_argument('--limit', type=int, default=20)
    parser.add_argument('--svg', metavar='SET:NAME')
    parser.add_argument('--import-svg', type=Path)
    args = parser.parse_args()
    sets = index()
    if args.import_svg:
        path = args.import_svg
        record = custom(path)
        icons = read_pack('custom') if 'custom' in sets else {}
        if path.stem in icons:
            parser.error('Name exists, choose another filename')
        icons[path.stem] = record
        write_pack('custom', icons)
        sets['custom'] = dict(name='自定义', names=sorted(icons), license='请核实原始授权')
        (ROOT / 'index.js').write_text('window.mokaSources=' + json.dumps(sets, separators=(',', ':')) + ';\n')
        print('custom:' + path.stem)
        return
    if args.svg:
        key, _, name = args.svg.partition(':')
        if key not in sets or name not in sets[key]['names']:
            parser.error('Unknown icon ID')
        w, h, body = read_pack(key)[name]
        print(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="24" height="24" aria-hidden="true">{body}</svg>')
        print(sets[key]['license'], sets[key].get('repo', ''), file=sys.stderr)
        return
    if args.key and args.key not in sets:
        parser.error('Unknown library')
    query = args.term.casefold()
    found = [(name.casefold() != query, len(name), key + ':' + name)
             for key, pack in sets.items() if not args.key or key == args.key
             for name in pack['names'] if query in name.casefold()]
    for _, _, icon in sorted(found, key=lambda row: row[:2])[:max(0, args.limit)]:
        print(icon)


if __name__ == '__main__':
    main()
