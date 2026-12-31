---
name: moka-motion-review
description: 在产品动效设计中处理逐帧复验，适用于scripts/motion_review.py。
---

# 逐帧复验

按[工作台指南](../../workflows/motion.md)选择scripts/motion_review.py。先确认真实任务、目标平台与资源边界。

选取相同画板、主题、数据与版本的参考和实现视频。用逐帧命令生成差异报告，结合异常帧定位提前结束、错位或颜色变化。

## 回归条件

不同分辨率、帧数和实际内容变化都要分别标记，未取得实现视频时不得声称已通过。

交付时标明已测环境和未测条件，在[验收记录](../../templates/motion-review.md)保留可复验依据。
