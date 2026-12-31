"""可选多浏览器走查，使用本地合成页面。"""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
import tempfile,threading,json,sys,subprocess

tool=Path(__file__).resolve().parents[1]/'skills/moka-ui-audit/scripts/audit.py'
with tempfile.TemporaryDirectory() as tmp:
    root=Path(tmp)
    (root/'index.html').write_text('<!DOCTYPE html><details><summary>Open</summary><p>ok</p></details>')
    with ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=tmp)) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        cmd=[sys.executable,str(tool),f'http://127.0.0.1:{server.server_port}/','--base',tmp,'--out',tmp]
        config=Path(subprocess.check_output(cmd+['--init'],text=True).strip())
        data=json.loads(config.read_text())
        data['cases']=data['cases'][:1]
        data['cases'][0].update(steps=[dict(action='expand',selector='summary'),dict(action='visible',selector='p')])
        config.write_text(json.dumps(data))
        for engine in sys.argv[1:] or ['chrome']:
            folder=Path(subprocess.check_output(cmd+['--browser',engine,'--dpr','2'],text=True).strip())
            case=json.loads((folder/'audit.json').read_text())['cases'][0]
            assert case['captureSize']==case['size'] and case['dpr']==2,case
            print(engine,'PASS')
        server.shutdown()
