---
name: moka-design-system-sync
description: 核对 Storybook、CSS、JSON 和 Figma 变量的一致性。
---

# 设计系统同步

## 本次交付要求

- **输入** 设计库与代码库的明确版本
- **产物** 属性映射、差异、兼容方案与回退点
- **验收** 核对双端状态和默认值，冲突项在确认前不覆盖

## 执行说明

1. 离线执行 python3 scripts/build_library.py --check。明确需要核对原站时执行 python3 scripts/check_story_colors.py。

2. 将原始声明、解析值和分支模式分别比对，列出新增、删除、重命名和引用链。使用 library-preview 预览 Figma 计划。

3. 按主题、涨跌偏好和断点复查代表页面。保留变更前快照与回退说明。

脚本从仓库根目录执行。交付时记录实际覆盖项、证据与未测条件。参考[项目交付表](../../templates/handoff.md)。

[核对组件前后版本与迁移范围](../../workflows/desk-handoff.md)

## 专项验收

按新增、改值、改名、删除拆分差异，分别核对主题、涨跌色和断点，保存回滚清单。

## 回归条件

增加仅远端存在的废弃变量清单，重命名需保留旧引用迁移路径。

列出实测与未测项，模拟单列。正式验收按[公共规则](../../workflows/trace.md)登记 `skill/design-system-sync`。
