import { Identity, Effects } from "../../components/studio";
import { meta, Schema } from "../seo";
import Link from "next/link";
import { ArrowUpRight, MoveHorizontal } from "lucide-react";
import { Planet } from "../../components/controls";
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
            <i /> PRODUCT & MOTION DESIGNER
          </span>
        </div>
        <div className="art">
          <h1>
            <span className="sr-only">
              {en
                ? "Moka — Product Designer | Web3, UI & Motion Design"
                : "Moka 设计作品集｜互联网与 Web3 产品设计、交互动效"}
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
            #BE9DFF
          </span>
          <span className="shine">✦</span>
        </div>
        <div className="bio">
          <p>
            {en
              ? "Hi, I’m Moka. I design digital products and motion for the web and Web3."
              : "你好，我是 Moka，一名专注于互联网与 Web3 的产品设计师。"}
          </p>
          <small>
            <MoveHorizontal size={17} />
            {en ? "Drag the planet" : "拖动星球"}
          </small>
          <Link href={`/${lang}/work`}>
            {en ? "Explore work" : "浏览作品"} <ArrowUpRight size={20} />
          </Link>
        </div>
      </section>
      <section id="about">
        <div className="eyebrow">01 / ABOUT</div>
        <div>
          <h2>{en ? "Space & rhythm." : "留白，也有节奏。"}</h2>
          <p>
            {en
              ? "I borrow from the margins of a book and the pause before a film cuts to the next scene. Years of designing for the web and Web3 have shaped my eye for those quieter details, from the weight of a number to the way a transition comes to rest."
              : "我的灵感常常来自书页上的留白，或是电影转场前的一瞬停顿。做了多年互联网与 Web3 产品设计，我依然会为一个数字的字重、一段动效收尾的速度反复推敲。对我来说，界面的美感就藏在这些细微的分寸里。"}
          </p>
        </div>
        <Identity en={en} />
      </section>
    </main>
  );
}
