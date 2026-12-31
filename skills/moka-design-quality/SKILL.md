---
name: moka-design-quality
description: 新页面或改版提交评审前，检查尺寸、主题、状态、证据与未关闭缺陷。
---

# 出稿质量检查

默认六项。若启用视觉与品牌则按七项计算，导出 includeStyle 标记评审范围。不同范围不直接比较总分。

[人工评分](../../design-system/guide/index.html#review)可用于记录方案差异。每项 0 至 2 分，总分为得分之和除以适用项满分后换算到百分制并取整。证据不齐、全部不适用或有阻断时不出总分。只填脱敏观察与证据位置，导出 JSON。分数不代表材料已验证或发布已批准。

1. 从项目需求固定必交范围，按页面与状态生成检查表。拒绝用删除场景的方式消除缺项。

2. 执行 python3 scripts/quality.py check 交付目录/release.json，核对所有退回原因。针对缺稿、截断或规则冲突修正并重新检查。

3. 输出通过比例、阻塞项、整改人、证据链接与复查结果。比例只描述完整度，仍要由设计师判断效果。

脚本从仓库根目录执行。交付时记录实际覆盖项、证据与未测条件。参考[项目交付表](../../templates/handoff.md)。

[设计约束、实现偏差与质量趋势](../../workflows/quality-guide.md)

## 专项验收

复验已确认版本时，按[发布流程](../../workflows/release.md)运行 snapshot 和带 --snapshot 的 check。材料变更后重新核对对应场景。没有既有快照的历史版本只核对材料完整性。

按[证据格式](../../workflows/acceptance.md)检测全空及跨状态重复图，要求例外备注，并对每种证据做结构检查。

[从画板与评审记录生成验收报告](../../workflows/platform-review.md)

## 回归条件

验证证据对应正确场景，测试同尺寸错页替换及纯色图复用。

列出实测与未测项，模拟单列。正式验收按[公共规则](../../workflows/trace.md)登记 `skill/design-quality`。
