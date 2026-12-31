# 动效交付
| 版本 | Figma 节点 | 组件与资源路径 | 输入与触发 | 播放及取消 | 键盘焦点 | 弱网降级 | 负责人 |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

## 平台与验收

| 平台 | 包内材料 | 接入前验证 |
|---|---|---|
| React / Vue | Motion.tsx、Motion.vue、motion.ts、render.js、motion.css | 事件去重、卸载清理、减弱动态效果 |
| SwiftUI / Compose / Flutter | MotionFrames.swift、MotionFrames.kt、motion_frames.dart、frames/ | 核对 platforms.md，编译并在目标设备测帧率、解码、包体及降级 |
| Figma | figma-storyboard.js | 五帧图片与文本标注，回读目标分区，记录链接 |
| 验收 | animation.json、preview.mp4、review.md | 复核画板、时间戳、未测项及证据 |
