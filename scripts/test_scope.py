"""校验手机单主题、历史命名、共享材料与错误关联，全部使用离线数据。"""
import csv
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

from PIL import Image

root = Path(__file__).resolve().parents[1]
compose = 'skills/moka-figma-design/scripts/compose.py'


def run(script, *args, ok=True):
    proc = subprocess.run([sys.executable, '-B', root / script, *args], text=True, capture_output=True)
    assert (proc.returncode == 0) == ok, (proc.stdout, proc.stderr)
    return proc.stdout


def frames(*names):
    js = "const figma={currentPage:{selection:" + json.dumps(names) + """.map(name=>({
      name,type:'FRAME',width:390,height:844,findAll:()=>[]
    }))}}; (async()=>{""" + code + "})().then(r=>console.log(JSON.stringify(r)))"
    return json.loads(subprocess.check_output(['node'], input=js, text=True))[0]


scope = ['--themes', 'dark', '--screens', 'phone=390x844']
code = run(compose, 'frames-check', *scope)
full = '钱包 / Phone-390×844 / Dark / default'
assert frames(full)['sizeMatches'] and frames('phone-dark')['sizeMatches']
assert frames(full, 'phone-dark')['error'] == '画板重名'
assert '场景' in frames(full, full.replace('default', 'error'))['error']
assert '尺寸' in frames(full.replace('390', '375'))['error']
run(compose, 'frames-check', *scope, 'PHONE=375x667', ok=False)


def write_rows(path, rows):
    with path.open('w', encoding='utf-8-sig', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=rows[0])
        writer.writeheader()
        writer.writerows(rows)


with TemporaryDirectory() as tmp:
    folder = Path(tmp)
    proof = folder / 'proof.md'
    release = folder / 'release.json'
    quality = 'scripts/quality.py'
    options = ['--states', 'default', *scope, 'landscape=844x390']
    run(quality, 'new', release, *options)
    data = json.loads(release.read_text())
    assert len(data['frames']) == 2
    for row, size in zip(data['frames'], [(390, 844), (844, 390)]):
        img = Image.new('RGB', size, 'white')
        img.putpixel((0, 0), (1, 1, 1))
        row['image'] = row['screen'] + '.png'
        img.save(folder / row['image'])
        row['evidence'] = dict.fromkeys(row['evidence'], proof.name)
    proof.write_text('\n'.join(k+'：合成样例' for k in data['frames'][0]['evidence']))
    release.write_text(json.dumps(data))
    run(quality, 'check', release, *options)
    snap = ['--version', 'test', '--snapshot', folder/'snapshot.json']
    run(quality, 'snapshot', release, *options, *snap)
    run(quality, 'check', release, *options, *snap)
    run(quality, 'check', release, '--states', 'default', *scope, ok=False)
    states, matrix = folder/'states.csv', folder/'locale.csv'
    common = ['--sizes', '390', '--themes', 'dark']
    action = ['--action', '确认']
    run('skills/moka-interaction-design/scripts/states.py', 'new', states, *action, *common)
    run('skills/moka-localization-design/scripts/matrix.py', 'new', matrix, *common)
    for path in (states, matrix):
        with path.open(encoding='utf-8-sig', newline='') as f:
            rows = list(csv.DictReader(f))
        for row in rows:
            for field in row:
                if not row[field] and field != '排除理由':
                    row[field] = '合成记录'
            row.update(证据=proof.name, 进度='已验证')
            if path == matrix:
                row['场景ID'] = 'core-01'
        write_rows(path, rows)
    command = ['scripts/check_evidence.py', states, matrix, *common, *action]
    run(*command)
    with states.open(encoding='utf-8-sig', newline='') as stream:
        actions = list(csv.DictReader(stream))
    actions[0].update(进度='不适用', 排除理由='合成样例')
    write_rows(states, actions)
    assert '未关联' in run(*command, ok=False)
    actions[0].update(进度='已验证', 排除理由='')
    write_rows(states, actions)
    rows[0]['场景ID'] = 'unlinked'
    write_rows(matrix, rows)
    assert '未关联' in run(*command, ok=False)
    rows[0]['场景ID'] = 'core-01'
    (folder/'empty').touch()
    for invalid in ['missing.md', 'empty', '../proof.md', states.name, str(proof)]:
        rows[0]['证据'] = invalid
        write_rows(matrix, rows)
        run(*command, ok=False)
print('PASS screen scope, Figma labels, snapshots, shared proof and scene linkage')
