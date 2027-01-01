"""离线检查 CSS 的变量引用、同块循环及样式字面量。"""
import argparse
import json
from pathlib import Path
import sys

import tinycss2 as css
from tinycss2.color3 import parse_color


UNITS = {'px', 'em', 'rem', 'pt'}
SPACING = ('padding', 'margin', 'gap', 'row-gap', 'column-gap', 'border-spacing')
COLORS = {'rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'color'}
HINTS = {
    'color': '核对当前主题的语义色与交互状态，避免按色值直接替换。',
    'spacing': '核对间距或圆角档位，保留有依据的局部例外。',
    'type': '核对字号或行高角色及文字放大效果。',
    'duration': '核对动效时长变量及减弱动态方案。',
    'missing': '补充变量来源或检查拼写，外部主题文件可通过 --tokens 提供。',
    'cycle': '打断同一声明块内的循环引用，核对主题覆盖顺序。',
    'syntax': '检查 CSS 语法和变量名。',
}


def meaningful(tokens):
    return [item for item in tokens if item.type not in ('comment', 'whitespace')]


def walk(tokens, guards=()):
    """遍历函数，保留 var 的回退信息，不将回退值视为普通硬编码。"""
    for item in tokens:
        yield item, guards
        if item.type == 'function' and item.lower_name != 'url':
            name, fallback = reference(item) if item.lower_name == 'var' else (None, False)
            yield from walk(item.arguments, guards + (name,) if fallback else guards)
        elif item.type == '() block':
            yield from walk(item.content, guards)


def reference(item):
    args = meaningful(item.arguments)
    if not args or args[0].type != 'ident' or not args[0].value.startswith('--') or args[0].value == '--':
        return None, False
    if len(args) > 1 and args[1] != ',':
        return None, False
    return args[0].value, len(args) > 1


def literals(prop, tokens):
    for item in tokens:
        if item.type == 'function':
            if item.lower_name in COLORS:
                yield item, 'color'
            elif item.lower_name not in ('var', 'url', 'attr', 'env'):
                yield from literals(prop, item.arguments)
        elif item.type in ('ident', 'hash'):
            if item.type == 'ident' and item.lower_value in ('transparent', 'currentcolor'):
                continue
            if parse_color(item) is not None and (
                'color' in prop or prop.startswith(('background', 'border', 'outline', 'text-decoration'))
                or prop in ('fill', 'stroke', 'box-shadow', 'text-shadow', 'caret-color')
            ):
                yield item, 'color'
        elif item.type == 'dimension' and item.value:
            if item.lower_unit in ('s', 'ms') and prop.startswith(('animation', 'transition')):
                yield item, 'duration'
            elif item.lower_unit in UNITS:
                if prop in ('font-size', 'line-height', 'font'):
                    yield item, 'type'
                elif prop.startswith(SPACING) or prop.endswith('radius'):
                    yield item, 'spacing'
        elif item.type == '() block':
            yield from literals(prop, item.content)


def cycles(graph):
    # 逐个声明块检查，显式栈避免长别名链耗尽递归深度。
    done = set()
    for name in graph:
        if name in done:
            continue
        stack = [(name, iter(sorted(graph[name])))]
        active = {name: 0}
        while stack:
            node, links = stack[-1]
            child = next(links, None)
            if child is None:
                done.add(node)
                del active[node]
                stack.pop()
            elif child in active:
                yield [key for key, _ in stack[active[child]:]] + [child]
            elif child in graph and child not in done:
                active[child] = len(stack)
                stack.append((child, iter(sorted(graph[child]))))


def audit(paths, sources=(), runtime=()):
    issues, uses, declared = [], [], set(runtime)

    def report(path, token, prop, kind, value):
        issues.append(dict(file=str(path), line=token.source_line, column=token.source_column,
                           property=prop, rule=kind, value=value, suggestion=HINTS[kind]))

    def block(path, items, check):
        graph, locations = {}, {}
        for item in items:
            if item.type == 'error':
                report(path, item, '', 'syntax', item.kind)
            elif item.type in ('qualified-rule', 'at-rule') and item.content is not None:
                block(path, css.parse_blocks_contents(item.content), check)
            elif item.type == 'declaration':
                prop = item.name
                variable = prop.startswith('--')
                if variable:
                    declared.add(prop)
                    if prop in locations and locations[prop].important and not item.important:
                        continue
                    graph[prop] = set()
                    locations[prop] = item
                for token, guards in walk(item.value):
                    if token.type == 'error':
                        report(path, token, prop, 'syntax', token.kind)
                    if token.type != 'function' or token.lower_name != 'var':
                        continue
                    ref, fallback = reference(token)
                    if not ref:
                        report(path, token, prop, 'syntax', 'var()')
                        continue
                    if not fallback:
                        uses.append((path, token, prop, ref, guards))
                    if variable:
                        graph[prop].add(ref)
                if check and not variable:
                    for token, kind in literals(item.lower_name, item.value):
                        value = token.name + '()' if token.type == 'function' else token.serialize()
                        report(path, token, prop, kind, value)
        for cycle in cycles(graph):
            report(path, locations[cycle[0]], cycle[0], 'cycle', ' → '.join(cycle))

    for path in dict.fromkeys([*paths, *sources]):
        rules = css.parse_stylesheet(path.read_text(encoding='utf-8-sig'))
        block(path, rules, path in paths)
    for path, token, prop, ref, guards in uses:
        if ref not in declared and declared.isdisjoint(guards):
            report(path, token, prop, 'missing', ref)
    return sorted(issues, key=lambda r: (r['file'], r['line'], r['column']))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('files', type=Path, nargs='+')
    parser.add_argument('--tokens', action='append', type=Path, default=[])
    parser.add_argument('--runtime', action='append', default=[], help='运行时变量，如 --runtime=--hit')
    parser.add_argument('--json', action='store_true')
    parser.add_argument('--strict', action='store_true', help='发现任意提示时退出码为 1')
    args = parser.parse_args()
    try:
        issues = audit(args.files, args.tokens, args.runtime)
    except (OSError, UnicodeError, RecursionError) as error:
        parser.error(str(error))
    if args.json:
        print(json.dumps(issues, ensure_ascii=False, indent=2))
    else:
        for row in issues:
            print('{file}:{line}:{column} [{rule}] {property} {value} · {suggestion}'.format(**row))
        print(f'共 {len(issues)} 项待核对')
    return int(bool(issues) and args.strict)


if __name__ == '__main__':
    sys.exit(main())
