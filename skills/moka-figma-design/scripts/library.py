"""生成完整变量清单，按不同维度拆成四个集合。"""
from pathlib import Path
import json,re
from prepare import ROOT,prepare


def library():
    data=json.loads((ROOT/'design-system/library/tokens.js').read_text().split('=',1)[1].strip().rstrip(';'))
    result={}
    for name,item in data.items():
        key=name[2:]
        rules=item['rules']
        group=item['group']
        if group=='colors':
            collection='Color'
            modes={'Light':rules[':root'],'Dark':rules.get("[data-theme='dark']",rules[':root'])}
        elif group=='trade':
            collection='Market'
            modes={mode:next(v for s,v in rules.items() if '"'+mode+'"' in s)
                   for mode in ('green-red','red-green','red-blue')}
        elif any('@media' in s for s in rules):
            collection='Type'
            modes={'Desktop':rules[':root'],'Narrow':next(v for s,v in rules.items() if '@media' in s)}
        else:
            collection='Base'
            modes={'Base':rules[':root']}
        values={}
        for mode,value in modes.items():
            alias=re.fullmatch(r'var\(--([\w-]+)\)',value)
            if alias and '--'+alias[1] in data:
                values[mode]={'ref':alias[1]}
            elif group=='colors':
                values[mode]=prepare(mode.lower(),[key])[key]
            elif re.fullmatch('#[0-9a-fA-F]{6}',value):
                values[mode]=dict(zip('rgb',[int(value[i:i+2],16)/255 for i in (1,3,5)]))
            elif value=='transparent':
                values[mode]=dict(r=0,g=0,b=0,a=0)
            elif re.fullmatch(r'-?(?:\d+\.?\d*|\.\d+)(?:px)?',value):
                values[mode]=float(value.removesuffix('px'))
            else:
                values[mode]=value
        result[key]=dict(collection=collection,values=values)
    def kind(key,path):
        if key in path: raise ValueError('循环别名 '+key)
        types=set()
        for value in result[key]['values'].values():
            if isinstance(value,dict):
                types.add(kind(value['ref'],path+[key]) if 'ref' in value else 'COLOR')
            else: types.add('FLOAT' if isinstance(value,float) else 'STRING')
        if len(types)!=1: raise ValueError('类型不一致 '+key)
        return types.pop()
    for k in result: result[k]['type']=kind(k,[])
    return result


if __name__=='__main__':
    print(json.dumps(library(),ensure_ascii=False,indent=2))
