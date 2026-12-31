# Moka 图标中心

[打开图标库](../index.html#icons) · [资源锁定清单](sources.json) · [图标技能](../../skills/moka-icon-design/SKILL.md) · [浏览器测试](../../scripts/test_icons.py)

2026-12-31 更新。29 个外部图标包提供 93,012 个图标，加上 55 个 Moka Originals 共 93,067 个。不同尺寸、字重、填充和长宽比按不同 ID 计数。新增自定义图标后，以页面实时统计为准。

## 下次从这里开始

1. 直接用现代浏览器打开 `design-system/index.html#icons`，或打开首页后点「图标库」。无需服务器、npm、账号或网络。保留整个目录结构。
2. 已有页面沿用原图标库。新项目默认 Lucide，缺少的业务语义优先查 Tabler。同一组操作统一笔画、形状和视觉重量。品牌、代币和国旗用专用库，核实具体网络、主体及使用规范。
3. 输入「钱包」、`wallet` 或完整 ID。中文为常用词映射，多个词用空格分开。点击图标复制 SVG 并更新预览，浏览器禁止自动复制时手动复制。查找同名会跨库搜索相近名称，结果需人工核实。风格筛选按命名规则分类。
4. 在详情调整尺寸、描边和颜色。手机点「调整与导出」。预览放大展示，网格和导出使用选定尺寸。原色素材有独立预览底板。使用 CSS 变量时，宿主也要提供对应 Token，独立文件建议选固定颜色。
5. 收藏与最近使用保存在本机当前来源的 localStorage，最近使用最多 40 项。多选可跨页添加至 100 个，点「导出」得到 SVG sprite，用 `<svg><use href="moka-icons.svg#lucide--wallet"/></svg>` 引用，同源部署后验证。退出多选会清空选择。
6. 交接记录图标 ID、版本、颜色、尺寸、授权和异常状态。用 `scripts/icons.py` 检索原始名称，不要把压缩包或完整索引粘进上下文。

## 交易所 / Web3

[打开专项库](../icon-library.html?exchange=1)后，从「全部业务场景」选现货与盘口、合约与杠杆、充提、跟单、钱包与签名、DEX、DeFi、NFT 等。搜索「逐仓」「充币」「跨链桥」可跨场景查找。品牌按钱包、公链、交易所、代币拆分。多选后可导出 SVG 精灵图。

### Crypfine 公开界面对照

2026-12-31，在 [英文站](https://www.crypfine.com/en) 以 1440、390 两种视口抽查公开 DOM。功能按语义选取近似图形，未复制站点素材。下表区分了界面观察和设计扩展。完整检索词见 [exchange.js](exchange.js)。

| 公开区域 | 代表图形 | 库内分组 |
|---|---|---|
| 首页、下载、学院 | 首页、搜索、展开、二维码、商店、外链 | 导航与下载 |
| 登录、注册、找回密码 | 密码显隐、勾选、提示 | 账户与安全 |
| 行情 | 星标、升降序、涨跌、小走势图 | 行情与自选、Crypfine 行情 |
| 现货、永续 BTC-USDT | 蜡烛、分时、图表设置、全屏、切换、连接状态 | K线与图表、现货与盘口、合约与杠杆 |
| 保护基金 | 确认、向右跳转 | 账户与安全、导航与下载 |

行情分组按当次可见的 32 个标的建立。1000 系列按底层币图标展示，乘数仍须写进合约名称。GOLD(XAUT) 按 XAUT 匹配。标「占位」的是原创首字母，交付前须核对资产合约、网络和品牌许可。同名代码不能证明资产身份。

钱包总览、反馈进入登录流程，未检查登录后界面。充提、持仓、策略、链上业务等含独立扩展。未覆盖所有动态币种、私有弹层、第三方图表内部元素。动态图线、横幅及产品商标不计入通用控件。

### 新增包与许可

- [Web3 Icons Mono](https://github.com/0xa3k5/web3icons) · @web3icons/core 4.1.1 · 1,837 项 · [MIT](licenses/web3-mono.txt)
- [Solar](https://www.figma.com/community/file/1166831539721848736) · @iconify-json/solar 1.2.18 · 10,401 项 · [CC-BY-4.0](licenses/solar.txt)
- [Material Design Icons](https://github.com/Templarian/MaterialDesign) · @iconify-json/mdi 1.2.3 · 7,638 项 · [Apache-2.0](licenses/mdi.txt)
- [Cryptocurrency Color Icons](https://github.com/atomiclabs/cryptocurrency-icons) · @iconify-json/cryptocurrency-color 1.2.4 · 483 项 · [CC0-1.0](licenses/cryptocurrency-color.txt)

纯白单色路径转换为 currentColor 以适配日夜模式。来源、下载地址和 SHA-256 见 [锁定清单](sources.json)。离线构建时 web3-mono.tgz 与 web3.tgz 使用同一份归档。运行 `python3 scripts/test_exchange_icons.py` 验证场景。

## 已接入来源

[第二批 15 个图标库及 React 组件导出指南](REACT.md) · [组件版本与校验值](react-sources.json)

### 第一批 10 个外部图标库

官网用于找图，仓库用于追溯，包链接指向固定版本，许可链接指向项目随附原文。详细下载地址和 SHA-256 在 [sources.json](sources.json)。

| 来源 | 前缀 | 数量 | 版本 | 上游 | 许可 | 用途及示例 |
|---|---|---:|---|---|---|---|
| [Lucide](https://lucide.dev/icons/) | lucide | 2,322 | [1.2.171](https://www.npmjs.com/package/@iconify-json/lucide/v/1.2.171) | [源码](https://github.com/lucide-icons/lucide) | [ISC + MIT](licenses/lucide.txt) | 界面 wallet |
| [Tabler](https://tabler.io/icons) | tabler | 7,164 | [1.2.56](https://www.npmjs.com/package/@iconify-json/tabler/v/1.2.56) | [源码](https://github.com/tabler/tabler-icons) | [MIT](licenses/tabler.txt) | 业务 chart-candle |
| [Phosphor](https://phosphoricons.com/) | ph | 9,161 | [1.2.2](https://www.npmjs.com/package/@iconify-json/ph/v/1.2.2) | [源码](https://github.com/phosphor-icons/core) | [MIT](licenses/ph.txt) | 双色 wallet-duotone |
| [Heroicons](https://heroicons.com/) | heroicons | 1,288 | [1.2.3](https://www.npmjs.com/package/@iconify-json/heroicons/v/1.2.3) | [源码](https://github.com/tailwindlabs/heroicons) | [MIT](licenses/heroicons.txt) | 表单 home |
| [IconPark](https://iconpark.oceanengine.com/) | icon-park | 2,658 | [1.2.4](https://www.npmjs.com/package/@iconify-json/icon-park/v/1.2.4) | [源码](https://github.com/bytedance/IconPark) | [Apache-2.0](licenses/icon-park.txt) | 多色 wallet |
| [Fluent](https://github.com/microsoft/fluentui-system-icons) | fluent | 20,700 | [1.2.63](https://www.npmjs.com/package/@iconify-json/fluent/v/1.2.63) | [源码](https://github.com/microsoft/fluentui-system-icons) | [MIT](licenses/fluent.txt) | 企业界面 access-time-20-regular |
| [Simple Icons](https://simpleicons.org/) | simple-icons | 3,753 | [1.2.108](https://www.npmjs.com/package/@iconify-json/simple-icons/v/1.2.108) | [源码](https://github.com/simple-icons/simple-icons) | [CC0-1.0](licenses/simple-icons.txt) | 品牌 github |
| [Lobe Icons](https://lobehub.com/icons) | lobe | 1,001 | [1.107.0](https://www.npmjs.com/package/@lobehub/icons-static-svg/v/1.107.0) | [源码](https://github.com/lobehub/lobe-icons) | [MIT](licenses/lobe.txt) | AI openai |
| [Web3 Icons](https://github.com/0xa3k5/web3icons) | web3 | 2,088 | [4.1.1](https://www.npmjs.com/package/@web3icons/core/v/4.1.1) | [源码](https://github.com/0xa3k5/web3icons) | [MIT](licenses/web3.txt) | 数字资产 tokens-BTC |
| [Flag Icons](https://flagicons.lipis.dev/) | flag | 556 | [1.2.19](https://www.npmjs.com/package/@iconify-json/flag/v/1.2.19) | [源码](https://github.com/lipis/flag-icons) | [MIT](licenses/flag.txt) | 旗帜 cn-4x3 |

Lucide 同时包含 ISC 与适用的 MIT 声明。IconPark 使用 Apache 2.0，分发时保留许可、适用声明与修改说明。Simple Icons 采用 CC0，品牌标志仍需核实商标和品牌展示要求。复制和下载输出图形本身，交付时另附所用库的许可原文。自定义素材需另记权属与来源。不得把这些来源标成 Moka 原创。

## 原型和开发用法

```html
<script src="./design-system/icons.js"></script>
<script src="./design-system/icon-library.js"></script>
<button id="send" aria-label="转账"></button>
<script>
  // 原有同步调用不变，仍可单独使用 icons.js
  const button = document.querySelector('#send');
  button.innerHTML = mokaIcon('arrow');
  mokaIconLibrary.svg('lucide:send', {size: 20, stroke: 1.7, color: 'var(--accent)'})
    .then(svg => { button.innerHTML = svg; })
    .catch(() => { button.textContent = '转账'; });
</script>
```

扩展接口返回 Promise。只将库返回的 SVG 用于受控容器。尺寸支持 16、20、24、32、48，单色默认 currentColor。描边调节只适用于 Moka、Lucide、Tabler、Heroicons、Feather、Hugeicons 中有实际描边的图形。Phosphor 按名称切换字重。React 可用「React 组件与安装命令」或「复制 JSX」，Vue 用「复制 Vue」，HTML 直接复制 SVG。含内部 ID 的静态片段多次复用要为实例重新生成唯一前缀，避免渐变或裁剪冲突。

```sh
python3 scripts/icons.py wallet --limit 8
python3 scripts/icons.py --set web3 btc
python3 scripts/icons.py --svg lucide:wallet
python3 scripts/icons.py --import-svg /path/to/project-mark.svg
```

命令行针对外部和自定义包，使用英文名称，区分 ID 大小写。原创图标在 [icons.js](../icons.js)。自定义导入仅接受可信来源、128 KB 以内、小写短横线文件名、从 0 0 开始的 viewBox。导入后刷新页面查找 `custom:project-mark`。拒绝同名覆盖、脚本、外链、样式和内部引用。导入会更新本地索引和 custom.js，原始素材和使用授权需自行归档。

## 离线构建及维护

- [生成器](../../scripts/build_icons.py) 读取已锁定的 npm 包，核对 SHA-256 后只解析数据，不执行依赖代码。8 个库使用 Iconify JSON，Lobe 读取独立 SVG，Web3 只取 branded 下代币、网络、钱包和交易所的静态 SVG。保留画布、填充、路径、蒙版和渐变，移除外层布局样式、标题与无关类名。Iconify 不同风格和别名以实际导入的主记录为准。
- [加载器](../icon-library.js) 打开图标库才加载名称索引，按需解压各来源 gzip 数据，使用现代浏览器 DecompressionStream。普通页面只引入 icons.js 即可。图标中心每页 60 项，按库缓存至页面关闭。遇到加载失败先确认文件齐全、浏览器支持及本地脚本策略，再点重试。
- [界面](../icon-center.js) · [样式](../icon-center.css) · [入口](../studio.js) · [本地检索与导入](../../scripts/icons.py)。修改后复测明暗切换、各尺寸、长名称、收藏恢复、剪贴板回退、导出和键盘焦点。RTL 只镜像前进、后退等方向性操作，品牌、播放、标志、双向箭头保持原向，由使用图标的组件决定。
- 升级时先核实上游版本、授权与变更，更新清单版本、包 URL、SHA-256 和 licenses 内许可，再在仓库根目录运行以下命令。可将已核验的 `<前缀>.tgz` 放在独立目录，传给构建脚本作为唯一参数进行离线重建。不要手改生成的 JS。升级后同步上表、统计、示例和验收记录。

```sh
python3 scripts/build_icons.py
python3 scripts/check.py
python3 scripts/test_studio.py
python3 scripts/test_icons.py
python3 scripts/test_icons.py webkit
python3 scripts/test_icons.py firefox
```

## 调研备选资源

以下保留首轮调研地址。部分已通过 React Icons 收录，具体范围见[第二批清单](REACT.md)。接入前单独核实许可、再分发范围与版本维护情况。

- 通用 UI 可参考 [Material Symbols](https://fonts.google.com/icons)、[Ant Design](https://ant.design/components/icon/)、[Bootstrap](https://icons.getbootstrap.com/)、[Ionicons](https://ionic.io/ionicons)、[Radix](https://www.radix-ui.com/icons)、[Feather](https://feathericons.com/)、[Octicons](https://primer.style/octicons/)、[MDI](https://pictogrammers.com/library/mdi/)。
- [Remix Icon](https://remixicon.com/) 的[授权](https://github.com/Remix-Design/RemixIcon/blob/master/License)限制独立图标库分发，暂不内置。[Devicon](https://devicon.dev/) 和 [Cryptocurrency Icons](https://github.com/spothq/cryptocurrency-icons) 作为专项候选。
- 检索与工程参考 [Icônes](https://icones.js.org/)、[Iconify 数据](https://github.com/iconify/icon-sets)、[React Icons](https://react-icons.github.io/react-icons/)、[unplugin-icons](https://github.com/unplugin/unplugin-icons)、[SVGO](https://github.com/svg/svgo)、[SVGOMG](https://jakearchibald.github.io/svgomg/)、[SVG Repo](https://www.svgrepo.com/)、[Iconfont](https://www.iconfont.cn/)。本版不依赖 CDN、在线模型或 SVGO。
- 视觉及动效参考 [Hugeicons](https://hugeicons.com/)、[Untitled UI](https://www.untitledui.com/icons)、[Iconsax](https://iconsax.io/)、[Streamline](https://www.streamlinehq.com/)、[Solar](https://github.com/480-Design/Solar-Icon-Set)、[Font Awesome](https://fontawesome.com/)、[Lordicon](https://lordicon.com/)、[Animated Icons](https://animatedicons.co/)。

## 首次交付验收

此节为第一批历史记录。最新组件编译和测试范围见[第二批验收](REACT.md)。

2026-12-31 · `skill/icon-design` · [项目追溯记录](../../workflows/trace.md)

| 范围 | 结果与证据 |
|---|---|
| 数据与授权 | 10 份上游许可、10 个来源的 50,691 个名称与资源逐项匹配。使用固定包离线重建，10 份 JS 与索引摘要一致。来源表示快照，不会自动拉取最新版。 |
| 原版兼容 | [Studio 回归](../../scripts/test_studio.py) 通过 320、390、768、1440 宽度，保留 20 个原创图标和剪贴板不可用时的手动复制。 |
| 交互 | [图标专项](../../scripts/test_icons.py) 在 Chrome 和缓存版 Firefox 1497 通过。验证 320、375、768、1024、1440 宽度、三套风格、明暗切换、空结果、分页、收藏恢复、SVG 与 sprite 下载、JSX / Vue 文本。Chrome 首屏 axe 自动扫描未报告违规。 |
| WebKit | 缓存版 WebKit 27.2（2391）独立冒烟通过。覆盖 10 库加载、钱包搜索、选取、下载、主题切换、五档视口。项目锁定的 WebKit 2248 和 Firefox 1509 未完成下载。 |
| 导入 | 临时目录验证合法 SVG 导入、读取和重名拒绝。自动用例覆盖脚本、事件属性、外部引用和 foreignObject 拒绝。 |
| 待验证 | iOS / Android 真机、读屏、框架项目编译和所有图标逐枚视觉复核。中文为常用关键词映射，未接入在线 AI 检索或动态素材库。 |

操作失败时，加载错误可重试，搜索为空可重置筛选，复制受限可手动选择文本，存储受限时收藏仅在当前页面保留。正式使用前按实际业务页面复查焦点、方向性、颜色对比和商标许可。
