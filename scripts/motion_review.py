"""按 30 fps 对齐本地参考与实现视频，输出差异帧和 HTML。"""
from pathlib import Path
from itertools import zip_longest
import argparse,sys,json,subprocess
from PIL import Image,ImageChops,ImageDraw
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'artifacts/motion-deps'))
import imageio_ffmpeg


def frames(path):
    reader=imageio_ffmpeg.read_frames(str(path),pix_fmt='rgb24',output_params=['-vf','fps=30'])
    try:
        size=next(reader)['size']
        for raw in reader:
            yield Image.frombytes('RGB',size,raw)
    finally:
        reader.close()


def compare(reference,actual,out,threshold):
    out.mkdir(parents=True,exist_ok=False)
    rows=[]
    worst=-1
    evidence=[]
    for n,(a,b) in enumerate(zip_longest(frames(reference),frames(actual))):
        if a is None or b is None:
            rows.append(dict(frame=n,issue='缺参考帧' if a is None else '缺实现帧'))
            continue
        if a.size!=b.size:
            rows.append(dict(frame=n,issue=f'尺寸不同 {a.size} / {b.size}'))
            break
        r,g,blue=ImageChops.difference(a,b).split()
        mask=ImageChops.lighter(ImageChops.lighter(r,g),blue).point(lambda v:255 if v>threshold else 0)
        pixels=mask.histogram()[255]
        row=dict(frame=n,ms=round(n*1000/30),pixels=pixels,box=mask.getbbox())
        rows.append(row)
        if pixels and len(evidence)<12 and (not evidence or n-evidence[-1]>=5):
            evidence.append(n)
            for key,img in [('design',a),('actual',b),('diff',Image.composite(Image.new('RGB',a.size,'#fa4562'),a.convert('L').convert('RGB'),mask))]:
                img=img.copy()
                img.thumbnail((720,540))
                img.save(out/f'{n}-{key}.png')
        if pixels>worst:
            worst=pixels
            for key,img in [('design',a),('actual',b),('diff',Image.composite(Image.new('RGB',a.size,'#fa4562'),a.convert('L').convert('RGB'),mask))]:
                img.save(out/(key+'.png'))
            peak=n
    if not rows:raise ValueError('视频没有有效画面')
    (out/'frames.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
    count=sum(bool(r.get('pixels') or r.get('issue')) for r in rows)
    summary=f'30 fps 采样 · {len(rows)} 帧 · {count} 帧需复核 · RGB 通道阈值 {threshold}'
    images=''
    if worst>=0:
        images=f'<h2>最大差异帧 #{peak} · {worst} px</h2>'+''.join(f'<a href="{k}.png">{v}<img src="{k}.png"></a>' for k,v in [('design','设计'),('actual','实现'),('diff','差异')])
    for n in evidence:
        images+=f'<details><summary>#{n} · {round(n*1000/30)} ms · {rows[n]["pixels"]} px</summary>'
        images+=''.join(f'<a href="{n}-{k}.png">{v}<img loading="lazy" src="{n}-{k}.png"></a>' for k,v in [('design','设计'),('actual','实现'),('diff','差异')])+'</details>'
    detail=''.join(f"<tr><td>{r['frame']} · {round(r['frame']*1000/30)} ms</td><td>{r.get('issue',r.get('pixels'))}</td><td>{r.get('box') or '—'}</td></tr>" for r in rows if r.get('issue') or r.get('pixels'))
    (out/'index.html').write_text(f"""<!doctype html><meta charset="utf-8"><title>Moka 动效复验</title>
<style>body{{font:16px/1.6 system-ui;margin:5%;color:#222433}}a{{display:inline-block;width:32%;margin-right:1%}}img,table{{width:100%}}summary{{cursor:pointer;padding:12px;background:#f5f6fa;margin:6px 0}}td{{border-bottom:1px solid #ddd}}</style>
<h1>动效复验</h1><p>{summary}</p>{images}<p>坐标按左、上、右、下记录。核对压缩噪点、字体及时间偏移后再判定。</p>
<table><tr><td>帧号</td><td>差异像素 / 异常</td><td>范围</td></tr>{detail}</table>""")
    print(summary)
    return int(bool(count))


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('reference',type=Path)
    parser.add_argument('actual',type=Path)
    parser.add_argument('--out',required=True,type=Path)
    parser.add_argument('--threshold',type=int,default=16)
    args=parser.parse_args()
    if not 0<=args.threshold<=255:parser.error('阈值范围为 0 到 255')
    raise SystemExit(compare(args.reference,args.actual,args.out,args.threshold))
