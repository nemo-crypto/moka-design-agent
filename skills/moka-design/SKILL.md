---
name: moka-design
description: 为跨阶段界面设计、改版及 Web3 钱包、交易所、DEX、DeFi 业务设计选择工作流并协调交付。
---

# 设计总入口

## 本次交付要求

- **输入** 目标用户、主任务、平台与交付范围
- **产物** 按阶段组织的方案、决策依据和交付索引
- **验收** 主路径、失败恢复与未验证条件均能追溯到具体产物

## 执行说明

先确定要交付的对象和完成条件。实际产品有既定组件库或设计稿时先读它们。若用户只要某个阶段，直接完成该阶段。以下路径以当前 SKILL.md 的真实位置为起点，同级目录是其余 Moka 技能。按需读取，避免逐个运行全部模块。

复用公共组件先查[组件模板规范](../moka-component-design/SKILL.md)，仅标注本次用到的属性、平台和异常行为。

[设计约束、实现偏差与质量趋势](../../workflows/quality-guide.md)

[按业务场景推荐并演练](../../workflows/rehearsal.md)

[选择原型画布与交付方式](../../workflows/prototype-builder.md)

[技能协作与交接条件](../../workflows/skill-routing.md)

## 先选择本次范围

需要比较入口时使用[本地指南](../../design-system/guide/index.html)或从项目根目录运行 `node design-system/guide/rules.js "脱敏后的设计需求"`。规则只提供候选；用户点名的技能、真实交付目标和已有项目约定优先。不要把候选当成已调用的技能。

| 模式 | 触发条件 | 完成条件 |
|---|---|---|
| Quick 局部 | 只改字号、颜色、控件或动效参数 | 沿用现有组件，验证改动和受影响状态，报告差异即可 |
| Standard 单页 | 单页设计或完整组件 | 主路径、异常恢复、适用设备和主题、可查看的结果 |
| Full 跨阶段 | 多页流程或产品重构 | 以任务 ID 串联需求、页面、状态与研发交付 |
| Audit 验收 | 走查、复验或发布验收 | 按指定范围核实基准、证据和未测项，只有明确要求修复时才改实现 |

先按用户要求的产物选一个主技能。局部操作直接进入专项，跨阶段再按依赖增补。只做评审时，已有历史报告优先用修复复验，有 URL 用 UI 走查采集，只有图片用视觉回归，只有设计方案用设计评审。复验需要新截图时复用走查采集一次。局部改变了提交、资金或权限逻辑时，额外核对失败、重复提交和恢复路径。

钱包、交易所、DEX、DeFi 和链上反馈按 [Web3 工作流](../../workflows/web3-design.md)选业务分支。已有设计只调动效时直接用对应动效专项。

## 出稿前检查

遇到 iPhone Duo、折叠、跨屏、分屏或姿态切换，按[折叠屏方案](../../workflows/foldable.md)选择窗口和连续性测试。已有图层数据可用[画板检查](../../design-system/guide/index.html#lint)定位越界与遮挡。

跨端页面默认交付 Desktop 1440×900、iPad 1024×768、H5 768×1024 三套。手机优先任务采用 390×844 主稿和手机边界复核，已有项目和用户指定尺寸优先。逐层分开标注宽、高及重排规则，执行[三尺寸规范](../moka-responsive-design/SKILL.md)。

页面设计先按[页面出稿规范](../../workflows/page-readiness.md)核对适用风险。调用[国际化与极端内容](../moka-localization-design/SKILL.md)定义文案边界、换行、重排与回退。单语页面检查动态内容，不增加未要求的切换入口。结构变化必须落实到稿件，交付时列证据和未测范围。

## 主题默认值

局部任务沿用项目已有主题与切换入口。新页面默认交付浅色和深色。按设备与状态配对，提供双向主题切换并验证状态保留。单独组件展示两套主题，不在每个组件上重复放切换器。用户明确要求单主题时按其要求交付。

## 页面完整性

页面出稿、改版或全量评审时，先按[交互设计](../moka-interaction-design/SKILL.md)盘点所有入口，包括次级链接、空态按钮、弹层、权限、返回和系统事件。把动作、接口结果、反馈和恢复写入[状态表](../../templates/states.md)。按需生成检查清单，交付前反查遗漏。只做局部视觉调整时聚焦受影响状态。

## 选择路径

用户提供已开发页面 URL 并要求设计验收、UI 走查或截图对比，直接执行 [UI 走查验收](../moka-ui-audit/SKILL.md)，优先复用已登记的设计基准。

- 新产品或从零设计：明确核心任务和失败成本，梳理信息架构与用户流程，再画线框。根据目标补视觉方案、交互和可运行界面。
- 已有页面改版：先评审现状，定位影响任务的具体问题。保留既有数据与路由，改动后对照原画面复查。
- Figma 交付：要求自动出稿时调用 $moka-figma-design 写入原生画板、回读检查并返回节点链接，目标为实现代码时选择 figma-to-code。明确工具能力及写入目标。
- 组件库建设：先核对现有变量与命名，依次设计颜色、排版、语义变量与组件变体，用一个实际页面验证复用。
- 发布前验收：选择交互、移动端、响应式、无障碍或视觉回归。按影响报告证据和未测范围。

## 阶段交接

正式出稿评审前运行 $moka-design-quality，研发交付时按 $moka-design-handoff 输出说明。有历史问题基准时使用 $moka-design-retest。只有调整公共库时才执行同步预览。

为每个关键任务保留场景 ID，沿用到页面状态、组件和测试记录。按现有项目结构交付文件。新项目缺少偏好时，使用合成数据制作本地可操作原型，注明假设。未指定品牌时根据受众选择视觉语言，不强行套用示例外观。已有明确需求时直接产出成果，不停留在计划。

完成时列出可打开的产物、已验证场景、待验证项。工具或设备不可用时保留可复现步骤，不能宣称已写入 Figma、完成真机测试或上线。

## 专项入口

- [需求分析](../moka-product-analysis/SKILL.md) · 将产品想法或 PRD 拆为用户任务、业务约束和可测试的验收条件
- [竞品分析](../moka-competitor-analysis/SKILL.md) · 在同一任务下比较竞品的入口、操作成本、错误恢复与设计取舍
- [用户研究](../moka-ux-research/SKILL.md) · 规划访谈及可用性测试，整理真实观察并区分证据与产品假设
- [信息架构](../moka-information-architecture/SKILL.md) · 梳理站点或 App 的内容层级、导航分组、页面归属及权限入口
- [用户流程](../moka-user-flow/SKILL.md) · 绘制用户路径与系统分支，明确退出、恢复、重试及重复提交规则
- [低保真原型](../moka-wireframe/SKILL.md) · 在确定视觉风格前设计页面骨架、信息优先级及关键操作位置
- [视觉设计](../moka-visual-design/SKILL.md) · 为界面建立视觉方向，设计高保真布局、图形语言与内容层级
- [字体排版](../moka-typography/SKILL.md) · 优化中英文混排、数字对齐、字号层级、字重与换行规则
- [色彩体系](../moka-color-system/SKILL.md) · 建立亮暗主题语义色与可读性配色，检查实际前景背景组合
- [设计变量](../moka-design-tokens/SKILL.md) · 将视觉规范映射为 Figma Variables、语义 Token 和前端 CSS 变量
- [组件设计](../moka-component-design/SKILL.md) · 定义可复用组件的结构、变体、交互状态与设计代码接口
- [响应式布局](../moka-responsive-design/SKILL.md) · 处理跨宽度布局重排、断点选择、表格溢出和内容保留策略
- [移动端体验](../moka-mobile-design/SKILL.md) · 针对 iOS、Android 与移动 Web 设计触控、输入、导航与系统中断体验
- [交互设计](../moka-interaction-design/SKILL.md) · 规范单个页面或控件的触发、即时反馈、异步状态和撤销行为
- [动效设计](../moka-motion-design/SKILL.md) · 定义转场与微交互的触发条件、时序、打断和减少动态效果方案
- [Figma 设计稿](../moka-figma-design/SKILL.md) · 在 Figma 中创建或调整原生可编辑画板、组件、变量与 Auto Layout
- [设计稿转代码](../moka-figma-to-code/SKILL.md) · 将指定 Figma 节点还原为现有项目组件，完成状态接入和对照验收
- [无障碍验收](../moka-accessibility/SKILL.md) · 审查界面的键盘路径、焦点、可访问名称、读屏反馈及对比度
- [视觉回归](../moka-visual-regression/SKILL.md) · 对照基准图和实现截图排查布局、字体、色彩与状态差异
- [设计评审](../moka-design-review/SKILL.md) · 对已有产品做综合 UI 与 UX 评审，按任务影响给出可执行的修正意见

## 设计与交付专项

- [出稿质量检查](../moka-design-quality/SKILL.md) · 新页面或改版提交评审前，检查尺寸、主题、状态、证据与未关闭缺陷
- [研发交付](../moka-design-handoff/SKILL.md) · 将已确认的 Figma 页面整理为可实现的研发任务
- [Figma 组件与变量库](../moka-figma-library/SKILL.md) · 准备 Figma 公共库、变量映射、组件集与实例升级
- [品牌与视觉方向](../moka-design-style/SKILL.md) · 设计新界面、重做视觉风格或去除模板化装饰
- [产品文案](../moka-content-design/SKILL.md) · 设计按钮、空状态、校验、错误和多语言反馈
- [图标规范](../moka-icon-design/SKILL.md) · 绘制或验收 SVG、纯图标按钮和方向性图标
- [素材管理](../moka-asset-management/SKILL.md) · 整理插图、图片、动效和字体并准备发布
- [设计版本管理](../moka-design-version/SKILL.md) · 冻结基准、同步变更、恢复上一版本
- [设计稿静态检查](../moka-design-lint/SKILL.md) · 批量检查 Figma 节点或交付清单的布局和命名
- [设计系统同步](../moka-design-system-sync/SKILL.md) · 核对 Storybook、CSS、JSON 和 Figma 变量的一致性
- [修复复验](../moka-design-retest/SKILL.md) · 收到修复版本或历史走查报告时比较前后问题
- [体验性能](../moka-design-performance/SKILL.md) · 验收资源、加载体验、动画流畅性和低性能设备

## 使用 Moka 设计系统时

若项目选用 Moka，参考[接入指南](../../design-system/README.md)。先选一套风格，在钱包示例复核层级，再按任务选择色彩、排版、组件或布局技能。

## 专项验收

单主题需求将同一个 --themes light 或 --themes dark 参数传给状态表、国际化矩阵、Figma frames-check 和发布清单。UI 走查清单只登记本次实际要求的主题。

仅走当前任务需要的分支。用户指定单主题时，交付检查也要接受同一范围。

涉及折叠设备时按[折叠屏验收](../../workflows/foldable.md)记录窗口、姿态与切换前后状态。模拟和真机证据分开。

## 回归条件

单主题与双主题分别跑同一需求，检查任务入口、发布清单和复验范围是否始终一致。

列出实测与未测项，模拟单列。正式验收按[公共规则](../../workflows/trace.md)登记 `skill/design`。

## 动效专项

涉及多个动效阶段时从 [Motion Studio](../moka-motion-design/SKILL.md) 进入。

- [基础交互](../moka-motion-interaction/SKILL.md) · button、switch、focus、swipe、drag
- [页面与浮层转场](../moka-motion-transition/SKILL.md) · page、sheet、dialog、popover
- [状态反馈](../moka-motion-feedback/SKILL.md) · success、paid、loading、error、skeleton、progress、toast、pull
- [品牌演绎](../moka-motion-brand/SKILL.md) · logo
- [营销动效](../moka-motion-marketing/SKILL.md) · reward
- [数据变化](../moka-motion-data/SKILL.md) · number、chart、rank
- [滚动叙事](../moka-motion-scroll/SKILL.md) · scroll
- [矢量资源](../moka-motion-vector/SKILL.md) · 本地服务中导入 Lottie JSON 或 Rive 文件
- [三维空间](../moka-motion-3d/SKILL.md) · cube
- [视频导出](../moka-motion-video/SKILL.md) · 导出菜单 MP4、GIF、WebM
- [逐帧复验](../moka-motion-review/SKILL.md) · scripts/motion_review.py
- [动效研发交付](../moka-motion-handoff/SKILL.md) · 完整交付包 ZIP
