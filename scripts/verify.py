"""运行全部本地测试，按需核对远程色板与多浏览器。"""
import tempfile
import sys,os,subprocess,json,argparse,time
from pathlib import Path
root=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument('--online',action='store_true')
parser.add_argument('--browsers',action='store_true')
args=parser.parse_args()
jobs=[['check.py'],['build_library.py','--check']]+[[p.name] for p in sorted((root/'scripts').glob('test_*.py'))]
if args.browsers:
    jobs.append(['test_engines.py','webkit','firefox'])
    for test in ('test_samples.py','test_common.py','test_deep.py','test_icons.py'):
        jobs.extend([[test,b] for b in ('webkit','firefox')])
if args.online:
    jobs.append(['check_story_colors.py'])
out=root/'artifacts/checks.json'
out.parent.mkdir(exist_ok=True)
progress=out.with_name('checks-progress.json')


def save(path,data):
    with tempfile.NamedTemporaryFile(dir=path.parent,mode='w',encoding='utf8',delete=False) as f:
        json.dump(data,f,ensure_ascii=False,indent=2)
    Path(f.name).replace(path)


report=[]
for job in jobs:
    save(progress,dict(current=' '.join(job),total=len(jobs),completed=report))
    start=time.monotonic()
    try:
        result=subprocess.run([sys.executable,'scripts/'+job[0],*job[1:]],cwd=root,timeout=300,
                              capture_output=True,text=True,env={**os.environ,'PYTHONDONTWRITEBYTECODE':'1'})
        ok=result.returncode==0
        detail=(result.stdout+result.stderr)[-1600:]
    except subprocess.TimeoutExpired as exc:
        ok=False
        tail=((exc.stdout or b'')+(exc.stderr or b''))[-1600:]
        detail='超时 300s '+tail.decode(errors='replace')
    report.append(dict(task=' '.join(job),passed=ok,seconds=round(time.monotonic()-start,2),detail=detail))
    print('PASS' if ok else 'FAIL',' '.join(job),flush=True)
    if not ok:print(detail)
save(out,report)
save(progress,dict(current=None,total=len(jobs),completed=report))
raise SystemExit(int(not all(r['passed'] for r in report)))
