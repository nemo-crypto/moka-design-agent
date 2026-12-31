---
name: moka-accessibility
description: 审查界面的键盘路径、焦点、可访问名称、读屏反馈及对比度。
---

# 无障碍验收

1. 先用键盘走通主任务，检查跳过导航、顺序、焦点可见性、弹窗限制及关闭后焦点恢复。
2. 检查原生语义、可访问名称、错误关联与动态状态播报。验证颜色之外的提示和文字放大。
3. 区分自动检测、人工走查与真实读屏测试。未实际测试的辅助技术列为待测，避免宣称完全合规。

[演练视觉变化与读屏复核](../../workflows/rehearsal.md)

## 交付

按影响排序的障碍清单，附复现按键、定位、修复及复测方法。

## 状态检查

检查 Toast 消失后仍能找到关键信息，错误与字段关联，焦点不会被通知抢走，倒计时不重复播报。 参考[交互状态规则](../moka-interaction-design/SKILL.md)。

## 内容适配

检查焦点与阅读顺序、语言及方向标识、辅助名称翻译和 200% 字号重排。 参照[国际化与极端内容](../moka-localization-design/SKILL.md)。

## 交付前复查

执行 python3 scripts/inspect_page.py 页面地址 --out artifacts/a11y.json。按规则编号和目标定位，列出需人工复核项。随后用 Tab、Shift+Tab、Enter、Space、Esc 及方向键走通主路径，记录 VoiceOver、TalkBack 实测范围。 记录到[交付单](../../templates/handoff.md)。

## 专项验收

开放式 Shadow DOM 内的控件也要检查。inspect_page.py 的 shadowRoots 只统计可遍历的开放根，封闭组件和嵌入页面需单独复核。无名称候选用可访问树确认。

把 99 组样例接入 axe，增加弹层打开、校验失败和键盘路径。例页输出违规时应使回归失败。

## 回归条件

组合根字号、主题、方向和弹层打开态，检查 Tab 顺序、滚动区与错误播报。

列出实测与未测项，模拟单列。正式验收按[公共规则](../../workflows/trace.md)登记 `skill/accessibility`。
