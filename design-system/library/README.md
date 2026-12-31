# 交易主题变量

本地快照来自 Storybook ThemeVariables，保留原始命名。对外发布前请核对源文件使用许可。

[预览](index.html)中，点变量名复制引用，点值复制计算结果。展开声明查看继承关系。搜索包含所有主题的原值，因此搜索浅色值在深色下也能匹配。下载 JSON 总是包含完整声明。

## 接入

把 [tokens.css](tokens.css) 放在页面目录，在根元素设置两个属性，让兼容别名与基础值一起重新计算。切换时更新 document.documentElement.dataset.theme 和 dataset.tradeColor。两个属性相互独立。

```html
<html lang="zh-CN" data-theme="dark" data-trade-color="green-red">
<link rel="stylesheet" href="tokens.css">
<body style="background:var(--color-bg);color:var(--color-t1)">
  BTC / USDT <span style="color:var(--color-trade-up)">↑ +2.34%</span>
</body>
</html>
```

- theme 取 light 或 dark。tradeColor 取 green-red、red-green、red-blue。原始交易规则依赖明确属性，未设置时交易变量可能为空。
- 涨跌使用 --color-trade-up 和 --color-trade-down，同时用箭头、正负号区分。--cf-color-market-up 指向固定品牌色 p2，切换偏好不会变。使用前另测实际背景对比度。
- 响应排版以 768px 为包含边界。--font-size-hm-56 在 768px 为 32px，在 769px 为 56px。固定字号不受影响。
- CSS 包含字号工具类和全局动画名。已有同名规则的项目先检查冲突。仅用变量时可按需取源文件。

## 来源与复测

[source](source) 保存 8 份 Storybook 示例内嵌 CSS，另有 trade.css 来自页面运行时样式。颜色 224、涨跌 9、固定排版 40、响应排版 46、间距等 17、圆角 10、阴影 6、断点 2。动效独立保留。浏览器版把 @theme 转为 :root、@utility 转为类，额外补入运行时字重 400/500/600/700，不计入 354 项。

原站运行时部分声明为空，快照按源文件保留。阴影原始 alpha 为 0.1，压缩构建以 26/255 表示。此快照不会自动同步。更新时替换 source 中相应样式，核对数量、断点及选择器后，在仓库根目录运行以下命令。

```sh
python3 scripts/build_library.py
python3 scripts/build_library.py --check
python3 scripts/test_library.py
```

## 明暗颜色核对

在颜色分类中，左右两列分别显示浅色、深色解析值。点击任一色值复制。棋盘底用于观察透明度。搜索会匹配两种主题下的值和引用。仅看明暗值不同的颜色按解析结果过滤，包含跟随引用变化的别名。仅看有条件覆盖的变量按 CSS 声明过滤，两个筛选取交集。

设置环境变量 `MOKA_STORYBOOK_URL` 为可信的 HTTPS 站点根地址后，从仓库根执行 `python3 scripts/check_story_colors.py` 联网核对 Colors 每条声明，在独立文档中解析引用并与本地主题比较，不修改快照。此次核对 224 个名称、448 个明暗声明，其中 118 项解析值随主题变化。交易涨跌偏好另见 trade.css。断网时使用 `python3 scripts/build_library.py --check` 和 `python3 scripts/test_library.py` 仅验证本地生成物及交互。
