# Figma 自动出稿与验收

页面交付按[三尺寸规范](../skills/moka-responsive-design/SKILL.md)核对各端布局及逐层 W/H 表。对照父容器伸缩、内容增高和滚动结果。缺稿或尺寸行为未知时列为待确认，不能从单张截图推断固定宽高。

在 Codex 中打开本仓库，使用已登录的 Figma MCP 连接。新会话中调用 `$moka-figma-design`。若未识别，直接指定[技能文件](../skills/moka-figma-design/SKILL.md)。不需要在仓库里填写访问令牌。

| 目标 | 发送给 Codex 的需求 |
|---|---|
| 首次验证 | 新建一份 Moka 明暗双主题公共控件样板，检查输入框、分段选择器与按钮，交付画板链接。 |
| 新建其他设计 | 生成通用文件上传弹窗，包含拖入、上传中、失败重试、成功四态，桌面 480px、手机 358px。 |
| 更新已有稿 | 附 Figma 节点链接，说明只修改哪个实例、要改什么、哪些必须保持不变。 |
| 原型交互 | 明确触发条件、目标状态、关闭与返回行为，要求验证连线。 |

首次验证在 Figma 中选中右侧实例，切换 State。检查输入框空态与填写态文案不同，分段选择器只有一个选中项。检查主按钮填充绑定到 color-bt1。基线脚本包含 16 个浅色变量，双主题交付还需绑定深色副本，未同步全部变量库。原生组件的属性切换不等同于可运行表单。

本地脚本只生成执行参数。实际读写由 Codex 在本次会话调用 Figma MCP 完成。没有后台监听或双向自动同步。访问中断时保留文件链接与最后成功节点，恢复连接后先检查再继续。

## Figma 与代码协作

1. 指定文件节点、目标仓库、页面路径与视口。设计稿缺失时，明确哪部分根据截图估算。
2. 用 $moka-figma-design 核对原生实例、Auto Layout、变量和暗色主题。若只要求开发，读取设计上下文即可，无需修改源稿。
3. 用 $moka-design-tokens 和 $moka-component-design 填写[组件映射](../templates/states.md)。列出设计与现有代码冲突点，优先复用现有组件。
4. 用 $moka-figma-to-code 实现界面，运行项目构建与测试。用 $moka-visual-regression 对齐数据、字体、视口和截图，附上差异记录与实际修改文件。

## 已有登录稿的双主题补稿

当前浅色稿为 Desktop、Mobile 默认、Mobile 登录中、Mobile 失败。补稿前在本次交付的 Figma 文件中重新核对画板名称、尺寸、ID 和变量，确认未出现同名副本。仅对原结构使用[配对脚本](../examples/login/figma-pair.js)。脚本尚未在云端执行。

1. 运行 `python3 skills/moka-figma-design/scripts/prepare.py --theme dark --keys color-bg color-bg1 color-bg2 color-t1 color-t2 color-black color-bt1 color-p1 color-l1 color-p3` 获取颜色对象。
2. 每次在 use_figma 代码前声明 const sourceId 为核验后的浅色节点 ID，const darkTokens 为上述 JSON 对象。拼接配对脚本，先做一张再回读。若返回 inspect-existing，先检查现有稿，禁止自动覆盖。
3. 核对两个切换按钮的 destinationId、错误状态、图标、金色按钮文字和同一输入值。取两张截图并修正后再继续其余画板。未完成回读前不要声明已交付。

## 页面适配

按[页面出稿规范](page-readiness.md)从需求到验收核对适用组合。用 $moka-localization-design 记录内容重排、语言切换、回退及真实证据。
