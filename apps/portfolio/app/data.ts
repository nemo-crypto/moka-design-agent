export const contact = { wechat: "Virtuos_z", email: "zhoug285@gmail.com" };
export const github = "https://github.com/nemo-crypto";
export const projects = [
  {
    slug: "motion",
    palette: ["#1B1C21", "#846DE2", "#BE9DFF", "#5AA89B"],
    label: ["个人项目", "Personal project"],
    decision: [
      "时间线就在预览下方。调到半速，最容易看出对勾画完和文字出现之间差了几帧。",
      "The timeline sits just below the preview. At half speed, you can count the frames between the checkmark and the message.",
    ],
    alt: [
      "动效工作台的到账预览、关键帧时间线与参数面板",
      "Confirmation preview, keyframe timeline and settings in Motion Studio",
    ],
    title: "Motion Studio",
    type: ["交互动效", "Motion design"],
    url: "motion-studio/",
    cn: [
      "到账提示动画",
      "这段动画用在充值到账时。对勾先画出来，过几帧再显示到账提示。",
      "在「充值到账」里拖动时间线，可以逐帧查看动画。",
    ],
    en: [
      "Deposit confirmation",
      "This animation confirms a deposit. The checkmark draws first, followed a few frames later by the message.",
      "Select the deposit confirmation and drag the timeline to step through the animation.",
    ],
  },
  {
    slug: "wallet",
    palette: ["#182D27", "#165C45", "#CCD6CE", "#F3F3ED"],
    label: ["概念原型", "Concept"],
    decision: [
      "转账提交后，原来的发送按钮就能用来查进度。交易编号也留在这一页，方便核对。",
      "Once you submit a transfer, the send button lets you check its status. The transaction ID stays on screen for reference.",
    ],
    alt: [
      "钱包转账确认页的收款地址、网络、手续费和总支出",
      "Transfer review with recipient, network, fee and total in Moka Wallet",
    ],
    title: "Moka Wallet",
    type: ["Web3 钱包设计", "Web3 wallet design"],
    url: "examples/wallet/",
    cn: [
      "完整转账流程 · 从选人到查回执",
      "确认页把手续费单独列了一行。这样在转账前，就能核对对方会收到多少、自己一共要付多少。",
      "可模拟等待确认和拒绝签名。原型不会连接真实钱包，也不会转出资金。",
    ],
    en: [
      "Sending ETH, from recipient to receipt",
      "The review screen lists the fee separately so you can check both what the recipient gets and what leaves your wallet.",
      "Try a pending transfer or decline the signature. This prototype never connects to a real wallet or sends money.",
    ],
  },
  {
    slug: "system",
    palette: ["#2E3438", "#077BC0", "#D9E3ED", "#F6F9FC"],
    label: ["个人项目", "Personal project"],
    decision: [
      "提示太长会挤占输入空间，我把它移到了搜索框下方。切换到从右向左的排版时，搜索图标和清空按钮也会互换位置。",
      "Long hints sit below the field so there’s room for the query. In right-to-left layouts, the search and clear icons switch sides.",
    ],
    alt: [
      "Moka UI 搜索框填充和描边外观的五种交互状态",
      "Five states of filled and outlined search fields in Moka UI",
    ],
    title: "Moka UI",
    type: ["设计系统", "Design system"],
    url: "design-system/catalog/#Search/ui-search--state",
    cn: [
      "搜索框的五种状态",
      "Moka UI 有填充和描边两种搜索框。我把每种样式的五个状态放在一起，方便对照焦点、报错和禁用时的差别。",
      "预览支持深浅主题，也可以切换文字方向。",
    ],
    en: [
      "Five search field states",
      "Moka UI has filled and outlined search fields. Each version shows five states so you can compare focus, errors and disabled fields side by side.",
      "Switch themes or change the reading direction in the preview.",
    ],
  },
];
