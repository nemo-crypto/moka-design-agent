"""按页面和场景生成或检查三端宽高标注。"""
import argparse
import json
import csv
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3]/'scripts'))
from moka_scope import parse_screens

CONFIG = json.loads((Path(__file__).resolve().parents[3]/'moka.json').read_text())
SCREENS = [f'{name}={w}x{h}' for name,(w,h) in CONFIG['screens'].items()]
PHONE_SCREENS = ['phone=390x844','compact=320x568','android=360x800','se=375x667','large=430x932']
# 逻辑尺寸用于试排。带遮挡的样例需另查段内布局。
FOLD_SCREENS = ['outer=466x678','tent=678x466','inner=890x626','portrait=626x890',
                'narrow=320x760','book=740x800','tabletop=800x740','split=420x626']
WIDE_SCREENS = ['split=480x900','tablet=834x1194','tabletLandscape=1194x834',
                'desktop=1440x900','large=1920x1080','wide=2560x1080','ultra=3440x1440']
FIELDS = ['screen', 'layer', 'w', 'h', 'constraints', 'layout', 'overflow']
MODE = re.compile(r'Fill|Hug|Hidden|Fixed \d+(?:\.\d+)?|Percent \d+(?:\.\d+)?%|Ratio [1-9]\d*:[1-9]\d*')


def valid_axis(value):
    if not MODE.fullmatch(value):
        return False
    if value.startswith(('Fixed ', 'Percent ')):
        return float(value.split()[1].rstrip('%')) > 0
    return True


def check(file, expected):
    rows = csv.DictReader(file)
    if rows.fieldnames != FIELDS:
        raise SystemExit('表头应为 ' + ','.join(FIELDS))
    errors = []
    remaining = set(expected)
    for line, row in enumerate(rows, 2):
        if None in row or any((v or '').strip() in ('', '-', 'TODO', '待填', '待确认') for v in row.values()):
            errors.append(f'第 {line} 行缺项或列数错误')
            continue
        key = row['screen'], row['layer']
        if key not in remaining:
            errors.append(f'第 {line} 行重复或不在清单中 {key}')
        remaining.discard(key)
        w, h = row['w'].strip(), row['h'].strip()
        if not all(map(valid_axis, (w, h))):
            errors.append(f'第 {line} 行宽高格式无效 {w} / {h}')
        if (w == 'Hidden') != (h == 'Hidden') or (w.startswith('Ratio') and h.startswith('Ratio')):
            errors.append(f'第 {line} 行两轴规则冲突')
    errors.extend(f'缺少 {s} {layer}' for s, layer in sorted(remaining))
    if errors:
        raise SystemExit('\n'.join(errors))
    print(f'{len(expected)} 条标注已填写，仍需核对实际画板。')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['new', 'check'])
    parser.add_argument('file', type=Path)
    parser.add_argument('--layers', nargs='+', required=True)
    sizes = parser.add_mutually_exclusive_group()
    sizes.add_argument('--screens', nargs='+')
    sizes.add_argument('--phone', action='store_true', help='手机主稿与四个复核尺寸')
    sizes.add_argument('--fold', action='store_true', help='折叠屏与多窗口试排')
    sizes.add_argument('--wide', action='store_true', help='分屏、平板、桌面和超宽屏')
    args = parser.parse_args()
    if args.screens is None:
        args.screens = SCREENS
        if args.fold:
            args.screens = FOLD_SCREENS
        elif args.phone:
            args.screens = PHONE_SCREENS
        elif args.wide:
            args.screens = WIDE_SCREENS
    try:
        parse_screens(args.screens)
    except ValueError as exc:
        parser.error(str(exc))
    if len(set(args.layers)) != len(args.layers) or not all(s.strip() for s in args.layers):
        parser.error('图层路径不能为空或重复')
    expected = [(s, layer) for s in args.screens for layer in args.layers]
    try:
        with args.file.open('x' if args.action == 'new' else 'r', encoding='utf-8-sig', newline='') as file:
            if args.action == 'check':
                return check(file, expected)
            writer = csv.writer(file)
            writer.writerow(FIELDS)
            writer.writerows([s, layer] + [''] * 5 for s, layer in expected)
    except OSError as error:
        parser.error(str(error))


if __name__ == '__main__':
    main()
