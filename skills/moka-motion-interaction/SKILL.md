---
name: moka-motion-interaction
description: 在产品动效设计中处理基础交互，适用于button、switch、focus、swipe、drag。
---

# 基础交互

## 本次交付要求

- **输入** 交互对象、输入方式与响应边界
- **产物** 悬停、按压、聚焦和取消动效
- **验收** 触屏与键盘可完成操作，移出和取消时复位

## 执行说明

按[工作台指南](../../workflows/motion.md)选择button、switch、focus、swipe、drag。先确认真实任务、目标平台与资源边界。

区分按下、松开、取消和禁用。保留原生控件语义，输入法组合期间不触发提交。

## 回归条件

按住移出、连续反向操作、Tab 和触控取消后，焦点与最终值正确。

交付时标明已测环境和未测条件，在[验收记录](../../templates/motion-review.md)保留可复验依据。
