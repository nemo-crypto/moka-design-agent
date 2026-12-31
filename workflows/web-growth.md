# Moka Motion · Web 增长动效

打开[资源库的 Web 增长分类](../motion-studio/index.html?shelf=growth)，直接操作卡片或点「演示」。旧页面地址自动进入对应分类，带 #cart 的书签会打开购物车。进入[开源案例](../motion-studio/index.html?shelf=projects)可直接试用本地示例，只有点击源码链接才访问 GitHub。

## 选场景与验证

| 阶段 | 交互 | 验收与业务边界 | 可观测事件建议 |
|---|---|---|---|
| 到访 | 首屏光晕、图表轮播、滚动入场 | 触屏通过按钮完成切换，无自动跳转。光晕仅响应鼠标 | 首屏 CTA 点击 |
| 理解价值 | 拖动改版对比 | 滑块支持方向键和 0–100% 两端，保留图层标签 | 对比操作、后续试用点击 |
| 订阅 | 人数滑块、按月与按年报价滚动 | 示例每人每月 12 美元，年付八折。5 人年付月均 48 美元，年付 576 美元。生产报价以服务端为准 | 选择周期、确认订单 |
| 注册 | 分步选择及推荐 | 返回修改选择，重选后清空状态。未提交注册资料 | 步骤完成、离开步骤 |
| 电商 | 商品飞入、满额进度 | 39 元一件，满 100 元免运费。3 件达标，减为 2 件恢复差额 | 加购、移除、结算 |
| 激活 | 新手任务逐步解锁 | 当前任务可点击，完成后焦点随下一步移动 | 首次完成核心操作 |
| 推荐 | 邀请好友、奖励解锁、粒子庆祝 | 第 3 人加入后解锁。模拟失败可重试，等待中重置取消旧回调。生产需校验资格、幂等发奖和查询结果 | 有效邀请、确认发奖 |
| 协作 | 看板跨列移动 | 鼠标拖动、触屏点击、键盘确认均可移动，移回原列可撤销 | 卡片状态变化 |
| 产品引导 | 功能热点 | 选择不同编号同步高亮并更新说明，支持键盘聚焦 | 热点查看 |
| 优惠活动 | 优惠券翻面 | 正反面均可点击，另一面说明门槛和叠加限制 | 查看使用条件 |
| 留存 | 连续签到 | 每模拟日限一次，7 天共 100 模拟积分，重置清空 | 当日签到、达成里程碑 |

仅演示合成数据，不发送埋点、不创建订单、不发放真实权益。以上事件用于设计验证方案，未测量转化提升。互动示例在独立 DOM 页面运行，工作台时间轴和视频导出仅用于画布场景。

## GitHub 选型索引

下表记录公开仓库的许可标识。[场景与目录实现](../motion-studio/growth.js) 不加载外部组件。选用第三方代码时核对实际版本及子包许可，单独检查字体、图片、模板和商业扩展。

输入多个关键词可同时匹配，例如 `React 拖放`。可叠加用途筛选，资源库每页最多 20 项。技术栈列给出推荐使用环境，包含可通过适配器使用的框架。目录包含动画引擎、交互基础件和测试工具，收录不代表已安装或通过生产审查。

<!-- catalog -->
共 123 个项目，按 16 个用途分类。

### 基础动效（8）

| 仓库 | 用途 | 技术栈 | 许可 |
|---|---|---|---|
| [motiondivision/motion](https://github.com/motiondivision/motion) | 布局过渡、手势、滚动进度 | React/JS | MIT |
| [pmndrs/react-spring](https://github.com/pmndrs/react-spring) | 弹簧反馈、拖动回弹 | React | MIT |
| [formkit/auto-animate](https://github.com/formkit/auto-animate) | 列表插入、删除和重排 | JS/React/Vue | MIT |
| [juliangarnier/anime](https://github.com/juliangarnier/anime) | 时间轴与路径编排 | JS | MIT |
| [thednp/kute.js](https://github.com/thednp/kute.js) | SVG路径变形 | JS | MIT |
| [mojs/mojs](https://github.com/mojs/mojs) | 几何图形与爆发动效 | JS | MIT |
| [vueuse/motion](https://github.com/vueuse/motion) | 声明式弹簧与入场 | Vue | MIT |
| [motiondivision/motion-vue](https://github.com/motiondivision/motion-vue) | 手势与布局过渡 | Vue | MIT |

### 官网展示（6）

| 仓库 | 用途 | 技术栈 | 许可 |
|---|---|---|---|
| [magicuidesign/magicui](https://github.com/magicuidesign/magicui) | 首屏光晕、文字揭示、边框效果 | React | MIT |
| [michalsnik/aos](https://github.com/michalsnik/aos) | 滚动进入视口时分段入场 | JS | MIT |
| [davidjerleke/embla-carousel](https://github.com/davidjerleke/embla-carousel) | 产品轮播、横向拖动 | JS/React/Vue | MIT |
| [ibelick/motion-primitives](https://github.com/ibelick/motion-primitives) | 动画界面组合 | React | MIT |
| [unovue/inspira-ui](https://github.com/unovue/inspira-ui) | 官网组件与文字特效 | Vue | MIT |
| [ui-layouts/uilayouts](https://github.com/ui-layouts/uilayouts) | 展示卡片与交互布局 | React | MIT |

### 转化与反馈（9）

| 仓库 | 用途 | 技术栈 | 许可 |
|---|---|---|---|
| [barvian/number-flow](https://github.com/barvian/number-flow) | 订阅报价与金额滚动 | JS/React/Vue/Svelte | MIT |
| [emilkowalski/sonner](https://github.com/emilkowalski/sonner) | Toast、撤销与异步结果 | React | MIT |
| [catdad/canvas-confetti](https://github.com/catdad/canvas-confetti) | 奖励确认后的粒子庆祝 | JS | ISC |
| [timolins/react-hot-toast](https://github.com/timolins/react-hot-toast) | 异步通知 | React | MIT |
| [fkhadra/react-toastify](https://github.com/fkhadra/react-toastify) | 通知队列和进度 | React | MIT |
| [apvarun/toastify-js](https://github.com/apvarun/toastify-js) | 轻提示 | JS | MIT |
| [rstacruz/nprogress](https://github.com/rstacruz/nprogress) | 页面加载进度 | JS | MIT |
| [dvtng/react-loading-skeleton](https://github.com/dvtng/react-loading-skeleton) | 骨架屏占位 | React | MIT |
| [danilowoz/react-content-loader](https://github.com/danilowoz/react-content-loader) | SVG内容占位 | React | MIT |

### 引导与导航（18）

| 仓库 | 用途 | 技术栈 | 许可 |
|---|---|---|---|
| [nilbuild/driver.js](https://github.com/nilbuild/driver.js) | 新手引导、聚焦高亮 | JS | MIT |
| [dip/cmdk](https://github.com/dip/cmdk) | 命令面板、快捷搜索 | React | MIT |
| [shadcn-ui/ui](https://github.com/shadcn-ui/ui) | 对话框、滑块、分步表单基础组件 | React | MIT |
| [gilbarbara/react-joyride](https://github.com/gilbarbara/react-joyride) | 新手分步导览 | React | MIT |
| [elrumordelaluz/reactour](https://github.com/elrumordelaluz/reactour) | 聚光灯式引导 | React | MIT |
| [floating-ui/floating-ui](https://github.com/floating-ui/floating-ui) | 浮层跟随定位 | JS/React/Vue | MIT |
| [radix-ui/primitives](https://github.com/radix-ui/primitives) | 弹层菜单与焦点 | React | MIT |
| [tailwindlabs/headlessui](https://github.com/tailwindlabs/headlessui) | 无样式菜单与转场 | React/Vue | MIT |
| [emilkowalski/vaul](https://github.com/emilkowalski/vaul) | 底部抽屉拖动 | React | MIT |
| [mohsinulhaq/react-popper-tooltip](https://github.com/mohsinulhaq/react-popper-tooltip) | 工具提示 | React | MIT |
| [adobe/react-spectrum](https://github.com/adobe/react-spectrum) | 无障碍导航与表单 | React | Apache-2.0 |
| [melt-ui/melt-ui](https://github.com/melt-ui/melt-ui) | 无障碍菜单 | Svelte | MIT |
| [unovue/reka-ui](https://github.com/unovue/reka-ui) | 无障碍弹层 | Vue | MIT |
| [mantinedev/mantine](https://github.com/mantinedev/mantine) | 过渡与通知组件 | React | MIT |
| [chakra-ui/chakra-ui](https://github.com/chakra-ui/chakra-ui) | 对话框与反馈状态 | React | MIT |
| [mui/material-ui](https://github.com/mui/material-ui) | 控件过渡与波纹 | React | MIT |
| [element-plus/element-plus](https://github.com/element-plus/element-plus) | 桌面管理界面 | Vue | MIT |
| [primefaces/primevue](https://github.com/primefaces/primevue) | 业务组件与浮层 | Vue | MIT |

### CSS 动效（2）

| 仓库 | 用途 | 技术栈 | 许可 |
|---|---|---|---|
| [miniMAC/magic](https://github.com/miniMAC/magic) | 翻转与消失 | CSS | MIT |
| [tobiasahlin/SpinKit](https://github.com/tobiasahlin/SpinKit) | 等待与加载反馈 | CSS | MIT |

### 滚动与转场（7）

| 仓库 | 用途 | 技术栈 | 许可 |
|---|---|---|---|
| [darkroomengineering/lenis](https://github.com/darkroomengineering/lenis) | 平滑滚动 | JS | MIT |
| [locomotivemtl/locomotive-scroll](https://github.com/locomotivemtl/locomotive-scroll) | 视差与滚动检测 | JS | MIT |
| [russellsamora/scrollama](https://github.com/russellsamora/scrollama) | 滚动章节叙事 | JS | MIT |
| [dixonandmoe/rellax](https://github.com/dixonandmoe/rellax) | 分层背景视差 | JS | MIT |
| [barbajs/barba](https://github.com/barbajs/barba) | 站点页面过渡 | JS | MIT |
| [swup/swup](https://github.com/swup/swup) | 导航转场 | JS | MIT |
| [thebuilder/react-intersection-observer](https://github.com/thebuilder/react-intersection-observer) | 视口入场触发 | React | MIT |

### 文字与数字（3）

| 仓库 | 用途 | 技术栈 | 许可 |
|---|---|---|---|
| [shshaw/Splitting](https://github.com/shshaw/Splitting) | 字符错峰揭示 | JS | MIT |
| [inorganik/countUp.js](https://github.com/inorganik/countUp.js) | 指标数字递增 | JS | MIT |
| [tameemsafi/typewriterjs](https://github.com/tameemsafi/typewriterjs) | 逐字输入与删除 | JS/React | MIT |

### 矢量与插画（5）

| 仓库 | 用途 | 技术栈 | 许可 |
|---|---|---|---|
| [airbnb/lottie-web](https://github.com/airbnb/lottie-web) | AE矢量动画播放 | JS | MIT |
| [rive-app/rive-wasm](https://github.com/rive-app/rive-wasm) | 状态机互动插画 | JS/WASM | MIT |
| [maxwellito/vivus](https://github.com/maxwellito/vivus) | SVG路径描边 | JS | MIT |
| [veltman/flubber](https://github.com/veltman/flubber) | 图形轮廓变形 | JS | MIT |
| [rough-stuff/rough-notation](https://github.com/rough-stuff/rough-notation) | 手绘圈注与重点标记 | JS | MIT |

### 轮播与展示（9）

| 仓库 | 用途 | 技术栈 | 许可 |
|---|---|---|---|
| [nolimits4web/swiper](https://github.com/nolimits4web/swiper) | 卡片轮播与触控 | JS/React/Vue | MIT |
| [Splidejs/splide](https://github.com/Splidejs/splide) | 无障碍轮播 | JS | MIT |
| [rcbyr/keen-slider](https://github.com/rcbyr/keen-slider) | 惯性滑动 | JS/React/Vue | MIT |
| [glidejs/glide](https://github.com/glidejs/glide) | 横向产品展示 | JS | MIT |
| [dimsemenov/PhotoSwipe](https://github.com/dimsemenov/PhotoSwipe) | 图库放大与切换 | JS | MIT |
| [francoischalifour/medium-zoom](https://github.com/francoischalifour/medium-zoom) | 图片聚焦放大 | JS | MIT |
| [igordanchenko/yet-another-react-lightbox](https://github.com/igordanchenko/yet-another-react-lightbox) | 大图画廊 | React | MIT |
| [akiran/react-slick](https://github.com/akiran/react-slick) | 商品滑轨 | React | MIT |
| [simonwep/pickr](https://github.com/simonwep/pickr) | 色彩面板 | JS | MIT |

### 拖拽与手势（6）

| 仓库 | 用途 | 技术栈 | 许可 |
|---|---|---|---|
| [clauderic/dnd-kit](https://github.com/clauderic/dnd-kit) | 拖放排序与键盘操作 | React | MIT |
| [SortableJS/Sortable](https://github.com/SortableJS/Sortable) | 看板跨列重排 | JS | MIT |
| [pmndrs/use-gesture](https://github.com/pmndrs/use-gesture) | 捏合拖动与惯性 | React/JS | MIT |
| [taye/interact.js](https://github.com/taye/interact.js) | 拖动缩放与吸附 | JS | MIT |
| [react-grid-layout/react-grid-layout](https://github.com/react-grid-layout/react-grid-layout) | 仪表盘卡片重排 | React | MIT |
| [daybrush/moveable](https://github.com/daybrush/moveable) | 编辑器缩放与旋转 | JS/React | MIT |

### 数据可视化（16）

| 仓库 | 用途 | 技术栈 | 许可 |
|---|---|---|---|
| [d3/d3](https://github.com/d3/d3) | 数据图形过渡 | JS | ISC |
| [apache/echarts](https://github.com/apache/echarts) | 联动图表和数据更新 | JS | Apache-2.0 |
| [chartjs/Chart.js](https://github.com/chartjs/Chart.js) | Canvas图表动画 | JS | MIT |
| [recharts/recharts](https://github.com/recharts/recharts) | 业务仪表盘 | React | MIT |
| [airbnb/visx](https://github.com/airbnb/visx) | 自定义图形与交互 | React | MIT |
| [plouc/nivo](https://github.com/plouc/nivo) | 数据图表动效 | React | MIT |
| [xyflow/xyflow](https://github.com/xyflow/xyflow) | 节点连线与流程编辑 | React/Svelte | MIT |
| [antvis/G2](https://github.com/antvis/G2) | 图形语法与交互 | JS | MIT |
| [hustcc/echarts-for-react](https://github.com/hustcc/echarts-for-react) | 仪表盘图表封装 | React | MIT |
| [tremorlabs/tremor](https://github.com/tremorlabs/tremor) | 数据仪表盘组件 | React | Apache-2.0 |
| [swimlane/ngx-charts](https://github.com/swimlane/ngx-charts) | 交互图表 | Angular | MIT |
| [observablehq/plot](https://github.com/observablehq/plot) | 统计图与提示 | JS | ISC |
| [antvis/G6](https://github.com/antvis/G6) | 关系图与节点交互 | JS | MIT |
| [antvis/X6](https://github.com/antvis/X6) | 流程图编辑 | JS | MIT |
| [TanStack/table](https://github.com/TanStack/table) | 数据表排序筛选 | React/Vue | MIT |
| [TanStack/virtual](https://github.com/TanStack/virtual) | 大列表虚拟滚动 | React/Vue | MIT |

### 三维与粒子（8）

| 仓库 | 用途 | 技术栈 | 许可 |
|---|---|---|---|
| [mrdoob/three.js](https://github.com/mrdoob/three.js) | WebGL产品展示 | JS | MIT |
| [pmndrs/react-three-fiber](https://github.com/pmndrs/react-three-fiber) | 声明式三维场景 | React | MIT |
| [pmndrs/drei](https://github.com/pmndrs/drei) | 三维相机与环境辅助 | React | MIT |
| [BabylonJS/Babylon.js](https://github.com/BabylonJS/Babylon.js) | 三维交互引擎 | JS | Apache-2.0 |
| [pixijs/pixijs](https://github.com/pixijs/pixijs) | 二维精灵与活动游戏 | JS | MIT |
| [tsparticles/tsparticles](https://github.com/tsparticles/tsparticles) | 粒子背景与交互 | JS/React/Vue | MIT |
| [google/model-viewer](https://github.com/google/model-viewer) | 三维商品查看 | WebComponents | Apache-2.0 |
| [phaserjs/phaser](https://github.com/phaserjs/phaser) | 营销小游戏 | JS | MIT |

### 开发与调试（7）

| 仓库 | 用途 | 技术栈 | 许可 |
|---|---|---|---|
| [storybookjs/storybook](https://github.com/storybookjs/storybook) | 组件状态预览 | JS/React/Vue | MIT |
| [microsoft/playwright](https://github.com/microsoft/playwright) | 动效交互回归 | JS/Python | Apache-2.0 |
| [GoogleChrome/lighthouse](https://github.com/GoogleChrome/lighthouse) | 页面性能与可访问性 | JS | Apache-2.0 |
| [statelyai/xstate](https://github.com/statelyai/xstate) | 交互状态机与取消重试 | JS | MIT |
| [vitest-dev/vitest](https://github.com/vitest-dev/vitest) | 动画计时器与状态测试 | JS | MIT |
| [testing-library/user-event](https://github.com/testing-library/user-event) | 键盘与指针交互测试 | JS | MIT |
| [dequelabs/axe-core](https://github.com/dequelabs/axe-core) | 无障碍规则检测 | JS | MPL-2.0 |

### 地图与空间（6）

| 仓库 | 用途 | 技术栈 | 许可 |
|---|---|---|---|
| [Leaflet/Leaflet](https://github.com/Leaflet/Leaflet) | 地图缩放与标注 | JS | BSD-2-Clause |
| [visgl/deck.gl](https://github.com/visgl/deck.gl) | 地理轨迹与数据图层 | JS/React | MIT |
| [openlayers/openlayers](https://github.com/openlayers/openlayers) | 矢量地图与区域交互 | JS | BSD-2-Clause |
| [vasturiano/globe.gl](https://github.com/vasturiano/globe.gl) | 三维地球与飞线 | JS | MIT |
| [vasturiano/three-globe](https://github.com/vasturiano/three-globe) | 地球数据图层 | JS | MIT |
| [vasturiano/force-graph](https://github.com/vasturiano/force-graph) | 力导向网络图 | JS | MIT |

### 媒体与演示（6）

| 仓库 | 用途 | 技术栈 | 许可 |
|---|---|---|---|
| [sampotts/plyr](https://github.com/sampotts/plyr) | 媒体进度与播放交互 | JS | MIT |
| [impress/impress.js](https://github.com/impress/impress.js) | 空间演示转场 | JS | MIT |
| [hakimel/reveal.js](https://github.com/hakimel/reveal.js) | 幻灯片与元素转场 | JS | MIT |
| [slidevjs/slidev](https://github.com/slidevjs/slidev) | 技术演示与逐步揭示 | Vue | MIT |
| [vidstack/player](https://github.com/vidstack/player) | 媒体播放器控件 | JS/React | MIT |
| [cookpete/react-player](https://github.com/cookpete/react-player) | 嵌入式播放 | React | MIT |

### 表单与选择（7）

| 仓库 | 用途 | 技术栈 | 许可 |
|---|---|---|---|
| [react-hook-form/react-hook-form](https://github.com/react-hook-form/react-hook-form) | 分步表单校验 | React | MIT |
| [formkit/formkit](https://github.com/formkit/formkit) | 动态表单与状态 | Vue | MIT |
| [JedWatson/react-select](https://github.com/JedWatson/react-select) | 搜索与多选菜单 | React | MIT |
| [downshift-js/downshift](https://github.com/downshift-js/downshift) | 键盘自动补全 | React | MIT |
| [Choices-js/Choices](https://github.com/Choices-js/Choices) | 可搜索选项 | JS | MIT |
| [flatpickr/flatpickr](https://github.com/flatpickr/flatpickr) | 日期时间选择 | JS | MIT |
| [react-component/slider](https://github.com/react-component/slider) | 双端区间滑块 | React | MIT |
<!-- /catalog -->

## 实现和复测

- [页面结构](../motion-studio/growth.html)、[样式](../motion-studio/growth.css) 与[共用金额滚轮](../motion-studio/feedback.js)分别维护。在 [growth-sources.js](../motion-studio/growth-sources.js) 更新清单后，执行 `python3 scripts/growth_catalog.py` 生成索引。
- 在仓库根目录运行 `python3 scripts/test_growth.py`。Chrome 检查 1440、1024、901、768、375、320 像素双主题布局，以及示例操作、快捷键、目录过滤和减少动效。
- 再运行 `python3 scripts/test_interactions.py` 和 `python3 scripts/test_motion.py` 检查已有交互和离线导出。发布前另用触屏真机和读屏工具抽查滑块、键盘焦点与动态金额。
