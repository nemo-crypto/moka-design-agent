"""在 apps/portfolio 下运行 python3 package_city.py 生成独立示例。"""
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parent
demo = root / 'app/[lang]/vibe-coding'
versions = json.loads((root / 'package-lock.json').read_text())['packages']
package = {
    'name': 'harbor-city', 'private': True,
    'scripts': {'dev': 'next dev', 'build': 'next build', 'start': 'next start'},
}
for group, names in (
    ('dependencies', ['next', 'react', 'react-dom', 'three', 'lucide-react']),
    ('devDependencies', ['typescript', '@types/node', '@types/react', '@types/react-dom', '@types/three']),
):
    package[group] = {name: versions['node_modules/' + name]['version'] for name in names}

styles = (demo / 'vibe.css').read_text()
files = {
    'package.json': json.dumps(package, indent=2) + '\n',
    'tsconfig.json': (root / 'tsconfig.json').read_bytes(),
    'app/layout.tsx': """import "./city.css";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
""",
    'app/page.tsx': """import { Kinetic } from "./kinetic";

export default function Page() {
  return <main><Kinetic en={false} /></main>;
}
""",
    'app/city.css': """* { box-sizing: border-box }
body { background: #0b0b10; margin: 0; padding: 4vw; font: 600 16px system-ui }
button { display: inline-flex; align-items: center; cursor: pointer; background: transparent; border: 0; font: inherit }
p, h2 { margin: 0 }
""" + styles[styles.index('.kinetic {'):],
    'public/vibe/city.webp': (root / 'public/vibe/city.webp').read_bytes(),
    'README.md': """# 港湾城 · Harbor City

使用 Node.js 22 LTS 和 npm，在解压后的 harbor-city 目录运行：

```sh
npm install
npm run dev
```

打开 http://localhost:3000 。首次安装依赖需要联网。生产预览用 npm run build 和 npm start。
在支持 WebGL 2 的浏览器里拖动旋转、滚轮缩放，点公园或河岸查看近景。
系统启用减少动态效果时，点击播放启动动画。无 WebGL 时显示静态图。

- app/city.ts 城市、河岸、桥梁、车流与摩天轮
- app/street-life.ts 行人和喷泉
- app/sculpture.ts 渲染、光照和镜头
- app/kinetic.tsx 控件和按需加载
- app/page.tsx 把 en={false} 改成 en={true} 可切换英文控件
""",
}
for name in ('kinetic.tsx', 'city.ts', 'sculpture.ts', 'street-life.ts'):
    files['app/' + name] = (demo / name).read_bytes()

with ZipFile(root / 'public/vibe/harbor-city.zip', 'w') as archive:
    for path, data in files.items():
        archive.writestr(ZipInfo('harbor-city/' + path), data, compress_type=ZIP_DEFLATED)
