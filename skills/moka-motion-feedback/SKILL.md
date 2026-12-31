---
name: moka-motion-feedback
description: 在产品动效设计中处理状态反馈，适用于success、paid、loading、error、skeleton、progress、toast、pull。
---

# 状态反馈

## 本次交付要求

- **输入** 请求状态、超时及重试语义
- **产物** 等待、成功、失败与撤销反馈序列
- **验收** 晚到回执不覆盖新状态，反馈消失后仍有恢复入口

## 执行说明

按[工作台指南](../../workflows/motion.md)选择success、paid、loading、error、skeleton、progress、toast、pull。先确认真实任务、目标平台与资源边界。

区分未知结果与失败。服务端确认后才能触发成功。未知状态保留查询入口，错误不能只靠 Toast。

钱包、交易和链上业务按 [Web3 专项](../../workflows/web3-design.md)核对相关分支。

[核对触觉触发时机及无触觉替代](../../workflows/platform-review.md)

## 回归条件

断网、晚到回包、重复提交、取消、减少动态效果后仍能读到状态。

交付时标明已测环境和未测条件，在[验收记录](../../templates/motion-review.md)保留可复验依据。
