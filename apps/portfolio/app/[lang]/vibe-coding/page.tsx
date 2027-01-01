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
      t("梳理领取流程", "Start with one action"),
      t(
        "先画出领取通行证的流程，再请 AI 找遗漏。比如，连点两次怎么办？请求超时后还能再领吗？",
        "I sketch the claim flow and ask AI what I missed. What happens after a double tap? Can someone retry after a timeout?",
      ),
    ],
    [
      t("做一个能点的原型", "Test a working demo"),
      t(
        "AI 帮我搭页面、填测试数据。我在手机上试用，再调整按钮的位置和动画的快慢。",
        "AI helps with the first layout and sample data. I try it on my phone and adjust button placement and timing.",
      ),
    ],
    [
      t("选择前端框架", "Build for the team’s stack"),
      t(
        "这个站用 Next.js 在服务端生成正文，交互部分用 React。换成 Nuxt 项目，同样的逻辑可以写成 Vue 组件和组合式函数。",
        "Next.js renders the content on the server. React handles the interactions. In Nuxt, the same logic can live in Vue components and composables.",
      ),
    ],
    [
      t("核对设计稿和动效", "Review motion and hand off"),
      t(
        "我把浏览器截图叠在 Figma 稿上检查间距，再慢放动画核对起点和终点。交给前端的文件里附有源码、时长和缓动参数。",
        "I overlay screenshots on the Figma design to check spacing and replay animations slowly to check where they start and stop. The handoff includes code, durations and easing values.",
      ),
    ],
    [
      t("上线检查", "Test the live release"),
      t(
        "代码推到 GitHub 后，Vercel 会自动部署。我再用手机打开正式链接，检查导航、标题和语言切换。",
        "Vercel deploys each release from GitHub. I open the live link on my phone to check navigation, titles and language switching.",
      ),
    ],
  ];
  const features = [
    [
      "SEO",
      t("搜索和分享", "Search and sharing"),
      t(
        "每件作品都有自己的标题、摘要和固定链接。分享时用首页的星球做封面。",
        "Each project has a title, a summary and a permanent URL. Link previews use the planet from the homepage.",
      ),
    ],
    [
      "I18N",
      t("中英文切换", "Keep your place across languages"),
      t(
        "切换语言后仍然是当前作品。英文按钮通常更宽，排版时得多留一点位置。",
        "Switching languages keeps the same project open. I leave extra room for longer button labels.",
      ),
    ],
    [
      "RESPONSIVE",
      t("手机端适配", "Design for touch"),
      t(
        "小屏幕上导航会换行，作品轮播可以左右滑动。开启「减少动态效果」后，也可以手动切换作品。",
        "On a phone, the navigation wraps and you can swipe between projects. With reduced motion on, use the controls to change slides.",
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
              "本站是怎么做的",
              "How I built this site",
            )}
          </h2>
          <p>
            {t(
              "这个作品集是我用 Next.js 写的。AI 帮我搭了初版，星球怎么转、手机上标题在哪儿换行，这些细节我都在浏览器里调。",
              "I built this portfolio in Next.js with help from AI on the first draft. I adjusted the planet’s rotation and the headline breaks on mobile in the browser.",
            )}
          </p>
          <a className="vc-action" href="#motion-demo">
            {t("看港湾城", "View Harbor City")}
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
                "Next.js 项目，包含城市模型、街景动画和镜头控制。",
                "A Next.js project with the city model, street animations and camera controls.",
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
                      "港湾城的建筑、光影和相机都用 Three.js 实现。",
                      "Three.js draws the buildings and shadows in Harbor City and controls the camera.",
                    ),
                  ],
                  [
                    "React Three Fiber",
                    "https://r3f.docs.pmnd.rs/",
                    t(
                      "在 React 里用组件管理模型、相机和灯光。",
                      "Manage models, cameras and lights as React components.",
                    ),
                  ],
                  [
                    "PixiJS",
                    "https://pixijs.com/",
                    t(
                      "适合在同一个画布里画大量粒子或地图标记。",
                      "Draw large numbers of particles or map markers on one canvas.",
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
                      "在同一条时间线上安排文字、插画和镜头的出场顺序。",
                      "Sequence text, illustrations and camera moves on one timeline.",
                    ),
                  ],
                  [
                    "ScrollTrigger",
                    "https://gsap.com/docs/v3/Plugins/ScrollTrigger/",
                    t(
                      "用页面滚动位置控制动画进度。",
                      "Tie animation progress to the scroll position.",
                    ),
                  ],
                  [
                    "Flip",
                    "https://gsap.com/docs/v3/Plugins/Flip/",
                    t(
                      "适合做缩略图展开成详情页的过渡。",
                      "Animate a thumbnail expanding into a detail view.",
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
                      "处理抽屉回弹、列表删项后的移位等界面动效。",
                      "Animate a drawer snapping back or a list closing a gap.",
                    ),
                  ],
                  [
                    "React Spring",
                    "https://www.react-spring.dev/",
                    t(
                      "调整弹簧的张力和摩擦力，改变拖拽手感。",
                      "Tune tension and friction to change how a drag feels.",
                    ),
                  ],
                  [
                    "use-gesture",
                    "https://use-gesture.netlify.app/",
                    t(
                      "识别拖动、双指缩放和旋转手势。",
                      "Detect drag, pinch and rotation gestures.",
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
                      "用状态机控制动画，比如根据提交结果切换角色表情。",
                      "Use a state machine to change a character’s expression when a form submits.",
                    ),
                  ],
                  [
                    "Lottie",
                    "https://airbnb.io/lottie/",
                    t(
                      "在网页或应用里播放从 After Effects 导出的动画。",
                      "Play After Effects animations on the web or in an app.",
                    ),
                  ],
                  [
                    "Bodymovin",
                    "https://github.com/airbnb/lottie-web",
                    t(
                      "把 After Effects 动画导出为 Lottie JSON。",
                      "Export After Effects animations as Lottie JSON.",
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
          <h2>{t("数字通行证", "Orbit Pass")}</h2>
          <p>
            {t(
              "选好配色后，点击「领取通行证」。打开「模拟超时」可以测试失败后重新领取的流程。",
              "Pick a color and claim the pass. Turn on the timeout simulation to try the retry flow.",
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
              "下载后直接打开 HTML 文件，离线也能试用三套配色。",
              "Open the HTML file offline to try all three color schemes.",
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
          <h2>{t("我怎么做原型", "How I prototype")}</h2>
          <p>
            {t(
              "评审时，我喜欢直接拿原型讨论。比如网络慢的时候，按钮要等多久才有反应，大家点一次就知道了。",
              "I bring a working prototype to reviews. On a slow connection, a single tap tells us how long the button takes to respond.",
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
