"""从当前 Moka 声明生成 Figma 执行输入，无网络请求。"""
from pathlib import Path
import argparse,json,re

ROOT=Path(__file__).resolve().parents[3]
KEYS='color-bg color-bg2 color-t1 color-t2 color-p1 color-p1-dark color-l1 color-black color-bt1 radius-r3-8 radius-r4-12 spacing-s3-8 spacing-s4-12 spacing-s5-16 spacing-s7-24 spacing-s8-32'.split()

def prepare(theme,keys):
    raw=(ROOT/'design-system/library/tokens.js').read_text()
    source=json.loads(raw.split('=',1)[1].strip().rstrip(';'))
    def resolve(k,seen):
        if k in seen:
            raise ValueError('循环引用 '+k)
        rules=source['--'+k]['rules']
        v=rules.get("[data-theme='dark']") if theme=='dark' else None
        v=v or rules.get(':root','')
        if k=='rgb-t':
            r,g,b=map(int,v.split())
            return dict(r=r/255,g=g/255,b=b/255,a=1)
        alias=re.fullmatch(r'var\(--([\w-]+)\)',v)
        if alias:
            return resolve(alias[1],seen+[k])
        if re.fullmatch(r'#[A-Fa-f0-9]{6}(?:[A-Fa-f0-9]{2})?',v):
            return dict(zip('rgba',[int(v[i:i+2],16)/255 for i in range(1,len(v),2)]))
        if re.fullmatch(r'\d+(?:\.\d+)?px',v):
            return float(v[:-2])
        raise ValueError(f'未支持的声明 {k} {v}')
    return {k:resolve(k,[]) for k in keys}

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--theme',choices=['light','dark'],default='light')
    parser.add_argument('--keys',nargs='+',default=KEYS)
    args=parser.parse_args()
    print(json.dumps(prepare(args.theme,args.keys)))
