# Moka Design

默认使用中文，保留项目已有设计规范。技能源文件在 skills/，.agents/skills/ 仅放相对软链接。
跨项目调用先解析 SKILL.md 的真实路径，以 skills/ 的父目录定位规范和脚本；业务改动与交付物保存在目标项目。
跨阶段请求从 skills/moka-design/SKILL.md 路由。单一请求按需读取对应模块。
文档示例使用合成数据。交付需标明实际运行的检查与未测项。禁止用演示数据代表线上指标。
修改技能后执行 python3 scripts/check.py。修改示例后按 examples/wallet/brief.md 复测。

## 项目同步

仓库所有者在 Moka-Design 维护本项目时，若 origin 指向 https://github.com/nemo-crypto/moka-design-agent.git，完成检查后仅提交本次相关改动，推送至 origin/main 并核对提交号。用户要求仅本地处理时跳过推送。遇到分叉先检查差异，禁止强推。不得提交凭据、本机配置或临时产物。
