import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projects, base } from "../../../data";
type Props = { params: Promise<{ lang: string; slug: string }> };
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const { lang, slug } = await params,
    p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  return {
    title: p.title + " — Moka",
    description: (lang === "en" ? p.en : p.cn)[1],
  };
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
      <div className="line eyebrow">
        <Link href={"/" + lang + "#work"}>
          ← {en ? "All work" : "全部作品"}
        </Link>
        <Link href={(en ? "/zh" : "/en") + "/work/" + slug}>
          {en ? "中文" : "EN"}
        </Link>
      </div>
      <h1>{p.title}</h1>
      <span>{p.type}</span>
      <div className={slug}>
        <div className="cover">
          <Image
            width={1280}
            height={830}
            src={"/" + slug + ".png"}
            unoptimized
            alt={p.title}
            priority
          />
        </div>
      </div>
      <article>
        <h2>{copy[0]}</h2>
        <p>{copy[1]}</p>
        <p>{copy[2]}</p>
        <a className="contact" href={base + p.url}>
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
