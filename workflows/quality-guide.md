# 从设计基准到版本质量看板

[Web3 异常与跨端联合验收](joint-review.md)

打开 [A/B 验收](../design-system/guide/index.html#compare)。先导入 [A 基准](../design-system/guide/baseline.json) 和 [B 偏差样例](../design-system/guide/implementation.json)，填入同一环境后生成报告。B 应有五项画板提示，分别为字色、字号、左边缘、垂直间距和内容宽度。节点差异单列，避免与画板提示重复统计。

## 设计约束

在单画板 JSON 的 nodes 内按实际意图选择规则。只在可见、非装饰节点上检测。没有声明规则时不推断设计意图。主题、单位和坐标原点须统一。

| 输入 | 检查规则 |
|---|---|
| alignLeft | 同组首个节点的 x 作为对齐基准。RTL 按实际布局核对，不给右对齐节点添加此项 |
| after 和 gap | 当前 y 减指定节点底边，比较预期垂直间距 |
| contentWidth | 实测内容宽度超过容器时提示复核。滚动区可能允许溢出 |
| tokens 和 bindings | 画板声明基准值，节点绑定属性名到 Token 名。检查缺值、未知 Token 和实际值偏差 |
| 样式 | fontSize、fontWeight、lineHeight、radius、color、background、fontFamily。短或长十六进制与整数 rgb() 可等价比较，其余精确匹配 |

## 网页实现采集

在受控测试页使用合成数据。给画板元素的后代标记 data-moka-id 和 data-moka-role，前者对应设计节点 ID，后者使用 text、button、input、image 或 decoration。只在测试环境加载[采集脚本](../scripts/capture-layout.js)。例如在 Playwright 中执行以下步骤。

\`\`\`python
import json
from pathlib import Path

page.add_script_tag(path='scripts/capture-layout.js')
layout = page.locator('[data-test="board"]').evaluate('(el) => captureLayout(el)')
Path('implementation.json').write_text(json.dumps(layout, ensure_ascii=False), encoding='utf-8')
\`\`\`

等待字体加载和布局稳定，关闭缩放与变换，确保设计与网页使用相同逻辑尺寸。采集器读取边界框、计算样式和显式 ID，不读取表单值、正文或截图。ID 禁用地址和账号。原生界面需通过测试工具另行提供节点数据。

把导出的实现数据放入 B。A 提供的属性才参与跨版本比较。要在 B 独立检查 Token 与间距，另行附上项目约束。多画板拆开比较。缺失、增加、角色变化和位置尺寸变化按 ID 列出。差异需人工判断，不能据此推算还原度百分比。

## 专项与版本复核

先固定验收范围，例如「兑换确认 · 中文 · 390 × 844 · 深色」。版本号写在评审对象中。导入 B 和选择触控标准后再填写专项，修改这些条件会重置专项。金融与国际化各 6 项。选择通过、失败或不适用后记录脱敏证据或理由，缺依据按未测。失败项独立处理，不能用自评分抵消。

每版下载 HTML 留存详情，并下载 B 版质量 JSON。选择多份 JSON 查看时间顺序、评分、画板提示数、专项失败及未测数。记录包含范围、版本名或文件名、生成时间及检查状态，不含截图与证据正文。请先脱敏文件名。关闭页面前自行保存，页面不写入持久存储。

只汇总相同验收范围与触控边长的记录。评分项和适用范围相同且均可计分时显示相邻分差。按生成时间排序，导入前排除重复文件。工具不核验记录来源和证据真实性，画板覆盖不同的版本不能直接比较问题总量。

## 同基准复验

在 [A/B 验收](../design-system/guide/index.html#compare) 中，将同一份设计稿放入 A，本次实现放入 B，上版实现放入可选画板框。三者使用相同尺寸和逻辑单位，手工确认设备、语言、主题、数据和交互状态一致。上版框只用于节点复验，截图、人工分差仍按 A/B 比较。

先处理 B 版评审阻断和有证据的专项失败。未填依据的专项保留为未测。随后核对 A 的显式样式与 Token、同组左边缘、声明间距与实际位置。遇到冲突时暂停该属性建议，由设计负责人确认基准版本后重跑。B 中的自查提示及原始节点差异可用于定位，不能叠加扣分。

| 结果 | 如何处理 |
|---|---|
| 新增、仍存在 | 按节点 ID 和属性核对上版、当前、预期值，优先检查组件与主题映射 |
| 本次未检出 | 上版偏差在本次有匹配测量值，复核实际表现和交互后再关闭 |
| 无法复验、缺少上版数据 | 检查可见性、角色和字段。不要把节点删除或采集遗漏当作修复 |
| 待调整、缺少数据 | 未提供上版时只比较 A 和 B，补齐实测信息后重跑 |

用合成数据演练时，A 和 B 均选 baseline.json，上版选 implementation.json。应出现 5 项本次未检出。旧版采集器在文本未溢出时可能省略 contentWidth，需重新采集才能确认溢出是否消失。HTML 报告包含复验详情，请使用脱敏 ID。质量趋势 JSON 保持原格式，仅记录 B 的汇总。

## 行业对照与审美评分

在[行业对照](../design-system/guide/index.html#style)里选择任务，用相同数值比较反例和调整稿。点击「带着对照进入审美评审」查看场景提示，回到实际稿件后再选择四项参考等级。每项 0、1、2 分，全部选完才显示均分。若品牌标准缺失，可保留未选。

切换行业后再次进入时重置四项选择，保留正式评审内容。更换实际评审对象前先导出旧记录并重新加载，避免混用证据。四项选择只在当前页面显示。正式 JSON 沿用原来六项或七项格式，视觉与品牌的分值和证据由评审人独立记录。

## 组件复用与页面视觉复核

在[画板检查](../design-system/guide/index.html#lint)中依次选择「查看组件偏差」「查看组件修正」。合成样例展示 5 条建议如何降至 0 条。导入自有单画板时先按上文采集。将同一个文件放入 [A/B 验收](../design-system/guide/index.html#compare) 的 B 版也能导出离线 HTML。建议不计入人工分数或历史画板提示数。

在测试页面使用稳定、脱敏的标记。例如同一组件两个实例的 data-moka-id 各不相同，data-moka-implementation 沿用相同标识。

```html
<button data-moka-id="checkout-submit" data-moka-role="button"
        data-moka-component="Button" data-moka-variant="primary-md"
        data-moka-state="default" data-moka-origin="custom"
        data-moka-implementation="CheckoutButton">确认</button>
```

| 画板节点属性 | 如何记录 |
|---|---|
| component | 组件名，按大小写匹配公共目录。采集器能推断部分原生控件的种类，项目别名请显式映射 |
| variant、state | 用变体区分尺寸和用途，用状态区分默认、禁用、加载等。缺少任一项时跳过同规格对比 |
| origin | library 表示复用现有组件，custom 表示自定义，unknown 表示未确认。未标注来源不推断为自定义 |
| implementation | 稳定的实现标识，避免使用实例 ID、绝对路径、业务数据。来自不同实现时填写不同名称 |
| contentHeight | 实测内容所需高度，超过容器时核查换行、裁切和滚动意图 |
| complexBackground | 渐变、叠层、滤镜或其他无法确认底色的情况设为 true，保留人工复核 |

同一画板内按角色、组件、变体和状态分组。若存在自定义实例且实现标识不同，先检查实际代码和事件契约。对照[组件目录](../design-system/catalog/index.html)的功能、键盘路径与异常状态，再决定是否合并。显示的首项仅为对照值，修复时以已确认的项目规范为准。多主题画板先拆分再比较。

文字对比度只计算明确的不透明十六进制和整数 rgb 颜色对。按[配色规范](../skills/moka-color-system/SKILL.md)采用普通文字 4.5 ∶ 1、大文字 3 ∶ 1 的参考值。以 CSS px 计，24 px 起或字重至少 700 且字号至少 18.67 px 为大文字。需另查背景图、伪元素、图形按钮和禁用状态。工具不扫描未标记的代码、截图或生产页面，也无法自动识别所有叠层。

回归运行 `python3 scripts/test_page_review.py`。复查时固定主题、窗口和状态，比较建议明细与实际控件行为。没有建议不等于已经完成实机验收。

## 样式检查与动效测量

按[复验指南](token-performance.md)定位 CSS 源码并记录播放性能，保留例外理由与未测项。
