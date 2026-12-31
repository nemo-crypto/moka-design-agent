# 从设计基准到版本质量看板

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
