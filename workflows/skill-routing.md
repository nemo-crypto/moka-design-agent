# 技能协作与交接

从项目根目录运行 `node design-system/guide/rules.js "从零设计钱包全流程"`，或打开[本地指南](../design-system/guide/index.html)。只输入脱敏需求。结果由本地规则生成，不能证明已加载技能、运行测试或通过验收。

## 选择范围

- 点名时按顺序选第一个已收录技能作为主技能，其余有效点名去重后直接纳入协作范围。未知名称列入 `unknown`，无有效点名时按需求推荐。单独安装时还需检查技能文件是否存在。
- Quick 只处理局部变更。Standard 依据实际缺口选择协作项。Full 按阶段传递产物。Audit 先核验证据，复验沿用历史问题编号。
- 把排除项独立成句，例如“只改余额字号，不要动画”。复杂的条件和转折需人工确认。明确要求静态稿时保留最终状态，关闭动效案例。
- `explicit` 记录有效点名，`supporting` 包含点名协作和推荐候选。主技能与点名项直接计入自检，其余勾选后才计入。明确排除项不参与主选或协作。
- 复验优先沿用历史问题，其次按 URL、截图、设计方案选择入口。报告是产物，不覆盖已有证据类型。局部字号与配色先选对应专项，设备作为验证范围。
- 已有合格产物时直接复用，避免重复出稿。每次交接记录版本、设备、入口、状态、产物路径和未测项。

## 交接和停止条件

| 场景 | 主技能及必要输入 | 交接产物与下一步 | 暂停或降级条件 |
|---|---|---|---|
| 钱包或 DEX 全流程 | moka-design，业务目标、链、报价有效期 | product-analysis 明确边界，user-flow 列拒签、过期和切链分支，interaction-design 描述恢复，再由 design-quality 核验证据 | 缺少交易结果时保留待确认，不显示成功，不自动重签 |
| Figma 转代码 | moka-figma-to-code，节点、版本、目标仓库 | design-tokens 对齐主题，component-design 复用控件，visual-regression 在相同视口对比 | 没有基准图时只报告实现与实测范围 |
| 设计系统同步 | moka-design-system-sync，设计库与代码版本 | design-version 保存基线，component-design 核对属性、状态和迁移影响 | 语义或版本冲突先列差异，保留旧接口 |
| 操作流程 | moka-user-flow，用户入口与结束条件 | wireframe 标注关键节点，interaction-design 验证中断、回退和替代输入 | 业务规则缺失时标注待确认分支 |
| 动效交付 | moka-motion-handoff，触发事件、终态和格式 | motion-review 检查中断、低动态模式与导出文件 | 无播放器或真机时单列未测环境 |
| 历史复验 | moka-design-retest，历史报告与当前版本 | 按原编号记录已修复、未修复、无法复验和新增问题 | 缺失原始证据时不宣称已修复 |

## 维护

运行 `python3 scripts/test_skill_metadata.py` 查看技能字符数和直接文档链接数。重复指向同一 Markdown 章节时合并说明。统计结果用于对照版本变化，实际读取按任务范围决定。


新增技能时同步更新 `design-system/guide/rules.js` 和 `scripts/test_skill_routes.py`。执行 `python3 scripts/test_skill_routes.py` 核对目录覆盖、优先级与协作项，再运行 `python3 scripts/test_design_guide.py` 复核离线显示。用例数衡量场景覆盖，不能推算真实用户命中率。

## 维护技能交付要求

各技能正文的「本次交付要求」按输入、产物、验收三行描述本次任务。输入可从项目已有资料获取，按具体范围补充，避免要求用户重复提供。验收只记录实际执行过的检查，标注剩余风险。

用 Python 3.11 或更新版本执行 `python3 scripts/build_skill_guide.py`，将技能正文同步到离线索引。运行 `python3 scripts/check.py` 校验索引一致性。运行 `python3 scripts/test_skill_guide.py` 检查推荐结果、窄屏显示和审美评分隔离。
