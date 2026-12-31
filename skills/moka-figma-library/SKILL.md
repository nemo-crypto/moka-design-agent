---
name: moka-figma-library
description: 准备 Figma 公共库、变量映射、组件集与实例升级。
---

# Figma 组件与变量库

1. 先运行 python3 skills/moka-figma-design/scripts/compose.py library-preview，将生成内容按 Figma MCP 规则用在指定文件。检查同名变量、集合权限和模式数量。

2. 经授权后使用 library-apply。先建变量再绑定别名。组件按类型、状态、尺寸、图标槽和内容属性建集，核对实例覆盖是否保留。

3. 回读模式和变量引用，检查未绑定填充、实例脱离与旧版本引用。失败时先回读已有对象，再决定是否重试。

脚本从仓库根目录执行。交付时记录实际覆盖项、证据与未测条件。参考[项目交付表](../../templates/handoff.md)。

## 专项验收

同步前展示模式差异、变量旧值和新值，同值跳过，模拟中途失败后重新执行。

## 回归条件

模拟写入一半失败，再次预览只列剩余变更。核对模式权限和别名引用。

列出实测与未测项，模拟单列。正式验收按[公共规则](../../workflows/trace.md)登记 `skill/figma-library`。
