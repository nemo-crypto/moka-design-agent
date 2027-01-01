"""Moka 动效预览、逐帧导出和离线交付。"""
import argparse,base64,io,json,os,socket,subprocess,sys,tempfile,threading,webbrowser,zipfile
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit,parse_qs
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
STUDIO=ROOT/'motion-studio'
sys.path.insert(0,str(ROOT/'artifacts/motion-deps'))
LIMIT=threading.Lock()
VENDOR={'lottie.js':'lottie-web/build/player/lottie_light.min.js','rive.js':'@rive-app/canvas/rive.js','rive.wasm':'@rive-app/canvas/rive.wasm'}
TYPES={'woff2':'font/woff2','ttf':'font/ttf','json':'application/json','md':'text/plain; charset=utf-8','html':'text/html','zip':'application/zip','mp4':'video/mp4','gif':'image/gif','webm':'video/webm','css':'text/css','js':'text/javascript','wasm':'application/wasm','png':'image/png'}


def source(name):
    return (STUDIO/name).read_text()


def literal(data):
    return json.dumps(data,ensure_ascii=False).replace('<','\\u003c')


def bundle(spec, *, studies=False):
    html=source('index.html').replace('<link rel="stylesheet" href="studio.css">','<style>'+source('studio.css')+'</style>')
    html=html.replace('<script defer src="../design-system/select.js"></script>','<script>'+(ROOT/'design-system/select.js').read_text()+'</script>')
    for name in ('settings','render','tools','growth-sources','live-examples','playground','web3','studies','resources','performance','studio'):
        html=html.replace(f'<script src="{name}.js"></script>', '<script>'+source(name+'.js')+'</script>')
    pages={}
    for name in ('growth','interactions'):
        page=source(name+'.html').replace('<script defer src="../design-system/select.js"></script>','')
        for asset in ('interactions','growth'):
            page=page.replace(f'<link rel="stylesheet" href="{asset}.css">','<style>'+source(asset+'.css')+'</style>')
        for asset in ('feedback','growth-sources',name,'section'):
            page=page.replace(f'<script src="{asset}.js"></script>','<script>'+source(asset+'.js')+'</script>')
        pages[name]=page
    if studies:
        html=html.replace('<html lang="zh-CN">','<html lang="zh-CN" data-shelf="bits">',1)
        return html.replace('<body>','<body><script>window.MokaPages='+literal(pages)+'</script>',1)
    return html.replace('<body>','<body><script>window.MokaPages='+literal(pages)+'</script><script>window.EMBED='+literal(dict(spec,view='compare' if spec.get('plans') else 'preview',figma=''))+'</script>',1)


def command(fmt):
    import imageio_ffmpeg
    args={'mp4':['-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart'],
          'webm':['-c:v','libvpx-vp9','-cpu-used','5','-crf','28','-b:v','0'],
          'gif':['-vf','fps=15,scale=600:-2:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse','-loop','0']}
    return [imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-framerate','30','-i','%04d.png','-an',*args[fmt],'preview.'+fmt]


def export(spec,fmt,folder):
    if not isinstance(spec,dict) or not spec.get('scene'):
        raise ValueError('缺少动画场景')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome')
        page=browser.new_page(reduced_motion='no-preference')
        page.goto((STUDIO/'index.html').as_uri())
        plans=spec.get('plans')
        spec=page.evaluate('a=>{stop();return valid(a)}',spec)
        spec['figma']=''
        if fmt=='html':
            if plans:
                if not isinstance(plans,list) or len(plans)!=3:raise ValueError('需要三个方案')
                spec['plans']=page.evaluate("items=>items.map(x=>({...valid(x),figma:''}))",plans)
                if any(p['scene']!=spec['scene'] or p['variant']!=i for i,p in enumerate(spec['plans'])):raise ValueError('方案不一致')
            return bundle(spec).encode()
        page.evaluate('async a=>{if(a.art) await artwork(a.art).decode()}',spec)
        duration=spec['duration']+spec['delay']
        count=max(2,round(duration*.03))
        matte = '#101117' if spec['theme']=='dark' else '#f7f8fc'
        transparent = spec['transparent'] or 0 in spec['hidden']
        video_dir = folder/'video' if transparent else folder
        video_dir.mkdir(exist_ok=True)

        def render_at(ms):
            data=page.evaluate("""([a,time])=>{
                const c=document.querySelector('canvas');draw(c,a,time);
                return c.toDataURL().split(',')[1]
            }""",[spec,ms])
            return base64.b64decode(data)

        def flattened(data):
            with Image.open(io.BytesIO(data)) as source:
                rgba=source.convert('RGBA')
                base=Image.new('RGB',rgba.size,matte)
                base.paste(rgba,mask=rgba.getchannel('A'))
                return base

        for i in range(count):
            data=render_at(duration*i/(count-1))
            name=f'{i:04}.png'
            if not transparent or fmt=='zip':
                (folder/name).write_bytes(data)
            if transparent:
                flattened(data).save(video_dir/name,compress_level=1)
        if fmt=='zip':
            # 短动画的视频帧数可能小于五，分镜按原始时间单独绘制。
            sheet=Image.new('RGB',(1600,360),'#181921')
            frames=[]
            for index in range(5):
                data=render_at(duration*index/4)
                frames.append(base64.b64encode(data).decode())
                im=flattened(data)
                im.thumbnail((312,350))
                sheet.paste(im,(index*320+(320-im.width)//2,(360-im.height)//2))
        browser.close()
    for kind in (['mp4','webm','gif'] if fmt=='zip' else [fmt]):
        subprocess.run(command(kind),cwd=video_dir,check=True,timeout=120)
        if transparent:
            (video_dir/('preview.'+kind)).replace(folder/('preview.'+kind))
    if fmt!='zip':
        return (folder/('preview.'+fmt)).read_bytes()
    sheet.save(folder/'storyboard.png')
    (folder/'preview.html').write_text(bundle(spec))
    (folder/'animation.json').write_text(json.dumps(spec,ensure_ascii=False,indent=2))
    (folder/'motion.css').write_text('canvas.moka-motion{display:block;max-width:100%;height:auto}\n')
    (folder/'render.js').write_text(source('settings.js')+'\n'+source('render.js')+'\nexport {draw,prepareArtwork};')
    (folder/'motion.ts').write_text("""import {draw,prepareArtwork} from './render.js'
export function play(canvas:HTMLCanvasElement,config:object) {
 const s={..."""+literal(spec)+""",...config}
 const total=s.duration+s.delay
 let id=0,start=0,cancelled=false
 function frame(now:number){
  const t=s.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches?total:Math.min(total,now-start)
  draw(canvas,s,t)
  if(t<total)id=requestAnimationFrame(frame)
 }
 function begin(){
  if(cancelled)return
  start=performance.now()
  frame(start)
 }
 if(s.art)prepareArtwork(s).then(begin).catch(()=>{if(!cancelled)canvas.dispatchEvent(new Event('error'))})
 else begin()
 return ()=>{cancelled=true;cancelAnimationFrame(id)}
}
""")
    (folder/'adapters.js').write_text(source('adapters.js'))
    tracks='\n'.join(f"| {k} | {round(spec['delay']+a*spec['duration'])} | {round(spec['delay']+b*spec['duration'])} |" for k,a,b in spec['tracks'])
    (folder/'handoff.md').write_text(f"""# {spec['title']}

{spec['scene']} · {spec['theme']} · {spec['device']} · {duration} ms · {spec['curve'] or spec['ease']} · {spec['color']}

| 图层 | 开始 ms | 结束 ms |
|---|---|---|
{tracks}

引入 motion.css，使用 class 为 moka-motion 的 canvas。导入 motion.ts 的 play(canvas, {{}})，卸载和重新播放前调用返回的取消函数。依赖同目录 render.js，TypeScript 项目开启 allowJs。动画只用于展示，成功反馈由业务确认触发。系统减少动态效果时展示终态。
""")
    (folder/'motion-tokens.json').write_text(json.dumps({k:spec[k] for k in ('curve','ease','duration','delay','color','tracks','keys')},ensure_ascii=False,indent=2))
    (folder/'README.md').write_text('从 preview.html 预览，见 handoff.md。animation.json 可重新导入。视频为扁平画面，透明交付使用 PNG。figma-storyboard.js 生成五帧图像和独立标注，非可编辑原型。')
    (folder/'figma-link.md').write_text('公开交付包不包含内部 Figma 地址。')
    (folder/'review.md').write_text(f'# 导出记录\n\n采样 {count} 帧，30 fps，静音。分镜独立绘制五个等间隔时间点。视频合成底色 {matte}，PNG 帧保留图层透明度。\n\n待人工复核：业务状态、跨端表现、减弱动效、真实设备帧率和焦点恢复。\n')
    (folder/'figma-storyboard.js').write_text("""// 在指定 Figma 文件的插件上下文执行，会添加一组五帧分镜。
const frames="""+literal(frames)+""";
const title="""+literal(spec['title'])+""";
await figma.loadFontAsync({family:'Inter',style:'Regular'});
const section=figma.createSection();
section.name='Motion · """+spec['scene']+"""';
const [w,h]="""+literal(spec['device'])+""";
section.resizeWithoutConstraints(5*(w+40)+40,h+160);
frames.forEach((encoded,i)=>{
 const asset=figma.createImage(figma.base64Decode(encoded));
 const node=figma.createFrame();
 section.appendChild(node);
 node.name='Keyframe '+i*25+'%';
 node.x=40+i*(w+40);node.y=40;node.resize(w,h);
 node.fills=[{type:'IMAGE',scaleMode:'FILL',imageHash:asset.hash}];
 const caption=figma.createText();
 section.appendChild(caption);
 caption.x=node.x;caption.y=h+56;caption.fontSize=18;
 caption.characters=title+' · '+i*25+'%';caption.resize(w,60);
});
figma.viewport.scrollAndZoomIntoView([section]);
return {id:section.id};
""")
    result=io.BytesIO()
    with zipfile.ZipFile(result,'w',zipfile.ZIP_DEFLATED) as z:
        for template in (STUDIO/'handoff').iterdir():
            if template.suffix not in ('.swift','.kt','.dart','.vue','.tsx','.md'):continue
            body=template.read_text().replace('__LAST__',str(count-1)).replace('__MS__',str(duration))
            z.writestr(template.name,body)
        for i in range(count):
            with Image.open(folder/f'{i:04d}.png') as frame:
                frame.thumbnail((480,480))
                png=io.BytesIO()
                frame.save(png,format='PNG')
                z.writestr(f'frames/f{i}.png',png.getvalue())
        for p in folder.iterdir():
            if p.is_file() and not p.stem.isdigit():z.write(p,p.name)
    return result.getvalue()


class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def send(self,body,kind,code=200):
        self.send_response(code)
        self.send_header('Content-Type',TYPES.get(kind,'text/plain')+('; charset=utf-8' if kind in ('html','js','txt') else ''))
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        req=urlsplit(self.path)
        if req.path=='/qr' and self.server.mobile and self.client_address[0]=='127.0.0.1':
            import qrcode
            state=parse_qs(req.query).get('state',[''])[0]
            if len(state)>1700:return self.send(b'URL too long','txt',400)
            img=qrcode.make(self.server.mobile+'/motion-preview/#'+state)
            buf=io.BytesIO();img.save(buf,format='PNG')
            return self.send(buf.getvalue(),'png')
        if req.path.startswith('/vendor/') and req.path[8:] in VENDOR:
            target=VENDOR[req.path[8:]]
            for base in [STUDIO,ROOT/'artifacts/motion-browser']:
                asset=base/'node_modules'/target
                if asset.is_file():return self.send(asset.read_bytes(),asset.suffix[1:])
        if req.path in ('/icon-library/', '/font-library/'):
            self.send_response(302)
            suffix='?animated=1' if req.path=='/icon-library/' and parse_qs(req.query).get('animated')==['1'] else ''
            self.send_header('Location', '/design-system/'+req.path.strip('/')+'.html'+suffix)
            self.end_headers()
            return
        if req.path.startswith('/design-system/'):
            base = ROOT/'design-system'
            relative = req.path[len('/design-system/'):]
            asset = (base/relative).resolve()
            allowed = {'icon-library.html','font-library.html','tokens.css','components.css','studio.css',
                       'icon-center.css','assets.css','assets.js','font-projects.js','icons.js','icon-library.js','icon-motion.js','icon-center.js','select.js'}
            if relative in allowed or (asset.is_relative_to(base/'font-packs') or asset.is_relative_to(base/'icon-packs')):
                if asset.is_file() and asset.suffix in ('.html','.css','.js','.txt','.md','.zip','.woff2','.ttf','.json'):
                    return self.send(asset.read_bytes(),asset.suffix[1:])
        head,_,name=req.path.rpartition('/')
        if head in ('','/motion-studio','/motion-library','/motion-compare','/motion-preview'):
            name=name or 'index.html'
            if name in ['index.html','studio.css','settings.js','render.js','tools.js','performance.js','studio.js',
                         'interactions.html','section.js','growth.html','growth-sources.js','live-examples.js','playground.js','web3.js','studies.js','resources.js','growth.js','growth.css','interactions.css','interactions.js','feedback.js']:
                return self.send((STUDIO/name).read_bytes(),name.split('.')[-1])
        self.send_error(404)

    def do_POST(self):
        port=self.server.server_port
        origin=self.headers.get('Origin')
        if self.client_address[0]!='127.0.0.1' or origin not in (f'http://localhost:{port}',f'http://127.0.0.1:{port}'):
            return self.send_error(403)
        kind=self.path.split('/')[-1]
        if kind not in ('html','zip','gif','mp4','webm') or self.path!='/export/'+kind:
            return self.send_error(404)
        try:length=int(self.headers.get('Content-Length','0'))
        except ValueError:return self.send_error(400)
        if not 0<length<600000:return self.send_error(400)
        if not LIMIT.acquire(False):return self.send('正在导出，请稍后重试'.encode(),'txt',409)
        try:
            with tempfile.TemporaryDirectory() as d:
                result=export(json.loads(self.rfile.read(length)),kind,Path(d))
            self.send(result,kind)
        except Exception as exc:
            self.send(('导出失败，请检查参数、Chrome 和编码依赖。'+type(exc).__name__).encode(),'txt',400)
        finally:LIMIT.release()


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--lan',action='store_true')
    parser.add_argument('--open',action='store_true')
    parser.add_argument('--port',type=int,default=5173)
    parser.add_argument('--export',type=Path)
    parser.add_argument('--out',type=Path)
    args=parser.parse_args()
    if args.export:
        if not args.out:parser.error('需要 --out')
        with tempfile.TemporaryDirectory() as d:
            data=export(json.loads(args.export.read_text()),args.out.suffix[1:],Path(d))
            with args.out.open('xb') as f:f.write(data)
        sys.exit()
    server=ThreadingHTTPServer(('0.0.0.0' if args.lan else '127.0.0.1',args.port),Handler)
    server.mobile=None
    if args.lan:
        with socket.socket(socket.AF_INET,socket.SOCK_DGRAM) as sock:
            sock.connect(('192.0.2.1',80))
            server.mobile=f'http://{sock.getsockname()[0]}:{server.server_port}'
    url=f'http://127.0.0.1:{server.server_port}/motion-studio/'
    print(url,flush=True)
    if args.open:webbrowser.open(url)
    server.serve_forever()
