# React 图标交付指南

[打开图标中心](../index.html#icons) · [图标源清单](sources.json) · [组件包锁定清单](react-sources.json) · [动效源码索引](animated.json) · [React Icons 官网](https://react-icons.github.io/react-icons/) · [源码仓库](https://github.com/react-icons/react-icons)

## 选图与交付

1. 搜索 `ai:AiOutlineWallet`、`lucide:wallet` 或 `hugeicons:Wallet01Icon`。点图标会选中它并复制 SVG。手机端先展开「调整与导出」。
2. 选好尺寸和颜色，点「React 组件与安装命令」。切换可用方案，分别复制依赖安装命令与 TSX 到消费项目。安装命令按 npm 生成，消费项目已有依赖时先检查版本。Moka 本身不需要安装 React。
3. 同一图标按已核对的导出名提供原生方案。所有来源都可选 Iconify 离线模式，代码内嵌图形。若只想要行内 SVG，继续用「复制 JSX」。代码中的 CSS 变量由消费项目提供，图标作为装饰使用，独立操作按钮需要可访问名称。
4. Esc 或「关闭」返回原按钮。剪贴板不可用时选中代码手动复制。导出的是代码，许可原文和署名随使用该素材的作品一起交付。

```tsx
import { AiOutlineWallet } from "react-icons/ai";

export default function MokaIcon() {
  return <AiOutlineWallet size={24} color="currentColor" aria-hidden="true" />;
}
```

## 资源边界

| 组件 | 固定版本 | 选用方式 |
|---|---|---|
| [React Icons](https://www.npmjs.com/package/react-icons/v/5.7.0) | 5.7.0 | 14 组新资源以包导出名作为 ID。已有 Lucide、Tabler、Heroicons 2、Phosphor、Simple Icons 只建立命名映射。 |
| [Lucide React](https://lucide.dev/guide/packages/lucide-react) | 1.98.0 | 优先原生组件。组件名与发布包类型声明交叉检查，原生路径或笔画可能与 Iconify 快照有差异。 |
| [Hugeicons](https://github.com/hugeicons/hugeicons) | @hugeicons/react 1.1.11 及 @hugeicons/core-free-icons 4.5.2 | 仅免费版，图形与渲染组件分别导入。 |
| [Iconify React](https://www.npmjs.com/package/@iconify/react/v/6.0.5) | 6.0.5 | 使用 @iconify/react/offline。保留当前 SVG 数据及画布，无需请求在线图标服务。 |
| [Lucide Animated](https://lucide-animated.com/) | [固定提交](https://github.com/pqoqubbw/icons/tree/c7324af9a2c391b3f9e99694ba6e2b9650603e44/icons) | 446 个同名 Lucide 图标可查看上游 TSX。只保存文件名和源码链接，未内置教程、演示或动画依赖。访问链接需要联网。 |

程序化调用 `await mokaIconLibrary.components('lucide:wallet', {size: 24, stroke: 1.7})` 返回可用方案数组，字段包括 label、install、code、note。原库没有对应声明时隐藏该命名导入。需严格保持图形一致时选择离线 SVG。

## 第二批来源与授权

表中每行包含对应图标页、上游及本地授权材料。数量按本地包的实际导出统计，不代表各上游最新版本。

| 来源 | 前缀 | 数量 | 仓库 | 授权 | 可搜索 ID |
|---|---|---:|---|---|---|
| [Material Design](https://react-icons.github.io/react-icons/icons/md/) | md | 4,341 | [源码](https://github.com/google/material-design-icons) | [Apache-2.0](licenses/md.txt) | md:MdAccountBalanceWallet |
| [Bootstrap Icons](https://react-icons.github.io/react-icons/icons/bs/) | bs | 2,754 | [源码](https://github.com/twbs/icons) | [MIT](licenses/bs.txt) | bs:BsFillWalletFill |
| [BoxIcons](https://react-icons.github.io/react-icons/icons/bi/) | bi | 1,634 | [源码](https://github.com/atisawd/boxicons) | [MIT](licenses/bi.txt) | bi:BiSolidWallet |
| [Ionicons 5](https://react-icons.github.io/react-icons/icons/io5/) | io5 | 1,332 | [源码](https://github.com/ionic-team/ionicons) | [MIT](licenses/io5.txt) | io5:IoWallet |
| [Ant Design](https://react-icons.github.io/react-icons/icons/ai/) | ai | 831 | [源码](https://github.com/ant-design/ant-design-icons) | [MIT](licenses/ai.txt) | ai:AiFillWallet |
| [Radix Icons](https://react-icons.github.io/react-icons/icons/rx/) | rx | 332 | [源码](https://github.com/radix-ui/icons) | [MIT](licenses/rx.txt) | rx:RxAccessibility |
| [Flat Color Icons](https://react-icons.github.io/react-icons/icons/fc/) | fc | 329 | [源码](https://github.com/icons8/flat-color-icons) | [MIT](licenses/fc.txt) | fc:FcAbout |
| [VS Code Icons](https://react-icons.github.io/react-icons/icons/vsc/) | vsc | 612 | [源码](https://github.com/microsoft/vscode-codicons) | [CC BY 4.0](licenses/vsc.txt) | vsc:VscAccount |
| [Font Awesome 6](https://react-icons.github.io/react-icons/icons/fa6/) | fa6 | 2,058 | [源码](https://github.com/FortAwesome/Font-Awesome) | [CC BY 4.0](licenses/fa6.txt) | fa6:FaGoogleWallet |
| [CSS.gg](https://react-icons.github.io/react-icons/icons/cg/) | cg | 704 | [源码](https://github.com/astrit/css.gg) | [MIT](licenses/cg.txt) | cg:CgAbstract |
| [Feather](https://react-icons.github.io/react-icons/icons/fi/) | fi | 287 | [源码](https://github.com/feathericons/feather) | [MIT](licenses/fi.txt) | fi:FiActivity |
| [Octicons](https://react-icons.github.io/react-icons/icons/go/) | go | 264 | [源码](https://github.com/primer/octicons) | [MIT](licenses/go.txt) | go:GoAlert |
| [Devicons](https://react-icons.github.io/react-icons/icons/di/) | di | 192 | [源码](https://github.com/vorillaz/devicons) | [MIT](licenses/di.txt) | di:DiAndroid |
| [Weather Icons](https://react-icons.github.io/react-icons/icons/wi/) | wi | 219 | [源码](https://github.com/erikflowers/weather-icons) | [OFL-1.1](licenses/wi.txt) | wi:WiAlien |
| [Hugeicons Free](https://hugeicons.com/icons) | hugeicons | 6,073 | [源码](https://github.com/hugeicons/hugeicons) | [MIT](licenses/hugeicons.txt) | hugeicons:BitcoinWalletIcon |

[React Icons 代码许可](licenses/react-icons.txt)与各图标授权分开记录。SVG 做了属性名转换、根节点标准化和内部 ID 隔离。使用 Font Awesome Free 6（Fonticons, Inc.）和 VS Code Codicons（Microsoft）时保留作者、作品链接、[CC BY 4.0](licenses/ccby.txt) 与修改说明。CSS.gg 使用该聚合包记录的 2.1.1 版 MIT，升级前重新核实。品牌商标另按权利方规范处理。Devicons 与 Flat Color Icons 的本地说明附上游授权声明与 MIT 条款。Weather Icons 归 Erik Flowers，使用 SIL OFL 1.1。

## 维护与验收

- 核对 [构建器](../../scripts/build_icons.py) 和 [静态解析器](../../scripts/react_packs.py)。解析固定包中的数据结构与类型声明，不执行第三方模块。离线重建时，除第一批资源外，缓存需含 react-icons.tgz、lucide-react.tgz、hugeicons.tgz、hugeicons-react.tgz、iconify-react.tgz。对应来源、版本和 SHA-256 见锁定清单。
- 版本升级时先检查许可证、包名、目录和导出格式，再更新两份清单中的版本、URL 及摘要。动效链接通过上游 Git 树中 icons 目录的 TSX 文件名维护，同步更新 commit。运行 `python3 scripts/build_icons.py` 和 [专项测试](../../scripts/test_icons.py)。不在 Moka 根目录安装这些组件。
- 2026-12-31 验收记录。新增 15,889 个 React Icons 图标和 6,073 个 Hugeicons 图标。临时 TypeScript 5 环境使用 React 19 类型，检查 45,309 个导入及 49 份 TSX 示例，使用 strict、noEmit 和 skipLibCheck。命名存在性检查不代表跨版本路径逐像素相同。
- Chrome 和 Firefox 专项覆盖选择、组件切换、复制与焦点恢复、320–1440 宽度。Chrome 另测无剪贴板回退和弹窗 axe 扫描。WebKit 27.2 独立冒烟覆盖资源加载、搜索、主题、宽度和 SVG 下载。真机、读屏与所有组件在业务项目内的实际渲染仍需按交付场景复测。
