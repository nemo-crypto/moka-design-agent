# 端侧接入示例

同一业务事件只触发一次。收到确认事件后挂载组件，传入事件 ID 和可读状态文案。退出页面时卸载。所有数字均为演示值，不代表真实业务数据。

- Web 将 React 或 Vue 示例和 motion.ts、render.js、motion.css 放在一起，开启 allowJs。不同事件更换 eventId。
- iOS 15+ 把 frames 作为保留目录结构的文件夹引用加入主 Bundle，SwiftUI 使用 MotionFrames(label:eventID:)。
- Android 将 frames 内的 PNG 放进 drawable-nodpi。Compose 传入系统减弱动效设置，开启资源压缩时保留 f 开头的帧资源。
- Flutter 在 pubspec.yaml 的 flutter.assets 声明 frames/，传入 eventId 和 label。
- 保留原始宽高比。移动端 PNG 长边最多 480 像素，适合预览。上线前评估解码、内存、尺寸、包体和原生重绘方案，避免预载全部帧。示例不包含业务接口、原生工程或真机性能结论。
