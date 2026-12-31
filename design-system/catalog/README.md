# Moka UI 公共组件库

## 使用组件工作台

在仓库根目录运行 `python3 scripts/catalog_server.py --open`，或在 macOS 双击 `启动组件库.command`。默认仅监听本机 5196 端口。静态目录也可单独打开。

1. 搜索组件名或变体名，点击左侧组件展开 Docs 和示例导航。可直接打开[虚拟滚动与固定列](index.html#AdvancedTable/ui-advancedtable--virtual-scroll-with-fixed-columns)。
2. 顶栏切换明暗主题、涨跌方向和文字方向。每个示例可单独重置、切换窄屏或独立预览。
3. 40 个基础分组按 233 个 UI 示例建立本地预览入口，另有 12 个组合用法。59 个扩展分组保留独立练习和布局约束。参考属性表用于对照，静态版本以原生浏览器实现交互，部分变体共用简化交互，不保证与 React API 等价。
4. 页面底部的交互练习提供可复用片段、尺寸和验收说明。通过左侧 Docs 返回当前组件顶部。

若本机已准备 `artifacts/react-ui/out`，启动器会选择 React 预览并展示本地用法片段。该目录为本地可选资源，未随仓库发布。没有构建文件时使用静态模式。图标和主题示例始终使用 Moka 资源。

运行 `python3 scripts/test_catalog_docs.py` 检查静态预览。开启本地服务且存在 React 资源时，追加 `--react` 验证本机版本。


双击 [index.html](index.html)。左侧选择组件分类，手机上在导航区上下滚动。搜索支持中文、英文和示例标题。点击「重置」清空当前操作。深浅主题作用于本地页面。

## 复用 40 个 UI 分组

1. 打开 [ScrollArea](index.html#ScrollArea)，切换纵向、横向、双向和短内容。用 Tab 聚焦列表，方向键滚动，再用 Tab 离开。切换明暗主题后再检查边界。
2. 阅读「尺寸与验收」。[逐项规则](specs.js) 的五列依次是宽高、桌面、平板、H5、异常验收。它们是设计目标，演示只覆盖部分状态。
3. 点「复制 HTML」，粘贴到 design-system 目录内的 HTML 文件。其他目录按相对路径调整依赖。每页加载一次依赖，重复使用最后一行即可。保留 catalog 下的 base.css 和 catalog.css，实例会相对脚本地址读取。使用独立 HTML 页面打开，设置 html 的 data-theme 为 light 或 dark。
4. 同页可放多个实例。将 component 改为对应分组英文名，大小写保持一致。原型在 Shadow DOM 内独立运行，依赖浏览器支持 Custom Elements、Shadow DOM 和原生 dialog。旧版 WebView 需单独验证。
5. 在线对照默认关闭。使用 `index.html?storybook=https://storybook.example.org` 打开并将域名替换为可信原站，选择示例后点击加载。目录支持离线使用，在线预览需能访问原站。只使用合成数据，无真实提交或上传。

```html
<link rel="stylesheet" href="library/tokens.css">
<script src="icons.js"></script>
<script src="select.js"></script>
<script src="catalog/demos.js"></script>
<moka-sample component="ScrollArea"></moka-sample>
```

执行 `python3 scripts/test_samples.py`，需要 Playwright 与 Chrome。脚本复核 40 项在 1440、1024、768、390、320 下的明暗主题及双向排版外层溢出，并抽测滚动方向、单选组隔离和弹窗焦点恢复。仍需人工核对实际译文、触控、系统键盘、读屏与不同浏览器。

## 复用另外 12 个扩展模板

从 [数字步进器](index.html#InputNumber) 进入，点「复制 HTML」。在目标页面引入 [tokens.css](../library/tokens.css) 和 [common.css](common.css)，再粘贴 HTML。下面的路径以仓库根目录为例。

```html
<!doctype html>
<html lang="zh-CN" data-theme="light">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="design-system/library/tokens.css">
<link rel="stylesheet" href="design-system/catalog/common.css">
<body>
  <!-- 在这里粘贴组件 HTML -->
  <script src="design-system/catalog/common.js"></script>
  <script>MokaCommon.init()</script>
</body>
</html>
```

| 组件 | 依赖和约束 |
|---|---|
| InputNumber、Textarea、PasswordInput | 需要 common.js。动态插入后调用 MokaCommon.init(父容器)。步进器使用整数范围，多行文本按 UTF-16 单元计数 |
| Segmented、Accordion、Tree | 原生控件。同一页面多个分段选择或手风琴请分别使用独立的 name。树形列表只支持叶子独立勾选 |
| Avatar、Card、Descriptions、Divider、Kbd、Skeleton | 只需样式。键帽仅用于展示，骨架屏由调用方在加载结束后移除 |

新增示例在 [common-examples.js](common-examples.js)，不依赖目录页或交易页。原有 40 个分组保留原站对照和本地演示。执行 `python3 scripts/test_common.py` 验证新增组件的布局与独立复用。

## 选择组件

| 业务任务 | 本地演练 | 重点检查 |
|---|---|---|
| 订单检索 | [高级表格](index.html#AdvancedTable) · [日期范围](index.html#PureDateRange) | 25 条记录排序后回第一页，末页仅 5 条。开始日不能晚于结束日 |
| 注册与认证 | [协议](index.html#Checkbox) · [验证码](index.html#Input) · [上传](index.html#Upload) | 同意两项才能继续，验证码保留前导零。仅用虚构样本，上传示例只读类型和大小 |
| 资产筛选 | [搜索选择](index.html#SearchSelect) · [空状态](index.html#Empty) | 输入 btc，再输入 xyz，检查空态与清除行为 |
| 手机选币 | [移动选择器](index.html#SelectMobile) · [抽屉](index.html#Drawer) | 选中后回填，取消保持原值，键盘关闭后焦点返回 |
| 增长活动 | [轮播](index.html#Carousel) · [进度](index.html#Progress) | 首尾切换与完成后禁用 |
| 交易操作 | [现货模拟](../trading/index.html) | 盘口选价、重复确认、余额不足、挂单冻结与撤单解冻 |

## 对照 Storybook

原站 索引含 40 个 UI 分组的 233 个示例、38 篇文档及 1 个 CHANGELOG 示例。分组都有本地代表性演示或已有工具入口。示例代码为原生 HTML、CSS、JS，未封装为 React 或 Vue 包。

搜索 Virtual Scroll，选择高级表格，在下拉框中切换变体。点击「加载在线示例」才会访问外部站点。手机宽度将预览限制在 390px 以内。关闭预览后移除 iframe。链接列表可单独打开原站的文档和示例。原站需网络及相应权限，部分交互可能需要在原站完整环境下使用。

## 现货模拟练习

1. 初始 10,000 USDT 和 0.5 BTC。选买入，价格 68420.00，数量 0.1000，确认弹窗应列出冻结 6842 USDT。
2. 返回修改时不创建订单。确认后打开现货资产，可用 3158 USDT，冻结 6842 USDT。撤单后检查历史委托和恢复后的可用金额。
3. 切换卖出，价格 68421.00，数量 0.1000，确认后冻结 0.1 BTC。修改数量超过可用余额，检查拦截。
4. 示例采用整数分和万分之一 BTC，金额按百万分之一 USDT 计算。仅限被动挂单，买价必须低于卖一，卖价必须高于买一。K 线与盘口是合成数据，周期独立生成。刷新清空状态。

## 维护与验证

组件名称及分组在 catalog.js，演示在 demos.js，原站索引快照在 stories.js。新增分组需同时补齐名称、场景和 register 注册。目录快照不会自动更新。

安装 Python Playwright 和 Chrome 后从仓库根目录运行 `python3 scripts/test_catalog.py`。若已保存新版 Storybook 索引，使用 `python3 scripts/test_catalog.py /path/to/index.json` 对照条目。测试覆盖各组渲染和链接，交互抽查排序分页、协议、弹窗及交易流程。线上示例需另行抽验。

## 键盘和输入法复测

| 入口 | 操作 | 预期 |
|---|---|---|
| [Tabs](index.html#Tabs) | Tab 聚焦，按左右键、Home、End，切换 RTL | 仅选中项参与 Tab 顺序，面板同步切换，左右键按阅读方向移动 |
| [DropdownMenu](index.html#DropdownMenu) | 上下键打开，Home / End 定位，Enter 选择或 Esc 关闭 | 打开时聚焦选项，取消不改排序，选择或取消后返回触发按钮 |
| [SearchSelect](index.html#SearchSelect) | 使用输入法组字，确认后选择结果 | 组字期间保留结果，提交后过滤，选择后回填并恢复输入焦点 |
| [Carousel](index.html#Carousel) | 用前后按钮切换到首尾 | 当前项和总数同步更新，动态区域可供读屏播报 |

从仓库根执行 `python3 scripts/test_samples.py`。安装相应 Playwright 浏览器后可追加 `webkit` 或 `firefox`。脚本覆盖布局、标签键盘路径、菜单选择与取消等，输入法和读屏播报需用实际系统复核。

## 扩展模板

目录共 99 个分组，含 40 个原站对照、12 个原有扩展和 47 个新模板。新增模板依赖 tokens.css、common.css 和 common.js，粘贴示例后调用 MokaCommon.init()。移动端新增底部选择、操作菜单、滑动操作与下拉刷新。表单与编辑输入覆盖验证码、级联、双向移项、日期时间及简化编辑。视频和文本文件只在本地处理。模板使用合成数据，导航与操作需接入实际路由和服务；Markdown 只演示标题与段落。

验证路径为 320、390、768、1024、1440 下的双主题单组件预览，再在独立页面检查实例。表格练习先勾选记录、切换页码、隐藏列再恢复，核对选择状态和本页合计。搜索时验证输入法组合，拖入超过 2 MiB 的图片确认错误。具体流程见[交付指南](../../workflows/release.md)。


## 公共下拉选择

在页面加载一次 [select.js](../select.js)，保留有可访问名称的 select、option、optgroup 及既有 change 回调。静态页面、动态插入的表单和 Moka 示例共用同一套菜单。size 大于 1 的穿梭列表保留常驻展示。独立 ShadowRoot 调用 MokaSelect.install(root)。

桌面用方向键、Home、End 或首字母定位，Enter 选择，Esc 取消。760px 及以下或显式 data-sheet 使用底部面板，点选后确认才回填，取消不改变表单。多选用空格切换，再确认提交。深浅主题、RTL、禁用项、动态选项和弹窗请运行 python3 scripts/test_select.py 复测。
