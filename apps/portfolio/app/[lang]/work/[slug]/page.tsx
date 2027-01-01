import { meta, Schema } from "../../../seo";
import { notFound } from "next/navigation";
import Image from "next/image";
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
        <Link href={"/" + lang + "#work"}>
          ← {en ? "All work" : "全部作品"}
        </Link>
        <Link href={(en ? "/zh" : "/en") + "/work/" + slug}>
          {en ? "中文" : "EN"}
        </Link>
      </div>
      <h1>{p.title}</h1>
      <span>
        {p.type[en ? 1 : 0]} · {p.label[en ? 1 : 0]}
      </span>
      <div className={slug}>
        <div className="cover" style={{ viewTransitionName: "case-" + slug }}>
          <Image
            width={1280}
            height={830}
            src={"/" + slug + ".png"}
            unoptimized
            alt={p.alt[en ? 1 : 0]}
            priority
          />
        </div>
      </div>
      <article>
        <h2>{copy[0]}</h2>
        <p>{copy[1]}</p>
        <video
          className="case-film"
          aria-label={en ? "Prototype demonstration" : "原型操作演示"}
          controls
          playsInline
          muted
          preload="none"
          poster={slug === "wallet" ? "/transfer.png" : "/" + slug + ".png"}
          src={"/" + slug + ".mp4"}
        />
        <h3>{en ? "Behind the design" : "设计细节"}</h3>
        <p>{p.decision[en ? 1 : 0]}</p>
        <h3>{en ? "Look closer" : "交互体验"}</h3>
        <p>{copy[2]}</p>
        <a className="contact" href={`/${lang}/${p.url}`}>
          {en ? "Try the prototype" : "体验原型"} <ArrowUpRight size={18} />
        </a>
      </article>
      <Link className="line lab" href={"/" + lang + "/work/" + next.slug}>
        {en ? "Next" : "下一件作品"} · {next.title}
        <ArrowUpRight />
      </Link>
    </main>
  );
}
