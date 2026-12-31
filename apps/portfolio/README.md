# Moka Portfolio

个人作品站使用 Next.js，首页的四个资源库入口使用无语言前缀的地址，在新标签页打开。旧的带语言前缀地址仍可访问，作品原型沿用当前语言路径。两种路径共用 GitHub Pages 上的中文静态资源。首页默认中文，英文入口为 `/en`。

## 本地运行

使用 Node.js 24，在仓库根目录执行以下命令。

```sh
cd apps/portfolio
npm ci
npm run dev -- --port 3186
```

打开 http://localhost:3186 。发布前运行 `npm run typecheck` 和 `npm run build`。用已安装 Playwright 的仓库 Python 环境执行 `python3 smoke.py http://localhost:3186`，需要 Chrome。

## 内容与素材

在 `app/data.ts` 维护双语文案、公开微信号、邮箱和 GitHub 地址与项目原型链接。案例配图使用 `public/<slug>.png`，新增作品时同步补充封面样式和冒烟测试。星球使用 `node render.mjs` 离线生成，运行时支持横向拖动、方向键和 Home 复位。

## Vercel

`nemo-crypto/moka-design-agent` 已关联 Vercel 项目 `moka-portfolio`，Root Directory 为 `apps/portfolio`。推送到 `main` 自动部署生产站，保留默认安装及构建命令。关闭按目录跳过构建，生产与预览均允许匿名访问，两个环境的 Vercel Toolbar 均设为 Off。

部署后运行 `python3 smoke.py https://moka-design.vercel.app --libraries` 验证四个资源库的最终地址和标题。此检查依赖 GitHub Pages 可用，资源更新需等待仓库的 Pages 工作流发布。

## SEO 验证

生产站自动读取 Vercel 的 VERCEL_PROJECT_PRODUCTION_URL。绑定独立域名时可在生产环境设置 SITE_URL（包含 https 协议，不带路径），然后重新构建。预览部署和没有正式地址的本地构建默认 noindex。中文与英文各有独立规范地址，默认语言为中文。

新增作品时更新 app/data.ts 中的 alt 双语说明。中英文首页和案例共用 `public/share/moka-orbit.jpg`。运行本地开发服务后，用 `python3 share_card.py` 从首页生成 1200 × 630 品牌封面。旧图片保留给历史链接。上线后执行 `python3 seo_test.py https://你的正式域名`，检查服务端输出与站点地图。该测试不代表搜索引擎已收录。
