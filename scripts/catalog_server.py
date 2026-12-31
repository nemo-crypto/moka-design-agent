"""仅在回环地址提供组件文档、主题和可选的本地 React 预览。"""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import urlsplit
import argparse, webbrowser

ROOT=Path(__file__).resolve().parents[1]
BUILD=ROOT/'artifacts/react-ui/out'
class Catalog(SimpleHTTPRequestHandler):
    def translate_path(self,path):
        url=urlsplit(path).path
        if url.startswith('/react-ui/'):
            base=BUILD
            file=base/url.removeprefix('/react-ui/')
        elif url.startswith(('/design-system/','/brand/')):
            base=ROOT/url.split('/')[1]
            file=ROOT/url.lstrip('/')
        else:
            return str(ROOT/'.catalog-not-found')
        if file.is_dir():
            file=file/'index.html'
        if (file.resolve().is_relative_to(base) and file.is_file() and
            file.suffix in {'.js','.css','.html','.png','.svg','.woff2','.ico','.json','.zip'} and '.local.' not in file.name):
            return str(file)
        return str(ROOT/'.catalog-not-found')
    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        super().end_headers()

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--port',type=int,default=5196)
    parser.add_argument('--open',action='store_true')
    args=parser.parse_args()
    endpoint=f'http://127.0.0.1:{args.port}/design-system/catalog/'
    if (BUILD/'index.html').is_file():
        endpoint+='?react=1'
    with ThreadingHTTPServer(('127.0.0.1',args.port),Catalog) as server:
        print(endpoint,flush=True)
        if args.open:
            webbrowser.open(endpoint)
        server.serve_forever()
