"""验证移动画板导出、视频对比和隔离网页采集。"""
import tempfile
from pathlib import Path
from motion import export
from motion_capture import capture,compare

with tempfile.TemporaryDirectory() as d:
    p=Path(d)
    export({'scene':'paid','duration':500,'device':[390,844]},'mp4',p)
    v=p/'preview.mp4'
    assert compare(v,v,p/'equal',16)==0
    (p/'test.html').write_text('<body style="background:#123456">Test</body>')
    assert capture((p/'test.html').as_uri(),v,p/'report')==1
    assert (p/'report'/'sampling.json').exists()
    assert len(list((p/'report').glob('*.png')))>=6
    print('PASS mobile export and web capture')
