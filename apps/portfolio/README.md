# Moka Portfolio

个人作品站独立于仓库根目录的设计资源与 GitHub Pages。首页默认中文，英文入口为 `/en`。

## 本地运行

使用 Node.js 24，在仓库根目录执行以下命令。

```sh
cd apps/portfolio
npm ci
npm run dev -- --port 3186
```

打开 http://localhost:3186 。发布前运行 `npm run typecheck` 和 `npm run build`。用已安装 Playwright 的仓库 Python 环境执行 `python3 smoke.py http://localhost:3186`，需要 Chrome。

## 内容与素材

在 `app/data.ts` 维护双语文案、公开 GitHub 联系地址与项目原型链接。案例配图使用 `public/<slug>.png`，新增作品时同步补充封面样式和冒烟测试。星球使用 `node render.mjs` 离线生成，运行时支持横向拖动、方向键和 Home 复位。

## Vercel

导入 `nemo-crypto/moka-design-agent`，Root Directory 选 `apps/portfolio`，框架选 Next.js，生产分支选 main，保留默认安装及构建命令。无需环境变量。部署后可将站点根地址传给 smoke.py 复测。
