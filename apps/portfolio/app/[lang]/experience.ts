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
      zh: "转账前可以核对地址和手续费，提交后能随时查看进度。",
      en: "Check the address and fee before sending, then follow the transfer as it’s confirmed.",
    },
  },
  {
    slug: "motion",
    zh: "交互动效",
    en: "Motion design",
    detail: {
      zh: "做到账提示时，我会在时间轴上调试对勾和文字出现的时机。",
      en: "The timeline lets me fine-tune the pause between the checkmark and the confirmation text.",
    },
  },
  {
    slug: "system",
    zh: "设计系统",
    en: "Design systems",
    detail: {
      zh: "我把输入框的几种状态排在一起，方便对照边框、颜色和提示语。",
      en: "I put input states side by side to compare borders, colors and messages.",
    },
  },
];
