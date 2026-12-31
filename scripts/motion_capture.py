"""在独立 Chrome 会话中录制页面自动播放的动效，按实际时间戳对齐参考视频。"""
import argparse
import os
import json
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright
from motion_review import compare, frames, imageio_ffmpeg


def capture(url, reference, out, offset=0, threshold=16, reduced=False):
    if urlsplit(url).scheme not in ('http', 'https', 'file'):
        raise ValueError('请提供演示页面地址')
    if out.exists():
        raise FileExistsError(out)
    with TemporaryDirectory() as d:
        tmp = Path(d)
        count = 0
        for frame in frames(reference):
            width, height = frame.size
            count += 1
            if count > 900 or width * height > 4096 * 2160:
                raise ValueError('请裁剪至 30 秒以内和 4K 以内')
        if not count:
            raise ValueError('参考视频无有效帧')
        samples = []
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel='chrome')
            page = browser.new_page(viewport=dict(width=width,height=height),
                                    reduced_motion='reduce' if reduced else 'no-preference')
            response = page.goto(url,wait_until='domcontentloaded',timeout=20000)
            if response and not response.ok:
                raise RuntimeError('页面不可用 '+str(response.status))
            origin = page.evaluate('performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd')
            if offset:
                page.wait_for_timeout(offset)
            stop = (count-1)*1000/30
            while True:
                before = page.evaluate('performance.now()')
                file = tmp/f'sample-{len(samples)}.png'
                page.screenshot(path=file,timeout=5000)
                after = page.evaluate('performance.now()')
                ms = (before+after)/2-origin-offset
                samples.append((ms,file))
                if ms >= stop or len(samples)>1800:
                    break
            browser.close()
        indices=[]
        for n in range(count):
            best=min(range(len(samples)),key=lambda i:abs(samples[i][0]-n*1000/30))
            indices.append(best)
            os.link(samples[best][1],tmp/f'{n:04d}.png')
        video=tmp/'actual.mkv'
        subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-framerate','30',
                        '-i',str(tmp/'%04d.png'),'-c:v','ffv1',str(video)],check=True,timeout=120)
        result=compare(reference,video,out,threshold)
        (out/'sampling.json').write_text(json.dumps(dict(offset=offset,reduced=reduced,
            sample_ms=[round(x[0],2) for x in samples],nearest=indices),indent=2))
        report=out/'index.html'
        note=f'<p>网页实采 {len(samples)} 张，按最近时间匹配，{count-len(set(indices))} 帧复用。截图时间为估算值，不能作为真机 FPS 或逐帧一致的证明。</p>'
        report.write_text(report.read_text().replace('</h1>','</h1>'+note))
        return result


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('url')
    parser.add_argument('reference',type=Path)
    parser.add_argument('--out',required=True,type=Path)
    parser.add_argument('--offset',type=int,default=0,help='DOMContentLoaded 后等待的毫秒数')
    parser.add_argument('--threshold',type=int,default=16)
    parser.add_argument('--reduced',action='store_true')
    args=parser.parse_args()
    if not 0<=args.offset<=30000 or not 0<=args.threshold<=255:
        parser.error('偏移范围 0–30000 ms，通道阈值范围 0–255')
    raise SystemExit(capture(args.url,args.reference,args.out,args.offset,args.threshold,args.reduced))
