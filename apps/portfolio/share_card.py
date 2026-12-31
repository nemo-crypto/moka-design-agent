"""从本地首页排版并截取品牌分享卡。使用前先启动 npm run dev。"""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    browser = w.chromium.launch(channel="chrome")
    page = browser.new_page(viewport={"width":1200,"height":630},
                            reduced_motion="reduce",color_scheme="dark")
    page.goto((sys.argv[1] if len(sys.argv)>1 else "http://localhost:3000")+"/zh")
    page.wait_for_selector(".art svg")
    page.add_style_tag(content="""
    body {width:100%;overflow:hidden}
    header, footer, main>section:not(.intro), .intro>:not(.art), nextjs-portal {display:none!important}
    .intro {height:630px;min-height:0;padding:0;display:grid;place-items:center;grid-template-columns:100%}
    .art {width:88%;margin:0;transform:translateY(-10px)}
    .planet:before {transform:rotate(-2deg)}
    """)
    page.evaluate("""async()=>{const img=new Image();img.src='/planet.webp';await img.decode();
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))) }""")
    page.screenshot(path=Path(__file__).parent/'public/share/moka-orbit.jpg',quality=96)
    browser.close()
