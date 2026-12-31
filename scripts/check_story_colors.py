"""显式联网检查 Storybook Colors 的声明和本地依赖解析。"""
import os, re
from pathlib import Path
from playwright.sync_api import sync_playwright

origin=os.environ.get('MOKA_STORYBOOK_URL','').rstrip('/')
if not re.fullmatch(r'https://[a-zA-Z0-9.-]+',origin):
    raise SystemExit('请先设置 MOKA_STORYBOOK_URL 为可信的 HTTPS 站点根地址')
URL=origin+'/iframe.html?id=ui-themevariables--colors&viewMode=story'
ROOT=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    browser=w.chromium.launch(channel='chrome')
    page=browser.new_page()
    page.goto(URL,wait_until='domcontentloaded')
    page.locator('#storybook-root article').first.wait_for()
    remote={}
    for text in page.locator('#storybook-root article').all_inner_texts():
        lines=text.splitlines()
        key=lines[0]
        assert key.startswith('--') and key not in remote,key
        remote[key]=[lines[lines.index(label)+1].strip() for label in ('Light','Dark')]
    total=re.search(r'(\d+)\s*个变量',page.locator('#storybook-root').inner_text())
    assert total and len(remote)==int(total[1]),'原站数据未完整加载'
    page.goto((ROOT/'design-system/library/index.html').as_uri())
    local=page.evaluate("""Object.fromEntries(Object.entries(library).filter(([,v])=>v.group==='colors')
      .map(([k,{rules:r}])=>[k,[r[':root'],r["[data-theme='dark']"]??r[':root']]]))""")
    errors=[(k,remote.get(k),local.get(k)) for k in sorted(remote.keys()|local.keys()) if remote.get(k)!=local.get(k)]
    if errors:
        raise SystemExit(f'原站与本地声明差异 {len(errors)} 条，按名称、原站、本地列出\n'+str(errors))
    values=[]
    for i,mode in enumerate(['light','dark']):
        # 仅使用原站声明重建参考颜色作用域，隔离其他主题库的同名变量。
        result=page.evaluate("""([remote,i,mode])=>{
          document.documentElement.dataset.theme=mode;
          const frame=document.createElement('iframe');document.body.append(frame);
          const el=frame.contentDocument.documentElement;
          for(const [k,v] of Object.entries(remote))el.style.setProperty(k,v[i]);
          const ref=frame.contentWindow.getComputedStyle(el),actual=getComputedStyle(document.documentElement);
          const pairs=Object.keys(remote).map(k=>[k,ref.getPropertyValue(k).trim(),actual.getPropertyValue(k).trim()]);
          frame.remove();return pairs;
        }""",[remote,i,mode])
        invalid=[r for r in result if not r[1] or r[1]!=r[2]]
        assert not invalid,(mode,invalid)
        values.append(dict((k,v) for k,_,v in result))
    print(f'PASS {len(remote)} names, {len(remote)*2} declarations and computed values, {sum(v!=values[1][k] for k,v in values[0].items())} change with theme')
    browser.close()
