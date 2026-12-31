---
name: moka-motion-data
description: 在产品动效设计中处理数据变化，适用于number、chart、rank。
---

# 数据变化

## 本次交付要求

- **输入** 起止数据、单位、精度和更新频率
- **产物** 变化轨迹、打断策略和终帧值
- **验收** 连续更新后终帧与真实数据一致，验证负数与跨位变化

## 执行说明

按[工作台指南](../../workflows/motion.md)选择number、chart、rank。先确认真实任务、目标平台与资源边界。

明确金额精度、币种和负数显示。动画值只供展示，新数据从当前视觉位置衔接，最终值以数据源为准。

钱包、交易和链上业务按 [Web3 专项](../../workflows/web3-design.md)核对相关分支。

数字过渡以[金额样本](../moka-typography/references/amounts.md)检查跨位、微小负数和过期数据。

[核对行情图表口径及更新边界](../../workflows/desk-handoff.md)

[核对行情回放和移动平均线](../../workflows/rehearsal.md)

## 回归条件

零值、负值、短时间连续更新和排序变化不丢数据，不逐帧播报。

交付时标明已测环境和未测条件，在[验收记录](../../templates/motion-review.md)保留可复验依据。
