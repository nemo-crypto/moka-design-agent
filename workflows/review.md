# 改版与发布前验收

已开发页面直接给 URL，使用 [UI 走查验收](../skills/moka-ui-audit/SKILL.md)生成可追溯的双图报告。

1. 从旧版选择一条任务，保留版本、入口、状态、截图和预期行为。没有原稿时将结论限定为可见问题。
2. 用 $moka-design-review 区分阻断与建议。用 $moka-interaction-design 检查回退、取消和重复操作。
3. 按平台选择 $moka-responsive-design 或 $moka-mobile-design。切换长译文、窄屏和主题，记录未测平台。
4. 用 $moka-accessibility 走键盘路径，再用 $moka-visual-regression 对比同一状态。交付[验收记录](../templates/review.md)，附单项复现及复测证据。

对照[状态记录](../templates/states.md)逐项交叉检查。执行 states.py check 时沿用原动作、主题与视口参数。仅对已有实测证据的记录采用已验证状态。

## 页面适配

按[页面出稿规范](page-readiness.md)从需求到验收核对适用组合。用 $moka-localization-design 记录内容重排、语言切换、回退及真实证据。
