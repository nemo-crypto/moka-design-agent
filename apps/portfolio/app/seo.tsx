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
              ? "Moka’s libraries for motion, SVG icons, typography and UI components. Preview animations and compare typefaces in your browser."
              : "Moka 的动效库、图标库、字体库和组件库。可在线预览动画、复制 SVG、比较字体和查看组件状态。",
          ]
        : p === "design-tools"
          ? [
              en ? "Design Tools | Moka" : "设计工具｜Moka",
              en
                ? "Search Moka’s list of design tools by name or task, including prototyping, animation, 3D modeling and video editing."
                : "按名称或用途查找设计工具，涵盖界面原型、插画、动画、三维建模、视频剪辑和 AI 创作。",
            ]
          : p === "vibe-coding"
            ? [
                en
                  ? "Vibe Coding | Moka"
                  : "Vibe Coding · AI 辅助设计与前端交付｜Moka",
                en
                  ? "How Moka built this Next.js portfolio. Try Harbor City in 3D or claim a sample Orbit Pass. Both demos include source code."
                  : "这个 Next.js 作品集的开发记录。港湾城和数字通行证都可以在线试玩，也可以下载源码。",
              ]
            : p === "work"
              ? [
                  en ? "Portfolio | Moka" : "作品集｜Moka",
                  en
                    ? "Three projects by Moka. A Web3 wallet prototype, an animation editor and the Moka UI component library."
                    : "Moka 的三个设计项目，分别是钱包转账原型 Moka Wallet、动效编辑器 Motion Studio 和组件库 Moka UI。",
                ]
              : p === "ai-workflow"
                ? [
                    en ? "AI Design Workflow" : "AI 设计工作流",
                    en
                      ? "A simulated wallet transfer shows how Moka uses AI to plan, prototype and review a design. Includes Codex skills and project guides."
                      : "用一笔模拟转账演示钱包的设计过程，附有 Codex 技能说明、操作指南和工作流源码。",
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
      ? "Moka designs web and Web3 products. This portfolio includes a wallet prototype, an animation editor and a UI component library."
      : "我是 Moka，做互联网和 Web3 产品设计。这里收录了我的钱包原型、动效编辑器、组件库和一些交互实验。";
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
