"""使用临时表验证正常、漏项及不安全的反馈记录。"""
import csv
from pathlib import Path
import subprocess
import sys
import tempfile

script=Path(__file__).resolve().parents[1]/'skills/moka-interaction-design/scripts/states.py'
with tempfile.TemporaryDirectory() as tmp:
    path=Path(tmp)/'login.csv'
    def run(mode,code,*options):
        result=subprocess.run([sys.executable,str(script),mode,str(path),'--action','sign-in',
                               '--groups','login','toast','--sizes','390','1440',*options],
                              text=True,capture_output=True)
        assert result.returncode==code,(result.stderr,result.stdout[:300])
        return result.stdout
    run('new',0)
    run('new',2)
    assert '待设计' in run('check',1)
    with path.open(encoding='utf-8-sig',newline='') as f:
        reader=csv.DictReader(f)
        fields=reader.fieldnames
        rows=list(reader)
    def save(data):
        with path.open('w',encoding='utf-8-sig',newline='') as f:
            writer=csv.DictWriter(f,fieldnames=fields)
            writer.writeheader()
            writer.writerows(data)
    assert len(rows)==58*4
    assert {'业务拒绝','连续失败限制','重复点击与回车','必填为空','跨页与弹层'}<={r['情景'] for r in rows}
    for row in rows:
        row.update(进度='不适用',排除理由='测试夹具')
    save(rows)
    assert '没有已设计' in run('check',1)
    for r in rows:
        if r['情景']=='初始可用':
            r.update(进度='已验证',触发依据='打开页面',控件与数据='可输入',反馈载体='静默',
                     反馈原文或静默原因='首次打开',消失条件='开始输入',焦点与播报='默认',
                     恢复或终点='开始输入',重试约束='无需重试',证据='测试节点',排除理由='')
    row=next(r for r in rows if r['情景']=='凭据错误')
    row.update(进度='已设计',触发依据='凭据被拒',控件与数据='保留邮箱',反馈载体='表单',
               反馈原文或静默原因='登录失败',消失条件='修正后',焦点与播报='返回表单',
               恢复或终点='修正',重试约束='手动',证据='样例节点',排除理由='')
    save(rows)
    run('check',0)
    assert '尚未验证' in run('check',1,'--verified')
    row['进度']='已验证'
    save(rows)
    run('check',0,'--verified')
    save(rows[:-1]+[rows[0]])
    report=run('check',1)
    assert '缺行' in report and '重复' in report
    for field,value,error in [('反馈载体','Toast','持久反馈'),('反馈载体','仅 Toast','持久反馈'),('恢复或终点','','缺恢复'),('证据','','缺证据')]:
        original=row[field]
        row[field]=value
        save(rows)
        assert error in run('check',1)
        row[field]=original
    for changes in [dict(主题='blue'),dict(宽度='800'),dict(场景ID='core-99')]:
        save(rows+[dict(row,场景ID='custom') | changes])
        assert '范围' in run('check',1)
    save(rows+[dict(row,场景ID='custom')])
    run('check',0)
    next(r for r in rows if r['进度']=='不适用')['排除理由']=''
    save(rows)
    assert '缺排除理由' in run('check',1)
    print('PASS state coverage and negative cases')

    path=Path(tmp)/'trade.csv'
    opts=['--groups','amount','quote','input','dialog','loading','--themes','dark']
    run('new',0,*opts)
    with path.open(encoding='utf-8-sig',newline='') as f:
        trade=list(csv.DictReader(f))
    assert len(trade)==(8+29)*2
    for r in trade:
        r.update(进度='不适用',排除理由='合成用例只验证阻断反馈')
        if r['情景'] in {'金额超出可用范围','报价失效','提交后关闭结果未知'}:
            r.update(进度='已验证',触发依据='边界测试',控件与数据='原始输入',反馈载体='常驻提示',
                     反馈原文或静默原因=r['情景'],消失条件='状态变化',焦点与播报='关联提示',
                     恢复或终点='核对原记录',重试约束='禁止重复提交',证据='合成样例',排除理由='')
    save(trade)
    run('check',0,*opts,'--verified')
    for r in trade:
        if r['进度']=='已验证':
            r['反馈载体']='仅 Toast'
            save(trade)
            assert '持久反馈' in run('check',1,*opts)
            r['反馈载体']='常驻提示'
    save(trade[:-1])
    assert '缺行' in run('check',1,*opts)
    print('PASS optional input, amount, quote, loading and dialog groups')
