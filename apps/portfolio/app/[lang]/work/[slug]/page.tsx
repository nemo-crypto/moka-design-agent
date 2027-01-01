import { meta, Schema } from "../../../seo";
import { notFound } from "next/navigation";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projects } from "../../../data";
type Props = { params: Promise<{ lang: string; slug: string }> };
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const { lang, slug } = await params,
    p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  return meta(lang, p);
}
export default async function Case({ params }: Props) {
  const { lang, slug } = await params,
    en = lang === "en",
    i = projects.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const p = projects[i],
    next = projects[(i + 1) % projects.length],
    copy = en ? p.en : p.cn;
  return (
    <main className="case">
      <Schema lang={lang} project={p} />
      <div className="line eyebrow">
        <Link href={"/" + lang + "/work"}>
          ← {en ? "All work" : "全部作品"}
        </Link>
        <Link href={(en ? "/zh" : "/en") + "/work/" + slug}>
          {en ? "中文" : "EN"}
        </Link>
      </div>
      <article className={slug}>
        <div className="case-intro">
          <div className="case-copy">
            <div className="eyebrow">
              0{i + 1} / 0{projects.length}　·　{p.type[en ? 1 : 0]} ·{" "}
              {p.label[en ? 1 : 0]}
            </div>
            <h1>{p.title}</h1>
            <h2>{copy[0]}</h2>
            <p>{copy[1]}</p>
            <a
              className="contact"
              href={`/${lang}/${p.url}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {en ? "Try the prototype" : "体验原型"} <ArrowUpRight size={18} />
            </a>
          </div>
          <div className="cover" style={{ viewTransitionName: "case-" + slug }}>
            <video
              className="case-film"
              aria-label={p.alt[en ? 1 : 0]}
              controls
              playsInline
              muted
              preload="none"
              poster={slug === "wallet" ? "/transfer.png" : "/" + slug + ".png"}
              src={"/" + slug + ".mp4"}
            />
          </div>
        </div>
        <div className="case-notes">
          <div>
            <h3>{en ? "Color palette" : "界面配色"}</h3>
            <ul>
              {p.palette.map((color) => (
                <li key={color}>
                  <i style={{ backgroundColor: color }} />
                  {color}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>{en ? "Behind the design" : "设计细节"}</h3>
            <p>{p.decision[en ? 1 : 0]}</p>
          </div>
          <div>
            <h3>{en ? "Look closer" : "交互体验"}</h3>
            <p>{copy[2]}</p>
          </div>
        </div>
      </article>
      <Link className="line lab" href={"/" + lang + "/work/" + next.slug}>
        {en ? "Next" : "下一件作品"} · {next.title}
        <ArrowUpRight />
      </Link>
    </main>
  );
}
