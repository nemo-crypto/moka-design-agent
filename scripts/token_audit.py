"""离线检查 CSS 的变量引用、同块循环及样式字面量。"""
import argparse
import json
from pathlib import Path
import re
import sys

import tinycss2 as css
from tinycss2.color3 import parse_color


UNITS = {'px', 'em', 'rem', 'pt'}
SPACING = ('padding', 'margin', 'gap', 'row-gap', 'column-gap', 'border-spacing')
COLORS = {'rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'color'}
HINTS = {
    'naming': '按小写短横线命名，重命名前先核对使用方。',
    'theme': '核对基础主题、显式覆盖和语义变量声明。',
    'deprecated': '核对替代变量，逐处迁移并复验主题。',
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


def validate_policy(data):
    if not isinstance(data, dict) or set(data) != {'required', 'themes', 'deprecated'}:
        raise ValueError('规则需包含 required、themes 和 deprecated')
    for key in ('required', 'themes'):
        values = data[key]
        if not isinstance(values, list) or not all(isinstance(v, str) and v.strip() for v in values):
            raise ValueError(key + ' 需要字符串数组')
        if len(set(values)) != len(values):
            raise ValueError(key + ' 有重复项')
    retired = data['deprecated']
    if not isinstance(retired, dict) or not all(isinstance(v, str) for v in retired.values()):
        raise ValueError('deprecated 需要旧名到新名的映射')
    if set(retired).intersection([*retired.values(), *data['required']]):
        raise ValueError('废弃变量不能作为必需项或替代项')
    for name in [*data['required'], *retired, *retired.values()]:
        if not name.startswith('--') or len(name) < 3:
            raise ValueError('变量名必须以 -- 开头')


def check_themes(themes, policy, anchor, declared, runtime, report):
    # 按顶层根选择器与更具体的主题选择器建模，不跨媒体查询推断。
    root = themes[':root']
    for selector, overrides in themes.items():
        effective = root.copy()
        for prop, entry in overrides.items():
            if prop not in root or entry[1].important or not root[prop][1].important:
                effective[prop] = entry
        absent = ([selector] if not overrides else
                  [name for name in policy['required'] if name not in effective])
        if absent:
            report(anchor, None, selector, 'theme', '未找到 ' + '、'.join(absent))
        for prop, entry in overrides.items():
            if effective[prop] is not entry:
                continue
            path, item, _ = entry
            for token, guards in walk(item.value):
                if token.type != 'function' or token.lower_name != 'var':
                    continue
                ref, fallback = reference(token)
                if (not fallback and ref in declared and ref not in effective and ref not in runtime
                        and not any(name in effective or name in runtime for name in guards)):
                    report(path, token, prop, 'theme', selector + ' 缺少 ' + ref)
        for cycle in cycles({name: entry[2] for name, entry in effective.items()}):
            node = next((n for n in cycle if effective[n] is overrides.get(n)), None)
            if node:
                path, item, _ = effective[node]
                report(path, item, node, 'cycle', selector + ' · ' + ' → '.join(cycle))


def audit(paths, sources=(), runtime=(), policy=None):
    issues, uses, declared = [], [], set(runtime)
    themes = {}
    if policy is not None:
        validate_policy(policy)
        themes = {key: {} for key in [':root', *policy['themes']]}

    def report(path, token, prop, kind, value):
        issues.append(dict(file=str(path), line=token.source_line if token else 1,
                           column=token.source_column if token else 1,
                           property=prop, rule=kind, value=value, suggestion=HINTS[kind]))

    def block(path, items, check, selector=None):
        graph, locations = {}, {}
        for item in items:
            if item.type == 'error':
                report(path, item, '', 'syntax', item.kind)
            elif item.type in ('qualified-rule', 'at-rule') and item.content is not None:
                nested = css.serialize(item.prelude).strip() if item.type == 'qualified-rule' and selector is None else ''
                block(path, css.parse_blocks_contents(item.content), check, nested)
            elif item.type == 'declaration':
                prop = item.name
                variable = prop.startswith('--')
                if variable:
                    declared.add(prop)
                    if policy and not re.fullmatch(r'--[a-z][a-z0-9]*(?:-[a-z0-9]+)*', prop):
                        report(path, item, prop, 'naming', prop)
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
                    if policy and ref in policy['deprecated']:
                        report(path, token, prop, 'deprecated', ref + ' → ' + policy['deprecated'][ref])
                    if not fallback:
                        uses.append((path, token, prop, ref, guards))
                    if variable:
                        graph[prop].add(ref)
                if check and not variable:
                    for token, kind in literals(item.lower_name, item.value):
                        value = token.name + '()' if token.type == 'function' else token.serialize()
                        report(path, token, prop, kind, value)
        if selector in themes:
            for prop, item in locations.items():
                old = themes[selector].get(prop)
                if old is None or item.important or not old[1].important:
                    themes[selector][prop] = (path, item, graph[prop])
            return
        for cycle in cycles(graph):
            report(path, locations[cycle[0]], cycle[0], 'cycle', ' → '.join(cycle))

    for path in dict.fromkeys([*paths, *sources]):
        rules = css.parse_stylesheet(path.read_text(encoding='utf-8-sig'))
        block(path, rules, path in paths)
    if policy:
        anchor = next(iter(sources or paths))
        check_themes(themes, policy, anchor, declared, runtime, report)
    for path, token, prop, ref, guards in uses:
        if ref not in declared and declared.isdisjoint(guards):
            report(path, token, prop, 'missing', ref)
    return sorted(issues, key=lambda r: (r['file'], r['line'], r['column']))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('files', type=Path, nargs='+')
    parser.add_argument('--tokens', action='append', type=Path, default=[])
    parser.add_argument('--runtime', action='append', default=[], help='运行时变量，如 --runtime=--hit')
    parser.add_argument('--policy', type=Path, help='可选的主题与废弃变量规则 JSON')
    parser.add_argument('--json', action='store_true')
    parser.add_argument('--strict', action='store_true', help='发现任意提示时退出码为 1')
    args = parser.parse_args()
    try:
        policy = json.loads(args.policy.read_text(encoding='utf-8-sig')) if args.policy else None
        if args.policy and policy is None:
            raise ValueError('规则不能为空')
        issues = audit(args.files, args.tokens, args.runtime, policy)
    except (OSError, ValueError, RecursionError) as error:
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
