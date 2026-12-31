# 从需求到复验

先查看[追溯台账和证据规则](trace.md)。以“修改联系邮箱”为例。示例只使用合成数据。命令从仓库根目录运行，生成物放在独立版本目录，旧记录只读保留。

## 1. 明确需求和路径

| 需求 | 身份及证据 | 路径与失败成本 | 可观察结果 |
|---|---|---|---|
| MAIL-01 | 已登录且可修改，产品已确认 | 个人资料 → 修改 → 校验 → 保存 → 返回 | 刷新后仍显示新邮箱，确认前不提前改变 |
| MAIL-02 | 只读成员，权限表 | 收藏链接直达修改页 | 提示权限不足，可回资料页，无写操作 |
| MAIL-03 | 用户切换网络，待研究 | 提交超时 → 查结果 → 决定是否重试 | 未知状态不提示成功，恢复时不重复提交 |

调研记录样本来源、时间、反例和局限。竞品对照固定同一角色、地区、版本与任务，无法访问的分支标未测。用流程节点 ID 贯穿线框、稿件、接口和问题记录。检查每个非终点都有后续动作，每条失败路径可返回或重试。

## 2. 先确定布局和文案

在 1440×900、1024×768、768×1024 上各出明暗两版。每个状态写清固定值、内容撑高、剩余空间填充、最大宽度、滚动归属。邮件地址使用虚构数据，内容过长先保留可复制的完整值。窄屏检查 320、390 和断点前后 1px。

| 场景 | 操作 | 预期 |
|---|---|---|
| 输入不一致 | 两次输入不同地址并提交 | 光标回确认框，字段说明如何修正，保留第一次输入 |
| 校验乱序 | 输入 taken@example.com，校验未返回前改成新地址 | 旧请求不覆盖新内容，等待中禁止重复提交 |
| 屏幕收窄 | 键盘打开时旋转，再将字号调到 200% | 错误文字完整，主操作可滚动到达，值与焦点保留 |
| 翻译 | 中文、加长文案、RTL 邮箱混排 | 邮箱保持正确方向，镜像返回箭头，品牌标记不镜像 |
| 辅助操作 | 键盘打开二级弹窗，逐层按 Esc | 焦点按相反顺序恢复，背景不可误操作 |
| 动效 | 启用减弱动画，在转场中返回 | 内容不滞留，焦点和结束状态与常规模式一致 |

样式评审用相同内容比较两套方案，记录选择依据。字体禁用后复查字重、字形替换、行高、数字对齐与基线。图标独立按钮有可访问名称，装饰图不重复播报。详见[组件目录](../design-system/catalog/index.html)和[专项记录](../templates/acceptance.md)。

## 3. 变量、素材和画板

执行 `python3 skills/moka-figma-design/scripts/compose.py library-preview` 生成预览代码，在目标文件由 Figma MCP 运行。检查 create、update、unchanged、changes、modes、conflicts。预览结果保存到本次版本目录，变更前另存 Figma 版本。模式权限不足或出现冲突时停止，部分写入后先重跑预览。仅在确认范围后用 library-apply。同步不会删除旧变量，重命名和废弃项需要回查引用。

在 Figma 中选择六个 Frame，名称用 desktop-light、desktop-dark、ipad-light、ipad-dark、h5-light、h5-dark。执行 `python3 skills/moka-figma-design/scripts/compose.py frames-check` 生成只读代码，检查返回的尺寸、布局、缺字、失联实例和变量绑定数量。模式 ID 与目标主题、预期组件类型仍需对照原稿。已分离为普通图层的实例需要旧版清单辅助识别。用 [节点检查](../scripts/figma-lint.js) 逐项判断裁剪与出血。

素材示例保存为 assets.json。路径相对清单，替换占位哈希并确认授权。运行 `python3 scripts/assets.py assets.json`。独立暗图和备用图分别填写 darkSha256 和 fallbackSha256，引用同一主文件时复用 sha256。脚本检查文件和声明，授权真实性由负责人复核。

```json
[{"file":"icon.svg","fallback":"icon.png","fallbackSha256":"填写备用图的 SHA-256","sameThemeReason":"图标使用 currentColor","source":"团队原稿","license":"自制","page":"MAIL-01","sha256":"填写主文件的 SHA-256","maxBytes":32768}]
```

## 4. 交付与旧记录升级

按[交付指南](release.md)生成 release.json。单主题项目生成和检查都追加相同的 `--themes dark` 或 `--themes light`。范围以确认后的需求为准。复制旧版材料后再补填，避免修改历史。

每个 frame 的 image 是不透明 1× PNG。纯色画板会退回。同一截图跨状态或主题复用，在后出现的行填写 reuseReason，说明为何画面相同并标出批准人。evidence 的五个字段分别引用本目录内的 .md 或 .txt，可共用文档。以下五条需分别单独成行，填写具体结论和证据索引。

```text
组件标注：MAIL-01 / Form，字段填满容器，错误行自适应
异常恢复：MAIL-03 / 超时后保留输入并刷新状态
多语言：引用本次长文案及 RTL 截图编号
键盘与读屏：记录实际设备、焦点顺序和播报结果
研发交付：记录 Figma 节点、路由、实现组件、接口字段与版本
```

关闭问题时 proof 使用报告目录内的非纯色 PNG/JPEG 或含如下字段的记录。空文件、占位文本、目录外文件会退回。证据内容是否相关仍须人工复核。

```text
版本：填写修复构建号
负责人：填写复核人或批准人
结论：逐项说明预期、实测、截图或批准记录
```

## 5. 走查、性能与复验

- 按[走查指南](../skills/moka-ui-audit/SKILL.md)先用合成数据。mask 按实现元素，designMasks 按截图 CSS 坐标。遮盖框同时应用于两侧，首张落盘前即处理。缺稿、转页、设备差异时另行确认覆盖范围。
- checks 可传 component 供汇总，tolerance 控制数值与可解析的 px 差异，styleTolerance 单独覆盖字号、行高、间距与圆角。需要精确匹配时填 0。
- `python3 scripts/inspect_page.py https://example.com/login --width 390 --theme dark --runs 3 --out artifacts/inspect.json`。替换为获准的演示地址。首次使用新上下文，后续同页重复访问。对照实际资源、纵向裁剪、LCP 候选、长任务数与采样期间非输入布局偏移累加值。累加值不等同于标准 CLS。未知或缓存资源单列。不支持的指标不计为达标。
- `python3 scripts/trends.py v1/audit.json v2/audit.json`。仅比较同路由且 group 相同的记录。group 为空表示阻塞或缺基准。核实数据版本、字体、浏览器和设备，不能把减少测试场景当作质量改善。
- 真机见[专项记录](../templates/acceptance.md)。iOS Safari 和 Android Chrome 分别验证键盘、横竖屏、安全区、手势中断、系统返回、VoiceOver 或 TalkBack。记录机型、系统版本与证据。桌面引擎结果单列。
