import { Reel, Preview } from "../../components/reel";
import { Identity, Tools, LabSample, Effects } from "../../components/studio";
import { meta, Schema } from "../seo";
import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, MoveHorizontal } from "lucide-react";
import { Planet } from "../../components/controls";
import { projects, labs } from "../data";
type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props) {
  return meta((await params).lang);
}
export default async function Home({ params }: Props) {
  const { lang } = await params,
    en = lang === "en";
  return (
    <main>
      <Schema lang={lang} />
      <Effects en={en} />
      <section className="intro">
        <div className="line eyebrow">
          <span>
            <i /> DESIGNER & CREATIVE DEVELOPER
          </span>
          <Link href={en ? "/zh" : "/en"}>
            {en ? "中文" : "EN"} <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className="art">
          <h1>
            <span className="sr-only">
              {en
                ? "Moka — Product Designer & Creative Developer"
                : "Moka 产品设计与创意开发作品集"}
            </span>
            <svg viewBox="0 0 402 104" aria-hidden="true">
              <path d="M0 100 11 17C14 -3 39 -5 46 13L61 57 76 13C83 -5 108 -3 111 17L122 100H95L89 46 71 100H51L33 46 27 100Z" />
              <path
                transform="translate(39 0)"
                fillRule="evenodd"
                d="M210 1H236V54L257 26H287L259 60 288 100H257L236 69V100H210ZM338 26H363V100H338V93C333 99 326 102 316 102C296 102 283 85 283 63S296 24 316 24Q330 24 338 33ZM323 45C304 45 304 81 323 81C343 81 343 45 323 45Z"
              />
            </svg>
          </h1>
          <Planet en={en} />
          <svg
            className="guides"
            aria-hidden="true"
            viewBox="0 0 402 104"
            fill="none"
            stroke="currentColor"
            strokeWidth=".65"
          >
            <path
              d="M0 0H122V100H0Z M0 100Q35 -45 76 13L114 68"
              strokeDasharray="2 2"
            />
            {[0, 122].map((x) =>
              [0, 100].map((y) => (
                <rect
                  key={x + y}
                  x={x - 1.6}
                  y={y - 1.6}
                  width="3.2"
                  height="3.2"
                  fill="var(--bg)"
                />
              )),
            )}
          </svg>
          <span className="source-tag" aria-hidden="true">
            &lt;Moka /&gt;
          </span>
          <span className="shine">✦</span>
        </div>
        <div className="bio">
          <p>
            {en
              ? "Hi, I’m Moka. I design digital products and build interactive experiences."
              : "你好，我是 Moka。专注于数字产品设计、创意开发与交互动效。"}
          </p>
          <small>
            <MoveHorizontal size={17} />
            {en ? "Drag the planet" : "拖动星球"}
          </small>
          <a href="#reel">
            {en ? "Explore work" : "浏览作品"} <ArrowDown size={20} />
          </a>
        </div>
      </section>
      <Reel en={en} />
      <section id="work">
        <div className="line">
          <h2>
            {en ? "Selected work" : "精选作品"}
            <sup>03</sup>
          </h2>
          <span className="eyebrow">01 / WORK</span>
        </div>
        <div className="gallery">
          {projects.map((p) => (
            <a
              key={p.slug}
              href={"/" + lang + "/work/" + p.slug}
              className={"project " + p.slug}
            >
              <div
                className="cover"
                data-cursor={en ? "View" : "查看"}
                style={{ viewTransitionName: "case-" + p.slug }}
              >
                <Image
                  src={
                    p.slug === "wallet"
                      ? "/transfer.png"
                      : "/" + p.slug + ".png"
                  }
                  alt={p.alt[en ? 1 : 0]}
                  width={p.slug === "wallet" ? 390 : 1280}
                  height={p.slug === "wallet" ? 804 : 830}
                  unoptimized
                />
                {p.slug === "wallet" && (
                  <div className="wallet-type" aria-hidden="true">
                    <small>01 / 03</small>0.05
                    <br />
                    ETH
                    <svg viewBox="0 0 136 80" fill="none" stroke="currentColor">
                      {Array.from({ length: 11 }, (_, i) => (
                        <path
                          key={i}
                          d={`M-4 ${14 + i * 4} C 42 ${-20 + i * 3},80 ${110 - i * 3},140 ${32 + i * 4}`}
                        />
                      ))}
                    </svg>
                  </div>
                )}
                <Preview slug={p.slug} />
              </div>
              <div className="line">
                <div>
                  <h3>{p.title}</h3>
                  {p.type} · {en ? p.label[1] : p.label[0]}
                </div>
                <ArrowUpRight />
              </div>
            </a>
          ))}
        </div>
      </section>
      <section id="about">
        <div className="eyebrow">02 / ABOUT</div>
        <div>
          <h2>{en ? "Design in code." : "用代码做设计。"}</h2>
          <p>
            {en
              ? "I’m Moka, a product designer with a frontend engineering background. I work on Web3 interfaces, design systems and motion. I build prototypes to test the details a static screen can’t show, from a delayed response to a failed transfer."
              : "我是 Moka，从前端工程走向产品设计。我关注 Web3 界面、设计系统和交互动效，习惯把方案做成可操作的原型，亲自试一遍网络延迟、转账失败和长文案换行时的体验。"}
          </p>
        </div>
        <Identity en={en} />
      </section>
      <section id="tools">
        <div className="line">
          <h2>{en ? "My toolkit" : "常用工具"}</h2>
          <span className="eyebrow">03 / TOOLS</span>
        </div>
        <Tools en={en} />
      </section>
      <section id="lab">
        <div className="line">
          <h2>{en ? "Design lab" : "设计实验室"}</h2>
          <span className="eyebrow">04 / LAB</span>
        </div>
        {labs.map(([name, path], i) => (
          <a
            className="line lab"
            href={`/${path}`}
            target="_blank"
            rel="noopener noreferrer"
            key={name}
          >
            <span>
              {name}{" "}
              {!en && (
                <small>{["动效库", "图标库", "字体库", "组件库"][i]}</small>
              )}
            </span>
            <LabSample index={i} />
            <ArrowUpRight />
          </a>
        ))}
      </section>
    </main>
  );
}
