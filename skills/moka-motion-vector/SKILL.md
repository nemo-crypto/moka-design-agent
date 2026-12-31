---
name: moka-motion-vector
description: 在产品动效设计中处理矢量资源，适用于本地服务中导入 Lottie JSON 或 Rive 文件。
---

# 矢量资源

按[工作台指南](../../workflows/motion.md)选择本地服务中导入 Lottie JSON 或 Rive 文件。先确认真实任务、目标平台与资源边界。

先确认授权。Lottie 使用内嵌图片和无表达式版本，Rive 核对默认画板、状态机及输入。关闭时清理资源，加载失败保留静态图。

## 回归条件

分别复核初始帧、暂停、恢复、销毁及缺资源降级，不能把内置 Canvas 导出当成矢量转换。

交付时标明已测环境和未测条件，在[验收记录](../../templates/motion-review.md)保留可复验依据。
