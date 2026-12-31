---
name: moka-design-retest
description: 收到修复版本或历史走查报告时比较前后问题。
---

# 修复复验

有固定设计基准和两版实现画板时，按[同基准复验](../../workflows/quality-guide.md#同基准复验)核对属性。先列阻断和专项失败，再确认基准冲突。缺少测量值时保留待复验状态。

1. 核对历史 audit.json 的路由、基准、角色、浏览器与主题。重复规则指定稳定 id。

2. 使用 audit.py 的 --previous 指向历史 audit.json。复核新增、仍存在、再次出现、本次未检出和不可比较项目。

3. 逐项查看截图，补充复测状态及 owner、ticket、version。未检出不自动关闭，修复结论需证据。

脚本从仓库根目录执行。交付时记录实际覆盖项、证据与未测条件。参考[项目交付表](../../templates/handoff.md)。

## 专项验收

复验还要对齐浏览器语言 locale、文档语言 lang、触控、滚动位置、整页模式和页面状态。旧记录缺少本轮记录的字段会进入不可比较，需复核或重采。

使用 `python3 scripts/trends.py 旧目录/audit.json 新目录/audit.json`。仅对相同非空 group 比较。affectedScenes 统计有问题的场景，issueGroups 沿用报告分组，hits 统计全部出现次数，三项均包含已关闭记录。

复验前比较浏览器版本和数据标识。按审核记录关闭问题，禁止空白或无关证明替代复测结果。

涉及折叠设备时按[折叠屏验收](../../workflows/foldable.md)记录窗口、姿态与切换前后状态。模拟和真机证据分开。

## 回归条件

修复跨时区排序，记录本次与上次版本，新增、仍存在、回归及未测分开。

列出实测与未测项，模拟单列。正式验收按[公共规则](../../workflows/trace.md)登记 `skill/design-retest`。
