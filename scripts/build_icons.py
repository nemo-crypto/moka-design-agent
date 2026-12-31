"""Build offline SVG packs from pinned data. No npm install or upstream code execution."""
from contextlib import ExitStack
from react_packs import exports_for, huge_records, react_records
import base64
import gzip
import hashlib
import io
import json
from pathlib import Path
import re
import sys
import tarfile
from urllib.request import urlopen
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1] / 'design-system/icon-packs'
SOURCES = json.loads((ROOT / 'sources.json').read_text())
TAGS = set('''g path circle ellipse rect polygon polyline line defs mask clipPath use
    linearGradient radialGradient stop marker filter feColorMatrix feOffset feBlend feFlood
    feGaussianBlur feComposite feMerge feMergeNode'''.split())
ATTRS = set('''id fill fill-rule fill-opacity clip-rule clip-path mask maskUnits d points x y
    width height transform stroke stroke-width stroke-miterlimit stroke-opacity stroke-linecap
    stroke-linejoin stroke-dasharray stroke-dashoffset opacity cx cy r rx ry x1 x2 y1 y2 fx fy
    gradientTransform gradientUnits stop-color stop-opacity offset href paint-order markerWidth
    markerHeight marker-mid display color filter filterUnits in in2 operator values result k2 k3
    flood-opacity stdDeviation color-interpolation-filters shape-rendering dy style'''.split())


def check(body):
    if '<!' in body or '<?' in body:
        raise ValueError('Unexpected declaration')
    root = ET.fromstring('<g>' + body + '</g>')
    for el in root.iter():
        if el.tag not in TAGS or (el.text or '').strip() or (el.tail or '').strip():
            raise ValueError(el.tag)
        for attr, val in el.attrib.items():
            if attr not in ATTRS or not re.fullmatch(r'[a-zA-Z0-9# .,()%_:+/\-]*', val):
                raise ValueError((attr, val[:80]))
            if attr == 'style' and not re.fullmatch(r'mask-type:(alpha|luminance)|mix-blend-mode:(overlay|screen|multiply)', val):
                raise ValueError(val)
            if attr == 'href' and not val.startswith('#'):
                raise ValueError(val)
            if re.search(r'url\s*\(', val, re.I) and not re.fullmatch(r'url\(#[\w.-]+\)', val):
                raise ValueError(val)
    return body


def records(key, archive):
    if key not in ('web3', 'web3-mono', 'lobe'):
        data = json.load(archive.extractfile('package/icons.json'))
        for name, item in data['icons'].items():
            w, h = (item.get(k, data.get(k, 16)) for k in ('width', 'height'))
            body = item['body'].replace(' class="icon-tabler"', '')
            yield name, [w, h, check(body)]
        return
    for member in archive.getnames():
        if key in ('web3', 'web3-mono'):
            variant = '/mono/' if key == 'web3-mono' else '/branded/'
            if variant not in member or not member.endswith('.svg.js'):
                continue
            name = member.split('/')[-3] + '-' + Path(member).name[:-7]
        else:
            if not member.endswith('.svg'):
                continue
            name = Path(member).stem
        # 仅截取静态 SVG，不加载模块。
        text = archive.extractfile(member).read().decode()
        svg = text[text.index('<svg'):text.index('</svg>') + 6]
        head, body = svg[:-6].split('>', 1)
        w, h = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', head).groups()
        body = re.sub(r'<title>.*?</title>', '', body)
        if key == 'web3-mono' and set(re.findall(r'(?:fill|stroke)="([^"]+)"', body)) <= {'none', '#fff'}:
            body = body.replace('"#fff"', '"currentColor"')
        attrs = ''.join(re.findall(r' (?:fill|fill-rule)="[^"]+"', head))
        if attrs:
            body = '<g' + attrs + '>' + body + '</g>'
        yield name, [float(w), float(h), check(body)]


def dump(value):
    return json.dumps(value, separators=(',', ':'), sort_keys=True)


def write_pack(key, icons):
    compressed = gzip.compress(dump(icons).encode(), compresslevel=6, mtime=0)
    blob = base64.b64encode(compressed).decode()
    (ROOT / (key + '.js')).write_text(f'window.mokaPacks["{key}"]="{blob}";\n')


def read_archive(key, source, cache):
    raw = (cache / (key + '.tgz')).read_bytes() if cache else urlopen(source['url'], timeout=90).read()
    if hashlib.sha256(raw).hexdigest() != source['sha256']:
        raise ValueError('Package digest mismatch ' + key)
    return tarfile.open(fileobj=io.BytesIO(raw))


def build(cache=None):
    index = {}
    packages = json.loads((ROOT / 'react-sources.json').read_text())
    with ExitStack() as stack:
        bundles = {k: stack.enter_context(read_archive(k, v, cache)) for k,v in packages.items()}
        for key, source in SOURCES.items():
            if not (ROOT / 'licenses' / (key + '.txt')).is_file():
                raise ValueError('Missing license ' + key)
            bundle = source.get('bundle')
            if bundle:
                if source['sha256'] != packages[bundle]['sha256']:
                    raise ValueError('Inconsistent lock ' + key)
                rows = huge_records(bundles[bundle]) if bundle == 'hugeicons' else react_records(bundles[bundle],key)
            else:
                archive = stack.enter_context(read_archive(key,source,cache))
                rows = records(key, archive)
            icons = {}
            for name, record in rows:
                if not re.fullmatch(r'[a-zA-Z0-9_.-]+', name) or name in icons:
                    raise ValueError((key, name))
                if bundle:
                    check(record[2])
                icons[name] = record
            if not icons:
                raise ValueError('Empty pack ' + key)
            print(key, len(icons), flush=True)
            index[key] = {**source, 'names': sorted(icons)}
            write_pack(key, icons)
        mapping = exports_for(index, bundles['react-icons'], bundles['lucide-react'])
        versions = {v['package']:v['version'] for v in packages.values()}
        animated = json.loads((ROOT / 'animated.json').read_text())
        if animated['repo'] != 'https://github.com/pqoqubbw/icons' or not re.fullmatch('[0-9a-f]{40}', animated['commit']):
            raise ValueError('Invalid animated source')
        (ROOT / 'components.js').write_text('window.mokaComponents=' + dump(dict(mapping=mapping,versions=versions,animated=animated)) + ';\n')
    if (ROOT / 'custom.js').exists():
        previous = json.loads((ROOT / 'index.js').read_text().split('=', 1)[1].strip()[:-1])
        index['custom'] = previous['custom']
    (ROOT / 'index.js').write_text('window.mokaSources=' + json.dumps(index, separators=(',', ':')) + ';\n')


if __name__ == '__main__':
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else None)
