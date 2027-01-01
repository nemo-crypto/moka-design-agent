"""稳定标识、复验与结论规则。"""
import hashlib
import json
from pathlib import Path
from PIL import Image


def digest(value):
    return hashlib.sha256(json.dumps(value,ensure_ascii=False,sort_keys=True).encode()).hexdigest()[:20]


def identify(data):
    for case in data['cases']:
        seen=set()
        for issue in case.get('issues',[]):
            anchor=issue.get('ruleId') or [issue.get('selector'),issue['title']]
            if not issue.get('selector') and not issue.get('ruleId'):
                anchor.append(issue['box'])
            uid=digest([data['route'],case['id'],anchor])
            if uid in seen:
                raise ValueError('请给同名规则设置不同 id')
            seen.add(uid)
            issue['uid']=uid


def capture_scope(case):
    fields=('id','baseline','size','theme','lang','locale','touch','dpr','captureSize','state')
    return tuple(case.get(k) for k in fields)+(case.get('scrollY',0),case.get('fullPage',False))


def retest(data,previous):
    if previous['route']!=data['route']:
        raise ValueError('复测路由与历史报告不匹配')
    identify(previous)
    old={c['id']:c for c in previous['cases']}
    current={c['id']:c for c in data['cases']}
    result=[]
    for key in sorted(set(old)|set(current)):
        a,b=old.get(key,{}),current.get(key,{})
        comparable=(a and b and not a.get('blocked') and not b.get('blocked')
            and not a.get('themeWarning') and not b.get('themeWarning')
            and a.get('baseline') and capture_scope(a)==capture_scope(b)
            and previous.get('engine')==data.get('engine')
            and previous.get('browser')==data.get('browser')
            and previous.get('threshold')==data.get('threshold'))
        before={i['uid']:i for i in a.get('issues',[])}
        after={i['uid']:i for i in b.get('issues',[])}
        if not comparable:
            result.append(dict(case=key,title='场景、环境或基准变化',result='不可比较'))
            continue
        for uid in sorted(set(before)|set(after)):
            item=after.get(uid) or before[uid]
            state='新增' if uid not in before else '本次未检出，需复核' if uid not in after else (
                '再次出现' if before[uid].get('status')=='已修复' else '仍存在')
            result.append(dict(case=key,uid=uid,title=item['title'],result=state))
            if uid in before and uid in after:
                for field in ['owner','ticket','version']:
                    if field in before[uid]:
                        after[uid].setdefault(field,before[uid][field])
    data['retest']=result


def group_key(issue, fallback):
    anchor = issue.get('ruleId') or issue.get('selector') or fallback
    return (issue['title'], anchor, issue.get('level'), issue.get('status'), issue.get('fix'))


def open_summary(cases, issues):
    selected = {id(issue) for issue in issues}
    groups, affected = set(), set()
    for n, case in enumerate(cases):
        for j, issue in enumerate(case.get('issues', [])):
            if id(issue) in selected:
                groups.add(group_key(issue, (n, j)))
                affected.add(n)
    return f'{len(groups)} 组未关闭 · 涉及 {len(affected)} 个场景 · {len(issues)} 处'


def verdict_for(data,output,default):
    cases=data['cases']
    issues=[i for c in cases for i in c.get('issues',[])]
    unresolved=[i for i in issues if i.get('status') not in ('已修复','已接受差异')]
    severe=[i for i in unresolved if i.get('level') in ('P0','P1') and i.get('status')!='待复核']
    if severe:
        return '不通过 · 严重问题 '+open_summary(cases,severe)
    if any(c.get('blocked') or c.get('extra') or c.get('themeWarning') for c in cases) or any(
            i.get('status','待复核')=='待复核' for i in issues):
        return default
    if unresolved:
        return '需整改 · '+open_summary(cases,unresolved)
    if any(not has_proof(output, issue.get('proof')) for issue in issues):
        return '待复核 · 缺少修复或接受差异的证据'
    if not cases or not all(valid_images(output/str(n),cases[n-1]) for n in range(1,len(cases)+1)):
        return '待复核 · 对照证据缺失、损坏、摘要或尺寸不一致'
    if any(c.get('overflowX') or (c.get('pixels') and not c.get('issues')) for c in cases):
        return '待复核 · 横向溢出或未归类差异'
    if any(r['result'] in ('不可比较','本次未检出，需复核') and not r.get('reviewed') for r in data.get('retest',[])):
        return '待复核 · 复验结果尚未确认'
    return default


def has_proof(root, value):
    if not isinstance(value, str) or not value or Path(value).is_absolute():
        return False
    try:
        path = (root / value).resolve()
        if root.resolve() not in path.parents or not path.is_file():
            return False
        if path.suffix.lower() in ('.png','.jpg','.jpeg'):
            with Image.open(path) as image:
                return any(a!=b for a,b in image.convert('RGB').getextrema())
        if path.suffix.lower() in ('.md','.txt'):
            lines=path.read_text(encoding='utf-8').splitlines()
            return all(any(line.startswith(k+'：') and line.split('：',1)[1].strip()
                           for line in lines) for k in ('版本','负责人','结论'))
        return False
    except (OSError, RuntimeError, ValueError, SyntaxError, Image.DecompressionBombError):
        return False


FILES = ('design.png','actual.png','diff.png')


def evidence(folder):
    return {name:hashlib.sha256((folder/name).read_bytes()).hexdigest() for name in (*FILES,'board.json') if (folder/name).is_file()}


def valid_images(folder,case):
    try:
        expected=tuple(case['captureSize'])
        if expected[0]!=case['size'][0] or len(expected)!=2:
            return False
        if not case.get('fullPage') and expected!=tuple(case['size']):
            return False
        if not case.get('evidenceHashes') or evidence(folder)!=case['evidenceHashes']:
            return False
        for name in FILES:
            with Image.open(folder/name) as image:
                if image.format!='PNG' or image.size!=expected:
                    return False
                image.verify()
    except (OSError,KeyError,IndexError,TypeError,SyntaxError,ValueError,Image.DecompressionBombError):
        return False
    return True
