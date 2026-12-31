"""Validate this checkout with the standard Python library."""
from pathlib import Path
import subprocess, sys, re
from build_skill_guide import check as check_skill_guide

check_skill_guide()
root=Path(__file__).resolve().parents[1]
skills=list((root/'skills').glob('*/SKILL.md'))
assert len(skills)>=35
readme=(root/'README.md').read_text()
assert f'{len(skills)} 个 Skill' in readme
indexed=set(re.findall(r'\]\(skills/([\w-]+)/SKILL.md\)',readme))
expected={s.parent.name for s in skills}
assert indexed==expected, expected ^ indexed
assert (root/"skills/moka-localization-design/SKILL.md") in skills
for f in skills:
    name=f.parent.name
    assert (root/'.agents/skills'/name).resolve()==f.parent, name
    assert f.read_text().startswith('---\nname: '+name+'\ndescription: '), name
    assert '$'+name+' ' in (f.parent/'agents/openai.yaml').read_text(),name
    if name!='moka-design':
        assert '../'+name+'/SKILL.md' in (root/'skills/moka-design/SKILL.md').read_text(),name
docs=list(root.glob('*.md'))
for directory in ('design-system','examples','skills','workflows','templates','scripts'):
    docs.extend((root/directory).rglob('*.md'))
for f in docs:
    for path in re.findall(r'\]\(([^)]+)\)',f.read_text()):
        if '://' not in path and not path.startswith('#'):
            assert (f.parent/path.split('#')[0].split('?')[0]).exists(),(f,path)
script=root/'skills/moka-color-system/scripts/contrast.py'
for a,b,code in [('000000','ffffff',0),('eeeeee','ffffff',1),('xyz','ffffff',2)]:
    result=subprocess.run([sys.executable,str(script),a,b],capture_output=True)
    assert result.returncode==code,(a,b)
css=(root/'design-system/tokens.css').read_text()
base=re.search(r':root\s*\{([^}]*)\}',css).group(1)
styles=['']+re.findall(r':root\[data-style="[^"]+"\]\s*\{([^}]*)\}',css)
assert len(styles)==4 and set(re.findall(r':root\[data-style="([^"]+)"\]',css))=={'violet','ink','wave'}
pairs=[('ink','surface'),('accent','surface'),('accent','canvas'),('muted','surface'),('muted','canvas'),('on-accent','accent'),
       ('error','surface'),('success','surface'),('warning','surface'),('print','poster')]
for style in styles:
    tokens=dict(re.findall(r'--([\w-]+):\s*([^;]+);',base+style))
    for mode in (0,-1):
        colors={k:re.findall(r'#[a-fA-F0-9]{6}',v)[mode] for k,v in tokens.items() if '#' in v}
        for a,b in pairs:
            subprocess.run([sys.executable,str(script),colors[a],colors[b]],check=True,capture_output=True)
print(f'PASS: {len(skills)} skills, local links, color tests and {len(styles)*2*len(pairs)} theme pairs')
