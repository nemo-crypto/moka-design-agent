import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import Link from "next/link";
import { ArrowUpRight, ArrowUp } from "lucide-react";
import { notFound } from "next/navigation";
import { Theme } from "../../components/controls";
import { github } from "../data";
import "../style.css";
export function generateStaticParams() {
  return [{ lang: "zh" }, { lang: "en" }];
}
export const dynamicParams = false;
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!["zh", "en"].includes(lang)) notFound();
  const en = lang === "en",
    home = "/" + lang;
  return (
    <html
      lang={en ? "en" : "zh-CN"}
      suppressHydrationWarning
      className={GeistSans.variable + " " + GeistMono.variable}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{document.documentElement.dataset.theme=localStorage.getItem('moka-theme')||'dark'}catch{}",
          }}
        />
      </head>
      <body id="top">
        <header>
          <Link className="logo" aria-label="Moka" href={home} />
          <nav>
            {["work", "about", "lab"].map((n, i) => (
              <Link href={home + "#" + n} key={n}>
                {en
                  ? ["Work", "About", "Lab"][i]
                  : ["作品", "关于我", "实验室"][i]}
              </Link>
            ))}
          </nav>
          <div className="tools">
            <Theme en={en} />
            <a className="contact" href="#contact">
              {en ? "Get in touch" : "联系我"} <ArrowUpRight size={17} />
            </a>
          </div>
        </header>
        {children}
        <footer id="contact">
          <span className="eyebrow">CONTACT / GITHUB</span>
          <a className="talk" href={github}>
            {en ? "Let’s talk" : "聊聊新想法"} <ArrowUpRight />
          </a>
          <div className="line">
            <span>© Moka Studio</span>
            <a href="#top">
              {en ? "Back to top" : "返回顶部"} <ArrowUp size={16} />
            </a>
          </div>
        </footer>
      </body>
    </html>
  );
}
