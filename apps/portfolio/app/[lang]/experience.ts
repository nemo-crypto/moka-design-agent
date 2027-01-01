// 按时间倒序填写。没有公开的任职经历时，页面展示设计方向。
type Localized = { zh: string; en: string };
type Experience = {
  period: string;
  company: Localized;
  role: Localized;
  summary: Localized;
  projectSlug?: string;
};
export const experience: Experience[] = [];

export const practice = [
  {
    anchor: "case-bgw-swap",
    label: { zh: "Bitget Wallet · 跨链兑换", en: "Bitget Wallet · Cross-chain swaps" },
    zh: "Web3 产品体验",
    en: "Web3 product design",
    detail: {
      zh: "跨链兑换时，把支付币种、目标网络和预计到账金额放在一起，方便用户确认前逐项核对。",
      en: "I group the token being spent, destination network and estimated amount received so people can check all three before confirming a swap.",
    },
  },
  {
    anchor: "case-reveal",
    label: { zh: "Oripa · 开包与记录", en: "Oripa · Reveal and review" },
    zh: "交互动效",
    en: "Motion design",
    detail: {
      zh: "单包揭晓时，让卡面占据画面中心。十连结束后，用网格展示全部结果，方便玩家逐张回看。",
      en: "A single reveal puts one card center stage. After ten packs, a grid lets players review the whole set at a glance.",
    },
  },
  {
    anchor: "tapbit-system",
    label: { zh: "Tapbit · 组件库与主题", en: "Tapbit · Components and themes" },
    zh: "设计系统",
    en: "Design systems",
    detail: {
      zh: "从交易表单出发，为按钮、输入框和弹窗定义交互状态，让明暗主题下的操作反馈保持一致。",
      en: "I defined button, input and dialog states for trading forms so the same actions give consistent feedback in light and dark themes.",
    },
  },
];
