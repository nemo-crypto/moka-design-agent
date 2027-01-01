"""只解析样式，不加载 url 或外部导入。"""
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

from token_audit import audit

with TemporaryDirectory() as folder:
    path = Path(folder) / 'test.css'
    tokens = path.with_name('theme.css')
    tokens.write_text(':root { --ink: #111; --gap: 8px; }')
    path.write_text('''/* color: #000; */
.box {
  color: var(--ink);
  content: "#abcdef 3px";
  background-image: url("https://example.invalid/a.png");
  margin: calc(var(--gap) + 2px) 0;
  border: 1px solid var(--line, #222);
  transition: opacity 150ms ease;
  font-size: 1rem;
  min-height: var(--hit);
  &:focus { color: rgb(var(--red) 0 0); }
}
@media (width > 700px) { .card { background: linear-gradient(#abc, red); } }
''')
    issues = audit([path], [tokens], ['--hit'])
    assert [(r['line'], r['rule']) for r in issues] == [
        (6, 'spacing'), (8, 'duration'), (9, 'type'), (11, 'color'),
        (11, 'missing'), (13, 'color'), (13, 'color')], issues
    assert issues[4]['value'] == '--red'
    cmd = [sys.executable, '-B', str(Path(__file__).with_name('token_audit.py')),
           str(path), '--tokens', str(tokens), '--runtime=--hit', '--json', '--strict']
    run = subprocess.run(cmd, capture_output=True, text=True)
    assert run.returncode == 1 and json.loads(run.stdout) == issues
    path.write_text(':root { --a:var(--b); --b:var(--a); --c:var(--c, red); }')
    assert [r['rule'] for r in audit([path])] == ['cycle', 'cycle']
    path.write_text(':root{--a:var(--b);--b:red} .dark{--a:blue;--b:var(--a)}')
    assert audit([path]) == []
    path.write_text('.x{color:var(--ink,var(--missing));padding:var(--none,calc(var(--x) * 2))}')
    assert [r['value'] for r in audit([path], [tokens])] == ['--x']
    path.write_text('.x{--a:var(--ink,var(--a))}')
    assert [r['rule'] for r in audit([path], [tokens])] == ['cycle']
    path.write_text('.x{color:var(nope);background:var(--test, transparent)}')
    assert [r['rule'] for r in audit([path])] == ['syntax']
    path.write_text('.x { color:var(--ink); padding:0; border-color:currentColor }')
    assert subprocess.run(cmd, capture_output=True).returncode == 0
    policy = dict(required=['--ink', '--surface'], themes=['.night'], deprecated={'--old': '--ink'})
    path.write_text(':root{--ink:var(--surface);--surface:white;--BadName:red}'
                    '.night{--surface:var(--ink)} .text{color:var(--old,blue)}')
    assert not audit([path])
    assert [r['rule'] for r in audit([path], policy=policy)] == ['naming','cycle','deprecated']
    path.write_text(':root{--ink:black;--surface:white}.night{--ink:var(--light-only)}.day{--light-only:red}')
    findings = audit([path], policy=policy)
    assert len(findings) == 1 and findings[0]['rule'] == 'theme'
    path.write_text(':root{--ink:black;--surface:white}.night{--ink:white}')
    assert not audit([path], policy=policy)
    path.write_text(':root{--ink:var(--surface)}:root{--surface:var(--ink)}.night{--ink:white}')
    assert [r['rule'] for r in audit([path], policy=policy)] == ['cycle']
    path.write_text(':root{--ink:var(--surface);--surface:white!important}.night{--surface:var(--ink)}')
    assert not audit([path], policy=policy)
    policy_path = path.with_name('rules.json')
    policy_path.write_text(json.dumps(dict(policy, required=['--missing'])))
    run = subprocess.run(cmd+['--policy',str(policy_path)], capture_output=True, text=True)
    assert run.returncode == 1 and len(json.loads(run.stdout)) == 2
    policy_path.write_text('{"required":[]}')
    assert subprocess.run(cmd+['--policy',str(policy_path)], capture_output=True).returncode == 2
print('PASS CSS tokens, runtime variables, cycles, literals, selectors, CLI and fallback values')
