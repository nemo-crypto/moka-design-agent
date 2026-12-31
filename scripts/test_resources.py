from pathlib import Path
import sys
from tempfile import TemporaryDirectory
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'skills/moka-localization-design/scripts'))
from resources import compare, pseudo, read

source={'login':{'error':'{code} {{name}} %1$s %d %d'}}
assert not list(compare(source,pseudo(source)))
assert len(list(compare(source,{'login':{'error':'{code} {{name}} %1$s %d'}})))==1
assert len(list(compare(source,{'other':'OK'})))==2
with TemporaryDirectory() as d:
    path=Path(d)/'fixture.json'
    for bad in ['{"a":1,"a":2}','{"a":"   "}','{"x":[]}','{}']:
        path.write_text(bad)
        try:
            list(compare(source,read(path)))
        except ValueError:
            continue
        raise AssertionError(bad)
print('PASS translation keys, placeholders, duplicates and pseudo text')
assert list(compare({'x':'%s %d'},{'x':'%d %s'}))
assert not list(compare({'x':'%1$s %2$d'},{'x':'%2$d %1$s'}))
plural={'x':'{count, plural, one {one} other {many}}'}
assert list(compare(plural,{'x':'{count, plural, one {one}}'}))
assert list(compare(plural,{'x':'{n, plural, other {all}}'}))
assert not list(compare(plural,{'x':'{count, plural, other {全部}}'}))
for src,dst in [
    ('{n, plural, other {Hi {name}}}','{n, plural, other {Hi}}'),
    ('{n, plural, other {{key, select, a {{user}} other {ok}}}}','{n, plural, other {{key, select, a {Hi} other {ok}}}}'),
    ('金额 %.2f','Amount'),('金额 %.2f','Amount %.1f'),('hi {{ name }}','hi')]:
    assert list(compare({'a':src},{'a':dst})),src
assert not list(compare({'a':'hi {{ name }}'},{'a':'你好 {{name}}'}))
assert not list(compare({'a':'{n, plural, other {Hi {name}}}'},{'a':'{n, plural, one {Hi {name}} other {Hi {name}}}'}))

for fmt in ('{cost, number, currency}', '{when, date, short}', '{t, time}'):
    assert list(compare({'x':fmt},{'x':'translated'}))
    assert not list(compare({'x':fmt},{'x':'value '+fmt}))
assert list(compare({'x':'{n, plural, other {{t, time}}}'},{'x':'{n, plural, other {OK}}'}))
