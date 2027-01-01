export const contact = { wechat: "Virtuos_z", email: "zhoug285@gmail.com" };
export const github = "https://github.com/nemo-crypto";
export const projects = [
  {
    slug: "motion",
    palette: ["#1B1C21", "#846DE2", "#BE9DFF", "#5AA89B"],
    label: ["个人项目", "Personal project"],
    decision: [
      "我把时间线放在预览下方，方便在同一帧来回推敲。调到半速，图标落定和文字浮现之间的那一点时间差，就变得清晰可见。",
      "I placed the timeline just below the preview so I could return to a single frame. At half speed, the gap between the icon settling and the words appearing becomes visible.",
    ],
    alt: [
      "动效工作台的到账预览、关键帧时间线与参数面板",
      "Confirmation preview, keyframe timeline and settings in Motion Studio",
    ],
    title: "Motion Studio",
    type: ["交互动效", "Motion design"],
    url: "motion-studio/",
    cn: [
      "一个对勾的节奏",
      "到账的瞬间，图标和文字该同时出现吗？我把预览和时间线放进同一块画布，试着让对勾先吸引视线，再给人一点时间读完提示。",
      "选择「充值到账」，拖动时间线。留意对勾画完的那一刻，再看看标题出现时，视线如何移动。",
    ],
    en: [
      "Timing a checkmark",
      "Should the checkmark and the message arrive together? In Motion Studio I explored a short sequence that draws the eye to the check, then leaves time to read.",
      "Choose the deposit confirmation and scrub the timeline. Notice where your eye goes as the checkmark finishes drawing and the title appears.",
    ],
  },
  {
    slug: "wallet",
    palette: ["#182D27", "#165C45", "#CCD6CE", "#F3F3ED"],
    label: ["概念原型", "Concept"],
    decision: [
      "等待确认时，按钮变成查询进度的入口，交易编号留在原处。熟悉的位置给了用户一个明确的下一步，也减少了重复发送的可能。",
      "While a transfer is pending, the same button lets you check its status. Keeping the reference in place makes the next step clear and discourages a second submission.",
    ],
    alt: [
      "钱包转账确认页的收款地址、网络、手续费和总支出",
      "Transfer review with recipient, network, fee and total in Moka Wallet",
    ],
    title: "Moka Wallet",
    type: ["Web3 钱包设计", "Web3 wallet design"],
    url: "examples/wallet/",
    cn: [
      "让金额成为第一眼的焦点",
      "设计这款 Web3 钱包时，我用字号和留白拉开信息层次。先看到转账金额，再沿着网络、收款地址和手续费往下读，最后核对总支出。",
      "试着切换模拟结果，看看等待确认和拒绝签名时，按钮与提示如何变化。原型不会连接真实钱包或发送资金。",
    ],
    en: [
      "The amount comes first",
      "In this Web3 wallet concept, type size and spacing lead the eye from the amount through the network, address and fee to the final total.",
      "Compare a pending transfer with a declined signature. Watch how the button and message change. This prototype never connects to a wallet or sends funds.",
    ],
  },
  {
    slug: "system",
    palette: ["#2E3438", "#077BC0", "#D9E3ED", "#F6F9FC"],
    label: ["个人项目", "Personal project"],
    decision: [
      "我把较长的提示移到输入框下方，给搜索词留出完整的一行。阅读方向改变时，图标和清空按钮随之换边，文字和控件之间的间距保持一致。",
      "I moved longer hints below the field to give the query a full line. When the reading direction changes, the icons trade places while the spacing around the text stays consistent.",
    ],
    alt: [
      "Moka UI 搜索框填充和描边外观的五种交互状态",
      "Five states of filled and outlined search fields in Moka UI",
    ],
    title: "Moka UI",
    type: ["设计系统", "Design system"],
    url: "design-system/catalog/#Search/ui-search--state",
    cn: [
      "一个搜索框，五种表情",
      "同一个搜索框，怎样让人一眼分清正在输入、出错和暂时不可用？我把填充与描边两种样式并排展示，用五种状态对照边框、图标与文字的明暗变化。",
      "切换到深色主题，看看焦点落在哪里。再试试从右向左阅读，观察图标和文字如何重新排列。",
    ],
    en: [
      "One search field, five states",
      "How much visual change does a search field need to signal focus, an error or a disabled state? I paired filled and outlined fields to compare contrast across five states.",
      "Try the dark theme and look for the focus indicator. Then switch to right-to-left reading and follow the icons as they change sides.",
    ],
  },
];
export const labs = [
  ["Motion", "motion-studio/"],
  ["Icons", "design-system/icon-library.html"],
  ["Type", "design-system/font-library.html"],
  ["Components", "design-system/catalog/"],
];
