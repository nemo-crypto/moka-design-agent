---
name: moka-mobile-design
description: 针对 iOS、Android 与移动 Web 设计触控、输入、导航与系统中断体验。
---

# 移动端体验

1. 先确认运行容器和实际可测设备。区分浏览器、内嵌 WebView 与原生导航。
2. 检查安全区、软键盘、返回手势、系统返回键及弹窗层级。金额输入考虑地区小数符和粘贴。
3. 演练切后台、外部钱包跳回、权限拒绝及进程恢复。对单平台实测和另一平台待测分开报告。

iOS 检查边缘返回和底部安全区，Android 检查系统返回先收键盘再退页面，WebView 检查宿主导航与网页返回是否重复触发。H5 检查地址栏收放、软键盘遮挡与输入框聚焦滚动。按[手机优先尺寸](../moka-responsive-design/SKILL.md)复核，模拟视口不代表真机。

## 交付

按平台列出交互约定、异常恢复和实测设备清单。

## 状态检查

用软键盘、安全区、旋转、系统返回、进后台、断网恢复检查提示可见性与任务延续。 参考[交互状态规则](../moka-interaction-design/SKILL.md)。

## 内容适配

在软键盘开启和横屏时切语言，检查候选栏、第三方键盘和底部操作。 参照[国际化与极端内容](../moka-localization-design/SKILL.md)。

## 交付前复查

以 iOS Safari、Android Chrome 和应用内 WebView 分开记录。验证安全区、横屏键盘、返回手势、系统字体、第三方登录跳回和进程恢复。浏览器引擎和 DPR 模拟不替代硬件验收。 记录到[交付单](../../templates/handoff.md)。

## 专项验收

建立 iOS Safari 与 Android Chrome 真机记录，覆盖安全区、键盘、旋转、系统返回和触控取消。

钱包、交易和链上业务按 [Web3 专项](../../workflows/web3-design.md)核对相关分支。

涉及折叠设备时按[折叠屏验收](../../workflows/foldable.md)记录窗口、姿态与切换前后状态。模拟和真机证据分开。

[核对原生控件、系统返回和触控范围](../../workflows/platform-review.md)

## 回归条件

真机验证全角输入、短信自动填充、触控取消及系统返回后的状态恢复。

列出实测与未测项，模拟单列。正式验收按[公共规则](../../workflows/trace.md)登记 `skill/mobile-design`。
