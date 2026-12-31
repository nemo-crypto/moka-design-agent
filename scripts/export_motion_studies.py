"""导出可双击打开的交互研究合集。"""
from motion import ROOT, bundle

if __name__ == '__main__':
    target = ROOT/'artifacts/motion-review/studies.html'
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(bundle({}, studies=True))
    print(target.as_uri())
