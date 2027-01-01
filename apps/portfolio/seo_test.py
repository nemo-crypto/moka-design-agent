"""验证生产构建的 SSR 元数据。参数为访问地址和预期生产域名。"""
import json
import sys
from xml.etree import ElementTree as ET
from playwright.sync_api import sync_playwright

server = sys.argv[1].rstrip("/")
origin = sys.argv[2].rstrip("/") if len(sys.argv)>2 else server
with sync_playwright() as w:
    browser = w.chromium.launch(channel="chrome")
    page = browser.new_page(java_script_enabled=False)
    assert "Sitemap: "+origin+"/sitemap.xml" in page.request.get(server+"/robots.txt").text()
    xml = ET.fromstring(page.request.get(server+"/sitemap.xml").body())
    urls = [n.text for n in xml.findall(".//{*}loc")]
    assert len(set(urls)) == len(urls) == 18
    titles, images = set(), set()
    for url in urls:
        assert url.startswith(origin+"/")
        path = url[len(origin):]
        assert page.goto(server+path).status == 200
        titles.add(page.title())
        assert page.locator("h1").inner_text().strip()
        assert page.locator('link[rel=canonical]').get_attribute('href') == url
        assert page.locator('meta[property="og:url"]').get_attribute('content') == url
        assert page.locator('meta[name=robots]').get_attribute('content').startswith('index, follow')
        for code,lang in [('en','en'),('zh-CN','zh'),('x-default','zh')]:
            link=page.locator(f'link[hreflang="{code}"]').get_attribute('href')
            assert link == origin+'/'+lang+path[3:] and link in urls
        schema=json.loads(page.locator('script[type="application/ld+json"]').text_content())
        assert schema['@graph'][-1]['url']==url
        img=page.locator('meta[property="og:image"]').get_attribute('content')
        assert img.startswith(origin+'/share/') and img==page.locator('meta[name="twitter:image"]').get_attribute('content')
        assert schema['@graph'][-1]['primaryImageOfPage']['url']==img
        assert page.locator('meta[name="twitter:card"]').get_attribute('content')=='summary_large_image'
        assert 'max-image-preview:large' in page.locator('meta[name=robots]').get_attribute('content')
        for key,value in [('width','1200'),('height','630'),('type','image/jpeg')]:
            assert page.locator(f'meta[property="og:image:{key}"]').get_attribute('content')==value
        images.add(img)
    assert len(titles)==18 and images=={origin+'/share/moka-orbit.jpg'}
    for img in images:
        assert page.request.get(server+img[len(origin):]).headers['content-type'].startswith('image/jpeg')
        assert page.evaluate('''async src=>{const i=new Image();i.src=src;await i.decode();return [i.naturalWidth,i.naturalHeight]}''',server+img[len(origin):])==[1200,630]
    assert page.goto(server+'/zh/work/missing').status == 404
    print("PASS 18 SEO pages, alternates, structured data, robots, sitemap, shared Moka cover, 404")
