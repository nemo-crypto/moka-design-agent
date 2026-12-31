"""检查嵌套 JSON 语言包，生成保留简单占位符的加长文案。"""
import argparse
from collections import Counter
import json
from pathlib import Path
import re

TOKEN = re.compile(r'\{\{\s*[\w.-]+\s*\}\}|\{\s*[\w.-]+\s*\}|%%|%(?:\d+\$|\([\w.-]+\))?[-+0# ]*\d*(?:\.\d+)?[dsfiueEgG]')


def unique(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError('重复键 ' + key)
        result[key] = value
    return result


def read(path):
    data = json.loads(path.read_text(encoding='utf-8-sig'), object_pairs_hook=unique)
    if not isinstance(data, dict) or not data:
        raise ValueError('语言包需要非空 JSON 对象')
    return data


def flatten(data, prefix=()):
    for key, value in data.items():
        path = prefix + (key,)
        if isinstance(value, dict) and value:
            yield from flatten(value, path)
        elif isinstance(value, str) and value.strip():
            yield path, value
        else:
            raise ValueError('空文案或类型错误 ' + '/'.join(path))


ICU = re.compile(r'\{\s*([\w.-]+)\s*,\s*(plural|selectordinal|select)\s*,')


FORMAT = re.compile(r'\{\s*([\w.-]+)\s*,\s*([\w.-]+)\s*([^{}]*)\}')


def signature(text):
    tokens=[re.sub(r'\s+', '',t) for t in TOKEN.findall(text) if t!='%%']
    ordered=tuple(t for t in tokens if t.startswith('%') and '$' not in t and not t.startswith('%('))
    formats=Counter((name,kind,style.strip()) for name,kind,style in FORMAT.findall(text))
    return ordered,Counter(tokens),formats


def parse_message(text, depth=0):
    """按层解析常用 ICU 分支。无法确认的语法需要单独复核。"""
    if depth>20:
        raise ValueError('ICU 嵌套过深')
    groups={}
    plain=[]
    cursor=0
    while True:
        match=ICU.search(text,cursor)
        if not match:
            plain.append(text[cursor:])
            break
        plain.append(text[cursor:match.start()])
        name=match.groups()
        branches={}
        cursor=match.end()
        while True:
            cursor+=len(text[cursor:])-len(text[cursor:].lstrip())
            if text[cursor:cursor+1]=='}':
                cursor+=1
                break
            key=re.match(r'(=?[\w.-]+)\s*\{',text[cursor:])
            if not key or key[1] in branches:
                raise ValueError('ICU 分支重复或语法需复核')
            cursor+=key.end()
            start=cursor
            level=1
            while cursor<len(text) and level:
                level+=int(text[cursor]=='{')-int(text[cursor]=='}')
                cursor+=1
            if level:
                raise ValueError('ICU 括号未闭合')
            branches[key[1]]=parse_message(text[start:cursor-1],depth+1)
        if 'other' not in branches:
            raise ValueError('ICU 缺少 other')
        groups.setdefault(name,[]).append(branches)
    return signature(' '.join(plain)),groups


def compatible(left,right):
    a,x=left
    b,y=right
    if a!=b or x.keys()!=y.keys():
        return False
    for key,source in x.items():
        if len(source)!=len(y[key]):
            return False
        for ref,translated in zip(source,y[key]):
            if key[1]=='select' and ref.keys()!=translated.keys():
                return False
            if {k for k in ref if k.startswith('=')}!={k for k in translated if k.startswith('=')}:
                return False
            for category,body in translated.items():
                if not compatible(ref.get(category,ref['other']),body):
                    return False
    return True


def compare(source, translation):
    left, right = dict(flatten(source)), dict(flatten(translation))
    for key in sorted(left.keys() | right.keys()):
        label = '/'.join(key)
        if key not in right:
            yield '漏译 ' + label
        elif key not in left:
            yield '多余键 ' + label
        elif ICU.search(left[key]) or ICU.search(right[key]):
            try:
                if not compatible(parse_message(left[key]),parse_message(right[key])):
                    yield 'ICU 变量不一致 ' + label
            except ValueError as exc:
                yield f'{label} {exc}'
        elif signature(left[key]) != signature(right[key]):
            yield '占位符不一致 ' + label


def pseudo(data):
    if isinstance(data, dict):
        return {k: pseudo(v) for k, v in data.items()}
    return '［' + data + '·' * max(2, len(TOKEN.sub('', data)) // 2) + '］'


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('mode', choices=['check', 'pseudo'])
    parser.add_argument('source', type=Path)
    parser.add_argument('target', type=Path)
    args = parser.parse_args()
    try:
        original = read(args.source)
        if args.mode == 'check':
            errors = list(compare(original, read(args.target)))
            print('\n'.join(errors) or 'PASS')
            raise SystemExit(int(bool(errors)))
        dict(flatten(original))
        with args.target.open('x', encoding='utf-8') as out:
            json.dump(pseudo(original), out, ensure_ascii=False, indent=2)
    except (ValueError, OSError) as exc:
        parser.error(str(exc))
