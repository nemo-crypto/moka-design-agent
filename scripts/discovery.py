"""检查设计前期材料的引用、证据时效和流程可达性。"""
import argparse
import json
from datetime import date
from pathlib import Path


def unique_fields(pairs):
    result={}
    for field,value in pairs:
        if field in result:
            raise ValueError('重复字段 '+field)
        result[field]=value
    return result


def reachable(starts, edges):
    visited=set()
    todo=list(starts)
    while todo:
        node=todo.pop()
        if node not in visited:
            visited.add(node)
            todo.extend(edges.get(node,()))
    return visited


def check(data, today):
    errors=[]
    pending=[]
    def required(item, label, fields):
        for field in fields.split():
            if not isinstance(item.get(field),str) or not item[field].strip():
                errors.append(f'{label} 缺少 {field}')

    def records(name):
        result={}
        rows=data.get(name,[])
        if not isinstance(rows,list):
            raise ValueError(name+' 必须是列表')
        for index,row in enumerate(rows,1):
            key=row.get('id') if isinstance(row,dict) else None
            if not isinstance(key,str) or not key.strip() or key.strip()!=key or key in result:
                errors.append(f'{name} 第 {index} 项 ID 缺失、重复或含首尾空格')
                continue
            result[key]=row
        return result

    if not isinstance(data,dict):
        raise ValueError('顶层需为 JSON 对象')
    required(data,'项目','version')
    pages=records('pages')
    requirements=records('requirements')
    nodes=records('nodes')
    studies=records('research')
    competitors=records('competitors')
    if not any((pages,requirements,nodes,studies,competitors)):
        errors.append('没有可检查的材料')
    check_pages(pages,requirements,nodes,required,errors)
    check_flow(nodes,errors)
    check_evidence(data,today,studies,competitors,required,errors,pending)
    return dict(errors=errors,pending=pending)


def check_pages(pages,requirements,nodes,required,errors):
    routes={}
    for key,page in pages.items():
        required(page,key,'route role')
        route=page.get('route')
        if route in routes:
            errors.append(f'{key} 路由与 {routes[route]} 重复')
        routes[route]=key
        for field in ('parent','back','denied'):
            if page.get(field) is not None and page[field] not in pages:
                errors.append(f'{key} {field} 引用不存在')
        if page.get('parent') and not page.get('back'):
            errors.append(key+' 未定义返回目标')
        if page.get('role')!='public' and not page.get('denied'):
            errors.append(key+' 未定义无权处理')
        if page.get('back')==key:
            errors.append(key+' 返回目标指向自己')
        for field in ('parent','denied'):
            seen=set()
            current=key
            while current in pages:
                if current in seen:
                    errors.append(f'{key} {field} 循环')
                    break
                seen.add(current)
                current=pages[current].get(field)

    for key,r in requirements.items():
        required(r,key,'role page event countRule scenario')
        if r.get('page') not in pages:
            errors.append(key+' 需求页面不存在')
        if r.get('scenario') not in nodes:
            errors.append(key+' 验收节点不存在或缺失')


def check_flow(nodes,errors):
    edges={}
    reverse={key:set() for key in nodes}
    starts=set()
    ends=set()
    for key,node in nodes.items():
        kind=node.get('kind')
        if kind not in ('start','step','submit','timeout','query','offline','end'):
            errors.append(key+' 未知节点类型')
        if kind=='start':starts.add(key)
        if kind=='end':ends.add(key)
        targets=node.get('next',[])
        if not isinstance(targets,list) or not all(isinstance(t,str) for t in targets):
            raise ValueError(key+' next 应为 ID 列表')
        if len(targets)!=len(set(targets)):
            errors.append(key+' 后继节点重复')
        if kind=='end' and targets:
            errors.append(key+' 终点不应有后续节点')
        edges[key]=set(targets)
        for target in targets:
            if target not in nodes:
                errors.append(f'{key} 指向未知节点 {target}')
            else:
                reverse[target].add(key)
    if nodes:
        if not starts or not ends:
            errors.append('流程缺少起点或终点')
        for key in sorted(nodes.keys()-reachable(starts,edges)):
            errors.append(key+' 从入口不可达')
        for key in sorted(nodes.keys()-reachable(ends,reverse)):
            errors.append(key+' 无法到达任何出口')
        # 结果未知时，所有重新提交路径都应先经过原请求查询。
        unchecked={k:v for k,v in edges.items() if nodes[k]['kind']!='query'}
        for key,node in nodes.items():
            if node['kind']=='timeout':
                for target in sorted(reachable([key],unchecked)):
                    if nodes.get(target,{}).get('kind')=='submit':
                        errors.append(f'{key} 未查询原结果即可重提 {target}')


def check_evidence(data,today,studies,competitors,required,errors,pending):
    for key,row in studies.items():
        required(row,key,'sample finding counterexample')
        try:
            observed=date.fromisoformat(row['observed'])
            expires=date.fromisoformat(row['expires'])
            if not observed<=today<=expires:
                pending.append(key+' 证据超出有效期')
        except (KeyError,ValueError,TypeError):
            pending.append(key+' 证据日期缺失或无效')
        if row.get('version')!=data.get('version'):
            pending.append(key+' 研究版本不符')
        if not isinstance(row.get('evidence'),str) or not row['evidence'].strip():
            pending.append(key+' 缺证据')
    for key,row in competitors.items():
        required(row,key,'task region role experiment version')
        if row.get('access') not in ('observed','blocked'):
            errors.append(key+' 未说明是否可访问')
        elif row['access']=='blocked':
            if row.get('result')!='unknown':
                errors.append(key+' 不可访问时只能标记 unknown')
            pending.append(key+' 不可访问，待验证')
        else:
            required(row,key,'evidence result')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('file',type=Path)
    parser.add_argument('--as-of',type=date.fromisoformat,default=date.today())
    args=parser.parse_args()
    try:
        result=check(json.loads(args.file.read_text(encoding='utf-8-sig'),object_pairs_hook=unique_fields),args.as_of)
    except (OSError,TypeError,ValueError,AttributeError) as exc:
        parser.error(str(exc))
    print(json.dumps(result,ensure_ascii=False,indent=2))
    raise SystemExit(int(any(result.values())))
