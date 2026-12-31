"""用合成记录验证流程、页面引用及研究时效。"""
from datetime import date
from pathlib import Path
import json
from discovery import check,unique_fields

sample=Path(__file__).resolve().parents[1]/'templates/discovery.json'
today=date(2026,12,15)


def verify(group,index,changes,expected,field='errors'):
    data=json.loads(sample.read_text())
    data[group][index].update(changes)
    result=check(data,today)
    assert any(expected in msg for msg in result[field]),result


try:
    json.loads('{"nodes":[{"next":["a"],"next":["b"]}]}',object_pairs_hook=unique_fields)
except ValueError as error:
    assert 'next' in str(error)
else:
    raise AssertionError('不应允许重复字段覆盖流程')

data=json.loads(sample.read_text())
assert not any(check(data,today).values())
assert check(data,date(2027,1,1))['pending']
assert check({'version':'v1'},today)['errors']
verify('pages',0,{'parent':'edit'},'parent 循环')
verify('pages',1,{'route':'/'},'路由')
verify('pages',1,{'denied':'edit'},'denied 循环')
verify('pages',1,{'back':'gone'},'back 引用')
verify('requirements',0,{'countRule':' '},'countRule')
verify('requirements',0,{'scenario':'gone'},'验收节点')
verify('nodes',0,{'next':['save','save']},'后继节点重复')
verify('nodes',0,{'next':['cancel']},'从入口不可达')
verify('nodes',1,{'next':['offline']},'从入口不可达')
verify('nodes',2,{'next':['offline']},'无法到达任何出口')
verify('nodes',3,{'next':['lookup','offline']},'未查询原结果')
verify('nodes',4,{'next':['gone']},'未知节点')
verify('research',0,{'evidence':''},'缺证据','pending')
verify('research',0,{'version':'old'},'版本不符','pending')
verify('competitors',0,{'access':'blocked'},'unknown')
verify('competitors',0,{'access':'blocked','result':'unknown'},'不可访问','pending')
print('PASS discovery references, reachability, retries, research and competitor access')
