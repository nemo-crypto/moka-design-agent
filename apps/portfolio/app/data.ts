export const contact = { wechat: "Virtuos_z", email: "zhoug285@gmail.com" };
export const github = "https://github.com/nemo-crypto";
export const projects = [
  {
    slug: "motion",
    label: ["个人项目", "Personal project"],
    decision: [
      "把播放速度调到 0.5×，就能分辨是图标先出现，还是文字先出现。时间轴保留当前帧，让设计师和开发者可以指着同一帧讨论。",
      "At half speed, you can see which appears first, the icon or its label. Scrubbing lets both designer and developer point to the same frame.",
    ],
    alt: [
      "动效工作台的到账预览、关键帧时间线与参数面板",
      "Confirmation preview, keyframe timeline and settings in Motion Studio",
    ],
    title: "Motion Studio",
    type: "Motion design",
    url: "motion-studio/",
    cn: [
      "让动效可以被反复比较",
      "只看一遍动画，很难说清是入场太快，还是反馈停留得太短。我把预览、时间线和参数放在同一屏，让每一次调整都有明确的参照。",
      "先选择「充值到账」，再拖动时间线，观察勾形出现的位置。切换到手机画布，检查标题与图形之间还有多少空间。",
    ],
    en: [
      "A closer look at motion",
      "One playback rarely tells you whether the entrance is too fast or the confirmation too short. I placed the timeline and controls beside a live preview to make timing decisions visible.",
      "Choose a confirmation, scrub to the check mark and compare the spacing between icon and title on a phone canvas.",
    ],
  },
  {
    slug: "wallet",
    label: ["概念原型", "Concept"],
    decision: [
      "确认延迟时，最危险的操作是重复发送。因此按钮从「模拟确认转账」变为查询入口，保留原有编号。只有明确拒签后，才允许重新发起。",
      "A delayed confirmation can invite a duplicate transfer. The submit button becomes a status check tied to the original reference. Rejection makes retry available again.",
    ],
    alt: [
      "钱包转账确认页的收款地址、网络、手续费和总支出",
      "Transfer review with recipient, network, fee and total in Moka Wallet",
    ],
    title: "Moka Wallet",
    type: "Web3 · UX prototype",
    url: "examples/wallet/",
    cn: [
      "确认转账前，先看清总支出",
      "我把转账金额放在首位，再依次显示网络、完整地址、手续费和总支出。长地址允许换行，让用户能逐段核对。",
      "用模拟数据切换交易结果，检查失败后能否重新确认。体验不连接真实钱包，也不会发起转账。",
    ],
    en: [
      "What leaves the wallet?",
      "I led with the transfer amount and grouped the network, full recipient address, fee and total beneath it. Long addresses wrap so every character can be checked.",
      "Switch the simulated outcome and try recovering from a failed transfer. The prototype never connects to a wallet or sends funds.",
    ],
  },
  {
    slug: "system",
    label: ["个人项目", "Personal project"],
    decision: [
      "长提示放到输入框下方，避免挤占输入空间。切换阅读方向时，清空按钮与搜索图标一起换边，文字仍有独立的可用宽度。",
      "Long hints sit below the field so they never take space from the query. Switching reading direction moves both controls and leaves the text its own space.",
    ],
    alt: [
      "Moka UI 搜索框填充和描边外观的五种交互状态",
      "Five states of filled and outlined search fields in Moka UI",
    ],
    title: "Moka UI",
    type: "Design system",
    url: "design-system/catalog/#Search/ui-search--state",
    cn: [
      "把组件状态放到一起看",
      "搜索框在输入、报错和禁用时都需要明确的提示。我把两种外观的五种状态并排排列，让设计与开发能直接比较边框、图标和文字。",
      "切换深色和 RTL，检查清空按钮的位置，再用窄屏模式比较单列与双列布局。",
    ],
    en: [
      "States, side by side",
      "A search field needs to signal focus, errors and availability. I paired five states across two variants so designers and engineers can compare borders, icons and labels.",
      "Switch to dark mode and RTL to check the clear button, then compare single and double columns in the narrow preview.",
    ],
  },
];
export const labs = [
  ["Motion", "motion-studio/"],
  ["Icons", "design-system/icon-library.html"],
  ["Type", "design-system/font-library.html"],
  ["Components", "design-system/catalog/"],
];
