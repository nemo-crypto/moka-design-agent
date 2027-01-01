"""独立的交付范围与证据检查。"""
from pathlib import Path
from itertools import product
import argparse,json,hashlib,sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'skills/moka-ui-audit/scripts'))
from review import has_proof
from moka_scope import parse_screens
from PIL import Image

CONFIG=json.loads((Path(__file__).resolve().parents[1]/'moka.json').read_text())
FIELDS=['组件标注','异常恢复','多语言','键盘与读屏','研发交付']


def generate(states,themes=None,*,screens=None):
    return dict(states=states,issues=[],frames=[
        dict(screen=s,theme=t,state=k,image='',evidence={f:'' for f in FIELDS})
        for s,t,k in product(screens or CONFIG['screens'],themes or CONFIG['themes'],states)])


def inventory(path,data):
    base=path.resolve().parent
    refs={path.name}
    for row in data['frames']:
        refs.add(row['image'])
        refs.update(row['evidence'][k] for k in FIELDS)
    refs.update(i['proof'] for i in data['issues'])
    files={}
    for ref in sorted(refs):
        target=(base/ref).resolve()
        if not target.is_relative_to(base) or not target.is_file():
            raise ValueError('证据路径失效 '+ref)
        with target.open('rb') as stream:
            digest=hashlib.sha256()
            for chunk in iter(lambda:stream.read(65536),b''):
                digest.update(chunk)
            files[ref]=digest.hexdigest()
    return files


def check(path,states,themes=None,*,screens=None,snapshot=None,version=None,create=False):
    if snapshot and not (version or '').strip():
        raise ValueError('快照必须指定版本')
    data=json.loads(path.read_text())
    screens=screens or CONFIG['screens']
    required=set(product(screens,themes or CONFIG['themes'],states))
    hashes={}
    passed=set()
    seen=set()
    errors=[]
    base=path.resolve().parent
    def file(value):
        if not isinstance(value,str) or not value or Path(value).is_absolute(): return None
        p=(base/value).resolve()
        return p if p.is_relative_to(base) and p.is_file() and p.stat().st_size else None
    if (not required or len(set(states))!=len(states) or len(set(themes or []))!=len(themes or [])
            or len(data.get('states',[]))!=len(states) or set(data.get('states',[]))!=set(states)):
        errors.append('状态范围不匹配')
    for row in data['frames']:
        key=tuple(row[k] for k in ('screen','theme','state'))
        if key in seen or key not in required:
            errors.append(f'{key} 重复或范围不符')
            continue
        seen.add(key)
        failures=[]
        try:
            image=file(row['image'])
            if not image: raise FileNotFoundError()
            with Image.open(image) as img:
                if img.format!='PNG' or list(img.size)!=screens[key[0]]:
                    failures.append('视口或格式')
                if img.mode in ('RGBA','LA','P') and img.convert('RGBA').getchannel('A').getextrema()[0]<255:
                    failures.append('含透明区域')
                rgb=img.convert('RGB')
                if all(a==b for a,b in rgb.getextrema()): failures.append('纯色画板')
                digest=(rgb.size,hashlib.sha256(rgb.tobytes()).digest())
                if digest in hashes and not (isinstance(row.get('reuseReason'),str) and row['reuseReason'].strip()):
                    failures.append('截图重复，说明与 '+str(hashes[digest])+' 相同的原因')
                hashes.setdefault(digest,key)
        except (OSError,SyntaxError):
            failures.append('截图不可读')
        for field in FIELDS:
            evidence=file(row.get('evidence',{}).get(field,''))
            if not evidence:
                failures.append(field)
            elif evidence.suffix.lower() in ('.md','.txt'):
                text=evidence.read_text(encoding='utf-8').strip()
                if not any(line.startswith(field+'：') and line.split('：',1)[1].strip() for line in text.splitlines()):
                    failures.append(field+' 缺少对应记录')
            else:
                failures.append(field+' 需要 Markdown 或文本记录')
        if failures: errors.append(f'{key} 缺少或有误 {failures}')
        else: passed.add(key)
    errors.extend(f'缺场景 {k}' for k in sorted(required-seen))
    ids=set()
    for issue in data['issues']:
        issue_id=str(issue.get('id') or '').strip()
        if not issue_id or issue_id in ids:
            errors.append('缺陷编号缺失或重复 '+issue_id)
            continue
        ids.add(issue_id)
        if issue.get('status') not in ('已修复','已接受差异') or not has_proof(base,issue.get('proof')):
            errors.append('缺陷未关闭或无复验证据 '+issue_id)
    if snapshot and not errors:
        files=inventory(path,data)
        if create:
            with snapshot.open('x',encoding='utf8') as output:
                json.dump(dict(version=version,files=files),output,ensure_ascii=False,indent=2)
        else:
            saved=json.loads(snapshot.read_text())
            if saved['version']!=version:
                errors.append('快照版本不匹配')
            old=saved['files']
            for ref in sorted(files.keys()|old.keys()):
                if files.get(ref)!=old.get(ref):
                    errors.append('材料变更，请复核 '+ref)
    print(f'证据完整 {len(passed)}/{len(required)}，'+('退回' if errors else '进入人工评审'))
    for line in errors: print(line)
    return int(bool(errors))


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('action',choices=['new','check','snapshot'])
    parser.add_argument('file',type=Path)
    parser.add_argument('--states',nargs='+',default=['default','loading','error','success'])
    parser.add_argument('--themes',nargs='+',choices=CONFIG['themes'])
    parser.add_argument('--screens',nargs='+',metavar='NAME=WxH')
    parser.add_argument('--snapshot',type=Path)
    parser.add_argument('--version')
    args=parser.parse_args()
    if (args.action=='snapshot' and not args.snapshot) or bool(args.snapshot)!=bool(args.version) or (args.action=='new' and args.snapshot):
        parser.error('生成或核对快照需同时指定 --snapshot 和 --version，仅适用于 snapshot 或 check')
    if (len(set(args.states))!=len(args.states) or any(not k.strip() or k!=k.strip() for k in args.states)
            or len(set(args.themes or []))!=len(args.themes or [])):
        parser.error('状态和主题必须唯一，状态不能为空或含首尾空格')
    try:
        screens=parse_screens(args.screens) if args.screens else None
    except ValueError as exc:
        parser.error(str(exc))
    if args.action=='new':
        with args.file.open('x') as out:json.dump(generate(args.states,args.themes,screens=screens),out,ensure_ascii=False,indent=2)
    else:
        try:
            raise SystemExit(check(args.file,args.states,args.themes,screens=screens,snapshot=args.snapshot,
                                   version=args.version,create=args.action=='snapshot'))
        except (OSError,ValueError,KeyError,TypeError,AttributeError,Image.DecompressionBombError) as exc:
            parser.error('无法核对交付材料 '+str(exc))
