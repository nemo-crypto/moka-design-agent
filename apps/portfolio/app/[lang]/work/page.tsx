import { ConsumerWork } from "../../../components/consumer-work";
import { CompanyWork } from "../../../components/company-work";
import { Effects } from "../../../components/studio";
import Image from "next/image";
import { ArrowUpRight, LayoutGrid, List, Clapperboard } from "lucide-react";
import { projects } from "../../data";
import { meta, Schema } from "../../seo";
import { Preview, Reel } from "../../../components/reel";
import "./portfolio.css";
import { Highlights } from "./highlights";

type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props) {
  return meta((await params).lang, "work");
}

export default async function Portfolio({ params }: Props) {
  const { lang } = await params;
  const en = lang === "en", i = en ? 1 : 0;
  return (
    <main className="portfolio-index">
      <Schema lang={lang} project="work" />
      <h1 className="sr-only">{en ? "Portfolio" : "作品集"}</h1>
      <Effects en={en} />
      <a className="flow-entry" href="#bitget-wallet">
        Bitget Wallet · {en ? "Wallet flows" : "多链钱包"} ↓
      </a>
      <a className="flow-entry" href="#oripa">
        {en ? "International consumer products" : "海外 C 端 · Oripa、Unravel 与预测市场"} ↓
      </a>
      <a className="flow-entry" href={`/${lang}/work/wallet#transfer`}>
        {en ? "Concept · Try the wallet transfer flow" : "个人原型 · 体验完整转账流程"} <ArrowUpRight size={18}/>
      </a>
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
      <ConsumerWork en={en} />
      <CompanyWork en={en} />
    </main>
  );
}
