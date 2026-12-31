# Moka Design

[原型画布与灵感库](design-system/guide/index.html#builder) · [画布、曲线与代码导出说明](workflows/prototype-builder.md)

获取项目请运行 `git clone https://github.com/nemo-crypto/moka-design-agent.git Moka-Design`。

[动效编排](design-system/guide/index.html#sequence) · [流程与无障碍](design-system/guide/index.html#simulate) · [资源与演练说明](workflows/rehearsal.md)

[风格与终端](design-system/guide/index.html#desk) · [交付与变更](design-system/guide/index.html#handoff) · [评审和交付指南](workflows/desk-handoff.md)

[设计约束、实现偏差与质量趋势](workflows/quality-guide.md)

[多端设计与 A/B 自动验收](workflows/platform-review.md)

[图标库](design-system/icon-library.html) · [字体库](design-system/font-library.html) · [资源导出指南](design-system/asset-libraries.md)


[11 项复测索引](workflows/regression.md) · [版本追溯台账](workflows/trace.md) · [专项验收与旧记录升级](workflows/acceptance.md) · [模块验收清单](workflows/coverage.md) · [从安装到复验](workflows/release.md) · [前期调研](templates/discovery.md) · [研发交付](templates/handoff.md) · [设备配置](moka.json)

47 个 Skill，99 个公共组件分组。执行 `python3 scripts/verify.py --browsers` 运行本地检查和多浏览器验证。


面向产品设计与前端交付的中文 Codex 技能库。通过 [$moka-design](skills/moka-design/SKILL.md) 分派任务，也可以直接调用专项技能。

按[任务范围](skills/moka-design/SKILL.md)区分局部修改、单页、跨阶段和验收。手机优先标注可选 `--phone`，局部[验收台账](workflows/trace.md)可选 `--skills`、`--components`。钱包、交易、金融数据与链上反馈见 [Web3 专项](workflows/web3-design.md)。

[视觉层级复核](skills/moka-visual-design/references/hierarchy.md) · [金额与行情样本](skills/moka-typography/references/amounts.md) · [输入和弹窗](skills/moka-interaction-design/references/controls.md) · [离线报价演示](skills/moka-interaction-design/references/quote.html)



[React 图标交付指南](design-system/icon-packs/REACT.md) · [打开离线图标中心](design-system/index.html#icons) · [图标来源、版本、授权与复建指南](design-system/icon-packs/README.md)。新页面默认 Lucide，原有页面沿用既有图标风格。

## 设计前检查

按[调研与流程模板](templates/discovery.md)记录本次涉及的页面、事件、流程或证据。运行 `python3 scripts/discovery.py templates/discovery.json --as-of 2026-12-15` 可复现合成样例。实际项目替换文件路径并去掉日期参数，先修复 errors，再核实 pending。

## 开发后 UI 走查

发送 `$moka-ui-audit https://example.com/login`。已关联设计稿的页面可直接复用基准。默认采集首屏，支持配置整页、定点滚动及双图遮盖，输出离线双图 HTML、PDF 和原始证据。首次关联、异常排查与复验详见[操作指南](skills/moka-ui-audit/SKILL.md)。用 `python3 scripts/test_ui_audit.py --demo` 生成合成登录页样例。

## 一句话生成 Figma 设计稿

在 Codex 打开本仓库，连接 Figma 后发送以下任一需求。详见[生成与验收](workflows/figma-handoff.md)。

```text
$moka-figma-design 新建 Moka 明暗双主题公共控件样板，给我可编辑的画板链接。
$moka-figma-design 设计一套通用搜索选择器，包含默认、聚焦、搜索中、无结果、已选择和禁用状态。分别做 390px 与 1440px 示例，使用 Moka 变量，回读截图并返回链接。
```

## 三套页面与宽高标注

默认 Desktop 1440×900、iPad 1024×768、H5 768×1024，每套包含浅色和深色。按[响应式出稿流程](skills/moka-responsive-design/SKILL.md)生成标注表，参考[登录页示例](skills/moka-responsive-design/references/sizing.md)填写。390 和 320 用于窄屏复核。

## 出稿前的页面适配

[页面出稿规范](workflows/page-readiness.md) · [国际化 Skill](skills/moka-localization-design/SKILL.md) · [控件换行决策](skills/moka-localization-design/references/layout.md) · [试排样本](skills/moka-localization-design/references/samples.md)

```text
$moka-design 设计登录页。正式语种为简中和英文。检查语言包失败、德语长文案和阿语混排样本、软键盘与大字叠加、明暗主题。列出调整前后布局与尚未验证项。
```

```sh
python3 skills/moka-localization-design/scripts/matrix.py new layout.csv --sizes 320 390 768 1024 1440 --locales zh-CN:ltr en-US:ltr
python3 skills/moka-localization-design/scripts/matrix.py check layout.csv --sizes 320 390 768 1024 1440 --locales zh-CN:ltr en-US:ltr
```

首次生成是待设计记录，需要填写才会通过。使用 `python3 scripts/test_localization.py` 运行离线回归。已安装 Python Playwright 和 Chrome 时追加 `--browser`，检查正常换行和故意裁剪的测试页面。

## 接口异常与提示检查

[交互 Skill](skills/moka-interaction-design/SKILL.md) · [接口分支](skills/moka-interaction-design/references/recovery.md) · [Toast 规则](skills/moka-interaction-design/references/feedback.md) · [登录走查](skills/moka-interaction-design/references/login.md)

```text
$moka-interaction-design 逐项检查登录页。按入口列出接口失败、超时未知、重试、提示位置和消失规则，说明哪些要单独出稿，哪些用组件变体，最后列未验证项。
```

在仓库根目录生成清单，填写后执行检查。默认双主题，首次未填写时检查预期会失败。候选项可共用画板，不适用项需记录依据。

```sh
python3 skills/moka-interaction-design/scripts/states.py new login.csv --action sign-in --groups login toast --sizes 768 1024 1440
python3 skills/moka-interaction-design/scripts/states.py check login.csv --action sign-in --groups login toast --sizes 768 1024 1440
```

## 明暗主题验收

[登录页离线预览](examples/login/index.html) 默认跟随系统，右上角切换主题。使用虚构邮箱和密码提交，观察加载及失败状态。运行 `python3 scripts/test_login.py` 验证。

## 设计系统预览

[折叠屏试排](design-system/guide/index.html#fold) · [设计与验收说明](workflows/foldable.md) · [画板检查](design-system/guide/index.html#lint) · [行业正反例](design-system/guide/index.html#style)。在设计评审中可选加评视觉与品牌。

[需求推荐](design-system/guide/index.html) · [本地案例库](design-system/guide/index.html#library) · [设计评审表](design-system/guide/index.html#review)

指南可直接离线打开。也可在项目根目录运行 `node design-system/guide/rules.js "只改余额滚动动画"`，输出主技能和本地案例。输入使用脱敏描述。推荐按关键词和交付目标匹配，不会修改项目或自动调用技能。运行 `python3 -B scripts/test_design_guide.py` 验证路由样例、案例导航及评审导出。

双击 [design-system/index.html](design-system/index.html) 打开预览。选择风格，试排真实文案，再打开钱包原型比较同一交互在不同主题下的表现。查看[接入指南](design-system/README.md)了解如何复用组件和导出变量。

```text
$moka-design 使用 Moka Wave 风格设计一个订单详情页，包含加载中、已完成、查询失败和重试。交付可离线打开的 HTML，在 390px 和 1440px 验证。
```

## 第一次使用

在 Codex 里将本仓库作为项目打开，新会话中输入 `$moka-design`。仓库的 `.agents/skills/` 通过相对软链接指向 `skills/`，保留软链接即可随仓库更新。若客户端没有识别项目技能，直接要求读取 [SKILL.md](skills/moka-design/SKILL.md) 并按其中指引执行。其他项目不会自动安装这些技能。

```text
$moka-design 设计一套移动端钱包转账确认流程。使用模拟数据，交付可运行的 HTML，
覆盖正常确认、拒签、提交后结果未知和原单查询。支持浅色、深色和窄屏。
```

已有界面只做评审时，可以直接调用单个技能。

```text
$moka-design-review 根据我提供的页面截图，按影响排序列出问题和修改方案。
$moka-figma-to-code 将指定 Figma 节点实现到现有 React 项目，复用组件并提交对照报告。
$moka-accessibility 用键盘走查确认弹窗，记录被遮挡的焦点和错误提示。
```

## 选工作流

| 场景 | 操作指南 | 产物 |
|---|---|---|
| 新产品 | [从需求到原型](workflows/new-product.md) | [需求简报](templates/brief.md)、交互原型 |
| 设计交付 | [Figma 与代码协作](workflows/figma-handoff.md) | [状态与组件映射](templates/states.md)、实现代码 |
| 页面改版 | [发布前验收](workflows/review.md) | [问题与复测记录](templates/review.md) |

Figma 读写取决于当前客户端工具和目标文件访问权限。技能提供执行指引，不能自行获取访问权。示例不依赖外部服务。

## 动手练习

在本地浏览器打开 [钱包确认页](examples/wallet/index.html)，切换场景后使用按钮。按[验收说明](examples/wallet/brief.md)核对结果。主题来自 [tokens.css](design-system/tokens.css)，跟随系统设置。

在仓库根目录运行以下命令。前两条只需 Python 3，后两条需要安装 Python Playwright 和 Chrome。完整验证先安装 requirements.txt 中的依赖，其中 PyYAML 用于运行 `python3 scripts/test_skill_metadata.py`。

```sh
python3 scripts/check.py
python3 skills/moka-color-system/scripts/contrast.py '#165c45' '#ffffff'
python3 scripts/test_wallet.py
python3 scripts/test_studio.py
```

## 专项技能索引

| 调用名 | 方向 | 使用时机 |
|---|---|---|
| [$moka-product-analysis](skills/moka-product-analysis/SKILL.md) | 需求分析 | 将产品想法或 PRD 拆为用户任务、业务约束和可测试的验收条件 |
| [$moka-competitor-analysis](skills/moka-competitor-analysis/SKILL.md) | 竞品分析 | 在同一任务下比较竞品的入口、操作成本、错误恢复与设计取舍 |
| [$moka-ux-research](skills/moka-ux-research/SKILL.md) | 用户研究 | 规划访谈及可用性测试，整理真实观察并区分证据与产品假设 |
| [$moka-information-architecture](skills/moka-information-architecture/SKILL.md) | 信息架构 | 梳理站点或 App 的内容层级、导航分组、页面归属及权限入口 |
| [$moka-user-flow](skills/moka-user-flow/SKILL.md) | 用户流程 | 绘制用户路径与系统分支，明确退出、恢复、重试及重复提交规则 |
| [$moka-wireframe](skills/moka-wireframe/SKILL.md) | 低保真原型 | 在确定视觉风格前设计页面骨架、信息优先级及关键操作位置 |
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
| [$moka-figma-design](skills/moka-figma-design/SKILL.md) | Figma 设计稿 | 在 Figma 中创建或调整原生可编辑画板、组件、变量与 Auto Layout |
| [$moka-figma-to-code](skills/moka-figma-to-code/SKILL.md) | 设计稿转代码 | 将指定 Figma 节点还原为现有项目组件，完成状态接入和对照验收 |
| [$moka-accessibility](skills/moka-accessibility/SKILL.md) | 无障碍验收 | 审查界面的键盘路径、焦点、可访问名称、读屏反馈及对比度 |
| [$moka-ui-audit](skills/moka-ui-audit/SKILL.md) | 设计验收 | URL 匹配、截图对比、问题定位和双图报告 |
| [$moka-visual-regression](skills/moka-visual-regression/SKILL.md) | 视觉回归 | 对照基准图和实现截图排查布局、字体、色彩与状态差异 |
| [$moka-design-review](skills/moka-design-review/SKILL.md) | 设计评审 | 对已有产品做综合 UI 与 UX 评审，按任务影响给出可执行的修正意见 |
| [$moka-design-quality](skills/moka-design-quality/SKILL.md) | 出稿质量检查 | 新页面或改版提交评审前，检查尺寸、主题、状态、证据与未关闭缺陷 |
| [$moka-design-handoff](skills/moka-design-handoff/SKILL.md) | 研发交付 | 将已确认的 Figma 页面整理为可实现的研发任务 |
| [$moka-figma-library](skills/moka-figma-library/SKILL.md) | Figma 组件与变量库 | 准备 Figma 公共库、变量映射、组件集与实例升级 |
| [$moka-design-style](skills/moka-design-style/SKILL.md) | 品牌与视觉方向 | 设计新界面、重做视觉风格或去除模板化装饰 |
| [$moka-content-design](skills/moka-content-design/SKILL.md) | 产品文案 | 设计按钮、空状态、校验、错误和多语言反馈 |
| [$moka-icon-design](skills/moka-icon-design/SKILL.md) | 图标规范 | 绘制或验收 SVG、纯图标按钮和方向性图标 |
| [$moka-asset-management](skills/moka-asset-management/SKILL.md) | 素材管理 | 整理插图、图片、动效和字体并准备发布 |
| [$moka-design-version](skills/moka-design-version/SKILL.md) | 设计版本管理 | 冻结基准、同步变更、恢复上一版本 |
| [$moka-design-lint](skills/moka-design-lint/SKILL.md) | 设计稿静态检查 | 批量检查 Figma 节点或交付清单的布局和命名 |
| [$moka-design-system-sync](skills/moka-design-system-sync/SKILL.md) | 设计系统同步 | 核对 Storybook、CSS、JSON 和 Figma 变量的一致性 |
| [$moka-design-retest](skills/moka-design-retest/SKILL.md) | 修复复验 | 收到修复版本或历史走查报告时比较前后问题 |
| [$moka-design-performance](skills/moka-design-performance/SKILL.md) | 体验性能 | 验收资源、加载体验、动画流畅性和低性能设备 |

## 原始 Token 库

[打开交易主题预览](design-system/library/index.html) · [接入与更新](design-system/library/README.md) · [完整 CSS](design-system/library/tokens.css)

可按名称、引用或色值搜索，切换深浅色、涨跌偏好，复制变量及当前值。独立于 Grove、Ink、Wave。

## 公共组件库

[公共组件库](design-system/catalog/index.html) · [操作与验收](design-system/catalog/README.md) · [现货交易工作台](design-system/trading/index.html)

40 个 UI 分组均提供可复制的独立原型与三端标注，另有 59 个扩展模板。用 `python3 scripts/test_samples.py` 复核原型。本地演示支持离线运行，原站 233 个 UI 示例支持按需加载。用 `python3 scripts/test_catalog.py` 检查目录与模拟交易。

[本地登录页缺口评审](examples/login/review.md) 展示如何从现有演示反查遗漏。

## Motion Studio

[启动与交付指南](workflows/motion.md) · [打开工作台](motion-studio/index.html) · [交互实验](motion-studio/index.html?shelf=lab) · [Web 增长](motion-studio/index.html?shelf=growth) · [开源案例](motion-studio/index.html?shelf=projects)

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
