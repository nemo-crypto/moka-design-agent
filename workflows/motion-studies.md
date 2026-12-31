# 交互研究 · 114 个本地示例

双击 `artifacts/motion-review/studies.html` 即可离线使用。启动 `python3 scripts/motion.py` 后，也可打开 [本地资源库](http://127.0.0.1:5173/motion-library/?shelf=bits)。清除「交互研究」筛选可回到全部资源。

这些是 Moka 独立编写的交互示例，参考 [React Bits](https://reactbits.dev/get-started/index) 的常见交互方向。无需安装 React。示例可操作和重置，暂不支持时间轴编辑。参考页仅供查阅，打开外部页面需要网络。语音波形只用模拟数据，密钥遮显使用虚构文本。

- 文字可输入新文案。画布悬停播放，触屏点播放，开启减少动态效果时点下一帧。
- 背景和指针示例可调色，移动指针或在画布上横向划动观察变化。
- 长按确认需持续一秒。滑动确认向右，归档向左。点「演示」后可重置，按 Esc 返回。
- 更新示例后运行 `python3 scripts/export_motion_studies.py` 重新导出，再用 `python3 scripts/test_motion_studies.py` 检查源页面。

- [悬停与指针](http://127.0.0.1:5173/motion-library/?shelf=hover) 包含新旧示例。可搜索 `React Bits hover` 并按用途缩小范围。
- 新增的 40 项可直接在预览区移动鼠标，移出恢复。触屏点「模拟悬停」，减少动态效果模式点「下一帧」。Tab 聚焦后用方向键调整位置，按「复位」恢复指针。重置完整状态可打开「演示」再点「重置示例」。

- [轮播、空间与滚动](http://127.0.0.1:5173/motion-library/?shelf=journey) 收录 24 项。横向拖动画面、滑动进度条或使用左右按钮。点击画面聚焦后可用方向键，Home / End 跳转首尾。轮播松手吸附，触控取消时恢复。
- 滚动叙事聚焦后响应纵向滚轮，到达边界继续滚动页面。手机上可横向拖动，纵向滑动留给页面。空间示例使用内置几何体和程序绘制的海报，不支持上传模型。

## 轮播画廊

| 本地演示 | 参考页 |
|---|---|
| [横向轮播](http://127.0.0.1:5173/motion-library/?demo=study/carousel) | [carousel](https://reactbits.dev/components/carousel) |
| [展开式轮播](http://127.0.0.1:5173/motion-library/?demo=study/flex-carousel) | [flex-carousel](https://reactbits.dev/components/flex-carousel) |
| [旋转卡盘](http://127.0.0.1:5173/motion-library/?demo=study/circular-carousel) | [circular-carousel](https://reactbits.dev/components/circular-carousel) |
| [纵深画廊](http://127.0.0.1:5173/motion-library/?demo=study/depth-carousel) | [depth-carousel](https://reactbits.dev/components/depth-carousel) |
| [形变切片](http://127.0.0.1:5173/motion-library/?demo=study/morph-slider) | [morph-slider](https://reactbits.dev/components/morph-slider) |
| [弧形胶片](http://127.0.0.1:5173/motion-library/?demo=study/circular-gallery) | [circular-gallery](https://reactbits.dev/components/circular-gallery) |
| [堆叠抽卡](http://127.0.0.1:5173/motion-library/?demo=study/stack) | [stack](https://reactbits.dev/components/stack) |
| [飞行海报](http://127.0.0.1:5173/motion-library/?demo=study/flying-posters) | [flying-posters](https://reactbits.dev/components/flying-posters) |

## 空间交互

| 本地演示 | 参考页 |
|---|---|
| [方块起伏](http://127.0.0.1:5173/motion-library/?demo=study/cubes) | [cubes](https://reactbits.dev/animations/cubes) |
| [棱晶检视器](http://127.0.0.1:5173/motion-library/?demo=study/model-viewer) | [model-viewer](https://reactbits.dev/components/model-viewer) |
| [半球展墙](http://127.0.0.1:5173/motion-library/?demo=study/dome-gallery) | [dome-gallery](https://reactbits.dev/components/dome-gallery) |
| [螺旋长廊](http://127.0.0.1:5173/motion-library/?demo=study/infinite-spiral) | [infinite-spiral](https://reactbits.dev/components/infinite-spiral) |
| [环绕图集](http://127.0.0.1:5173/motion-library/?demo=study/orbit-images) | [orbit-images](https://reactbits.dev/animations/orbit-images) |
| [水晶切面](http://127.0.0.1:5173/motion-library/?demo=study/crystalized-ball) | [crystalized-ball](https://reactbits.dev/animations/crystalized-ball) |
| [球面菜单](http://127.0.0.1:5173/motion-library/?demo=study/infinite-menu) | [infinite-menu](https://reactbits.dev/components/infinite-menu) |
| [漂移展墙](http://127.0.0.1:5173/motion-library/?demo=study/drift-wall) | [drift-wall](https://reactbits.dev/components/drift-wall) |

## 滚动叙事

| 本地演示 | 参考页 |
|---|---|
| [逐层叠放](http://127.0.0.1:5173/motion-library/?demo=study/scroll-stack) | [scroll-stack](https://reactbits.dev/components/scroll-stack) |
| [视窗扩展](http://127.0.0.1:5173/motion-library/?demo=study/scroll-expand) | [scroll-expand](https://reactbits.dev/animations/scroll-expand) |
| [逐字上浮](http://127.0.0.1:5173/motion-library/?demo=study/scroll-float) | [scroll-float](https://reactbits.dev/text-animations/scroll-float) |
| [段落显影](http://127.0.0.1:5173/motion-library/?demo=study/scroll-reveal) | [scroll-reveal](https://reactbits.dev/text-animations/scroll-reveal) |
| [滚动变速](http://127.0.0.1:5173/motion-library/?demo=study/scroll-velocity) | [scroll-velocity](https://reactbits.dev/text-animations/scroll-velocity) |
| [渐进景深](http://127.0.0.1:5173/motion-library/?demo=study/gradual-blur) | [gradual-blur](https://reactbits.dev/animations/gradual-blur) |
| [分段入场](http://127.0.0.1:5173/motion-library/?demo=study/animated-content) | [animated-content](https://reactbits.dev/animations/animated-content) |
| [场景淡入](http://127.0.0.1:5173/motion-library/?demo=study/fade-content) | [fade-content](https://reactbits.dev/animations/fade-content) |

## 悬停卡片

| 本地演示 | 参考页 |
|---|---|
| [聚光卡片](http://127.0.0.1:5173/motion-library/?demo=study/spotlight-card) | [spotlight-card](https://reactbits.dev/components/spotlight-card) |
| [镭射通行证](http://127.0.0.1:5173/motion-library/?demo=study/holo-card) | [holo-card](https://reactbits.dev/components/holo-card) |
| [镜面反光](http://127.0.0.1:5173/motion-library/?demo=study/reflective-card) | [reflective-card](https://reactbits.dev/components/reflective-card) |
| [边缘追光](http://127.0.0.1:5173/motion-library/?demo=study/border-glow) | [border-glow](https://reactbits.dev/components/border-glow) |
| [像素显影](http://127.0.0.1:5173/motion-library/?demo=study/pixel-card) | [pixel-card](https://reactbits.dev/components/pixel-card) |
| [彩色网格](http://127.0.0.1:5173/motion-library/?demo=study/chroma-grid) | [chroma-grid](https://reactbits.dev/components/chroma-grid) |
| [弹跳相册](http://127.0.0.1:5173/motion-library/?demo=study/bounce-cards) | [bounce-cards](https://reactbits.dev/components/bounce-cards) |
| [聚光拼贴](http://127.0.0.1:5173/motion-library/?demo=study/magic-bento) | [magic-bento](https://reactbits.dev/components/magic-bento) |

## 悬停控件

| 本地演示 | 参考页 |
|---|---|
| [高光按钮](http://127.0.0.1:5173/motion-library/?demo=study/specular-button) | [specular-button](https://reactbits.dev/components/specular-button) |
| [磁吸按钮](http://127.0.0.1:5173/motion-library/?demo=study/magnet) | [magnet](https://reactbits.dev/animations/magnet) |
| [星轨描边](http://127.0.0.1:5173/motion-library/?demo=study/star-border) | [star-border](https://reactbits.dev/animations/star-border) |
| [电弧边框](http://127.0.0.1:5173/motion-library/?demo=study/electric-border) | [electric-border](https://reactbits.dev/animations/electric-border) |
| [悬浮提示](http://127.0.0.1:5173/motion-library/?demo=study/warm-tooltip) | [warm-tooltip](https://reactbits.dev/micro/warm-tooltip) |
| [流动菜单](http://127.0.0.1:5173/motion-library/?demo=study/flowing-menu) | [flowing-menu](https://reactbits.dev/components/flowing-menu) |
| [玻璃图标](http://127.0.0.1:5173/motion-library/?demo=study/glass-icons) | [glass-icons](https://reactbits.dev/components/glass-icons) |
| [融合导航](http://127.0.0.1:5173/motion-library/?demo=study/gooey-nav) | [gooey-nav](https://reactbits.dev/components/gooey-nav) |

## 光标轨迹

| 本地演示 | 参考页 |
|---|---|
| [萤光笔尖](http://127.0.0.1:5173/motion-library/?demo=study/glow-cursor) | [glow-cursor](https://reactbits.dev/animations/glow-cursor) |
| [群星追随](http://127.0.0.1:5173/motion-library/?demo=study/swarm-cursor) | [swarm-cursor](https://reactbits.dev/animations/swarm-cursor) |
| [网格索引](http://127.0.0.1:5173/motion-library/?demo=study/cursor-grid) | [cursor-grid](https://reactbits.dev/animations/cursor-grid) |
| [幽灵残影](http://127.0.0.1:5173/motion-library/?demo=study/ghost-cursor) | [ghost-cursor](https://reactbits.dev/animations/ghost-cursor) |
| [海报拖尾](http://127.0.0.1:5173/motion-library/?demo=study/image-trail) | [image-trail](https://reactbits.dev/animations/image-trail) |
| [水彩飞溅](http://127.0.0.1:5173/motion-library/?demo=study/splash-cursor) | [splash-cursor](https://reactbits.dev/animations/splash-cursor) |
| [黏性光团](http://127.0.0.1:5173/motion-library/?demo=study/blob-cursor) | [blob-cursor](https://reactbits.dev/animations/blob-cursor) |
| [触点火花](http://127.0.0.1:5173/motion-library/?demo=study/click-spark) | [click-spark](https://reactbits.dev/animations/click-spark) |

## 悬停字效

| 本地演示 | 参考页 |
|---|---|
| [邻近变体](http://127.0.0.1:5173/motion-library/?demo=study/variable-proximity) | [variable-proximity](https://reactbits.dev/text-animations/variable-proximity) |
| [文字流光](http://127.0.0.1:5173/motion-library/?demo=study/shiny-text) | [shiny-text](https://reactbits.dev/text-animations/shiny-text) |
| [波浪扭字](http://127.0.0.1:5173/motion-library/?demo=study/warp-text) | [warp-text](https://reactbits.dev/text-animations/warp-text) |
| [立体字层](http://127.0.0.1:5173/motion-library/?demo=study/depth-text) | [depth-text](https://reactbits.dev/text-animations/depth-text) |
| [局部清晰](http://127.0.0.1:5173/motion-library/?demo=study/blur-text) | [blur-text](https://reactbits.dev/text-animations/blur-text) |
| [粒子字形](http://127.0.0.1:5173/motion-library/?demo=study/particle-text) | [particle-text](https://reactbits.dev/text-animations/particle-text) |
| [渐变流动](http://127.0.0.1:5173/motion-library/?demo=study/gradient-text) | [gradient-text](https://reactbits.dev/text-animations/gradient-text) |
| [色差故障](http://127.0.0.1:5173/motion-library/?demo=study/glitch-text) | [glitch-text](https://reactbits.dev/text-animations/glitch-text) |

## 互动背景

| 本地演示 | 参考页 |
|---|---|
| [排斥点阵](http://127.0.0.1:5173/motion-library/?demo=study/dot-grid) | [dot-grid](https://reactbits.dev/backgrounds/dot-grid) |
| [涟漪网格](http://127.0.0.1:5173/motion-library/?demo=study/ripple-grid) | [ripple-grid](https://reactbits.dev/backgrounds/ripple-grid) |
| [逆重力](http://127.0.0.1:5173/motion-library/?demo=study/antigravity) | [antigravity](https://reactbits.dev/backgrounds/antigravity) |
| [漂浮线束](http://127.0.0.1:5173/motion-library/?demo=study/floating-lines) | [floating-lines](https://reactbits.dev/backgrounds/floating-lines) |
| [舞台光束](http://127.0.0.1:5173/motion-library/?demo=study/light-rays) | [light-rays](https://reactbits.dev/backgrounds/light-rays) |
| [扭曲棋盘](http://127.0.0.1:5173/motion-library/?demo=study/grid-distortion) | [grid-distortion](https://reactbits.dev/backgrounds/grid-distortion) |
| [交织丝线](http://127.0.0.1:5173/motion-library/?demo=study/threads) | [threads](https://reactbits.dev/backgrounds/threads) |
| [流彩光球](http://127.0.0.1:5173/motion-library/?demo=study/orb) | [orb](https://reactbits.dev/backgrounds/orb) |

## 标题与字效

| 本地演示 | 参考页 |
|---|---|
| [霓虹招牌](http://127.0.0.1:5173/motion-library/?demo=study/neon-text) | [neon-text](https://reactbits.dev/text-animations/neon-text) |
| [虚线描字](http://127.0.0.1:5173/motion-library/?demo=study/tech-text) | [tech-text](https://reactbits.dev/text-animations/tech-text) |
| [渐变遮罩标题](http://127.0.0.1:5173/motion-library/?demo=study/masked-heading) | [masked-heading](https://reactbits.dev/text-animations/masked-heading) |
| [机械翻字牌](http://127.0.0.1:5173/motion-library/?demo=study/split-flap-text) | [split-flap-text](https://reactbits.dev/text-animations/split-flap-text) |
| [轮廓填色](http://127.0.0.1:5173/motion-library/?demo=study/stroke-text) | [stroke-text](https://reactbits.dev/text-animations/stroke-text) |
| [回声字影](http://127.0.0.1:5173/motion-library/?demo=study/echo-text) | [echo-text](https://reactbits.dev/text-animations/echo-text) |
| [指针字重](http://127.0.0.1:5173/motion-library/?demo=study/text-pressure) | [text-pressure](https://reactbits.dev/text-animations/text-pressure) |
| [扫描干扰](http://127.0.0.1:5173/motion-library/?demo=study/fuzzy-text) | [fuzzy-text](https://reactbits.dev/text-animations/fuzzy-text) |
| [字符解码](http://127.0.0.1:5173/motion-library/?demo=study/decrypted-text) | [decrypted-text](https://reactbits.dev/text-animations/decrypted-text) |
| [焦点框选](http://127.0.0.1:5173/motion-library/?demo=study/true-focus) | [true-focus](https://reactbits.dev/text-animations/true-focus) |
| [环形字标](http://127.0.0.1:5173/motion-library/?demo=study/circular-text) | [circular-text](https://reactbits.dev/text-animations/circular-text) |
| [散落字母](http://127.0.0.1:5173/motion-library/?demo=study/falling-text) | [falling-text](https://reactbits.dev/text-animations/falling-text) |

## 动态背景

| 本地演示 | 参考页 |
|---|---|
| [极光帷幕](http://127.0.0.1:5173/motion-library/?demo=study/aurora) | [aurora](https://reactbits.dev/backgrounds/aurora) |
| [等高线地形](http://127.0.0.1:5173/motion-library/?demo=study/topography) | [topography](https://reactbits.dev/backgrounds/topography) |
| [波动点阵](http://127.0.0.1:5173/motion-library/?demo=study/dot-field) | [dot-field](https://reactbits.dev/backgrounds/dot-field) |
| [磁力线阵](http://127.0.0.1:5173/motion-library/?demo=study/magnet-lines) | [magnet-lines](https://reactbits.dev/backgrounds/magnet-lines) |
| [雷达扫描](http://127.0.0.1:5173/motion-library/?demo=study/radar) | [radar](https://reactbits.dev/backgrounds/radar) |
| [高速光隧道](http://127.0.0.1:5173/motion-library/?demo=study/hyperspeed) | [hyperspeed](https://reactbits.dev/backgrounds/hyperspeed) |
| [棱镜百叶窗](http://127.0.0.1:5173/motion-library/?demo=study/gradient-blinds) | [gradient-blinds](https://reactbits.dev/backgrounds/gradient-blinds) |
| [终端字符雨](http://127.0.0.1:5173/motion-library/?demo=study/letter-glitch) | [letter-glitch](https://reactbits.dev/backgrounds/letter-glitch) |
| [透视扫描网格](http://127.0.0.1:5173/motion-library/?demo=study/grid-scan) | [grid-scan](https://reactbits.dev/backgrounds/grid-scan) |
| [丝绸光面](http://127.0.0.1:5173/motion-library/?demo=study/silk) | [silk](https://reactbits.dev/backgrounds/silk) |
| [斜射光束](http://127.0.0.1:5173/motion-library/?demo=study/beams) | [beams](https://reactbits.dev/backgrounds/beams) |
| [等离子波](http://127.0.0.1:5173/motion-library/?demo=study/plasma-wave) | [plasma-wave](https://reactbits.dev/backgrounds/plasma-wave) |

## 指针与触控

| 本地演示 | 参考页 |
|---|---|
| [弹性网面](http://127.0.0.1:5173/motion-library/?demo=study/elastic-mesh) | [elastic-mesh](https://reactbits.dev/animations/elastic-mesh) |
| [水面折射](http://127.0.0.1:5173/motion-library/?demo=study/ripple-distortion) | [ripple-distortion](https://reactbits.dev/animations/ripple-distortion) |
| [像素换景](http://127.0.0.1:5173/motion-library/?demo=study/pixel-swap) | [pixel-swap](https://reactbits.dev/animations/pixel-swap) |
| [掠光卡面](http://127.0.0.1:5173/motion-library/?demo=study/glare-hover) | [glare-hover](https://reactbits.dev/animations/glare-hover) |
| [磁吸准星](http://127.0.0.1:5173/motion-library/?demo=study/target-cursor) | [target-cursor](https://reactbits.dev/animations/target-cursor) |
| [方格拖尾](http://127.0.0.1:5173/motion-library/?demo=study/pixel-trail) | [pixel-trail](https://reactbits.dev/animations/pixel-trail) |
| [彩带笔触](http://127.0.0.1:5173/motion-library/?demo=study/ribbons) | [ribbons](https://reactbits.dev/animations/ribbons) |
| [坐标十字线](http://127.0.0.1:5173/motion-library/?demo=study/crosshair) | [crosshair](https://reactbits.dev/animations/crosshair) |

## 交互组件

| 本地演示 | 参考页 |
|---|---|
| [放大工具坞](http://127.0.0.1:5173/motion-library/?demo=study/dock) | [dock](https://reactbits.dev/components/dock) |
| [折叠画廊](http://127.0.0.1:5173/motion-library/?demo=study/accordion-gallery) | [accordion-gallery](https://reactbits.dev/components/accordion-gallery) |
| [展开文件夹](http://127.0.0.1:5173/motion-library/?demo=study/folder) | [folder](https://reactbits.dev/components/folder) |
| [卡片轮换](http://127.0.0.1:5173/motion-library/?demo=study/card-swap) | [card-swap](https://reactbits.dev/components/card-swap) |
| [透视倾斜卡片](http://127.0.0.1:5173/motion-library/?demo=study/tilted-card) | [tilted-card](https://reactbits.dev/components/tilted-card) |
| [滚轮选择](http://127.0.0.1:5173/motion-library/?demo=study/option-wheel) | [option-wheel](https://reactbits.dev/components/option-wheel) |
| [分步导航](http://127.0.0.1:5173/motion-library/?demo=study/stepper) | [stepper](https://reactbits.dev/components/stepper) |
| [滑动选项条](http://127.0.0.1:5173/motion-library/?demo=study/pill-nav) | [pill-nav](https://reactbits.dev/components/pill-nav) |

## 操作微反馈

| 本地演示 | 参考页 |
|---|---|
| [长按确认](http://127.0.0.1:5173/motion-library/?demo=study/hold-button) | [hold-button](https://reactbits.dev/micro/hold-button) |
| [滑动确认](http://127.0.0.1:5173/motion-library/?demo=study/slide-commit) | [slide-commit](https://reactbits.dev/micro/slide-commit) |
| [弹簧勾选](http://127.0.0.1:5173/motion-library/?demo=study/spring-check) | [spring-check](https://reactbits.dev/micro/spring-check) |
| [消息订阅](http://127.0.0.1:5173/motion-library/?demo=study/bell-toggle) | [bell-toggle](https://reactbits.dev/micro/bell-toggle) |
| [悬停评分](http://127.0.0.1:5173/motion-library/?demo=study/peek-rating) | [peek-rating](https://reactbits.dev/micro/peek-rating) |
| [密钥遮显](http://127.0.0.1:5173/motion-library/?demo=study/key-reveal) | [key-reveal](https://reactbits.dev/micro/key-reveal) |
| [上下文用量](http://127.0.0.1:5173/motion-library/?demo=study/context-meter) | [context-meter](https://reactbits.dev/micro/context-meter) |
| [侧滑归档](http://127.0.0.1:5173/motion-library/?demo=study/swipe-row) | [swipe-row](https://reactbits.dev/micro/swipe-row) |
| [语音波形](http://127.0.0.1:5173/motion-library/?demo=study/voice-pill) | [voice-pill](https://reactbits.dev/micro/voice-pill) |
| [双面信息卡](http://127.0.0.1:5173/motion-library/?demo=study/flip-card) | [flip-card](https://reactbits.dev/micro/flip-card) |
