"""离线检查三套视口和宽高标注。"""
import csv
import subprocess
import sys
import tempfile
from pathlib import Path

tool = Path(__file__).resolve().parents[1] / 'skills/moka-responsive-design/scripts/sizing.py'


def run(action, ok, *extra):
    result = subprocess.run([sys.executable, str(tool), action, str(path), '--layers',
                             'form', 'icon', *extra], capture_output=True, text=True)
    assert (result.returncode == 0) == ok, result.stderr


def verify(data, ok=False):
    with path.open('w', encoding='utf-8-sig', newline='') as file:
        csv.writer(file).writerows([header] + data)
    run('check', ok)


with tempfile.TemporaryDirectory() as folder:
    path = Path(folder) / 'login.csv'
    run('new', True)
    run('new', False)
    run('check', False)
    with path.open(encoding='utf-8-sig', newline='') as file:
        header, *rows = csv.reader(file)
    assert len(rows) == 6
    assert {r[0] for r in rows} == {'desktop=1440x900', 'ipad=1024x768', 'h5=768x1024'}
    for row in rows:
        row[2:] = (['Fill', 'Hug', 'max W 400', 'page gap 16', '纵滚'] if row[1] == 'form'
                   else ['Fixed 20', 'Fixed 20', '居中', '按钮内', '不可压缩'])
    verify(rows, True)
    verify(rows[:-2])
    verify(rows + rows[:1])
    for w, h in [('Fixed', 'Hug'), ('Fill', ''), ('Fixed 0', 'Hug'),
                 ('Hidden', 'Fill'), ('Ratio 4:3', 'Ratio 4:3')]:
        verify([rows[0][:2] + [w, h] + rows[0][4:]] + rows[1:])
    path = Path(folder) / 'custom.csv'
    run('new', True, '--screens', 'ipad=834x1194')
    run('check', False)
    path = Path(folder) / 'phones.csv'
    run('new', False, '--phone', '--screens', 'phone=360x800')
    run('new', True, '--phone')
    with path.open(encoding='utf-8-sig', newline='') as stream:
        header, *phones = csv.reader(stream)
    assert len(phones) == 10
    assert {r[0] for r in phones} == {'phone=390x844','compact=320x568','android=360x800','se=375x667','large=430x932'}
    for row in phones:
        row[2:] = rows[0][2:]
    with path.open('w', encoding='utf-8-sig', newline='') as stream:
        csv.writer(stream).writerows([header] + phones)
    run('check', True, '--phone')
    run('check', False)
print('PASS sizing, phone profiles and custom screens')
