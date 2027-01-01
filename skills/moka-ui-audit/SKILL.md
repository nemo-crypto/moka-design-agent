---
name: moka-ui-audit
description: 收到已开发页面 URL，要求设计验收、UI 走查、Figma 还原度核对、截图找不同、双图问题报告或修复复验时使用。自动匹配已绑定设计基准，使用 Playwright 采集证据并输出 HTML、PDF 与问题数据。
---

# 从页面 URL 做设计验收

## 本次交付要求

- **输入** 获准检查的页面、环境和设计基准
- **产物** 按场景归档的证据、偏差与未测项
- **验收** 每项可定位到页面状态和实际证据，敏感数据已脱敏

## 01 只给 URL 时

先解析本文件的真实路径，再从其所在目录向上两级定位 Moka-Design 根目录，核对 moka.json 和 scripts/check.py，脚本为 `skills/moka-ui-audit/scripts/audit.py`。在仓库根目录执行。需要 Python 3.11+ 和 Chrome。在仓库根目录使用独立虚拟环境，按 `python3 -m pip install -r requirements.txt` 安装锁定依赖。下列网址为占位，实际只访问用户指定的页面。

```sh
tool=skills/moka-ui-audit/scripts/audit.py
python3 "$tool" 'https://example.com/login' --pdf
```

1. 先查项目交付记录、当前对话里的设计节点和已绑定的 page.json。匹配键保留协议、域名、端口和路径，对查询参数和片段生成摘要再区分。旧的带参数基准须确认后重新绑定，参数顺序不同也会分开。目录名是该键 UTF-8 的 SHA256 前 16 位。参数影响语言、数据、页签或角色时必须另选场景，用 --base 指定独立基准目录，核实后再比较。
2. 首次关联按下一节操作。没有唯一设计依据时仍生成实现证据及可见问题，列出缺失场景，只需用户补一个 Figma 页面链接或原稿目录。不可把线上截图存为设计基准。旧版与新版冲突时列明版本，不自动覆盖。
3. 只读、全新临时会话。不得使用用户真实 Cookie、提交表单、触发支付、自动授权或越过登录限制。登录墙、验证码、跳转、地区限制和页面不可用都记录阻塞，不能用登录页冒充目标。采集前确认演示数据可用于报告，敏感页面先配置遮盖或改用脱敏环境。禁止把含密钥的地址写进台账或对外发送证据。
4. 运行命令后读取输出目录中的 audit.json、原图和差异图。逐项执行第 03、04 节。自动生成的是初稿，不能未经查看就交付验收通过。

## 02 绑定 Figma 与实现

已提供 Figma 时使用 Figma MCP 读取目标节点及画板元数据，确认版本、状态、文案、字体、主题、语言、宽高和变量。按原始 Frame 导出不透明 1× PNG，去掉画布背景、标注、浏览器边框和设备外壳。MCP 预览若被缩放，重新取原尺寸导出；无法读取则记录缺稿。仅有图片时保留用户提供的原文件并写来源，不能编造设计数值。

首次执行 `python3 "$tool" 'https://example.com/login' --init`，得到新建的 `artifacts/designs/<路由标识>/page.json`，已有文件不会覆盖。把基准 PNG 放在同目录，以场景 id 命名。默认 desktop-light、desktop-dark、ipad-light、ipad-dark、h5-light、h5-dark，视口依次 1440×900、1024×768、768×1024。按[三套画板规则](../moka-responsive-design/SKILL.md)覆盖尺寸。缺图保留场景，按缺失交付。新增版本另建 --base 目录。以下是一条 cases 记录示例，数值仅演示格式。

```json
{
  "id": "desktop-light", "size": [1440,900], "theme": "light",
  "source": "登录页 v3 · 已确认", "state": "未输入",
  "locale": "zh-CN", "lang": "zh-CN", "ready": "form button",
  "themeSelector": "html[data-theme=light]", "wait": 500, "touch": false,
  "mask": [".live-clock"],
  "checks": [{
    "selector": "form button", "name": "登录按钮",
    "box": [520,540,400,48], "expect": {"x":520,"width":400,"height":48,"fontSize":"16px"},
    "tolerance": 1, "level": "P2", "fix": "检查表单内边距、按钮最小高度及字号变量。"
  }]
}
```

可选 node 填 Figma 节点 HTTPS 链接。box 为视口左上角起算的 x、y、宽、高。几何期望用 CSS px 数字，样式取浏览器计算值，可核对 fontSize、lineHeight、fontWeight、color、backgroundColor、borderRadius、padding、gap。仅从设计标注或可核实的图层属性填入。按设计意图调整容差。mask 逐项注明遮盖依据，核对两侧实际覆盖范围，不能遮掉待验控件。

## 03 采集与复核

脚本按 CSS 视口、默认 DPR 1、浏览器主题偏好和语言启动独立上下文，等待 ready、字体及两次连续截图。默认检查首屏，固定动画和光标，尺寸不符不拉伸。页面手动主题优先时必须核对实际主题，建议配置 themeSelector。滚动长页、弹窗、键盘、不同数据和非默认交互须另外采集，不能用首屏代替。

### 长页与证据保护

核对页面总高度与实际截图高度，按需在 cases 中增加下列独立场景，分别导出同名 PNG。

| 方式 | 场景配置 | 验收重点 |
|---|---|---|
| 整页 | `{"id":"long-light","theme":"light","size":[390,844],"fullPage":true}` | size 是浏览器视口。基准宽度同视口，高度同整页。按页面原点标注。超过 16000px 或 3200 万像素时改为分段采集 |
| 定点滚动 | `{"id":"middle-dark","theme":"dark","size":[390,844],"scrollY":600}` | 按滚动后的可视区标注，检查吸顶、悬浮按钮和吸底遮挡。位置超出可达范围时记录阻塞 |

两种模式不能同时启用。整页截图不会逐屏触发懒加载，虚拟列表、内层滚动和无限流需单独复核。用 wait 留出稳定时间。检查横向溢出和明暗截图重复警告，必要时通过已确认主题的演示页复拍。

遮盖目标缺失、不可见或位置变化时停止采集。两侧按实现位置遮盖，原稿敏感信息位置不同时须事先单独脱敏。两次截图不稳定时不保存图片，先处理动态数据再采集。

| 检查层 | 设计师核查内容 |
|---|---|
| 布局 | 相同位置对齐栅格、侧栏、容器上限、卡片间距、首屏可见量，判断偏移来自父容器还是子节点 |
| 排版 | 字体回退、字重、字阶、行高、基线、数字对齐、换行、截断、RTL 和超长内容 |
| 视觉 | 语义色、背景层级、描边、阴影、圆角、图片比例、图标线宽、暗色浮层、焦点可辨 |
| 组件 | 按[组件规格](../../design-system/catalog/specs.js)核验热区、禁用、焦点、浮层遮挡、滚动边界及安全区 |
| 状态 | 读取[状态表](../../templates/states.md)，用无副作用的本地交互检查悬停、展开、关闭、取消、返回。异常、加载和权限态使用授权演示数据，无法触发标记未测 |
| 适配 | 对照三套主画板；另测 390、320、断点前后 1px、长译文、大字号及横竖屏。没有对应基准的项目只记录实际可见问题。浏览器模拟不得称为真机 |

像素阈值默认 RGB 任一通道差值大于 16，可用 --threshold 调整。差异图红色只表示像素变化。脚本对未匹配规则的剩余区域按 32px 邻接网格聚合，逐项展示聚合后的全部区域。必须查看完整 diff.png，补录遗漏，不可按差异比例直接判定通过。核对动态数据、字体抗锯齿、时间和图片加载后再定性。

## 04 输出与复验

在本次输出目录编辑 audit.json，保留原始证据。每个场景核对 design.png、actual.png、diff.png，按相同坐标框选。修改 issues 的 title、selector、box、detail、fix、level、status、retest。对自动规则以外的问题也可按此结构新增。缺原图时明确缺失。报告编号由场景及问题顺序生成，复验保持原编号映射。

- 标题写具体模块与现象。detail 写触发条件、设计值、实际值、偏差和影响。fix 写可定位的组件、样式属性或 token，推断根因标为待验证。retest 写复现步骤、受影响端、验收条件与复测结果。
- 同一父容器引起的连续偏移合并，列出受影响子项。不同视口保留各自证据。P0 核心任务不可完成，P1 主要信息或操作受阻，P2 可见规格偏差，P3 体验建议。状态用待复核、已确认、已接受差异、已修复、复测未通过。
- 在顶层 verdict 总结是否可交付、阻塞原因与未测范围。存在未核实的关键状态、缺失必需设计图或阻断问题时不得给出全量通过。
- 运行 `python3 "$tool" --render '本次输出目录' --pdf`。检查 HTML 目录跳转、双图放大、PDF 切页与文字。交付 report.html、report.pdf、问题数和阻塞项。报告内嵌图片，分享前检查脱敏。修复后用同一版本基准另跑，按场景、选择器及问题名映射旧编号，在新报告写入前后变化和遗留项，绝不覆盖前次目录。

## 05 报告排版

在 audit.json 顶层 title 填页面名称，verdict 写需要修改的内容。首页使用首个已确认问题的同位置截图。相同标题、选择器、级别、状态与建议合并为一组，保留各端编号链接。自动测得的尺寸差异按属性、设计值、实现值、偏差分列；非数值意见保留原文。用 `--render` 重新排版后核对每页图文，长报告按场景分页。字体优先使用宋体标题、苹方正文，PDF 以生成机器的字体为准。

## 06 扩展采集与复验

- 可选 `--browser chrome|chromium|webkit|firefox` 和 `--dpr 1|2|3`。按 CSS px 输出以对齐 1× 基准，PDF 仍用 Chrome 打印。使用不同 --base 目录隔离项目版本。
- 每个场景可加 `"steps":[{"action":"focus","selector":"input"},{"action":"visible","selector":"form"}]`。支持 hover、focus、visible、原生 details 的 expand。仅授权无副作用的演示页面使用，禁止提交、真实交易和任意脚本。
- mask 对应实现控件，designMasks 是设计中独立的 [x,y,w,h] 矩形数组。两侧遮盖区域合并比较。必须先在源头脱敏，尤其是页面加载失败、重定向、响应式换行或敏感文案超出控件的情况。
- checks 可指定 id、fontFamily、letterSpacing、margin、textAlign、objectFit、opacity、borderColor、boxShadow、rowGap、columnGap、alignItems、clipped、imageLoaded 等预期值。字体族是计算样式，不能证明确切字形来源。
- `--previous 上次目录/audit.json` 生成复验表。保留 uid 作为跨轮标识，UI-序号用于本报告跳转。选择器与名称不稳定时提供规则 id。无选择器的区域会受位置变化影响。工单字段 owner、ticket、version 可手动补录。
- 待复核、证据不全、未关闭问题或主题异常都会改变结论。已接受差异需记录批准依据，不允许擅自把 P0/P1 标为已接受。工具不会自动宣告通过。
- 将已修复或已接受差异的依据写入问题的 `proof` 字段，如 `proof/UI-01-01.md`。填写本报告目录内的相对路径，附修复版本、复测截图或批准记录。使用非纯色 PNG/JPEG，或按[证据格式](../../workflows/acceptance.md)填写版本、负责人、结论。负责人需核实内容。

## 专项验收

对嵌入式组件可辅以 `python3 scripts/inspect_page.py URL --out artifacts/inspect-v1.json`。按 localScroll 复查有意滚动的区域，clipping 和 vertical 需结合设计稿判断是否为预期省略。

themeSelector 应唯一且可见，优先选择页面根节点的主题属性。若加载或等待期间路由改变，先确认实际页面，单独登记目标路由后再采集。

在首次写图前统一应用两类遮盖，缺图及尺寸不符也不得留下未按要求遮盖的截图。

涉及折叠设备时按[折叠屏验收](../../workflows/foldable.md)记录窗口、姿态与切换前后状态。模拟和真机证据分开。

## 回归条件

在抓图前检查规则 ID、选择器预期类型和场景完整性，给出可定位错误。

列出实测与未测项，模拟单列。正式验收按[公共规则](../../workflows/trace.md)登记 `skill/ui-audit`。

## 配对节点证据

在已标记的受控测试页按[采集与对比说明](../../workflows/quality-guide.md)配置 boardRoot。核对 boardStatus 和文件摘要，缺少节点时单列未测项。配置遮盖时只保留遮盖后的截图。
