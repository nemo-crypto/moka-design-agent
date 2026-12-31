"""Parse pinned React component data without evaluating JavaScript."""
from collections import Counter
import json
import re
from xml.etree import ElementTree as ET

PREFIXES = {'lucide': ('lu', 'Lu'), 'tabler': ('tb', 'Tb'), 'ph': ('pi', 'Pi'),
            'heroicons': ('hi2', 'Hi'), 'simple-icons': ('si', 'Si')}


def attributes(attrs):
    result = {}
    for k, v in attrs.items():
        if k in ('key', 'baseProfile', 'version', 't', 'enableBackground'):
            continue
        if k == 'style' and re.fullmatch(r'enable-background:new [\d. ]+;', v):
            continue
        if k not in ('gradientUnits', 'filterUnits', 'stdDeviation', 'maskUnits'):
            k = re.sub('[A-Z]', lambda m: '-' + m[0].lower(), k)
        result[k] = ' '.join(str(v).split())
    return result


def child(node):
    el = ET.Element(node['tag'], attributes(node['attr']))
    el.extend(child(item) for item in node['child'])
    return el


def react_records(archive, key):
    base = 'package/' + key + '/index.'
    types = archive.extractfile(base+'d.ts').read().decode()
    names = set(re.findall(r'export declare const (\w+): IconType;', types))
    code = archive.extractfile(base+'mjs').read().decode()
    for name, raw in re.findall(r'export function (\w+) \(props\) \{\s*return GenIcon\((\{[^\n]+\})\)\(props\);', code):
        names.remove(name)
        root = json.loads(raw)
        attrs = root['attr']
        x, y, width, height = map(float, attrs.pop('viewBox').split())
        for prop in ('width','height','x','y','id'):
            attrs.pop(prop, None)
        group = child(dict(root, tag='g', attr={'stroke':'currentColor', 'fill':'currentColor',
                                              'strokeWidth':'0', **attrs}))
        if x or y:
            group.set('transform', f'translate({-x:g} {-y:g})')
        yield name, [width, height, ET.tostring(group, encoding='unicode')]
    if names:
        raise ValueError(f'Unparsed exports {key}: {len(names)}')


def huge_records(archive):
    types = archive.extractfile('package/dist/types/index.d.ts').read().decode()
    names = set(re.findall(r'declare const (\w+Icon): IconSvgObject;', types))
    for member in archive.getmembers():
        match = re.fullmatch(r'package/dist/esm/(\w+Icon)\.js', member.name)
        if not match or match[1] not in names:
            continue
        name = match[1]
        names.remove(name)
        text = archive.extractfile(member).read().decode()
        data = text.split(' = ', 1)[1].split(';\n', 1)[0]
        nodes = json.loads(re.sub(r'([{,]\s*)(\w+): ', r'\1"\2": ', data))
        group = ET.Element('g', {'fill':'none'})
        for tag, props in nodes:
            ET.SubElement(group, tag, attributes(props))
        yield name, [24, 24, ET.tostring(group, encoding='unicode')]
    if names:
        raise ValueError(f'Unparsed Hugeicons: {len(names)}')


def exports_for(index, react, lucide):
    """Only resolve unambiguous names found in the installed version's declarations."""
    result = {}
    for key, (path, prefix) in PREFIXES.items():
        types = react.extractfile('package/'+path+'/index.d.ts').read().decode()
        names = re.findall(r'export declare const (\w+): IconType;', types)
        count = Counter(n.lower() for n in names)
        lookup = {n.lower(): n for n in names if count[n.lower()] == 1}
        matched = {}
        for name in index[key]['names']:
            target = name
            if key == 'heroicons':
                if target.endswith('-16-solid'):
                    continue
                if target.endswith('-20-solid'):
                    target = 'mini-' + target[:-9]
                elif target.endswith('-solid'):
                    target = target[:-6]
                else:
                    target = 'outline-' + target
            component = lookup.get(prefix.lower() + target.replace('-', ''))
            if component:
                matched[name] = component
        result[key] = {'path':path, 'names':matched}
    types = lucide.extractfile('package/dist/lucide-react.d.ts').read().decode()
    exported = set(re.findall(r'\b(\w+)(?=,| \};)', types.split('export {')[-1]))
    direct = {}
    for member in lucide.getmembers():
        if not member.name.startswith('package/dist/esm/icons/') or not member.name.endswith('.mjs'):
            continue
        text = lucide.extractfile(member).read().decode()
        name = re.search(r'\bname: "([\w-]+)"', text)
        component = re.search(r'const (\w+) = createLucideIcon\(', text)
        if name and component and component[1] in exported:
            direct[name[1]] = component[1]
    if direct.get('wallet') != 'Wallet':
        raise ValueError('Lucide export format changed')
    result['lucide']['direct'] = direct
    return result
