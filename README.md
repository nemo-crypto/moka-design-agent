<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/motion-dark.svg">
  <img src="brand/motion-light.svg" width="188" alt="Moka">
</picture>

# Moka Design Agent

**在 Codex 里设计产品界面，从第一张交互原型到上线前的截图验收。**

[在线体验](https://nemo-crypto.github.io/moka-design-agent/)　·　[组件库](https://nemo-crypto.github.io/moka-design-agent/design-system/catalog/)　·　[动效工作台](https://nemo-crypto.github.io/moka-design-agent/motion-studio/)　·　[图标库](https://nemo-crypto.github.io/moka-design-agent/design-system/icon-library.html)　·　[字体库](https://nemo-crypto.github.io/moka-design-agent/design-system/font-library.html)

</div>

---

Moka 把产品设计拆成 **47 个 Skill**。你可以交给 [`$moka-design`](skills/moka-design/SKILL.md) 一整段需求，也可以只做一件事，例如补齐弹窗的异常状态、检查多语言换行，或把开发页面和 Figma 设计稿并排比对。

| 你手上有 | 从这里开始 | 可以交付 |
| --- | --- | --- |
| 一句话需求或 PRD | [产品与交互设计](workflows/new-product.md) | 需求简报、用户路径、可操作的 HTML 原型 |
| 一套已有的视觉规范 | [设计系统](design-system/README.md) | 明暗主题变量、组件状态和尺寸标注 |
| 一个 Figma 文件 | [设计与研发协作](workflows/figma-handoff.md) | 可编辑画板、组件映射、实现与对照记录 |
| 一段交互设想 | [Motion Studio](workflows/motion.md) | 可调参数的演示、动效规格和导出文件 |
| 开发环境 URL | [UI 走查](skills/moka-ui-audit/SKILL.md) | 双图报告、问题位置、证据与复验记录 |

## 01　先体验一次完整交互

打开 **[钱包转账确认页](https://nemo-crypto.github.io/moka-design-agent/examples/wallet/)**，选择「确认延迟」后提交。这个示例用模拟数据演示一个容易漏掉的设计问题：用户点了确认，暂时没有收到结果，下一步该做什么？

| 操作 | 界面应该怎样响应 | 验收重点 |
| --- | --- | --- |
| 核对转账信息 | 展示 0.05 ETH 本金、0.0004 ETH 手续费和 0.0504 ETH 总支出 | 窄屏也能读完整地址 |
| 选择拒签 | 明确提示未发送，允许重新发起 | 不创建交易记录 |
| 选择确认延迟 | 展示原交易编号和查询入口 | 避免重复发送 |
| 查询结果 | 切换为已确认 | 前后编号一致 |

对照 [W01–W04 验收表](examples/wallet/brief.md) 切换深浅主题，尝试只用键盘完成操作。示例不连接钱包，刷新会重置状态。生产环境还需处理重新打开页面后的未决订单恢复。

想换一个场景？试试 [登录页](https://nemo-crypto.github.io/moka-design-agent/examples/login/) 的加载与失败反馈，再读 [登录页评审记录](examples/login/review.md)，看看演示覆盖了哪些状态、还缺哪些证据。

## 02　开始使用

### 在本地浏览

```sh
git clone https://github.com/nemo-crypto/moka-design-agent.git Moka-Design
cd Moka-Design
python3 -m http.server 5173 --bind 127.0.0.1
```

打开 [设计系统首页](http://127.0.0.1:5173/design-system/)。浏览静态示例无需配置 Figma。仅查看钱包也可以直接打开 `examples/wallet/index.html`。

### 用浏览器编辑原型

打开 [原型画布](https://nemo-crypto.github.io/moka-design-agent/design-system/guide/#builder)，试用 8 点吸附，调整页面布局，然后点击「演示原型」检查页面跳转。交给开发时，可导出验收画板 JSON、HTML / CSS、React JSX 或 Tailwind JSX。代码仅包含当前页的固定尺寸布局，跳转和业务逻辑需要在目标工程中实现。

### 在 Codex 中创建原型

将仓库根目录作为项目打开，在新会话输入以下需求。保留 `.agents/skills/` 下指向 `skills/` 的相对软链接。若客户端没有发现技能，指定读取 [主技能说明](skills/moka-design/SKILL.md)。

```text
$moka-design 设计钱包转账确认页，使用模拟数据，交付可离线运行的 HTML。
确认前展示完整地址、网络、金额和手续费。分别演示拒签、确认延迟和查询原单。
提供明暗主题。检查 320、390 和 1440px 下的地址换行、金额对齐和按钮焦点。
最后列出已验证的场景与仍需产品确认的规则。
```

只改一处时，直接写明范围。例如「只调整到账金额的数字滚动，保留现有排版，并给出减少动态效果时的静态版本」。也可以在 [设计指南](https://nemo-crypto.github.io/moka-design-agent/design-system/guide/) 里按任务找案例。

## 03　从需求到验收

### 设计前 · 把规则问清楚

用 [需求简报](templates/brief.md) 记录目标用户和关键动作，再用 [调研模板](templates/discovery.md) 区分已观察事实和待验证假设。钱包场景应先确认手续费币种、交易编号何时生成，以及哪些失败允许重新提交。更多边界见 [Web3 设计指南](workflows/web3-design.md)。

### 出稿 · 同时交付布局和状态

| 画板 | 默认尺寸 | 重点标注 |
| --- | --- | --- |
| Desktop | 1440 × 900 | 内容最大宽度、固定边栏、表格可伸缩列 |
| iPad | 1024 × 768 | 分栏收起条件、触控区域、横屏弹窗高度 |
| H5 | 768 × 1024 | 单列重排、底部操作区、页面与弹层滚动 |
| 窄屏复核 | 390 / 320 px 宽 | 长地址、大字号、软键盘、按钮换行 |

每套主画板提供明暗主题，标明固定、随内容和填满剩余空间的区域。按 [尺寸标注样例](skills/moka-responsive-design/references/sizing.md) 记录最小值与最大值。对照 [页面出稿规范](workflows/page-readiness.md) 补齐空状态、慢响应、失败、结果未知和恢复入口。

### Figma · 生成与交付

```text
$moka-figma-design 在指定文件生成转账确认页，复用已有颜色和排版变量。
把确认中、拒签、等待查询拆为组件变体，回读截图，返回可编辑节点链接。
```

写入需要客户端已连接 Figma 且目标文件可编辑。已有设计稿时，用 [`$moka-figma-to-code`](skills/moka-figma-to-code/SKILL.md) 指定节点和目标工程，依据 [状态映射表](templates/states.md) 对照现有组件，记录需要新增的变体。

### 开发后 · 用双图定位差异

```text
$moka-ui-audit https://example.com/login
```

1. 将示例 URL 换成有权访问的测试页面。首次走查需提供设计基准或关联 Figma 节点，后续可以复用已绑定的基准。
2. 对齐尺寸、主题、语言与业务状态。默认采集首屏，长页可配置整页或定点滚动，动态信息使用一致遮罩。
3. 在离线 HTML 或 PDF 中并排检查设计稿与实现截图。记录问题位置、期望、实际表现和修复建议，保留原始证据。
4. 修复后按 [复验流程](skills/moka-design-retest/SKILL.md) 重跑同一场景。缺少基准或无法进入的状态单独列为未验证。

[多端及 A/B 验收](workflows/platform-review.md) · [质量趋势](workflows/quality-guide.md) · [版本追溯](workflows/trace.md) · [发布检查](workflows/release.md)

## 04　设计资源

| 资源 | 可以直接尝试 | 接入说明 |
| --- | --- | --- |
| [主题变量](https://nemo-crypto.github.io/moka-design-agent/design-system/library/) | 搜索色值、切换明暗与涨跌偏好、复制 CSS 变量 | [变量来源与更新](design-system/library/README.md) |
| [公共组件](https://nemo-crypto.github.io/moka-design-agent/design-system/catalog/) | 按组件浏览属性、233 个示例与 12 个组合用法，切换窄屏和 RTL | [组件操作与验收](design-system/catalog/README.md) |
| [交易工作台](https://nemo-crypto.github.io/moka-design-agent/design-system/trading/) | 在同一页面查看行情、下单与表格的组合布局 | [金额与行情排版](skills/moka-typography/references/amounts.md) |
| [图标库](https://nemo-crypto.github.io/moka-design-agent/design-system/icon-library.html) | 按风格或 Web3 场景筛选，收藏并导出 SVG | [来源与许可](design-system/icon-packs/README.md) · [React 接入](design-system/icon-packs/REACT.md) |
| [字体库](https://nemo-crypto.github.io/moka-design-agent/design-system/font-library.html) | 用同一段品牌文案和报价数字对照字形、字重与间距 | [资源导出](design-system/asset-libraries.md) |
| [动效工作台](https://nemo-crypto.github.io/moka-design-agent/motion-studio/) | 按场景筛选，在资源卡片上演示，再比较时长、节奏与主题 | [本地启动与导出](workflows/motion.md) |

**动效练习**　搜索「DEX 兑换」，选择一个方案，切换到手机尺寸，再对比正常动效与减少动态效果的版本。需要导入矢量文件或录制视频时，按指南启动本地工作台。在线静态预览不提供本机录制服务。

## 05　技能手册

跨阶段任务从 [`$moka-design`](skills/moka-design/SKILL.md) 开始。下方按工作阶段列出其余 46 个专项技能，点击调用名可阅读输入要求和交付规则。

<details>
<summary><b>产品研究与流程设计</b>　6 项</summary>

| 调用名 | 方向 | 使用时机 |
| --- | --- | --- |
| [$moka-product-analysis](skills/moka-product-analysis/SKILL.md) | 需求分析 | 将产品想法或 PRD 拆为用户任务、业务约束和可测试的验收条件 |
| [$moka-competitor-analysis](skills/moka-competitor-analysis/SKILL.md) | 竞品分析 | 在同一任务下比较竞品的入口、操作成本、错误恢复与设计取舍 |
| [$moka-ux-research](skills/moka-ux-research/SKILL.md) | 用户研究 | 规划访谈及可用性测试，整理真实观察并区分证据与产品假设 |
| [$moka-information-architecture](skills/moka-information-architecture/SKILL.md) | 信息架构 | 梳理站点或 App 的内容层级、导航分组、页面归属及权限入口 |
| [$moka-user-flow](skills/moka-user-flow/SKILL.md) | 用户流程 | 绘制用户路径与系统分支，明确退出、恢复、重试及重复提交规则 |
| [$moka-wireframe](skills/moka-wireframe/SKILL.md) | 低保真原型 | 在确定视觉风格前设计页面骨架、信息优先级及关键操作位置 |

</details>

<details>
<summary><b>界面、组件与多端适配</b>　14 项</summary>

| 调用名 | 方向 | 使用时机 |
| --- | --- | --- |
| [$moka-visual-design](skills/moka-visual-design/SKILL.md) | 视觉设计 | 为界面建立视觉方向，设计高保真布局、图形语言与内容层级 |
| [$moka-localization-design](skills/moka-localization-design/SKILL.md) | 国际化与极端内容 | 语言切换、长译文、双向混排、格式与恢复 |
| [$moka-typography](skills/moka-typography/SKILL.md) | 字体排版 | 优化中英文混排、数字对齐、字号层级、字重与换行规则 |
| [$moka-color-system](skills/moka-color-system/SKILL.md) | 色彩体系 | 建立亮暗主题语义色与可读性配色，检查实际前景背景组合 |
| [$moka-design-tokens](skills/moka-design-tokens/SKILL.md) | 设计变量 | 将视觉规范映射为 Figma Variables、语义 Token 和前端 CSS 变量 |
| [$moka-component-design](skills/moka-component-design/SKILL.md) | 组件设计 | 定义可复用组件的结构、变体、交互状态与设计代码接口 |
| [$moka-responsive-design](skills/moka-responsive-design/SKILL.md) | 响应式布局 | 处理跨宽度布局重排、断点选择、表格溢出和内容保留策略 |
| [$moka-mobile-design](skills/moka-mobile-design/SKILL.md) | 移动端体验 | 针对 iOS、Android 与移动 Web 设计触控、输入、导航与系统中断体验 |
| [$moka-interaction-design](skills/moka-interaction-design/SKILL.md) | 交互设计 | 规范单个页面或控件的触发、即时反馈、异步状态和撤销行为 |
| [$moka-motion-design](skills/moka-motion-design/SKILL.md) | 动效设计 | 定义转场与微交互的触发条件、时序、打断和减少动态效果方案 |
| [$moka-design-style](skills/moka-design-style/SKILL.md) | 品牌与视觉方向 | 设计新界面、重做视觉风格或去除模板化装饰 |
| [$moka-content-design](skills/moka-content-design/SKILL.md) | 产品文案 | 设计按钮、空状态、校验、错误和多语言反馈 |
| [$moka-icon-design](skills/moka-icon-design/SKILL.md) | 图标规范 | 绘制或验收 SVG、纯图标按钮和方向性图标 |
| [$moka-asset-management](skills/moka-asset-management/SKILL.md) | 素材管理 | 整理插图、图片、动效和字体并准备发布 |

</details>

<details>
<summary><b>Figma、研发交付与版本管理</b>　7 项</summary>

| 调用名 | 方向 | 使用时机 |
| --- | --- | --- |
| [$moka-figma-design](skills/moka-figma-design/SKILL.md) | Figma 设计稿 | 在 Figma 中创建或调整原生可编辑画板、组件、变量与 Auto Layout |
| [$moka-figma-to-code](skills/moka-figma-to-code/SKILL.md) | 设计稿转代码 | 将指定 Figma 节点还原为现有项目组件，完成状态接入和对照验收 |
| [$moka-design-handoff](skills/moka-design-handoff/SKILL.md) | 研发交付 | 将已确认的 Figma 页面整理为可实现的研发任务 |
| [$moka-figma-library](skills/moka-figma-library/SKILL.md) | Figma 组件与变量库 | 准备 Figma 公共库、变量映射、组件集与实例升级 |
| [$moka-design-version](skills/moka-design-version/SKILL.md) | 设计版本管理 | 冻结基准、同步变更、恢复上一版本 |
| [$moka-design-lint](skills/moka-design-lint/SKILL.md) | 设计稿静态检查 | 批量检查 Figma 节点或交付清单的布局和命名 |
| [$moka-design-system-sync](skills/moka-design-system-sync/SKILL.md) | 设计系统同步 | 核对 Storybook、CSS、JSON 和 Figma 变量的一致性 |

</details>

<details>
<summary><b>走查、无障碍与复验</b>　7 项</summary>

| 调用名 | 方向 | 使用时机 |
| --- | --- | --- |
| [$moka-accessibility](skills/moka-accessibility/SKILL.md) | 无障碍验收 | 审查界面的键盘路径、焦点、可访问名称、读屏反馈及对比度 |
| [$moka-ui-audit](skills/moka-ui-audit/SKILL.md) | 设计验收 | URL 匹配、截图对比、问题定位和双图报告 |
| [$moka-visual-regression](skills/moka-visual-regression/SKILL.md) | 视觉回归 | 对照基准图和实现截图排查布局、字体、色彩与状态差异 |
| [$moka-design-review](skills/moka-design-review/SKILL.md) | 设计评审 | 对已有产品做综合 UI 与 UX 评审，按任务影响给出可执行的修正意见 |
| [$moka-design-quality](skills/moka-design-quality/SKILL.md) | 出稿质量检查 | 新页面或改版提交评审前，检查尺寸、主题、状态、证据与未关闭缺陷 |
| [$moka-design-retest](skills/moka-design-retest/SKILL.md) | 修复复验 | 收到修复版本或历史走查报告时比较前后问题 |
| [$moka-design-performance](skills/moka-design-performance/SKILL.md) | 体验性能 | 验收资源、加载体验、动画流畅性和低性能设备 |

</details>

<details>
<summary><b>动效设计与导出</b>　12 项</summary>

- [基础交互](skills/moka-motion-interaction/SKILL.md) · button、switch、focus、swipe、drag
- [页面与浮层转场](skills/moka-motion-transition/SKILL.md) · page、sheet、dialog、popover
- [状态反馈](skills/moka-motion-feedback/SKILL.md) · success、paid、loading、error、skeleton、progress、toast、pull
- [品牌演绎](skills/moka-motion-brand/SKILL.md) · logo
- [营销动效](skills/moka-motion-marketing/SKILL.md) · reward
- [数据变化](skills/moka-motion-data/SKILL.md) · number、chart、rank
- [滚动叙事](skills/moka-motion-scroll/SKILL.md) · scroll
- [矢量资源](skills/moka-motion-vector/SKILL.md) · 本地服务中导入 Lottie JSON 或 Rive 文件
- [三维空间](skills/moka-motion-3d/SKILL.md) · cube
- [视频导出](skills/moka-motion-video/SKILL.md) · 导出菜单 MP4、GIF、WebM
- [逐帧复验](skills/moka-motion-review/SKILL.md) · scripts/motion_review.py
- [动效研发交付](skills/moka-motion-handoff/SKILL.md) · 完整交付包 ZIP

</details>

## 06　维护与验证

在仓库根目录执行 `python3 scripts/check.py`，检查技能索引、相对链接及主题对比度。完整浏览器检查需要 Python 3.11 或以上，推荐 Node.js 22 和已安装的 Google Chrome。如果默认 Python 版本偏旧，可执行 `PYTHON=python3.12 sh scripts/setup.sh`。

```sh
sh scripts/setup.sh
.venv/bin/python scripts/test_wallet.py
.venv/bin/python scripts/test_catalog.py
.venv/bin/python scripts/verify.py --browsers
```

安装脚本会按锁文件重装 Node 依赖、创建 Python 虚拟环境并下载 WebKit 与 Firefox。仅浏览在线示例可跳过安装。

<details>
<summary><b>专项练习 · 生成多语言试排表和接口异常清单</b></summary>

#### 出稿前的页面适配

[页面出稿规范](workflows/page-readiness.md) · [国际化 Skill](skills/moka-localization-design/SKILL.md) · [控件换行决策](skills/moka-localization-design/references/layout.md) · [试排样本](skills/moka-localization-design/references/samples.md)

```text
$moka-design 设计登录页。正式语种为简中和英文。检查语言包失败、德语长文案和阿语混排样本、软键盘与大字叠加、明暗主题。列出调整前后布局与尚未验证项。
```

```sh
python3 skills/moka-localization-design/scripts/matrix.py new layout.csv --sizes 320 390 768 1024 1440 --locales zh-CN:ltr en-US:ltr
python3 skills/moka-localization-design/scripts/matrix.py check layout.csv --sizes 320 390 768 1024 1440 --locales zh-CN:ltr en-US:ltr
```

首次生成是待设计记录，需要填写才会通过。使用 `python3 scripts/test_localization.py` 运行离线回归。已安装 Python Playwright 和 Chrome 时追加 `--browser`，检查正常换行和故意裁剪的测试页面。

#### 接口异常与提示检查

[交互 Skill](skills/moka-interaction-design/SKILL.md) · [接口分支](skills/moka-interaction-design/references/recovery.md) · [Toast 规则](skills/moka-interaction-design/references/feedback.md) · [登录走查](skills/moka-interaction-design/references/login.md)

```text
$moka-interaction-design 逐项检查登录页。按入口列出接口失败、超时未知、重试、提示位置和消失规则，说明哪些要单独出稿，哪些用组件变体，最后列未验证项。
```

在仓库根目录生成清单，填写后执行检查。默认双主题，首次未填写时检查预期会失败。候选项可共用画板，不适用项需记录依据。

```sh
python3 skills/moka-interaction-design/scripts/states.py new login.csv --action sign-in --groups login toast --sizes 768 1024 1440
python3 skills/moka-interaction-design/scripts/states.py check login.csv --action sign-in --groups login toast --sizes 768 1024 1440
```


</details>

| 目录 | 维护内容 |
| --- | --- |
| [skills/](skills/) | 技能定义、专项参考和辅助脚本 |
| [design-system/](design-system/) · [motion-studio/](motion-studio/) | 设计变量、组件、资源预览与动效编辑 |
| [examples/](examples/) · [templates/](templates/) | 可运行样例、需求简报与验收模板 |
| [workflows/](workflows/) · [scripts/](scripts/) | 交付流程、回归检查与报告工具 |

示例使用合成数据。使用第三方字体、图标或组件前，请按各资源的来源说明核对许可与署名要求。
