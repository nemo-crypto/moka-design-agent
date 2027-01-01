import { readFile } from "node:fs/promises";
import { Download, ArrowDown } from "lucide-react";
import { meta, Schema } from "../../seo";
import { PreviewSite } from "./preview";
import "./vibe.css";
type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props) {
  return meta((await params).lang, "vibe-coding");
}
export default async function Vibe({ params }: Props) {
  const { lang } = await params;
  const en = lang === "en";
  const t = (zh: string, english: string) => (en ? english : zh);
  const pages = ["zh", "en"].map((l) => {
    const { title, description } = meta(l);
    return { title: String(title), description: String(description) };
  });
  const source = (
    await readFile("app/[lang]/vibe-coding/pass.html", "utf8")
  ).replace('lang="zh"', 'lang="' + lang + '"');
  const processSteps = [
    [
      t("从一个动作开始", "Start with one action"),
      t(
        "我先画出用户最想完成的动作，再让 AI 列出容易遗漏的分支。领取通行证时，连续点击、网络超时和重试都需要有明确回应。",
        "I sketch the main interaction, then ask AI to surface missing states. Claiming a pass needs an answer for double taps, timeouts and retries.",
      ),
    ],
    [
      t("把方案做成可试用的 Demo", "Test a working demo"),
      t(
        "我用 AI 搭起页面和模拟数据，自己调整层级、留白和过渡。评审时，团队可以用手机试一遍，判断反馈够不够快、下一步是否清楚。",
        "AI helps scaffold the UI and sample data. I tune hierarchy, spacing and motion, then put the demo on a phone so the team can judge timing and clarity.",
      ),
    ],
    [
      t("接入团队的前端框架", "Build for the team’s stack"),
      t(
        "在 Next.js 里，我把需要搜索收录的内容放在服务端渲染，用 React 组件处理交互。在 Nuxt.js 项目里，我用 Vue 组件和组合式函数组织相同的状态与动效。",
        "In Next.js I render searchable content on the server and isolate interactions in React components. For Nuxt.js projects I use Vue components and composables to handle the same states and transitions.",
      ),
    ],
    [
      t("高保真还原与动效交付", "Review motion and hand off"),
      t(
        "把浏览器截图与 Figma 设计稿叠在一起，核对字号、间距和断点。再放慢动画，检查起止位置和缓动曲线，把源码、参数和验收条件一起交给前端。",
        "I overlay browser captures on Figma frames to check type, spacing and breakpoints. I slow down each transition to review endpoints and easing, then share the source, values and acceptance criteria.",
      ),
    ],
    [
      t("发布后，再走一遍", "Test the live release"),
      t(
        "以本站为例，我将代码推送到 GitHub，由 Vercel 自动部署。上线后再从分享链接进入，检查页面标题、语言切换、手机导航和交互反馈。",
        "For this portfolio I push to GitHub and Vercel deploys the site. I follow the shared URL and check titles, language switching, mobile navigation and interactions on the live build.",
      ),
    ],
  ];
  const features = [
    [
      "SEO",
      t("让每一页都能被找到", "Make each page discoverable"),
      t(
        "每页都有独立标题、摘要和规范网址。站点地图帮助搜索引擎发现作品，分享链接时则用统一的星球封面。",
        "Page titles, descriptions and canonical URLs identify each project. A sitemap helps discovery and the planet artwork ties shared links together.",
      ),
    ],
    [
      "I18N",
      t("换语言，留在当前页", "Keep your place across languages"),
      t(
        "中英文使用独立路径，切换语言仍能看到同一件作品。我会对照两种语言检查标题换行和按钮宽度。",
        "Chinese and English have separate URLs. Switching language keeps the same project open. I check line breaks and button widths in both versions.",
      ),
    ],
    [
      "RESPONSIVE",
      t("从桌面到指尖", "Design for touch"),
      t(
        "导航在窄屏上重新排布，作品预览支持触控。深浅主题分别检查对比度，减少动态效果时也能看清关键状态。",
        "Navigation reflows on small screens and previews work by touch. I check contrast in both themes and preserve key states when motion is reduced.",
      ),
    ],
  ];
  return (
    <main className="vibe">
      <Schema lang={lang} project="vibe-coding" />
      <div className="vc-hero">
        <div>
          <code>01 / MOKA　×　NEXT.JS</code>
          <h1>
            Vibe <span>Coding</span>
          </h1>
          <h2>
            {t(
              "这个网站，就是我的作品。",
              "This site is a design project, too.",
            )}
          </h2>
          <p>
            {t(
              "我是 Moka。你正在浏览的个人站，是我借助 AI 从设计稿一路做到上线的 Next.js 项目。从首页的星球动效到手机上的标题换行，我都在浏览器里反复调试。",
              "I’m Moka. I designed and built this Next.js portfolio with AI, from the first sketch to deployment. I fine-tuned everything from the orbit animation to the way a headline wraps on a phone.",
            )}
          </p>
          <a className="vc-action" href="#motion-demo">
            {t("试玩动效 Demo", "Try the motion demo")}
            <ArrowDown size={18} />
          </a>
        </div>
        <PreviewSite en={en} pages={pages} />
      </div>
      <div className="vc-features">
        {features.map(([tag, title, body]) => (
          <article key={tag}>
            <code>{tag}</code>
            <h3>{title}</h3>
            <p>{body}</p>
          </article>
        ))}
      </div>
      <section id="motion-demo">
        <div>
          <code>02 / ORBIT PASS</code>
          <h2>{t("把手感交给前端", "Hand off the feel")}</h2>
          <p>
            {t(
              "把过渡从 600 毫秒调到 200 毫秒，试试哪种节奏更顺手。勾选「模拟超时」再领取，你能看到按钮如何防止重复点击，以及失败后如何重试。",
              "How fast should a pass feel? Change the transition time and simulate a timeout. The button locks during the request and lets you retry on failure.",
            )}
          </p>
          <a
            className="vc-action"
            download="orbit-pass.html"
            href={"data:text/html;charset=utf-8," + encodeURIComponent(source)}
          >
            <Download size={18} />
            {t("下载动效源码", "Download source")}
          </a>
          <p className="vc-hint">
            {t(
              "独立 HTML · 含 CSS 和 JavaScript · 离线可用",
              "Standalone HTML · CSS and JavaScript included · Works offline",
            )}
          </p>
        </div>
        <iframe
          sandbox="allow-scripts"
          title={t("数字通行证交互演示", "Orbit Pass demo")}
          srcDoc={source}
        />
      </section>
      <section className="vc-process">
        <div>
          <code>03 / DESIGN TO DELIVERY</code>
          <h2>{t("从想法到上线", "From idea to launch")}</h2>
          <p>
            {t(
              "我喜欢把设计评审放在能点、能试的页面里。产品同事可以提前验证流程，前端可以直接查看动效参数，我也能在开发前发现长文案、慢网络和小屏幕带来的问题。",
              "I bring a working page to design reviews. Product teams can try the flow early, engineers can inspect the motion values, and I can catch issues with long labels, slow requests and small screens before implementation.",
            )}
          </p>
        </div>
        <div>
          {processSteps.map(([title, body], i) => (
            <article key={title}>
              <code>0{i + 1}</code>
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
