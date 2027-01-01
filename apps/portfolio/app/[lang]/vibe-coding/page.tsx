import { Kinetic } from "./kinetic";
import { readFile } from "node:fs/promises";
import { Download, ArrowDown, ArrowUpRight } from "lucide-react";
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
      <PreviewSite en={en} pages={pages} features={features}>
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
            {t("试玩 3D 动效", "Explore in 3D")}
            <ArrowDown size={18} />
          </a>
        </div>
      </PreviewSite>
      <section id="motion-demo">
        <Kinetic en={en} />
        <div className="city-source">
          <div>
            <strong>Harbor City · Three.js</strong>
            <p>
              {t(
                "城市建模、街景动画与镜头控制 · Next.js 项目",
                "City geometry, street animation and camera controls · Next.js project",
              )}
            </p>
          </div>
          <a
            className="vc-action"
            href="/vibe/harbor-city.zip"
            download="harbor-city.zip"
          >
            <Download size={18} />
            {t("下载城市源码", "Download city source")} <small>ZIP</small>
          </a>
        </div>
        <div className="motion-stack">
          <h3>{t("动效工具箱", "Motion toolkit")}</h3>
          <div className="motion-groups">
            <div>
              <h4>{t("三维与图形", "3D & graphics")}</h4>
              <dl>
                {[
                  [
                    "Three.js",
                    "https://threejs.org/",
                    t(
                      "港湾城用它搭建街区、投射树影，并在俯视和街角近景间切换。",
                      "Build city blocks, cast shadows and move from a map view to a street corner in Harbor City.",
                    ),
                  ],
                  [
                    "React Three Fiber",
                    "https://r3f.docs.pmnd.rs/",
                    t(
                      "把相机、灯光和模型写成 React 组件，让配色选择器直接控制商品预览。",
                      "Compose a camera, lighting and model in React, then drive a product preview from a color picker.",
                    ),
                  ],
                  [
                    "PixiJS",
                    "https://pixijs.com/",
                    t(
                      "把大量二维精灵放在同一画布上，适合粒子尾迹、飘落的纸屑和互动地图。",
                      "Render 2D sprites for particle trails, confetti or interactive maps.",
                    ),
                  ],
                ].map(([name, url, desc]) => (
                  <div key={name}>
                    <dt>
                      <a href={url} target="_blank" rel="noopener noreferrer">
                        {name}
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </a>
                    </dt>
                    <dd>{desc}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <h4>{t("滚动与转场", "Scroll & transitions")}</h4>
              <dl>
                {[
                  [
                    "GSAP",
                    "https://gsap.com/",
                    t(
                      "把标题、插画和镜头排进同一条时间轴，单独微调每一拍的重叠时长。",
                      "Sequence type, artwork and camera moves, then tune the overlap between beats.",
                    ),
                  ],
                  [
                    "ScrollTrigger",
                    "https://gsap.com/docs/v3/Plugins/ScrollTrigger/",
                    t(
                      "让滚动进度控制动画，固定产品画面，随章节推进逐层拆解结构。",
                      "Pin a product in place and scrub through an exploded view as the reader scrolls.",
                    ),
                  ],
                  [
                    "Flip",
                    "https://gsap.com/docs/v3/Plugins/Flip/",
                    t(
                      "记录布局切换前后的位置，让作品缩略图从网格连续放大到详情页。",
                      "Animate between two layouts so a thumbnail expands smoothly into a detail view.",
                    ),
                  ],
                ].map(([name, url, desc]) => (
                  <div key={name}>
                    <dt>
                      <a href={url} target="_blank" rel="noopener noreferrer">
                        {name}
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </a>
                    </dt>
                    <dd>{desc}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <h4>{t("界面与手势", "UI & gestures")}</h4>
              <dl>
                {[
                  [
                    "Motion",
                    "https://motion.dev/",
                    t(
                      "用弹簧控制抽屉拖动后的回弹，让列表在项目移除后自然补位。",
                      "Use springs for drawer gestures and layout animations to close gaps in a list.",
                    ),
                  ],
                  [
                    "React Spring",
                    "https://www.react-spring.dev/",
                    t(
                      "调节质量、张力和摩擦力，让卡片在拖动中途改变方向时仍能平滑跟手。",
                      "Tune mass, tension and friction so a card follows abrupt changes in drag direction.",
                    ),
                  ],
                  [
                    "use-gesture",
                    "https://use-gesture.netlify.app/",
                    t(
                      "识别拖动、双指缩放和旋转，把手势数据交给动画库控制画廊或画布。",
                      "Read drag, pinch and rotation gestures to drive a gallery or canvas animation.",
                    ),
                  ],
                ].map(([name, url, desc]) => (
                  <div key={name}>
                    <dt>
                      <a href={url} target="_blank" rel="noopener noreferrer">
                        {name}
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </a>
                    </dt>
                    <dd>{desc}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <h4>{t("图标与动画交付", "Icons & delivery")}</h4>
              <dl>
                {[
                  [
                    "Rive",
                    "https://rive.app/",
                    t(
                      "用状态机串起等待、成功和失败，让角色表情随提交结果变化。",
                      "Connect idle, success and error states so a character reacts to form results.",
                    ),
                  ],
                  [
                    "Lottie",
                    "https://airbnb.io/lottie/",
                    t(
                      "把 After Effects 里的矢量动效交给前端，在网页与应用中复用。",
                      "Hand off vector animation from After Effects for playback on the web and in apps.",
                    ),
                  ],
                  [
                    "Bodymovin",
                    "https://github.com/airbnb/lottie-web",
                    t(
                      "在 After Effects 中用插件导出 Lottie JSON，再对照原稿检查遮罩和循环衔接。",
                      "Export Lottie JSON from After Effects, then compare masks and loop seams with the original.",
                    ),
                  ],
                ].map(([name, url, desc]) => (
                  <div key={name}>
                    <dt>
                      <a href={url} target="_blank" rel="noopener noreferrer">
                        {name}
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </a>
                    </dt>
                    <dd>{desc}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>
      <section id="pass-demo">
        <div>
          <code>03 / ORBIT PASS</code>
          <h2>{t("一张会回应的票", "A pass that reacts")}</h2>
          <p>
            {t(
              "选一款配色，看飞船绕行。点击领取，轨道收拢，扫光掠过票根，核验徽章随即浮现。打开「模拟超时」，再试一次会发生什么？",
              "Choose a palette and follow the ship around the planet. Claim the pass to scan the stub and reveal a verification badge. Simulate a timeout to try again.",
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
              "含三套配色、动效和交互逻辑 · HTML 离线可运行",
              "All three palettes, motion and interactions · Offline HTML",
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
          <code>04 / DESIGN TO DELIVERY</code>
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
