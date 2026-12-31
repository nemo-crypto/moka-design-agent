"""离线核对国际化清单、缺行检测和可选的 Chrome 几何检查。"""
from pathlib import Path
import csv
import subprocess
import sys
from tempfile import TemporaryDirectory

root=Path(__file__).resolve().parents[1]/'skills/moka-localization-design/scripts'

def records(folder):
    path=folder/'layout.csv'
    def run(mode,expected,*args):
        result=subprocess.run([sys.executable,str(root/'matrix.py'),mode,str(path),
            '--sizes','1440','390','320','--locales','zh-CN:ltr','ar:rtl',*args],
            text=True,capture_output=True)
        assert result.returncode==expected,(result.stdout,result.stderr)
        return result.stdout
    run('new',0)
    run('new',2)
    assert '未达到' in run('check',1)
    with path.open(encoding='utf-8-sig',newline='') as f:
        reader=csv.DictReader(f)
        fields=reader.fieldnames
        rows=list(reader)
    assert len(rows)==36
    assert {r['宽度'] for r in rows if r['检查ID']=='error'}=={'320'}
    def save(data):
        with path.open('w',encoding='utf-8-sig',newline='') as f:
            writer=csv.DictWriter(f,fieldnames=fields)
            writer.writeheader()
            writer.writerows(data)
    for row in rows:
        row.update(场景ID='fixture',试排原文='示例',布局决策='纵排',验收结果='可见',进度='已设计',证据='测试夹具')
    save(rows)
    run('check',0)
    assert '未达到' in run('check',1,'--verified')
    for row in rows:
        row['进度']='已验证'
    save(rows)
    run('check',0,'--verified')
    save(rows[:-1]+rows[:1])
    report=run('check',1)
    assert '缺行' in report and '重复记录' in report
    rows[-1].update(进度='不适用',排除理由='测试')
    rows[1]['布局决策']=''
    rows[2]['方向']='invalid'
    save(rows)
    report=run('check',1)
    assert '缺布局决策' in report and '范围或标识不符' in report and '不能排除' in report
    path.unlink()
    run('new',0,'--themes','light')
    with path.open(encoding='utf-8-sig') as f:
        assert len(list(csv.DictReader(f)))==18
    print('PASS localization matrix')

def geometry():
    from playwright.sync_api import sync_playwright
    source=(root/'measure.js').read_text()
    with sync_playwright() as w:
        b=w.chromium.launch(channel='chrome')
        p=b.new_page(viewport={'width':320,'height':640})
        for lang,direction,text in [('de','ltr','Benachrichtigungseinstellungen'),
                                    ('ar','rtl','تعذّر إرسال الرمز إلى demo+42@example.com (ID-1024)'),
                                    ('th','ltr','ไม่สามารถเข้าสู่ระบบได้ กรุณาลองใหม่อีกครั้ง')]:
            p.set_content(f'<!doctype html><html lang="{lang}" dir="{direction}"><div style="width:160px;font-size:32px;overflow-wrap:anywhere" data-moka-check>{text}</div></html>')
            p.evaluate('document.fonts.ready')
            assert not p.evaluate(source)
        p.set_content('<!doctype html><html dir="ltr"><div data-moka-check style="width:60px;white-space:nowrap;overflow:hidden">Benachrichtigungseinstellungen</div><div data-moka-check style="height:12px;overflow:hidden">hello<br>world</div><div style="width:50px;overflow:hidden"><div data-moka-check style="width:220px">long</div></div><div style="width:500px">wide</div></html>')
        kinds={x['kind'] for x in p.evaluate(source)}
        assert {'clip-x','clip-y','ancestor-x','page-width'}<=kinds,kinds
        assert p.evaluate(source,'div[data-moka-check]')==p.evaluate(source)
        b.close()
        print('PASS Chrome wrapping and clipping')

with TemporaryDirectory() as tmp:
    records(Path(tmp))
if '--browser' in sys.argv:
    geometry()
