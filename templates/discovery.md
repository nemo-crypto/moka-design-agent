# 需求、研究与结构

## 需求与权限
| 需求 ID | 角色 | 可见入口 | 允许操作 | 拒绝条件 | 权威数据源 | 验收标准 |
|---|---|---|---|---|---|---|
| | | | | | | |

## 研究记录
| 观察编号 | 样本条件 | 任务与设备 | 用户行为 | 是否协助 | 原话或证据 | 解释与反例 |
|---|---|---|---|---|---|---|
| | | | | | | |

## 竞品对照
| 任务 | 来源与日期 | 登录及地区 | 关键截图 | 完成步骤 | 不可见环节 | 本产品取舍 |
|---|---|---|---|---|---|---|
| | | | | | | |

## 页面地图
| 页面 ID | 父级与路由 | 深链 | 角色 | 返回位置 | 无权处理 | 刷新保留值 |
|---|---|---|---|---|---|---|
| | | | | | | |

## 异步提交示例

```mermaid
flowchart LR
 subgraph 用户
 A[确认] --> B[提交]
 R[查看记录]
 end
 subgraph 客户端
 B --> C{校验}
 C -->|缺项| D[定位字段]
 D --> A
 C -->|有效| E[锁定提交]
 end
 subgraph 服务端
 E --> F{处理结果}
 F -->|成功| R
 F -->|拒绝| D
 F -->|超时| G[原请求查询]
 G -->|完成| R
 G -->|未决| H[保留查询入口]
 H --> G
 end
```

## 设计前自查

复杂流程、多人协作或需要版本复核时，可将上表中需要检查的部分按[合成样例](discovery.json)保存为 JSON。单独检查导航只填 version 和 pages，单独检查流程只填 version 和 nodes。研究记录、竞品记录也能单独检查。只有 requirements 同时引用页面与流程节点。无需为未开展的调研编造材料。

从项目根目录运行以下命令。第一条按样例日期复现，第二条按当天检查实际项目。旧证据的有效期应由研究负责人确定。

```sh
python3 scripts/discovery.py templates/discovery.json --as-of 2026-12-15
python3 scripts/discovery.py artifacts/project/discovery.json
```

| 部分 | 填写方法 | 需人工确认 |
|---|---|---|
| version | 需求或原型版本，不同项目分别建文件 | 与评审会议使用版本一致 |
| pages | id 和 route 分别唯一。公开页 role 为 public，其他页 denied 指向无权落地页。子页填写 parent、back，值为页面 ID | 同一路由的角色变体用同一页描述，核对实际权限、面包屑与浏览器返回行为 |
| requirements | 填角色 role、页面 page、成功事件 event、计数口径 countRule、验收流程节点 scenario | 把重复点击、重试、取消和最终成功按业务单据复算 |
| nodes | 每个节点填 id、kind 及后继 ID 数组 next。start 为入口，end 为终点，step 为普通步骤 | 所有节点应可进入且存在出口。允许能退出的循环，需另验重试次数和退出条件 |
| research | sample 写样本范围，finding 写观察，counterexample 写反例或查找范围。记录 observed、expires、version 和脱敏证据引用 evidence | 日期按 YYYY-MM-DD，含起止日。缺证据、过期、未来记录或旧版本列入待验证 |
| competitors | 固定 task、region、role、experiment、version。看到了写 observed 并附证据，无法访问填 access 为 blocked、result 为 unknown | 分组差异和无法访问都不足以推断功能不存在 |

提交型流程中，submit 代表向服务端提交。确认未送达可进入 offline 重试，执行结果未知进入 timeout，查询原请求结果用 query。检查器会沿所有后继路径寻找绕过查询的重新提交，例如 timeout → 返回编辑 → submit。查询后只有已确认允许重试的业务分支才能重新提交，人工对照接口约定和幂等机制。

输出 errors 为结构或引用错误，pending 为仍需核实的判断。两者都为空返回 0，存在任一项返回 1，文件或输入解析失败返回 2。脚本不访问研究资料或外部页面，不判断访谈真实性、页面实际权限或事件是否上报。
