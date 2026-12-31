"""在全新 Chrome 上检查授权页面。结果只含定位信息和合成测量。"""
import argparse,json
from statistics import median
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]


MONITOR = '''()=>{
 const perf=window.mokaPerf={};
 for(const type of ['largest-contentful-paint','layout-shift','longtask']){
  if(!PerformanceObserver.supportedEntryTypes.includes(type))continue;
  perf[type]=type==='largest-contentful-paint'?null:0;
  new PerformanceObserver(list=>{
   for(const item of list.getEntries()){
    if(type==='layout-shift'){if(!item.hadRecentInput)perf[type]+=item.value}
    else if(type==='longtask')perf[type]++;
    else perf[type]=item.startTime;
   }
  }).observe({type,buffered:true});
 }
}'''


def summarize_samples(samples):
    result={}
    for visit in ('fresh','repeat'):
        subset=[s for s in samples if s['visit']==visit]
        if not subset:continue
        stats={}
        for metric in sorted({key for s in subset for key in s['metrics']}):
            values=[s['metrics'].get(metric) for s in subset]
            valid=[v for v in values if v is not None]
            stats[metric]=dict(count=len(valid),missing=len(values)-len(valid),
                               median=median(valid) if valid else None,
                               spread=max(valid)-min(valid) if valid else None)
        result[visit]=stats
    return result


def stability(page):
    # 只测可观察的 DOM 静默窗口，独立于 LCP 候选。
    return page.evaluate('''()=>new Promise(resolve=>{
      const start=performance.now();
      let last=start;
      const obs=new MutationObserver(()=>last=performance.now());
      obs.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true});
      const timer=setInterval(()=>{
        const now=performance.now();
        const quiet=now-last>=400&&now-start>=800&&document.fonts.status==='loaded'
          && ![...document.images].some(i=>i.loading!=='lazy'&&!i.complete);
        if(!quiet&&now-start<5000)return;
        clearInterval(timer);obs.disconnect();
        resolve({domQuietAtMs:quiet?Math.round(now):null,quietTimeout:!quiet});
      },100);
    })''')


def inspect(page):
    page.evaluate('Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,2000))])')
    layout=page.evaluate("""()=>{
      const result={localScroll:[],shadowRoots:0,clipping:[],vertical:[],metrics:window.mokaPerf||{},images:[],untitled:[],resources:{},fonts:[],overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth)};
      const nodes=[...document.querySelectorAll('body *')];
      for(const el of nodes){
        if(!el.shadowRoot)continue;
        result.shadowRoots++;
        for(const child of el.shadowRoot.querySelectorAll('*'))nodes.push(child);
      }
      for(const [i,e] of nodes.entries()){
        if(!e.getClientRects().length)continue;
        const s=getComputedStyle(e),name=e.localName+' @ '+i;
        if(s.visibility==='hidden'||s.visibility==='collapse')continue;
        if(e.clientWidth>0&&e.scrollWidth>e.clientWidth+1&&['scroll','auto'].includes(s.overflowX))
          result.localScroll.push({name,extra:e.scrollWidth-e.clientWidth});
        if(e.clientWidth>0&&e.scrollWidth>e.clientWidth+1&&['hidden','clip'].includes(s.overflowX))result.clipping.push(name);
        if(e.clientHeight>0&&e.scrollHeight>e.clientHeight+1&&['hidden','clip'].includes(s.overflowY))result.vertical.push(name);
        if(e.tagName==='IMG'&&(!e.complete||!e.naturalWidth))result.images.push(name);
        if(['BUTTON','A'].includes(e.tagName)&&!e.innerText.trim()&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby'))result.untitled.push(name);
        if(e.childElementCount===0&&e.textContent.trim()&&!result.fonts.includes(s.fontFamily))result.fonts.push(s.fontFamily);
      }
      for(const entry of performance.getEntriesByType('resource')){
        const type=entry.initiatorType;
        const info=result.resources[type]??={count:0,unknownOrCached:0,bytes:0,maxMs:0};
        info.count++;if(!entry.transferSize)info.unknownOrCached++;info.bytes+=entry.transferSize;info.maxMs=Math.max(info.maxMs,Math.round(entry.duration));
      }
      result.paint=performance.getEntriesByType('paint').map(e=>[e.name,Math.round(e.startTime)]);
      return result;
    }""")
    page.add_script_tag(path=ROOT/'node_modules/axe-core/axe.min.js')
    layout['accessibility']=page.evaluate("""async()=>{
      const data=await axe.run(document,{resultTypes:['violations','incomplete']});
      const items=rows=>rows.map(r=>({id:r.id,severity:r.impact,targets:r.nodes.map(n=>n.target)}));
      return {violations:items(data.violations),manual:items(data.incomplete)};
    }""")
    return layout


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('url')
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--width',type=int,default=390)
    parser.add_argument('--theme',choices=['light','dark'],default='light')
    parser.add_argument('--runs',type=int,choices=range(1,11),default=1)
    args=parser.parse_args()
    u=urlsplit(args.url)
    if not u.hostname or u.username or u.password or u.scheme not in ('http','https'):
        parser.error('需要无凭据的 HTTP(S) URL')
    with sync_playwright() as w:
        b=w.chromium.launch(channel='chrome')
        page=b.new_page(viewport=dict(width=args.width,height=900),color_scheme=args.theme)
        page.add_init_script('('+MONITOR+')()')
        samples=[]
        for index in range(args.runs):
            response=page.goto(args.url)
            if not response or not response.ok or page.url!=args.url:
                raise SystemExit('响应错误或地址变化，请确认最终 URL')
            observation=stability(page)
            sample=inspect(page)
            sample['metrics']['domQuietAtMs']=observation['domQuietAtMs']
            sample['quietTimeout']=observation['quietTimeout']
            if not index: report=sample
            samples.append(dict(quietTimeout=sample['quietTimeout'],visit='repeat' if index else 'fresh',metrics=sample['metrics'],
                                resources=sample['resources'],paint=sample['paint']))
        report['environment']=page.evaluate('''()=>({language:navigator.language,dpr:devicePixelRatio,
            viewport:[innerWidth,innerHeight],theme:matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'})''')
        report.update(samples=samples,summary=summarize_samples(samples),browser=b.version,theme=args.theme,width=args.width)
        args.out.parent.mkdir(parents=True,exist_ok=True)
        with args.out.open('x') as out:json.dump(report,out,indent=2,ensure_ascii=False)
        b.close()
