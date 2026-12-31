---
name: moka-motion-transition
description: 在产品动效设计中处理页面与浮层转场，适用于page、sheet、dialog、popover。
---

# 页面与浮层转场

## 本次交付要求

- **输入** 起止页面、共享元素与导航方式
- **产物** 进入、退出、返回和中断时序
- **验收** 快速返回后无残影，焦点和滚动位置符合预期

## 执行说明

按[工作台指南](../../workflows/motion.md)选择page、sheet、dialog、popover。先确认真实任务、目标平台与资源边界。

确定进入来源、退出目标和背景层。打开后移入焦点，退出后还给触发器。关闭时释放滚动锁与遮罩。

## 回归条件

半程按 Escape、浏览器返回、重复打开时只保留一个可交互层。

交付时标明已测环境和未测条件，在[验收记录](../../templates/motion-review.md)保留可复验依据。
