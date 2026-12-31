"""汇总同一路由各次审查，对不同基准分组。"""
import sys,json,hashlib,warnings
from datetime import datetime,timezone
from collections import Counter
from pathlib import Path


sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'skills/moka-ui-audit/scripts'))
from review import capture_scope,group_key


def summarize(paths):
    reports=[json.loads(Path(p).read_text()) for p in paths]
    if len({r['route'] for r in reports})!=1:
        raise ValueError('请选择同一路由的报告')
    def utc(report):
        instant=datetime.fromisoformat(report['created'].replace('Z','+00:00'))
        if instant.tzinfo is None:
            warnings.warn('旧记录无时区，按 UTC 排列，不参与趋势比较')
            return instant.replace(tzinfo=timezone.utc)
        return instant.astimezone(timezone.utc)
    for r in sorted(reports,key=utc):
        cases=r['cases']
        if len({c['id'] for c in cases})!=len(cases):
            raise ValueError('场景 ID 重复')
        scope=sorted(map(capture_scope,cases))
        signature=json.dumps([scope,r.get('engine'),r.get('browser'),r.get('threshold')])
        complete=datetime.fromisoformat(r['created'].replace('Z','+00:00')).tzinfo is not None and bool(cases) and all(c.get('baseline') and not c.get('blocked') and not c.get('themeWarning') for c in cases)
        group=hashlib.sha256(signature.encode()).hexdigest()[:12] if complete else None
        issues=[i for c in cases for i in c.get('issues',[])]
        groups={group_key(i,n) for n,i in enumerate(issues)}
        yield dict(affectedScenes=sum(bool(c.get('issues')) for c in cases),issueGroups=len(groups),
                   created=r['created'],group=group,scenes=len(cases),hits=len(issues),
                   levels=Counter(i.get('level') or '待定' for i in issues),
                   states=Counter(i.get('status') or '待复核' for i in issues),
                   retest=Counter(i['result'] for i in r.get('retest',[])))


if __name__=='__main__':
    print(json.dumps(list(summarize(sys.argv[1:])),ensure_ascii=False,indent=2))
