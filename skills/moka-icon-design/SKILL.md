---
name: moka-icon-design
description: 绘制或验收 SVG、纯图标按钮和方向性图标。
---

# 图标规范

## 本次交付要求

- **输入** 图标语义、目标尺寸与资源来源
- **产物** 图标集合、网格规则和使用示例
- **验收** 在实际尺寸核对笔画、裁切、主题和可访问名称

## 执行说明

1. 记录画布、实际轮廓、描边、光学中心、端点和色彩继承方式，先查现有 icons.js。

2. 按 16、20、24、32px 核查细线、裁剪与基线。方向箭头随 RTL，播放与品牌图形保持原方向。

3. 验证暗色、禁用和焦点。装饰图形对读屏隐藏，独立按钮提供可访问名称。交付 SVG 与状态示例。

脚本从仓库根目录执行。交付时记录实际覆盖项、证据与未测条件。参考[项目交付表](../../templates/handoff.md)。

## 选图与复用

先查[图标中心指南](../../design-system/icon-packs/README.md)和[来源清单](../../design-system/icon-packs/sources.json)。在仓库根目录执行 `python3 scripts/icons.py wallet --limit 8`，用英文语义词替换 wallet。用 `python3 scripts/icons.py --svg lucide:wallet` 核验 SVG。不要把整份索引或压缩 JS 加入上下文。

已有产品沿用原有图标体系，新界面默认 Lucide，业务扩展查 Tabler，双色查 Phosphor，多色查 IconPark。品牌、AI、链上资产和国旗分别查 simple-icons、lobe、web3、flag。记录完整 ID、版本及许可，交付保留相应声明。插入原型时使用 mokaIconLibrary.svg，原有 mokaIcon 调用保持兼容。

## React 交付

查看 [React 图标交付指南](../../design-system/icon-packs/REACT.md)和[组件锁定版本](../../design-system/icon-packs/react-sources.json)。用 `python3 scripts/icons.py --set ai wallet` 查找准确名称。用 `mokaIconLibrary.components` 或图标中心「React 组件与安装命令」生成示例。优先使用项目已有组件依赖，缺失原生映射时采用内嵌 SVG 或 Iconify 离线方案。记录安装命令与许可，禁止凭图标文件名猜测导出名。

## 专项验收

维护方向性图标清单，验证 RTL 镜像、细线缩放和独立图标按钮的名称。

## 回归条件

补双向箭头、品牌标志及非图形按钮的 RTL 镜像白名单和焦点检查。

列出实测与未测项，模拟单列。正式验收按[公共规则](../../workflows/trace.md)登记 `skill/icon-design`。
