import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, LayoutGrid, List } from "lucide-react";
import { projects } from "../../data";
import { meta, Schema } from "../../seo";
import { Preview } from "../../../components/reel";
import { experience, practice } from "./experience";
import "./portfolio.css";

type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props) {
  return meta((await params).lang, "work");
}

function OrbitPrint() {
  return (
    <svg
      className="orbit-print"
      viewBox="-160 -138 320 276"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
    >
      <g>
        {Array.from({ length: 42 }, (_, i) => (
          <ellipse
            key={i}
            rx="105"
            ry="36"
            cx="26"
            transform={`rotate(${(i * 360) / 42}) skewY(23)`}
          />
        ))}
      </g>
      <path
        fill="currentColor"
        stroke="none"
        d="M0 -29Q2 -3 29 0Q2 3 0 29Q-2 3 -29 0Q-2 -3 0 -29"
      />
    </svg>
  );
}

export default async function Portfolio({ params }: Props) {
  const { lang } = await params;
  const language = lang === "en" ? "en" : "zh",
    en = language === "en",
    i = en ? 1 : 0;
  const rows = experience.length
    ? experience.map((item) => ({
        period: item.period,
        title: item.company[language],
        role: item.role[language],
        detail: item.summary[language],
        slug: item.projectSlug,
      }))
    : practice.map((item, index) => ({
        period: "0" + (index + 1),
        title: item[language],
        role: "",
        detail: item.detail[language],
        slug: item.slug,
      }));
  return (
    <main className="portfolio-index">
      <Schema lang={lang} project="work" />
      <div className="line eyebrow">
        <Link href={"/" + lang}>← MOKA</Link>
        <Link href={en ? "/zh/work" : "/en/work"}>{en ? "中文" : "EN"} ↗</Link>
      </div>
      <div className="portfolio-hero">
        <div>
          <div className="eyebrow">MOKA　/　DESIGN PORTFOLIO</div>
          <h1>
            {en ? "Portfolio" : "作品集"}
            <span>.</span>
          </h1>
          <p>
            {en
              ? "I’m Moka, a product designer working across Web3, motion and design systems."
              : "我是 Moka，专注于 Web3 产品体验、交互动效与设计系统。"}
          </p>
          <a href="#experience">
            {en ? "Experience" : "设计经历"} <ArrowDown size={16} />
          </a>
        </div>
        <OrbitPrint />
      </div>
      <section className="portfolio-projects" aria-labelledby="work-list">
        <div className="line">
          <h2 id="work-list">
            {en ? "Projects" : "项目一览"}
            <sup>{String(projects.length).padStart(2, "0")}</sup>
          </h2>
          <div
            className="view-switch"
            role="radiogroup"
            aria-label={en ? "Layout" : "展示方式"}
          >
            {[LayoutGrid, List].map((Icon, index) => (
              <label
                key={index}
                title={(en ? ["Grid", "List"] : ["画廊", "列表"])[index]}
              >
                <input
                  name="layout"
                  type="radio"
                  value={index ? "list" : "grid"}
                  defaultChecked={!index}
                  aria-label={(en ? ["Grid", "List"] : ["画廊", "列表"])[index]}
                />
                <Icon size={18} />
              </label>
            ))}
          </div>
        </div>
        <div className="portfolio-cards">
          {projects.map((p, index) => (
            <a
              key={p.slug}
              href={`/${lang}/work/${p.slug}`}
              className="portfolio-item"
            >
              <div
                className={"portfolio-cover pc-" + p.slug}
                style={{ viewTransitionName: "case-" + p.slug }}
              >
                <Image
                  src={
                    p.slug === "wallet"
                      ? "/transfer.png"
                      : "/" + p.slug + ".png"
                  }
                  alt={p.alt[i]}
                  width={p.slug === "wallet" ? 390 : 1280}
                  height={p.slug === "wallet" ? 804 : 830}
                  unoptimized
                />
                <Preview slug={p.slug} />
              </div>
              <div className="portfolio-text">
                <small>
                  {String(index + 1).padStart(2, "0")} / {p.type[i]} ·{" "}
                  {p.label[i]}
                </small>
                <h3>{p.title}</h3>
              </div>
              <p>{(en ? p.en : p.cn)[0]}</p>
              <ArrowUpRight aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>
      <section id="experience">
        <div>
          <div className="eyebrow">MOKA / EXPERIENCE</div>
          <h2>{en ? "Experience" : "设计经历"}</h2>
          <p>
            {en
              ? "Years of designing for the web and Web3 have taught me to look closely at the moments when people hesitate."
              : "多年的互联网与 Web3 设计经历，让我格外关注用户在操作中犹豫的那一刻。"}
          </p>
        </div>
        <ol>
          {rows.map(({ period, title, role, detail, slug }) => {
            const project = projects.find((p) => p.slug === slug);
            return (
              <li key={period + title}>
                <small>{period}</small>
                <div>
                  <h3>{title}</h3>
                  {role && <strong>{role}</strong>}
                  <p>{detail}</p>
                  {project && (
                    <Link href={`/${lang}/work/${project.slug}`}>
                      {project.title}
                      <ArrowUpRight size={15} />
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
