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
    slug: "wallet",
    zh: "Web3 产品体验",
    en: "Web3 product design",
    detail: {
      zh: "梳理转账、签名与链上确认，让用户随时知道资金状态和下一步操作。",
      en: "Making transfers, signatures and pending confirmations easier to follow.",
    },
  },
  {
    slug: "motion",
    zh: "交互动效",
    en: "Motion design",
    detail: {
      zh: "从按钮响应到到账提示，推敲动效的先后顺序与停顿。",
      en: "Refining timing and pauses, from the first tap to a confirmation.",
    },
  },
  {
    slug: "system",
    zh: "设计系统",
    en: "Design systems",
    detail: {
      zh: "将色彩、排版和交互规则整理为能在不同页面复用的组件。",
      en: "Turning color, typography and interaction patterns into reusable components.",
    },
  },
];
