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
      zh: "钱包转账、签名和交易进度查询。",
      en: "Wallet transfers, signature requests and transaction status.",
    },
  },
  {
    slug: "motion",
    zh: "交互动效",
    en: "Motion design",
    detail: {
      zh: "按钮反馈、加载过程和到账提示。",
      en: "Button feedback, loading states and deposit confirmations.",
    },
  },
  {
    slug: "system",
    zh: "设计系统",
    en: "Design systems",
    detail: {
      zh: "组件库、设计规范和多语言适配。",
      en: "Component libraries, design guidelines and multilingual layouts.",
    },
  },
];
