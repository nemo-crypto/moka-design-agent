# 多端设计与修改前后验收

[Web3 异常与跨端联合验收](joint-review.md)

[设计约束、实现偏差与质量趋势](quality-guide.md)

从[多端适配](../design-system/guide/index.html#platform)选择目标系统，记录平台版本、输入设备、窗口逻辑尺寸、像素倍率、语言、主题、字体缩放和业务状态。合成窗口用于发现布局风险，原生行为须在对应设备复验。

## 系统控件与输入

| 场景 | iOS | Android | 验收动作 |
|---|---|---|---|
| 导航 | 导航栏返回和边缘滑动 | 区分系统返回与应用内向上导航 | 输入后预览返回、取消、完成，分别检查草稿和导航栈 |
| 弹层 | Sheet 下拉关闭与取消按钮 | 对话框、底部面板与系统返回 | 有未保存内容时明确告知，关闭后焦点回到触发项 |
| 选择 | 单选用系统菜单或选择器，即时开关用 Switch | 少量互斥选项用单选组，独立多选用复选框 | 取消不写入，读屏报出名称、选中状态、禁用原因 |
| 输入 | 数字键盘补完成入口，检查底部安全区 | 检查 IME 动作、收起与窗口边衬 | 字号放大、粘贴长数、键盘展开后能看见错误与确认区 |
| 热区 | 参考 44 × 44 pt | 参考 48 × 48 dp | 区分图形边界和实际可点区域，相邻热区不能重叠 |

依据包括 [Apple 按钮](https://developer.apple.com/design/human-interface-guidelines/buttons)、[Android 无障碍](https://developer.android.com/codelabs/starting-android-accessibility)和[预测返回](https://developer.android.com/guide/navigation/custom-back/predictive-back-gesture)。画板先换算为逻辑单位，禁止直接用高倍率截图像素判断热区。

滑杆按下记录初始值，拖动只更新预览，取消恢复。为滑动提供加减按钮。Tab 和 Shift+Tab 双向检查，方向键校正数值，Esc 只取消当前操作。悬停内容也应可聚焦或点击。触控板滚动经过图表时保留页面滚动出口。

依照 [Apple 触觉](https://developer.apple.com/design/human-interface-guidelines/playing-haptics)和 [Android 触觉](https://developer.android.com/develop/ui/views/haptics/haptics-principles)，优先复用系统反馈。仅档位改变时考虑轻反馈，禁止逐帧震动。钱包签名完成只提示已签名。结果确认前不发成交反馈。关闭触觉、设备不支持时仍能从文字与图形判断结果。

## 窗口与矩阵

从项目根目录执行以下命令，生成可填写的尺寸表和交互检查表。

```sh
python3 -B skills/moka-responsive-design/scripts/sizing.py new wide.csv --layers submit --wide
python3 -B skills/moka-interaction-design/scripts/states.py new actions.csv --action preview --sizes 480 834 1440 --groups native gesture pointer window
```

填写后用相同参数将 new 改为 check 复核。宽屏、折叠屏和手机预设单独生成。先在 480 分屏选择 BTC，再切换 834、1194、1440、1920、2560、3440。缩放预览看结构，原始尺寸检查文字。示例在 720、1100 切换列数，1800 增加留白，内容最大宽度 1640。生产断点按内容实测，补测断点前后各 1 单位、200% 缩放和左右分屏互换。双窗口分别打开不同账户的合成数据，检查草稿、焦点、滚动、刷新与确认状态独立。

## 金融与 Web3

打开[行业对照](../design-system/guide/index.html#style)，用相同数据比较错误与推荐方案。统一数字等宽、精度、方向文字与风险位置。涨跌配色遵循市场偏好，颜色之外同时标记正负号。

| 场景 | 视觉优先级 | 必测状态 |
|---|---|---|
| 合约交易 | 方向、仓位、杠杆和预估强平价同屏 | 行情过期、部分成交、撤单中 |
| DEX | 收付资产与网络、最少收到、滑点、费用 | 报价过期或路由变动重新确认 |
| DeFi | 操作前后健康因子并列，风险靠近提交 | 价格缺失显示未知，禁止虚假安全提示 |
| 授权 | 网络、合约地址、额度和撤销入口 | 无限授权显式说明，拒签保留输入 |
| 跨链 | 源链和目标链分段时间线 | 源链确认后仍显示目标链待到账，重查不重发 |

## A/B 比较与独立报告

1. 冻结数据、字体、动画帧和视口。用[设计评审](../design-system/guide/index.html#review)分别导出 A、B 的评审 JSON，填写证据。可另备两张 PNG 或 JPEG 及[画板检查](../design-system/guide/index.html#lint)使用的节点 JSON。
2. 进入[A/B 验收](../design-system/guide/index.html#compare)，填入任务、版本、环境及验收范围。只做单版验收时只填 B。选择触控参考后生成报告。截图不含节点信息，单独传图只能做像素检查。
3. 同尺寸逐像素比较解码后的 RGBA，核对变化比例、范围和差异图。尺寸不同跳过。检查新增的遮挡、越界及热区提示，结合实测判断。像素变化本身不加减分。
4. 评分按适用项得分之和除以适用项满分，再乘 100 取整。缺证据、阻断或全部不适用时不出分。仅维度和适用项一致时计算 B 减 A。人工确认两侧属于同一业务和环境。
5. 导出 HTML 后离线复开。文件包含截图与备注，导入前脱敏，禁止上传私钥、真实账户或签名。修改输入后重新生成。真实验收仍需按[追溯流程](trace.md)登记责任人、证据和未测项。

运行 `python3 -B scripts/test_platform_compare.py --demo` 可在 artifacts 目录生成合成示例。示例只验证工具行为。
