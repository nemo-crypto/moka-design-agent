# Moka 模块验收清单

运行环境与交付步骤见[操作指南](release.md)。从仓库根目录运行 `python3 scripts/verify.py --browsers`。附加 `--online` 才会访问 Storybook 颜色页面。运行完成后查看 `artifacts/checks.json` 的任务、结果、耗时和最后一段日志。

| 阶段 | 已提供的工具或材料 | 验收时需要确认 |
|---|---|---|
| 需求与研究 | [调研表](../templates/discovery.md)、[需求简报](../templates/brief.md) | 每条假设对应用户、任务和证据。待验证的判断单独列出 |
| 设计风格 | [样式工作台](../design-system/index.html)、[色彩检查](../scripts/check.py) | 在明暗模式复核标题、数字、正文和辅助文字。图片与渐变背景需要逐处取样 |
| Token 一致性 | [远端色板检查](../scripts/check_story_colors.py)、[变量生成](../skills/moka-figma-design/scripts/library.py) | 两端名称、明暗声明及计算结果逐项核对。远端不可达记为未测 |
| Figma 公共库 | [同步测试](../scripts/test_sync.py)、[节点检查](../scripts/figma-lint.js) | 本地模拟验证重复执行及类型冲突。云端执行前保存版本，执行后回读模式、别名、绑定和实际画板 |
| 公共组件 | [目录](../design-system/catalog/index.html)、[原站模板测试](../scripts/test_samples.py)、[扩展模板测试](../scripts/test_common.py) | 40 组原站对照和 59 组扩展均验证示例复用。功能接入前另验真实接口、权限、错误恢复和键盘顺序 |
| 表格、选择、上传 | [交互测试](../scripts/test_deep.py) | 勾选后往返翻页、编辑金额、万行定位、键盘选择、非法格式。正式上传需另测中断重试、限额与失败提示 |
| 响应式与状态 | [设备配置](../moka.json)、[登录页](../scripts/test_login.py)、[钱包页](../scripts/test_wallet.py) | 22 个宽度用于示例页。设计交付另按三套主视口、双主题、实际状态逐张检查，标明固定和弹性尺寸 |
| 国际化 | [语言包检查](../skills/moka-localization-design/scripts/resources.py)、[布局矩阵](../skills/moka-localization-design/scripts/matrix.py) | 加长文本覆盖按钮、错误、弹层和列表。人工复核 RTL、复数、日期、金额和输入法 |
| 无障碍与性能 | [页面检查](../scripts/inspect_page.py) | 记录采样环境、加载失败与跨域资源限制，人工复核读屏、焦点恢复、弱网和低端机 |
| 研发交付 | [交付表](../templates/handoff.md)、[材料检查](../scripts/quality.py) | 缺状态、错尺寸、缺证据或问题未关闭要退回。自动检查通过后仍需人工核实业务正确性 |
| UI 走查 | [走查说明](../skills/moka-ui-audit/SKILL.md)、[合成样例测试](../scripts/test_ui_audit.py) | 核对 URL、主题、视口和遮盖区域。带查询或片段的旧 URL 需重新绑定基准。报告中逐项关联设计图、实现图和修正意见 |
| 复验与版本 | [判断规则](../skills/moka-ui-audit/scripts/review.py)、[反向测试](../scripts/test_release.py) | 保留原报告，按规则 ID 复验。基准变化需重审，本次未检出需人工确认，关闭时补齐 proof |

## 逐模块复查

下表用于定位检查项。脚本位于 scripts，具体通过情况以本次运行记录为准。人工项需按项目留证。

| 技能 | 复查动作与预期 | 检查方式 |
|---|---|---|
| [总入口](../skills/moka-design/SKILL.md) | 同一需求切换单双主题，核对交付清单是否随之变更 | test_figma.py 和 test_localization.py，另核交付范围 |
| [产品分析](../skills/moka-product-analysis/SKILL.md) | 一次超时后重试两次，成功数按同一业务单据去重 | discovery.py 检查记录，人工核对埋点和结果 |
| [竞品研究](../skills/moka-competitor-analysis/SKILL.md) | 相同地区和权限对照入口，无法访问单列未知 | discovery.py 检查记录，人工保留日期与截图 |
| [用户研究](../skills/moka-ux-research/SKILL.md) | 反例和过期访谈在新版本标待复核 | discovery.py 检查记录，人工核对原始记录 |
| [信息架构](../skills/moka-information-architecture/SKILL.md) | 复制同名二级页面深链后返回，核对父级与面包屑 | discovery.py 检查记录，人工对照路由 ID |
| [用户流程](../skills/moka-user-flow/SKILL.md) | 断网后恢复，先查原操作结果再决定是否重试 | discovery.py 检查记录，人工核对状态图和重复提交 |
| [线框](../skills/moka-wireframe/SKILL.md) | 长错误提示出现后，三套尺寸仍能操作重试和返回 | 人工核对可达路径 |
| [风格](../skills/moka-design-style/SKILL.md) | 固定数据和宽度切换密度，比较首屏完整行数 | 人工记录布局取舍 |
| [视觉](../skills/moka-visual-design/SKILL.md) | 长标题与空列表同时出现，检查主操作是否仍突出 | 人工对照双主题 |
| [排版](../skills/moka-typography/SKILL.md) | 区分网页根字号、浏览器缩放和系统字号 | test_component_access.py 仅覆盖根字号 |
| [色彩](../skills/moka-color-system/SKILL.md) | 浅深主题分别对照变量声明和实际解析值 | check_story_colors.py，图片背景另测 |
| [变量](../skills/moka-design-tokens/SKILL.md) | 同值别名替换时核对依赖清单 | test_sync.py，另核对实际引用 |
| [图标](../skills/moka-icon-design/SKILL.md) | RTL 下检查前进箭头翻转，品牌图形保持不变 | 人工检查图形与焦点 |
| [组件](../skills/moka-component-design/SKILL.md) | 拖动列宽时第二指针不能接管，取消恢复旧值 | test_deep.py |
| [交互](../skills/moka-interaction-design/SKILL.md) | 无效输入提交后检查焦点、错误关联和原生有效性 | test_deep.py，另查接口结果 |
| [文案](../skills/moka-content-design/SKILL.md) | 上传损坏图片后保留选择入口，说明重选原因 | test_deep.py，人工核对可理解性 |
| [国际化](../skills/moka-localization-design/SKILL.md) | 删掉嵌套分支内的时间或金额格式化变量 | test_resources.py 必须报错 |
| [适配](../skills/moka-responsive-design/SKILL.md) | 固定视口缩小内容区，区分组件横滚与页面横滚 | test_sizing.py 和 test_component_access.py，实际业务容器另测 |
| [移动端](../skills/moka-mobile-design/SKILL.md) | 系统返回、验证码自动填充、键盘遮挡 | 真机人工验收 |
| [动效](../skills/moka-motion-design/SKILL.md) | 动画中切后台再返回，检查遮罩和焦点释放 | 人工核对中断前后 |
| [无障碍](../skills/moka-accessibility/SKILL.md) | 320px 下主题、方向、根字号交叉检查 | test_component_access.py，读屏另测 |
| [素材](../skills/moka-asset-management/SKILL.md) | 独立替换备用图和暗图后分别报错 | test_delivery.py |
| [画板](../skills/moka-figma-design/SKILL.md) | 一个实例不可读时继续回读剩余实例 | test_delivery.py 模拟 |
| [组件库](../skills/moka-figma-library/SKILL.md) | 异常后再次预览，只处理剩余变更 | test_sync.py，云端另验 |
| [系统同步](../skills/moka-design-system-sync/SKILL.md) | 区分远端独有项与应删除项，保留引用迁移记录 | 人工确认 legacy 清单 |
| [设计转实现](../skills/moka-figma-to-code/SKILL.md) | 对照组件实例和源码定位硬编码覆盖 | 人工按节点 ID 复核 |
| [设计检查](../skills/moka-design-lint/SKILL.md) | 旋转和嵌套裁剪节点需说明跳过原因 | test_figma.py 模拟，另查 skipped |
| [性能](../skills/moka-design-performance/SKILL.md) | 持续更新时不能把超时写成零毫秒 | test_inspect.py |
| [界面走查](../skills/moka-ui-audit/SKILL.md) | 同名规则缺 ID 时须在截图前中止 | test_review_boundaries.py |
| [视觉回归](../skills/moka-visual-regression/SKILL.md) | 替换同尺寸截图后禁止沿用旧结论 | test_release.py |
| [评审](../skills/moka-design-review/SKILL.md) | 同一问题跨两个端，分别统计组数、位置和场景 | test_delivery.py |
| [复验](../skills/moka-design-retest/SKILL.md) | 像素比不同的同名场景不得直接比较 | test_delivery.py |
| [版本](../skills/moka-design-version/SKILL.md) | 换版、替换同尺寸截图或改写证据后需复核 | test_trace.py |
| [交付](../skills/moka-design-handoff/SKILL.md) | 删除字段、增加重复表头、错列时拒绝交付 | test_trace.py 和 test_release.py |
| [质量](../skills/moka-design-quality/SKILL.md) | 全部豁免不计作验收通过，检查中断核对进度 | test_trace.py 和 checks-progress.json |
| [基础交互](../skills/moka-motion-interaction/SKILL.md) | 按住移出、连续反向操作、Tab 和触控取消后，焦点与最终值正确。 | 工作台预览与专项人工复核 |
| [页面与浮层转场](../skills/moka-motion-transition/SKILL.md) | 半程按 Escape、浏览器返回、重复打开时只保留一个可交互层。 | 工作台预览与专项人工复核 |
| [状态反馈](../skills/moka-motion-feedback/SKILL.md) | 断网、晚到回包、重复提交、取消、减少动态效果后仍能读到状态。 | 工作台预览与专项人工复核 |
| [品牌演绎](../skills/moka-motion-brand/SKILL.md) | 浅深背景和最小显示尺寸都能识别，跳过播放后可直接进入产品。 | 工作台预览与专项人工复核 |
| [营销动效](../skills/moka-motion-marketing/SKILL.md) | 连续点击与恢复后台不重复发放，减少动态效果时保留静态奖励明细。 | 工作台预览与专项人工复核 |
| [数据变化](../skills/moka-motion-data/SKILL.md) | 零值、负值、短时间连续更新和排序变化不丢数据，不逐帧播报。 | 工作台预览与专项人工复核 |
| [滚动叙事](../skills/moka-motion-scroll/SKILL.md) | 反向滚动、锚点跳转和改变窗口后无内容遮挡与滚动陷阱。 | 工作台预览与专项人工复核 |
| [矢量资源](../skills/moka-motion-vector/SKILL.md) | 分别复核初始帧、暂停、恢复、销毁及缺资源降级，不能把内置 Canvas 导出当成矢量转换。 | 工作台预览与专项人工复核 |
| [三维空间](../skills/moka-motion-3d/SKILL.md) | 从正面、侧面和旋转终点检查遮挡、穿模、比例及降级静帧。 | 工作台预览与专项人工复核 |
| [视频导出](../skills/moka-motion-video/SKILL.md) | 核对解码、尺寸、帧数、开始和结束画面；GIF 调色误差单独记录。 | 工作台预览与专项人工复核 |
| [逐帧复验](../skills/moka-motion-review/SKILL.md) | 不同分辨率、帧数和实际内容变化都要分别标记，未取得实现视频时不得声称已通过。 | 工作台预览与专项人工复核 |
| [动效研发交付](../skills/moka-motion-handoff/SKILL.md) | 离线打开后重放，按相同参数核对首尾；未执行云端写入时保留未关联状态。 | 工作台预览与专项人工复核 |
