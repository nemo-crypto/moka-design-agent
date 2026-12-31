# 折叠屏设计与验收

从[交互预览](../design-system/guide/index.html#fold)进入。状态由可用窗口和实际遮挡决定。品牌与设备名用于标记测试环境，不能代替窗口测量。

## 试排范围

| 标识 | 模拟尺寸 | 核对重点 |
|---|---|---|
| outer / tent | 466×678、678×466 | Duo 外屏竖向、横向低高度。确认主操作、底部安全区和键盘 |
| inner / portrait | 890×626、626×890 | Duo 内屏两向。连续画布可用补充栏或单列，保留选中对象 |
| narrow / split | 320×760、420×626 | 通用窄外屏和应用分屏。焦点、长错误、单位和重排 |
| book | 740×800 | 模拟双屏，左右各 360，中间 20 遮挡。金额和操作不得跨缝 |
| tabletop | 800×740 | 上下各 360，中间 20 为测试避让带。检查上下分工与下半屏输入 |

Duo 前四项按 [Apple 屏幕像素规格](https://support.apple.com/en-us/148588)除以假设倍率 3 得出试排值，不能当成实测 CSS 视口或安全区。iOS 参考 [Apple 设计指引](https://developer.apple.com/design/human-interface-guidelines/designing-for-iphone-duo)和[开发者讲解](https://developer.apple.com/videos/play/tech-talks/111461/)，依据可用空间和尺寸类别调整。通用 book、tabletop 为合成压力样例，不代表 Duo 中间有硬件盲区。

Android 按[折叠特征与遮挡](https://developer.android.com/develop/adaptive-apps/guides/foldables/learn-about-foldables)区分连续显示、分隔与实体遮挡。读实际窗口坐标和分隔方向，框架返回的边界转换到内容局部坐标后再布局。H5 或 WebView 取实际可见视口、容器和安全区，无分段信息时保留可操作的流式布局，列为待真机复核。不要根据宽高比猜铰链。仅折痕时不默认割裂内容。两个窗格都容得下各自的最小内容时再分栏，否则保留详情返回入口。

## 从设计到复验

1. 为外屏、展开、半折与缩窗标注可见内容、最小列宽、滚动归属、遮挡和焦点去向。键盘打开后用剩余高度复核。弹窗、二维码、验证码、主操作和图表游标放在完整可视区。
2. 外屏输入并选中文字，展开、旋转、进入分屏再折回。核对选区、输入法、列表锚点、所选对象、错误、倒计时和返回栈。安全策略要求重新验证时不恢复敏感输入。切换前后截图配同一个场景 ID。
3. 打开确认，在等待签名、提交后、回执延迟时分别切换。核对账号、网络、有效期、请求 ID 和请求次数。切换不重复发起写入，过期后重新确认。后台恢复、系统重建与外部钱包跳回分别实测。
4. 核对明暗、大字、减弱动效、键盘导航和读屏顺序。记录设备、系统、宿主、方向、实际可用宽高、缩放、遮挡矩形、操作、预期、实际和证据。未覆盖的真机姿态保持未测。

在项目根目录按需生成标注和切换记录。首次生成需填写后再 check；版本变更用新文件。--fold 与 --phone、--screens 互斥。交互组 fold 仅按宽度生成，姿态及高度写入触发依据和证据，宽度相同的不同姿态用独立动作 ID。

```sh
size=skills/moka-responsive-design/scripts/sizing.py
state=skills/moka-interaction-design/scripts/states.py
python3 "$size" new fold.csv --fold --layers page amount confirm
python3 "$state" new transition.csv --action quote-review --groups fold --sizes 466 890
python3 "$size" check fold.csv --fold --layers page amount confirm
python3 "$state" check transition.csv --action quote-review --groups fold --sizes 466 890 --verified
```

## 自动检查

[画板检查](../design-system/guide/index.html#lint)可下载样例、导入 JSON 或接收模拟器当前几何。对 Figma 使用已有只读 [figma-lint.js](../scripts/figma-lint.js)，选择顶层 Frame，保存返回对象并在本地导入。TEXT 自动提取；可用图层名前缀 `#button 提交`、`#input 数量`、`#image 二维码` 标记语义。可见矩形 `#hinge` 表示确需避让的区域，每画板仅一处。不要为检查擅自改原稿，可用副本或下载样例补充。导出含图层 ID 和原有检查的图层名，分享前脱敏。

仅平移节点进入几何检查。44 是可调的演示阈值，视觉矩形不等于真实触控区。遮挡、越界、过小均是人工复查线索。旋转和滚动依照原有裁剪检查及跳过记录复核。模拟器仅演示状态保留和关键矩形，不模拟操作系统、网络或真实键盘。
