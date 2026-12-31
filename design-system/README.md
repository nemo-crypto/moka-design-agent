# Moka 设计系统

用支持 CSS light-dark() 和 color-mix() 的现代浏览器打开 [index.html](index.html)。无需启动服务器。手机宽度下使用顶部导航。

[图标中心](index.html#icons) · [29 个外部图标包的来源、版本、许可、命令行与接入示例](icon-packs/README.md)。

## 第一次试用

1. 默认展示 Violet 紫罗兰，夜间主色为 `#BE9DFF`，日间为 `#7040B8`。右上角仍可选 Grove 森林、Ink 印刷或 Wave 数字。点击月亮或太阳切换明暗。
2. 在色彩规范点主操作色，得到 `var(--accent)`。图标库点击图标可复制 SVG。浏览器限制剪贴板时，在弹窗里手动复制。
3. 字体排版中输入“订单已完成 · 12,345.67 USDT”，缩窄窗口，检查金额和单位是否被拆开。布局间距页在 700px 和 1100px 从 4 列切换到 8 列和 12 列，栏距依次为 12、16、24px。
4. 在组件状态输入 0、1.234、1.20，验证错误、纠正和重置。回到概览打开钱包原型，当前主题随链接传递。所有操作都用模拟数据。
5. 导出 CSS 保留当前配色、栅格和动效变量值，clamp 表达式仍会响应宽度。快照不含组件规则、主题切换或媒体查询。需要完整响应式行为时使用源文件。

## 接入一个新页面

在仓库根目录的 HTML 里按顺序引入样式。删除 data-mode 可恢复跟随系统，data-style 可选 violet、grove、ink、wave。

```html
<!doctype html>
<html lang="zh-CN" data-style="wave" data-mode="dark">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>订单状态</title>
<link rel="stylesheet" href="design-system/tokens.css">
<link rel="stylesheet" href="design-system/components.css">
<body style="background:var(--canvas);padding:var(--s4)">
  <main class="mk-card">
    <h1 style="font:var(--title)">订单状态</h1>
    <span class="mk-badge" data-tone="warning">等待确认</span>
    <p class="mk-alert" role="status">结果尚未返回，请查询原订单。</p>
    <a class="mk-btn primary" href="examples/wallet/index.html">打开模拟钱包</a>
  </main>
</body>
</html>
```

组件样式不包含业务逻辑。输入框使用 mk-field，配合 label、aria-invalid 和 aria-describedby。状态用 data-tone 的 success、warning、error 搭配文字。使用普通 script 引入 [icons.js](icons.js) 后可调用 `mokaIcon('arrow')` 获取装饰性 SVG，纯图标按钮需另设 aria-label。

在仓库根目录运行 `python3 scripts/check.py` 检查文档与配色。安装 Python Playwright 和 Chrome 后运行 `python3 scripts/test_studio.py` 及 `python3 scripts/test_wallet.py` 验证交互。

## 下拉选择

[公共选择器](select.js) 负责单行表单选择，按 [接入与验收规则](catalog/README.md) 使用。已有 select、option 与 change 回调可直接复用。独立页面加载 select.js，离线 HTML 交付时内嵌同一份脚本。检查静态资源服务可访问该文件。
