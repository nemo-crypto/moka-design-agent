export const stages = {
  "product-analysis": {
    output: ["需求清单与验收标准", "Brief & acceptance criteria"],
    note: [
      "明确谁在转账、需要核对哪些信息，以及哪些情况必须阻止提交。",
      "Identify the sender, the details they need to verify and the conditions that block a transfer.",
    ],
    guides: [
      [
        "画出转账步骤",
        "Sketch the transfer",
        "先写下用户想完成的一件事。画出最短路径，再标出需要停下来核对的地方。",
        "Write down one user goal. Sketch the shortest path and mark where a decision needs extra care.",
      ],
      [
        "离线试转账",
        "Test a transfer offline",
        "用一笔模拟转账离线走一遍，检查每一步需要的输入是否齐全。",
        "Rehearse a mock transfer offline and check that every step has the inputs it needs.",
      ],
      [
        "整理字段清单",
        "List the required fields",
        "画流程图前，先列出需要填写的信息。还没定下来的规则另列一份。",
        "Pass the field list from discovery to flow design. Keep unresolved rules in a separate list.",
      ],
      [
        "写验收标准",
        "Set acceptance criteria",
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
        "区分签名和网络确认",
        "Signing vs. confirmation",
        "区分钱包签名和网络确认。在流程图上标注每一处状态变化的依据。",
        "Separate wallet signing from network confirmation. Label the event behind each state change.",
      ],
      [
        "换设备后查交易记录",
        "Find a transfer on another device",
        "在模拟环境中切换设备或中断连接，恢复后检查能否找到原来的记录。",
        "Simulate a device change or lost connection. Check whether the original record is recoverable.",
      ],
      [
        "拒签后返回修改",
        "Edit after declining",
        "连接确认页和结果页。给拒签画一条返回修改的路径，给等待状态保留查询入口。",
        "Connect review to result. Route rejection back to editing and keep status lookup available while pending.",
      ],
      [
        "核对每条操作路径",
        "Check each path",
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
        "检查长地址和大额数字",
        "Test long addresses and large amounts",
        "用长地址、大金额和缺失手续费测试布局，确认主要操作始终可见。",
        "Stress the layout with long addresses, large amounts and missing fees. Keep the primary action visible.",
      ],
      [
        "标注 Figma 画板尺寸",
        "Annotate Figma layouts",
        "对照各尺寸画板，标注哪些元素随容器拉伸，哪些随内容增高。",
        "Compare artboards and annotate which elements stretch with the frame or grow with content.",
      ],
      [
        "避开折叠屏铰链",
        "Keep controls clear of the hinge",
        "模拟折叠和展开，把确认按钮与关键数字移出铰链遮挡区。",
        "Check both postures and keep key figures and the action clear of the hinge.",
      ],
      [
        "对比修改前后的截图",
        "Compare before and after",
        "固定主题和数据，在相同视口保存修改前后截图，对照金额位置与地址折行。",
        "Keep theme, data and viewport fixed. Compare before and after images for alignment and wrapping.",
      ],
      [
        "核对交易方向和单位",
        "Check direction and units",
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
        "按交易状态切换动画",
        "Match motion to transaction status",
        "逐个检查提交、等待和完成状态。收到回执才能显示成功，不能只看倒计时。",
        "Preview submission, waiting and completion. Switch on a state event instead of assuming a timer means success.",
      ],
      [
        "比较两种加载提示",
        "Compare loading indicators",
        "选两种加载反馈，在相同等待时间下比较哪一种更容易理解。",
        "Compare two loading cues over the same delay and check which one communicates waiting more clearly.",
      ],
      [
        "检查动画遮挡",
        "Check for obscured details",
        "检查按钮反馈是否盖住金额或风险提示。优先保证用户能看清确认内容。",
        "Check that button feedback leaves amounts and risk notices readable throughout the interaction.",
      ],
      [
        "检查动画是否流畅",
        "Check for dropped frames",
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
        "记录测试结果",
        "Record test results",
        "逐项记录键盘操作、明暗主题和多端布局的验证结果，注明跳过的原因。",
        "Record keyboard, theme and device checks. Explain any skipped tests.",
      ],
      [
        "整理版本验收记录",
        "Review results by version",
        "按版本汇总已通过、待修复和待确认的项目，保留每次对照的设计基准。",
        "Group passed, unresolved and unverified checks by release and keep the reference design for each.",
      ],
      [
        "发布前检查",
        "Pre-release checks",
        "发布前重走转账主路径，再检查拒签、延迟和重复点击三个分支。",
        "Before release, repeat the main path and check rejection, delays and repeated taps.",
      ],
      [
        "按原步骤复测",
        "Repeat the original test",
        "按问题编号找到原始复现条件，在同一设备和主题下重复测试。",
        "Use the issue ID to recover the original steps and retest on the same device and theme.",
      ],
      [
        "记录修复结果",
        "Document the fix",
        "把修复前后截图配对，写清实际结果、剩余风险和下次复查条件。",
        "Pair before and after screenshots. Note the outcome, remaining risks and when to test again.",
      ],
    ],
  },
} as const;
