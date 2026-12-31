# 从需求到原型

以“首次转账的用户能否看懂总扣款”为例。

1. 用 $moka-product-analysis 写[简报](../templates/brief.md)，确认金额、手续费、到账与扣款的区别。若有访谈材料，再用 $moka-ux-research 验证用户困惑。
2. 用 $moka-user-flow 画成功、拒绝、超时三条路径。在[状态表](../templates/states.md)中说明每个节点是否能重试。
3. 用 $moka-interaction-design 核对[接口结果与恢复](../skills/moka-interaction-design/references/recovery.md)，逐动作决定提示、静默、重试与退出。
4. 用 $moka-wireframe 先验证信息顺序，再以 $moka-visual-design 确定视觉。接入现有品牌变量，或改用[示例主题](../design-system/tokens.css)。
5. 交付可操作原型，按任务复测，记录潜在损失和误操作路径。示例见[钱包练习](../examples/wallet/brief.md)。

## 页面适配

按[页面出稿规范](page-readiness.md)从需求到验收核对适用组合。用 $moka-localization-design 记录内容重排、语言切换、回退及真实证据。
