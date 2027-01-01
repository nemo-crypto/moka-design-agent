import { Effects } from "../../../components/studio";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, LayoutGrid, List, Clapperboard } from "lucide-react";
import { projects } from "../../data";
import { meta, Schema } from "../../seo";
import { Preview, Reel } from "../../../components/reel";
import { experience, practice } from "./experience";
import "./portfolio.css";
import { Highlights } from "./highlights";

type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props) {
  return meta((await params).lang, "work");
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
      <h1 className="sr-only">{en ? "Portfolio" : "作品集"}</h1>
      <Effects en={en} />
      <Highlights en={en} />
      <section className="portfolio-projects" aria-labelledby="work-list">
        <div className="line">
          <h2 id="work-list">
            {en ? "Selected work" : "精选作品"}
            <sup>{String(projects.length).padStart(2, "0")}</sup>
          </h2>
          <div
            className="view-switch"
            role="radiogroup"
            aria-label={en ? "Layout" : "展示方式"}
          >
            {[
              { value: "grid", Icon: LayoutGrid, name: en ? "Grid" : "画廊" },
              { value: "list", Icon: List, name: en ? "List" : "列表" },
              { value: "reel", Icon: Clapperboard, name: en ? "Showreel" : "动态作品秀" },
            ].map(({ value, Icon, name }) => (
              <label key={value} title={name}>
                <input
                  name="layout"
                  type="radio"
                  value={value}
                  defaultChecked={value === "grid"}
                  aria-label={name}
                />
                <Icon size={18} />
              </label>
            ))}
          </div>
        </div>
        <Reel en={en} />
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
