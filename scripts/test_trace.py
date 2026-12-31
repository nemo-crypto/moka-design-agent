from pathlib import Path
import csv,hashlib,tempfile
from trace import cases,create,validate,select_cases
with tempfile.TemporaryDirectory() as tmp:
    path=Path(tmp)/'matrix.csv'
    create(path,'v1')
    total=len(list(cases()))
    assert total>0 and len({key for key,_,_ in cases()})==total
    assert len(list(validate(path,'v1')))==total
    with path.open(encoding='utf-8-sig') as f:
        rows=list(csv.DictReader(f))
    for row in rows:
        row.update(负责人='审核人',结果='不适用',说明='本例只测单模块')
    evidence=path.with_name('note.md')
    evidence.write_text('合成记录')
    rows[0].update(结果='通过',需求='A',流程节点='B',设计节点='C',实现位置='D',环境='E',
                   证据=evidence.name,SHA256=hashlib.sha256(evidence.read_bytes()).hexdigest())
    def save():
        with path.open('w',encoding='utf-8-sig',newline='') as f:
            writer=csv.DictWriter(f,fieldnames=list(rows[0]))
            writer.writeheader()
            writer.writerows(rows)
    save()
    assert not list(validate(path,'v1'))
    assert len(list(validate(path,'v2')))==total
    rows[0]['结果']='不适用'
    save()
    assert '全部豁免' in next(validate(path,'v1'))[2]
    original=path.read_text(encoding='utf-8-sig')
    for bad in (original.replace('版本','ID',1),original.replace('v1','v1,extra',1)):
        path.write_text(bad)
        assert next(validate(path,'v1'))
    rows[0]['结果']='通过'
    save()
    evidence.write_text('变更')
    assert len(list(validate(path,'v1')))==1
    rows[-1]=rows[-2]
    save()
    assert len(list(validate(path,'v1')))==3
    scope=select_cases(['moka-motion-feedback','motion-feedback'],['Button'])
    assert len(scope)==9 and scope[0][0]=='skill/motion-feedback'
    assert len(select_cases(components=['Button']))==8
    for bad in ('missing','Button/交互'):
        try:
            select_cases(components=[bad])
        except ValueError:
            pass
        else:
            raise AssertionError(bad)
    path=Path(tmp)/'partial.csv'
    create(path,'v1',scope)
    with path.open(encoding='utf-8-sig') as f:
        rows=list(csv.DictReader(f))
    for row in rows:
        row.update(负责人='审核人',结果='不适用',说明='本例只核对技能')
    save()
    assert any('全部豁免' in err for _,_,err in validate(path,'v1',scope))
    rows[0].update(结果='通过',需求='A',流程节点='B',设计节点='C',实现位置='D',环境='E',
                   证据=evidence.name,SHA256=hashlib.sha256(evidence.read_bytes()).hexdigest())
    save()
    assert not list(validate(path,'v1',scope))
    assert len(list(validate(path,'v1')))==total-len(scope)
    removed=rows.pop()
    save()
    assert list(validate(path,'v1',scope))==[(0,removed['ID'],'漏项')]
print('PASS trace matrix, version, evidence drift, duplicate and missing rows')
