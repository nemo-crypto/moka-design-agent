# 设计验收追溯台账

## 按交付范围记录

局部修改直接报告影响范围、实际验证和未测条件。多个技能共用一份[验收记录](../templates/acceptance.md)，记录环境、操作、预期、实际和证据，区分模拟、真机与未测。仅在需要正式追溯时生成台账。用户指定范围优先，发布全检保留全部要求。

局部验收示例，状态反馈技能加 Button 的八个维度共 9 行。创建与校验使用同一组参数，将范围和版本一起保存到交付记录。按目录名选技能，按组件 ID 选组件，两者取并集。检查范围来自命令参数，删除待测行会报漏项。不要把局部通过写成全量通过。

```sh
python3 scripts/trace.py new artifacts/demo-v1/button.csv --version demo-v1 --skills motion-feedback --components Button
python3 scripts/trace.py check artifacts/demo-v1/button.csv --version demo-v1 --skills motion-feedback --components Button
```

## 跨表证据

独立草稿可用外部编号。`--verified` 核对表内进度和必填字段。两张表共同交付本地证据时，每个动作使用一对 CSV，放在同一版本目录。沿用建表时的动作、分组、宽度、主题和正式语种。每条已验证记录的证据栏填写该目录内非空文件的相对路径，可共用一份分场景记录。

```sh
python3 scripts/check_evidence.py artifacts/v1/states.csv artifacts/v1/locale.csv --action 确认 --sizes 390 --themes dark
```

联合检查先按各表原规则复核，再用场景 ID、宽度和主题把国际化记录关联到已验证动作。没有译文专项的动作无需补行。文件存在不代表内容正确，正式台账另验摘要。交付物记录实际覆盖范围、模拟与真机条件、未测项及证据位置，后续技能只补差异。

## 1. 建立本次范围

在仓库根目录运行以下命令，版本号换成实际设计或构建版本。创建命令不会覆盖旧表。

```sh
python3 scripts/trace.py new artifacts/demo-v1/trace.csv --version demo-v1
python3 scripts/trace.py check artifacts/demo-v1/trace.csv --version demo-v1
```

表格以 UTF-8 BOM 保存，可用 Excel 打开。47 个技能和 99 组组件的 8 个维度共 839 行。新表全部为未测，首次检查会退回。按版本或模块筛选，保留行 ID、专项与验收条件。全量表中可批量标记经核实的无关项为“不适用”，填写负责人和具体理由。不能删除未完成行。模板随仓库版本变化，检查旧版本请使用当时提交的脚本。

## 2. 关联研发和走查

| 字段 | 示例或要求 |
|---|---|
| 需求、流程节点 | MAIL-03、验证码输入失败后重试 |
| 设计节点、实现位置 | 画板节点 ID、脱敏路由或组件源码位置 |
| 环境、负责人 | 设备、系统、浏览器版本、字体、语言、主题和责任人 |
| 结果、说明 | 通过、失败、阻塞、未测、不适用。说明写预期与实测差异 |
| 证据、SHA256 | CSV 同目录内的相对路径和文件摘要。用 `shasum -a 256 文件名` 计算 |
| 缺陷或复验编号 | 关联工单与走查 uid，保留历史记录 |

只有通过且追溯字段齐全、证据非空并与摘要一致的行，或有负责人和理由的不适用行，能完成本次材料检查。结果不替代人工审批。保留旧表及原始文件，版本变化时新建台账。审批记录和证据应分开归档，摘要只能发现与已保存记录不符的文件。

## 3. 走查规则升级

在 page.json 的单个场景中按需合并以下字段。identity 应唯一且可见，优先选用目标页专属标识。maxMaskRatio 是两侧遮盖矩形合并、裁剪到截图范围后的最大面积占比，默认 0.5，可设为 0 至小于 1 的值。超出时拒绝保存该场景截图。若同一选择器和名称配置多个检查，在开始前分别指定唯一规则 ID。

```json
{
  "identity": "main[data-page='login']",
  "maxMaskRatio": 0.15,
  "checks": [
    {"id":"login-position","selector":"button[type=submit]","name":"登录","box":[20,220,280,48],"expect":{"height":48}},
    {"id":"login-text","selector":"button[type=submit]","name":"登录","box":[20,220,280,48],"expect":{"fontSize":"16px"}}
  ]
}
```

新报告将三张图的 SHA-256 写入对应场景的 evidenceHashes。重排时对照 captureSize 和声明视口，整页模式允许高度不同。缺少摘要的旧报告不能据此沿用通过结论，保留旧件，重新采集到新目录。不要给旧证据补造摘要。历史趋势统一转换为 UTC，旧记录无时区时发出警告并排除在可比组外。

## 4. 自动检查的边界

- 运行 `python3 scripts/test_component_access.py`，在 Chrome 320px 下组合明暗、LTR 与 RTL、100% 和 200% CSS 根字号，验证默认态 792 个组合。再在 1440px 宽页面中复用这 792 个组合，检查 240px 宿主是否被撑宽。后者只检查宿主横向溢出，不代表内部控件全部可用。与台账的 792 行组件验收维度不同。另用系统字体缩放、真机键盘和读屏复查。
- 运行 `python3 scripts/test_deep.py`，用同名脚本加 webkit 或 firefox 参数切换引擎。上传只在本地解码和分片，生产存储与服务端校验需另测。
- Figma 的 frames-check 读取本地 Moka Library / Color 集合，核对画板实际模式并列出组件引用。找不到唯一集合时标为未确认。对比历史 references 中实例和主组件 ID，检查被拆分或替换的实例。library-preview 的 legacy 为待迁移候选，changes 中的 dependents 只包括库内变量别名链，不能推断全部设计页面。
- 翻译检查覆盖带精度的常用 printf、命名插值、嵌套 ICU 分支和 other 回退。自定义格式、引号转义、复杂 offset 仍需运行时验证。图片检查对 PNG、JPEG、WebP 等使用本地解码，SVG 校验 XML 根元素，字体授权和回退资源实际可用性仍需人工确认。

## 5. 交付前复查

台账允许调整列顺序。重复表头、增删列和错列需先修正。全部不适用的任务没有可交付的验收结果，应确认本次范围，保持未测或归档为取消。独立暗图、备用图的摘要规则见[交付检查](acceptance.md)。

执行 `python3 scripts/verify.py --browsers --online` 时，每项启动前原子更新 `artifacts/checks-progress.json`。current 为当前任务，completed 保留本轮已结束的记录。若中断，请检查进度文件，不要把 checks.json 中上轮的结果当作本轮结论。current 为空且完成数等于 total 后再确认每条 passed。超时保留输出末尾，分享前检查脱敏。

趋势分析与复验共用场景 ID、基准、画板、主题、语言、像素比、截图尺寸，另比较引擎、浏览器和阈值。不同组不能直接计算改善率。旧记录若双方都缺少同一字段，需要额外核对实际环境。

## 2026-12-31 · skill/icon-design

[离线图标中心](../design-system/index.html#icons)已接入 10 个外部来源并保留 20 个原创图标。见[资源、操作与首次验收记录](../design-system/icon-packs/README.md)、[版本与下载校验](../design-system/icon-packs/sources.json)、[回归脚本](../scripts/test_icons.py)。后续升级保留来源及授权，复验三种主题、各尺寸、导出、离线加载和原有图标调用。

### 第二批 · React 图标交付

新增 14 组 React Icons 与 Hugeicons Free，累计 72,673 个图标。[组件与授权清单](../design-system/icon-packs/REACT.md)记录实际来源、离线方案、编译及浏览器验收范围。


## 2026-12-31 · skill/icon-design / skill/typography

[独立资源页](../design-system/asset-libraries.md)在 Chrome 的本地 HTTP 与离线文件模式通过[回归脚本](../scripts/test_asset_libraries.py)。覆盖 320、390、768、1024、1440 宽度，SVG、PNG、Sprite、CSS 和 15 个含许可字体包。未逐一验收全部图标造型和跨平台系统字形，未上手机真机。

## 2026-12-31 · skill/icon-design 动效图标

[图标动效测试](../scripts/test_icon_motion.py)在 Chrome 在线及离线模式检查 60 项动画触发、SVG 序列化、钱包 SVG 独立播放、减少动态效果、静态模式及 5 个页面宽度。[使用说明](../design-system/asset-libraries.md)记录预览和交付差异。未在手机真机或设计软件中验证。
