# 从需求到修复复验

## 1. 首次准备

仓库根目录使用 Python 3.11、Node.js 20+ 和 Google Chrome。运行 `sh scripts/setup.sh`，然后 `source .venv/bin/activate`。先执行 `python scripts/verify.py`，需要跨浏览器时追加 `--browsers`；显式核对原站时追加 `--online`。结果保存在 artifacts/checks.json，脚本失败返回非零状态。

## 2. 需求和设计

填写[前期调研表](../templates/discovery.md)、[需求简报](../templates/brief.md)和[状态表](../templates/states.md)。既有品牌延续原规范，先决定密度、主任务和关键异常，再复用[组件目录](../design-system/catalog/index.html)。将模板中的演示数据替换为脱敏内容。以表单为例，先用 Form、TextField、OTPInput 组合输入流程，按回车、频繁点击、重发验证码、超时、弱网恢复和未输入检查，主操作未确认前禁止跳成功。

## 3. 变量与 Figma

```sh
python skills/moka-figma-design/scripts/library.py > /tmp/moka-variables.json
python skills/moka-figma-design/scripts/compose.py library-preview > /tmp/moka-preview.js
```

以上只生成本地文件。由 Figma MCP 在指定文件执行预览，检查四个集合和模式权限。获准后将 library-preview 替换为 library-apply 生成写入代码。写入只涉及 Moka Library 命名空间，重跑会更新同名同类型变量，不删除其他对象。先保存版本并检查冲突，失败后回读，避免重复新建。字符串型复合值仅保留声明，不能直接作为复合效果样式。现有 16 项示例与完整库分开。使用 [Figma 检查脚本](../scripts/figma-lint.js) 和截图人工复核。

## 统一视口

按本次需求确定必交视口。默认沿用 moka.json 三端配置。自定义范围时，宽高标注、Figma 回读和发布清单共用 `--screens 名称=宽x高`，多项空格分隔。手机主稿用 `phone=390x844`，其余边界仅按需求复核。状态表与国际化矩阵使用对应的 `--sizes 390`。新建、检查、快照与回读保持相同范围。

```sh
python3 skills/moka-figma-design/scripts/compose.py frames-check --screens phone=390x844 --themes dark
python3 scripts/quality.py new phone.json --screens phone=390x844 --themes dark --states default
python3 scripts/quality.py check phone.json --screens phone=390x844 --themes dark --states default
```

每次只选择一个页面的一个场景。推荐画板名 `钱包 / phone-390×844 / dark / default`，兼容旧名 `phone-dark`。同视口同主题只能选一个。旧名缺少页面和场景，需人工确认。仅局部改动时无需生成全量发布清单。

## 4. 交付检查

```sh
mkdir -p artifacts/demo/v1
python scripts/quality.py new artifacts/demo/v1/release.json --states default error
python scripts/quality.py check artifacts/demo/v1/release.json --states default error
```

先看[证据格式与示例](acceptance.md)。第二条检查命令在材料未填时应退回。将每个 image 填为同目录下的 1× 视口 PNG 相对路径，evidence 逐项填入本版本内的记录文件路径。issues 中每项填写 id、status、proof。两次命令使用同一份独立确认的状态范围，默认 default、loading、error、success。证据可读仅表示材料齐备，需另行判断内容是否有效。交付[研发清单](../templates/handoff.md)，按本次视口和主题核对主流程。

## 5. 测试环境走查

```sh
tool=skills/moka-ui-audit/scripts/audit.py
python "$tool" 'https://example.com/login' --init --base artifacts/demo/v1/designs
```

将 URL 换成授权测试环境。按照 [UI 走查](../skills/moka-ui-audit/SKILL.md) 将原始 PNG 放进命令输出的目录。再次运行同一命令，把 --init 换成 --pdf。复验追加 --previous 及历史 audit.json 路径。浏览器与 DPR 变更单独建记录。报告仅在本地保存，分享前确认遮盖。

使用 `python scripts/inspect_page.py 'https://example.com/login' --out artifacts/demo/v1/inspect.json` 另测无障碍、资源体积、截断和绘制时间。仅对允许加载本地 axe-core 的演示页执行。手动复核规则目标和屏幕阅读器；跨源资源大小可能不可见。网页 CSP 阻止脚本时记录未测，不绕过站点策略。

## 6. 维护范围

自动测试覆盖本地原型、截图、转换和报告。Figma 云端读写、GitHub 托管执行、真实系统输入法、相机权限、读屏和商业接口需在匹配环境中复验。多文件上传为本地模拟；实时服务、服务端校验、断点续传、生产级编辑器需由宿主工程接入。万行滚动演示采用两种预设行高，异步翻页使用本地数据。根据内容自动测量行高、远程分页和服务端排序需按项目验证。

## 按版本复核材料

默认 `check` 核对材料是否齐备。需要确认与评审版本一致时，先由负责人核实文字、截图与场景的对应关系，再生成快照。以下示例只交付深色主题，双主题请在两条命令中同时去掉 `--themes dark`。清单需已按相同范围填完。

```sh
python3 scripts/quality.py snapshot artifacts/demo/v1/release.json --states default error --themes dark --version v1 --snapshot artifacts/demo/v1/review-v1.json
python3 scripts/quality.py check artifacts/demo/v1/release.json --states default error --themes dark --version v1 --snapshot artifacts/demo/v1/review-v1.json
```

- 快照记录清单、每张画板、五类文字证据和缺陷证明的相对路径与 SHA-256。清单格式变化也会触发复核。
- 将快照保存在有版本记录的交付目录。校验只说明与指定快照的内容相符，无法证明最初材料正确或审批人身份。不能把快照和材料一起修改后沿用旧结论。
- 发现变更时按文件路径回查场景。确认修订后创建新版本目录和新快照。重复生成同名快照会被拒绝。
- Figma 只读检查使用 `python3 skills/moka-figma-design/scripts/compose.py frames-check --themes dark`。默认尺寸来自 moka.json，默认三端时单主题返回三张画板，双主题返回六张。状态表、国际化矩阵与发布清单沿用同一主题参数。
