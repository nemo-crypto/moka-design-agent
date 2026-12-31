"""生成和核对按版本归档的技能与组件验收台账。"""
import argparse
import csv
import hashlib
import json
import re
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
DIMENSIONS={
    '视觉':'核对主题、间距、字形、边框与实际宿主背景',
    '状态':'逐一切换正常、禁用、加载、空态、失败和恢复',
    '适配':'桌面、平板和手机检查边界宽度与局部滚动',
    '国际化':'加长文案、RTL、全角数字和组合输入',
    '交互':'键盘、触控、连续操作、中断、焦点恢复',
    '异常':'模拟超时、乱序、数据缺失、校验失败和重新进入',
    '无障碍':'200% 根字号、键盘滚动、朗读名称和错误播报',
    '性能':'记录采样环境、资源、长任务和重复挂载后的变化',
}
FIELDS=['ID','版本','专项','验收条件','需求','流程节点','设计节点','实现位置','环境','负责人','结果','说明','证据','SHA256','缺陷或复验编号']


def cases():
    for path in sorted((ROOT/'skills').glob('*/SKILL.md')):
        key=path.parent.name.removeprefix('moka-')
        sections=re.split(r'(?m)^##[ \t]+回归条件[ \t]*$',path.read_text())
        if len(sections)!=2:
            raise ValueError(f'{path} 必须有且仅有一个回归条件章节')
        body=re.split(r'(?m)^#{1,6} ',sections[1],maxsplit=1)[0].strip()
        note=' '.join(re.split(r'\n\s*\n',body,1)[0].splitlines())
        if not note or note.startswith(('在[追溯台账]', '交付时标明')):
            raise ValueError(f'{path} 缺少回归条件')
        yield 'skill/'+key,key,note
    source=(ROOT/'design-system/catalog/acceptance.js').read_text()
    rules,_=json.JSONDecoder().raw_decode(source.split('=',1)[1].lstrip())
    for key,rule in rules.items():
        for dim,note in DIMENSIONS.items():
            yield f'component/{key}/{dim}',rule,note


def select_cases(skills=(),components=()):
    """只接受显式声明的范围，禁止根据 CSV 中剩余行推断范围。"""
    rows=list(cases())
    if not skills and not components:
        return rows
    wanted={'skill/'+s.removeprefix('moka-') for s in skills}
    wanted.update('component/'+c for c in components)
    selected=[r for r in rows if '/'.join(r[0].split('/')[:2]) in wanted]
    matched={'/'.join(key.split('/')[:2]) for key,_,_ in selected}
    if matched!=wanted:
        raise ValueError('无效验收范围 '+', '.join(sorted(wanted-matched)))
    return selected


def create(path,version,scope=None):
    path.parent.mkdir(parents=True,exist_ok=True)
    with path.open('x',encoding='utf-8-sig',newline='') as out:
        writer=csv.DictWriter(out,fieldnames=FIELDS)
        writer.writeheader()
        for key,topic,note in (cases() if scope is None else scope):
            writer.writerow(dict(ID=key,版本=version,专项=topic,验收条件=note,结果='未测'))


def validate(path,version,scope=None):
    base=path.resolve().parent
    missing={k:(topic,note) for k,topic,note in (cases() if scope is None else scope)}
    total=len(missing)
    with path.open(encoding='utf-8-sig',newline='') as stream:
        reader=csv.DictReader(stream)
        if sorted(reader.fieldnames or [])!=sorted(FIELDS):
            yield 1,'','表头重复、缺失或包含未知列'
            return
        exempt=0
        for number,row in enumerate(reader,2):
            if None in row or None in row.values():
                yield number,'','列数与表头不符'
                continue
            item={k:(row.get(k) or '').strip() for k in FIELDS}
            key=item['ID']
            if missing.pop(key,None)!=(item['专项'],item['验收条件']):
                yield number,key,'重复、未知或标准发生变化'
                continue
            if item['版本']!=version or not item['负责人']:
                yield number,key,'核对负责人及版本'
                continue
            if item['结果']=='不适用' and item['说明']:
                exempt+=1
                continue
            if item['结果']!='通过':
                yield number,key,'未通过或缺少豁免说明'
                continue
            if any(not item[k] for k in ('需求','流程节点','设计节点','实现位置','环境','说明')):
                yield number,key,'追溯字段缺失'
                continue
            target=(base/item['证据']).resolve()
            if (Path(item['证据']).is_absolute() or base not in target.parents or target==path.resolve()
                    or not target.is_file() or not target.stat().st_size):
                yield number,key,'证据不可用'
            elif hashlib.sha256(target.read_bytes()).hexdigest()!=item['SHA256'].lower():
                yield number,key,'证据摘要不一致'
    if exempt and not missing and exempt==total:
        yield 0,'','全部豁免，缺少实际验收项'
    for key in missing:
        yield 0,key,'漏项'


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('action',choices=['new','check'])
    parser.add_argument('file',type=Path)
    parser.add_argument('--version',required=True)
    parser.add_argument('--skills',nargs='+',default=[],help='技能目录名，可省略 moka-')
    parser.add_argument('--components',nargs='+',default=[],help='组件 ID，例如 Button')
    args=parser.parse_args()
    try:
        scope=select_cases(args.skills,args.components)
    except ValueError as error:
        parser.error(str(error))
    print('局部验收' if args.skills or args.components else '全量验收',len(scope),'项')
    if not args.version.strip():parser.error('版本不能为空')
    if args.action=='new':
        create(args.file,args.version,scope)
    else:
        errors=list(validate(args.file,args.version,scope))
        for e in errors[:20]:print(*e)
        print('待处理',len(errors),'项')
        raise SystemExit(int(bool(errors)))
