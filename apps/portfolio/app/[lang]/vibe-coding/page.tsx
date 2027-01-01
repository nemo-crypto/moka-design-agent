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
      t("用票面建立视觉焦点", "Give the pass visual priority"),
      t(
        "让通行证占据画面中心，用大字号突出 Orbit Pass。编号与辅助文字沿边缘排布，给主操作留出独立的空间。",
        "The pass sits at the center. Large type establishes its identity, while the serial number and supporting text sit near the edges, clear of the primary action.",
      ),
    ],
    [
      t("让材质随视角变化", "Make the surface respond"),
      t(
        "指针移动时，票面轻微倾斜，光泽随之偏移。我控制高光的范围和倾斜角度，让深浅两种底色上的文字都能看清。",
        "The pass tilts with the pointer and the highlight shifts across it. I tune the angle and spread of the light to keep the type readable across colorways.",
      ),
    ],
    [
      t("让等待有迹可循", "Show progress as it happens"),
      t(
        "点击领取，按钮立即切换为“领取中”，票面随即出现扫描光。进度条走完，成功提示中的编号与票面呼应。",
        "On tap, the button changes to “Working” and a sweep of light crosses the pass. When the bar fills, the confirmation repeats the number printed on the pass.",
      ),
    ],
    [
      t("为超时保留退路", "Keep recovery in reach"),
      t(
        "请求超时时，票面和配色保持原样。提示说明名额已保留，原来的按钮变为“重新领取”，手指不用再找入口。",
        "On timeout, the pass keeps its color. A message confirms the spot is reserved, and “Try again” appears where the original action was.",
      ),
    ],
    [
      t("在真机上校准细节", "Refine the details on device"),
      t(
        "把手机截图与 Figma 稿叠放，检查文字基线、票面留白和按钮位置。再慢放领取动画，核对扫光结束与成功提示出现的时机。",
        "I overlay mobile screenshots on the Figma frame to check baselines, spacing and button placement. Then I slow the animation down to inspect the transition from the light sweep to confirmation.",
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
          <h2>{t("本站是怎么做的", "How I built this site")}</h2>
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
          <h2>{t("通行证的交互细节", "Designing a digital pass")}</h2>
          <p>
            {t(
              "我希望领取通行证的瞬间，像拿到一张有质感的实体票。光影表现材质，动效交代进度，领取成功时，提示里的编号与票面一一对应。",
              "Claiming a digital pass should feel like receiving a printed ticket. Light gives it texture, motion shows progress, and a serial number confirms it’s yours.",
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
