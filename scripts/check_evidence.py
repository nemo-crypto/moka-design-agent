"""正式交付时关联一个动作的状态表和国际化矩阵，两个文件放在同一版本目录。"""
import argparse
import csv
from pathlib import Path
import subprocess
import sys

SKILLS = Path(__file__).resolve().parents[1] / 'skills'


def verified_rows(path, manifests):
    with path.open(encoding='utf-8-sig', newline='') as stream:
        for line, row in enumerate(csv.DictReader(stream), 2):
            if row['进度'].strip() != '已验证':
                continue
            ref = Path(row['证据'].strip())
            target = (path.parent / ref).resolve()
            if (ref.is_absolute() or not target.is_relative_to(path.parent)
                    or target in manifests or not target.is_file() or not target.stat().st_size):
                raise ValueError(f'{path.name} 第 {line} 行证据文件不可用')
            yield tuple(row[k].strip() for k in ('场景ID', '宽度', '主题'))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('states', type=Path)
    parser.add_argument('matrix', type=Path)
    parser.add_argument('--action', required=True)
    parser.add_argument('--sizes', nargs='+', required=True)
    parser.add_argument('--themes', nargs='+', default=['light', 'dark'])
    parser.add_argument('--groups', nargs='+', default=['core'])
    parser.add_argument('--locales', nargs='*', default=[])
    args = parser.parse_args()
    states, matrix = args.states.resolve(), args.matrix.resolve()
    if states.parent != matrix.parent or states == matrix:
        parser.error('请选择同一版本目录下的两张不同清单')
    common = ['--verified', '--sizes', *args.sizes, '--themes', *args.themes]
    checks = [
        ('moka-interaction-design/scripts/states.py', states, ['--action', args.action, '--groups', *args.groups]),
        ('moka-localization-design/scripts/matrix.py', matrix, ['--locales', *args.locales] if args.locales else []),
    ]
    for script, path, extra in checks:
        result = subprocess.run([sys.executable, '-B', SKILLS / script, 'check', path, *common, *extra])
        if result.returncode:
            return result.returncode
    manifests = {states, matrix}
    active = set(verified_rows(states, manifests))
    missing = set(verified_rows(matrix, manifests)) - active
    if missing:
        for key in sorted(missing):
            print('未关联已验证动作场景', *key)
        return 1
    print('已核对场景关联和本地文件存在性，请人工复核证据内容。')
    return 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except (ValueError, OSError, RuntimeError, csv.Error) as exc:
        sys.exit(str(exc))
