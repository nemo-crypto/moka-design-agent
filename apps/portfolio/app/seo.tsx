import type { Metadata } from "next";
import { github, projects } from "./data";

type Project =
  | (typeof projects)[number]
  | "design-tools"
  | "libraries"
  | "vibe-coding"
  | "ai-workflow"
  | "work";
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const url = new URL(
  process.env.SITE_URL ||
    (domain ? "https://" + domain : "http://localhost:3000"),
);
if (
  !["https:", "http:"].includes(url.protocol) ||
  url.pathname !== "/" ||
  url.search ||
  url.hash ||
  url.username ||
  url.password
)
  throw Error("SITE_URL must be a site origin");
export const origin = url.origin;
export const indexable =
  url.protocol === "https:" &&
  (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production");
export const languages = ["zh", "en"];
export const locale = (lang: string) => (lang === "en" ? "en" : "zh-CN");
export const address = (lang: string, p?: Project) =>
  origin +
  "/" +
  lang +
  (typeof p === "string" ? "/" + p : p ? "/work/" + p.slug : "");
export function alternates(p?: Project) {
  return {
    "zh-CN": address("zh", p),
    en: address("en", p),
    "x-default": address("zh", p),
  };
}
const shareImage = origin + "/share/moka-orbit.jpg";
export function meta(lang: string, p?: Project): Metadata {
  const en = lang === "en",
    copy =
      p === "libraries"
        ? [
            en ? "Design Libraries | Moka" : "设计资源库｜Moka",
            en
              ? "Preview Moka’s motion, icon, type and UI component libraries."
              : "探索 Moka 自建的动效、图标、字体和组件库，在线预览并试用设计资源。",
          ]
        : p === "design-tools"
          ? [
              en ? "Design Tools | Moka" : "设计工具｜Moka",
              en
                ? "Browse and search Moka’s toolkit for UI, motion, 3D, video editing and AI design."
                : "按用途查找界面原型、动效、三维、视频剪辑和 AI 创作工具，探索 Moka 的设计实践。",
            ]
          : p === "vibe-coding"
            ? [
                en
                  ? "Vibe Coding | Moka"
                  : "Vibe Coding · AI 辅助设计与前端交付｜Moka",
                en
                  ? "See how Moka built this bilingual Next.js portfolio with AI, from responsive UI and SEO to motion handoff for React and Nuxt.js. Download the demo source."
                  : "看 Moka 如何借助 AI 完成个人站设计、Next.js 开发、SEO、国际化与多端适配，体验动效 Demo，了解面向 Next.js 与 Nuxt.js 的源码交付。",
              ]
            : p === "work"
              ? [
                  en ? "Portfolio | Moka" : "作品集｜Moka",
                  en
                    ? "Explore Moka’s product design portfolio, from Web3 wallet interactions and motion studies to the Moka UI design system."
                    : "浏览 Moka 的产品设计作品与设计经历，查看 Web3 钱包、交互动效与设计系统案例，体验可操作的原型。",
                ]
              : p === "ai-workflow"
                ? [
                    en ? "AI Design Workflow" : "AI 设计工作流",
                    en
                      ? "Explore Moka’s Codex workflow for research, prototypes, visual systems, motion, Figma delivery and UI review."
                      : "从需求梳理、交互原型、视觉系统到动效、Figma 交付与 UI 验收，浏览 Moka 的 AI 设计工作流、技能目录与专项指南。",
                  ]
                : p?.[en ? "en" : "cn"];
  const title =
    typeof p === "string" && p !== "ai-workflow"
      ? copy![0]
      : p === "ai-workflow"
        ? copy![0] + " | Moka Design Agent"
        : p
          ? p.title + " | " + copy![0] + " — Moka"
          : en
            ? "Moka — Product Designer | Web3, UI & Motion Design"
            : "Moka 设计作品集｜互联网与 Web3 产品设计、交互动效";
  const description = copy
    ? copy[1]
    : en
      ? "Moka is a product designer with years of experience across the web and Web3. Explore a wallet concept, motion studies and the Moka UI design system."
      : "我是 Moka，一名拥有多年互联网与 Web3 设计经验的产品设计师。从钱包界面、交互动效到 Moka UI 设计系统，看看我如何用排版、留白和动效引导视线。";
  const canonical = address(lang, p);
  const image = {
    url: shareImage,
    type: "image/jpeg",
    width: 1200,
    height: 630,
    alt: en ? "Moka wordmark with a violet planet" : "Moka 紫色星球品牌字标",
  };
  return {
    metadataBase: url,
    title,
    description,
    authors: [{ name: "Moka", url: github }],
    alternates: { canonical, languages: alternates(p) },
    robots: { index: indexable, follow: true, "max-image-preview": "large" },
    openGraph: {
      type: "website",
      siteName: "Moka",
      locale: en ? "en_US" : "zh_CN",
      alternateLocale: en ? "zh_CN" : "en_US",
      title,
      description,
      url: canonical,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
export function Schema({
  lang,
  project: p,
}: {
  lang: string;
  project?: Project;
}) {
  const { title, description } = meta(lang, p);
  const page = address(lang, p),
    author = { "@id": origin + "/#moka" },
    site = { "@id": origin + "/#website" };
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        ...author,
        name: "Moka",
        jobTitle: lang === "en" ? "Product Designer" : "产品设计师",
        sameAs: [github],
        url: address(lang),
      },
      { "@type": "WebSite", ...site, name: "Moka", url: origin, author },
      {
        "@type":
          p && p !== "work" && p !== "libraries" && p !== "design-tools"
            ? "WebPage"
            : "CollectionPage",
        name: title,
        description,
        url: page,
        inLanguage: locale(lang),
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: shareImage,
          width: 1200,
          height: 630,
        },
        isPartOf: site,
        author,
        mainEntity:
          p === "libraries" || p === "design-tools"
            ? undefined
            : p === "vibe-coding"
              ? {
                  "@type": "CreativeWork",
                  name: "Moka Portfolio",
                  author,
                  description,
                  url: page,
                }
              : p === "ai-workflow"
                ? {
                    "@type": "CreativeWork",
                    name: "Moka Design Agent",
                    author,
                    url: github + "/moka-design-agent",
                    description,
                  }
                : p && p !== "work"
                  ? {
                      "@type": "CreativeWork",
                      name: p.title,
                      author,
                      description,
                      image: origin + "/" + p.slug + ".png",
                      url: page,
                    }
                  : {
                      "@type": "ItemList",
                      itemListElement: projects.map((x, i) => ({
                        "@type": "ListItem",
                        position: i + 1,
                        name: x.title,
                        url: address(lang, x),
                      })),
                    },
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
      }}
    />
  );
}
