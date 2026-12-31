"""按清单审查同目录下的本地素材，禁止跨目录引用。"""
import hashlib,json,sys
from PIL import Image
from xml.etree import ElementTree
from pathlib import Path


def check(path):
    items=json.loads(path.read_text())
    if not isinstance(items,list) or not items:
        raise ValueError('需要非空素材列表')
    root=path.resolve().parent
    for i,item in enumerate(items):
        if not isinstance(item,dict):
            yield i,'素材条目需为对象'
            continue
        if type(item.get('maxBytes')) is not int or item['maxBytes']<=0:
            yield i,'预算需为正整数'
            continue
        for key in ['source','license','page','sha256','fallback','file']:
            if not str(item.get(key) or '').strip():
                yield i,'缺少 '+key
        for key in ('file','fallback','dark'):
            if not item.get(key):continue
            if not isinstance(item[key],str) or Path(item[key]).is_absolute():
                yield i,key+' 需要相对路径'
                continue
            p=(root/item[key]).resolve()
            if root not in p.parents or not p.is_file():
                yield i,key+' 文件无效'
                continue
            if not p.stat().st_size:
                yield i,key+' 空文件'
                continue
            if p.stat().st_size>item.get('maxBytes',0):
                yield i,key+' 预算缺失或超限'
                continue
            try:
                suffix=p.suffix.lower()
                if suffix=='.svg':
                    if ElementTree.parse(p).getroot().tag.split('}')[-1]!='svg':
                        raise ValueError('SVG')
                elif suffix in ('.png','.jpg','.jpeg','.webp','.gif','.avif'):
                    with Image.open(p) as im:
                        im.load()
            except (ValueError,OSError,ElementTree.ParseError,Image.DecompressionBombError):
                yield i,key+' 图片解码失败'
            field='sha256' if key=='file' or item[key]==item.get('file') else key+'Sha256'
            if not item.get(field):
                yield i,'缺少 '+field
            elif hashlib.sha256(p.read_bytes()).hexdigest()!=str(item[field]).lower():
                yield i,key+' 文件内容已变更'
        if not item.get('dark') and not str(item.get('sameThemeReason') or '').strip():
            yield i,'缺暗色版本或共用原因'


if __name__=='__main__':
    errors=list(check(Path(sys.argv[1])))
    for n,error in errors:print(n+1,error)
    sys.exit(int(bool(errors)))
