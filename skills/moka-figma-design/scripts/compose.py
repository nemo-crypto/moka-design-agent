"""按步骤生成 use_figma 的 code 参数，不读取凭证、不发送请求。"""
from pathlib import Path
import argparse,json,sys
from prepare import prepare,KEYS

HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parents[2]/'scripts'))
from moka_scope import parse_screens

def read(name):
    return (HERE/name).read_text()

def compose(step,themes=None,screens=None):
    if step in ('library-preview','library-apply'):
        from library import library
        return 'const apply='+json.dumps(step=='library-apply')+',library='+json.dumps(library())+';\n'+read('sync.js')
    if step=='frames-check':
        config=json.loads((HERE.parents[2]/'moka.json').read_text())
        if screens is not None:
            config['screens']=parse_screens(screens)
        if themes:
            config['themes']=list(dict.fromkeys(themes))
        return 'const config='+json.dumps(config)+';\n'+read('frames.js')
    if step=='variables':
        return 'const tokens='+json.dumps(prepare('light',KEYS))+';\n'+read('variables.js')
    base=read('helpers.js')
    if step in ('board','inspect'):
        return base+read(step+'.js')
    spec=next(s for s in json.loads(read('controls.json')) if s['name']==step)
    return base+'const spec='+json.dumps(spec,ensure_ascii=False)+';\n'+read('component.js')

if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('step',choices=['frames-check','library-preview','library-apply','variables','board','Input','Segmented','Button','inspect'])
    args.add_argument('--themes',nargs='+',choices=['light','dark'])
    args.add_argument('--screens',nargs='+',metavar='NAME=WxH')
    options=args.parse_args()
    if (options.themes or options.screens) and options.step!='frames-check':
        args.error('--themes 和 --screens 仅用于 frames-check')
    try:
        print(compose(options.step,options.themes,options.screens))
    except ValueError as exc:
        args.error(str(exc))
