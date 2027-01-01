export const stages = {
  "product-analysis": {
    output: ["需求清单与验收标准", "Brief & acceptance criteria"],
    note: [
      "明确谁在转账、需要核对哪些信息，以及哪些情况必须阻止提交。",
      "Identify the sender, the details they need to verify and the conditions that block a transfer.",
    ],
    guides: [
      [
        "从需求到原型",
        "New products",
        "先写下用户想完成的一件事。画出最短路径，再标出需要停下来核对的地方。",
        "Write down one user goal. Sketch the shortest path and mark where a decision needs extra care.",
      ],
      [
        "从需求推荐到离线演练",
        "Offline rehearsal",
        "用一笔模拟转账离线走一遍，检查每一步需要的输入是否齐全。",
        "Rehearse a mock transfer offline and check that every step has the inputs it needs.",
      ],
      [
        "技能协作与交接",
        "Skill routing",
        "让需求分析先产出字段清单，再交给流程设计。把未确定的规则单独列出。",
        "Pass the field list from discovery to flow design. Keep unresolved rules in a separate list.",
      ],
      [
        "从需求到复验",
        "Acceptance",
        "为每条需求写一个可观察的结果。例如连续点击两次，页面只出现一笔待确认记录。",
        "Define an observable outcome for each requirement. Two taps should yield a single pending record.",
      ],
    ],
  },
  "user-flow": {
    output: ["交互路径与状态图", "Flow & state diagram"],
    note: [
      "为拒签、等待和确认分别标注页面提示与下一步操作。",
      "Map rejection, pending and confirmation to a message and a next action.",
    ],
    guides: [
      [
        "Web3 业务交互与动效",
        "Web3 flows",
        "区分钱包签名和网络确认。在流程图上标注每一处状态变化的依据。",
        "Separate wallet signing from network confirmation. Label the event behind each state change.",
      ],
      [
        "Web3 异常与跨端联合验收",
        "Cross-device review",
        "在模拟环境中切换设备或中断连接，恢复后检查能否找到原来的记录。",
        "Simulate a device change or lost connection. Check whether the original record is recoverable.",
      ],
      [
        "原型画布与曲线编排",
        "Prototype canvas",
        "连接确认页和结果页。给拒签画一条返回修改的路径，给等待状态保留查询入口。",
        "Connect review to result. Route rejection back to editing and keep status lookup available while pending.",
      ],
      [
        "设计验收追溯台账",
        "Traceability",
        "给关键分支分配编号，把要求、对应画面和验证记录放在同一行。",
        "Give each branch an ID and pair its requirement with a screen and test record.",
      ],
    ],
  },
  "interaction-design": {
    output: ["多端交互原型", "Responsive prototype"],
    note: [
      "用同一笔模拟数据对照明暗主题，检验窄屏下的金额层级和地址换行。",
      "Use the same mock data in both themes to check amount hierarchy and address wrapping on small screens.",
    ],
    guides: [
      [
        "页面出稿与异常适配规范",
        "Page readiness",
        "用长地址、大金额和缺失手续费测试布局，确认主要操作始终可见。",
        "Stress the layout with long addresses, large amounts and missing fees. Keep the primary action visible.",
      ],
      [
        "Figma 自动出稿与验收",
        "Figma handoff",
        "对照各尺寸画板，标注哪些元素随容器拉伸，哪些随内容增高。",
        "Compare artboards and annotate which elements stretch with the frame or grow with content.",
      ],
      [
        "折叠屏设计与验收",
        "Foldables",
        "模拟折叠和展开，把确认按钮与关键数字移出铰链遮挡区。",
        "Check both postures and keep key figures and the action clear of the hinge.",
      ],
      [
        "多端设计与修改前后验收",
        "Platform comparison",
        "固定主题和数据，在相同视口保存修改前后截图，对照金额位置与地址折行。",
        "Keep theme, data and viewport fixed. Compare before and after images for alignment and wrapping.",
      ],
      [
        "交易界面评审与研发交付",
        "Trading UI handoff",
        "换一组交易方向和单位，请同事复述第一眼读到的内容，再决定哪里需要强调。",
        "Change the transaction direction and units. Ask a teammate what they noticed first before refining emphasis.",
      ],
    ],
  },
  "motion-feedback": {
    output: ["动效时序与静态替代", "Motion & fallback states"],
    note: [
      "标注反馈何时开始、何时结束，以及关闭动画后仍需传达的信息。",
      "Define when feedback starts and stops, and what must remain clear with motion disabled.",
    ],
    guides: [
      [
        "Motion Studio 使用指南",
        "Motion Studio",
        "分别预览提交、等待和完成。让状态事件决定切换时机，避免倒计时结束就显示成功。",
        "Preview submission, waiting and completion. Switch on a state event instead of assuming a timer means success.",
      ],
      [
        "交互研究 · 114 个本地示例",
        "Interaction studies",
        "选两种加载反馈，在相同等待时间下比较哪一种更容易理解。",
        "Compare two loading cues over the same delay and check which one communicates waiting more clearly.",
      ],
      [
        "Moka Motion · Web 增长动效",
        "Web growth",
        "检查按钮反馈是否盖住金额或风险提示。优先保证用户能看清确认内容。",
        "Check that button feedback leaves amounts and risk notices readable throughout the interaction.",
      ],
      [
        "样式变量与播放流畅度复验",
        "Tokens and playback",
        "核对缓动与时长变量。连续切换状态，观察跳帧，再开启减少动态效果复查。",
        "Check easing and duration tokens. Test rapid changes for dropped frames and repeat with reduced motion.",
      ],
    ],
  },
  "ui-audit": {
    output: ["验收记录与交付清单", "Review & handoff report"],
    note: [
      "把每个问题关联到对应画面和复验结果，单独列出还没验证的场景。",
      "Pair findings with screenshots and retest results. List unverified cases separately.",
    ],
    guides: [
      [
        "Moka 模块验收清单",
        "Module coverage",
        "逐项记录键盘操作、明暗主题和多端布局的验证结果，注明跳过的原因。",
        "Record keyboard, theme and device checks. Explain any skipped tests.",
      ],
      [
        "从设计基准到版本质量看板",
        "Quality dashboard",
        "按版本汇总已通过、待修复和待确认的项目，保留每次对照的设计基准。",
        "Group passed, unresolved and unverified checks by release and keep the reference design for each.",
      ],
      [
        "改版与发布前验收",
        "Pre-release review",
        "发布前重走转账主路径，再检查拒签、延迟和重复点击三个分支。",
        "Before release, repeat the main path and check rejection, delays and repeated taps.",
      ],
      [
        "第三轮问题复测索引",
        "Regression",
        "按问题编号找到原始复现条件，在同一设备和主题下重复测试。",
        "Use the issue ID to recover the original steps and retest on the same device and theme.",
      ],
      [
        "从需求到修复复验",
        "Release checks",
        "把修复前后截图配对，写清实际结果、剩余风险和下次复查条件。",
        "Pair before and after screenshots. Note the outcome, remaining risks and when to test again.",
      ],
    ],
  },
} as const;
