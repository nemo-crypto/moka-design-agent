import { resources } from "../resources";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import Link from "next/link";
import { Atmosphere } from "../../components/atmosphere";
import { BackTop } from "../../components/back-top";
import { contact } from "../data";
import "../../components/footer.css";
import { ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { Language, Theme } from "../../components/controls";
import { Contact, CopyEmail } from "../../components/contact";
import "../style.css";
import "../motion.css";
import "../atmosphere.css";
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
        <Atmosphere />
        <header>
          <Link className="logo" aria-label="Moka" href={home} />
          <nav>
            <Link className="portfolio-link" href={home + "/work"}>
              {en ? "Portfolio" : "作品集"}
            </Link>
            <Link href={home + "/design-tools"}>
              {en ? "Tools" : "设计工具"}
            </Link>
            <Link href={home + "/libraries"}>
              {en ? "Libraries" : "资源库"}
            </Link>
            <Link className="workflow-link" href={home + "/ai-workflow"}>
              {en ? "AI Workflow" : "AI 工作流"}
            </Link>
            <Link className="vibe-link" href={home + "/vibe-coding"}>
              Vibe Coding
            </Link>
          </nav>
          <div className="tools">
            <Language en={en} />
            <Theme en={en} />
            <Contact en={en} />
          </div>
        </header>
        {children}
        <footer className="site-footer">
          <div className="footer-grid">
            <div>
              <strong>
                Moka Studio<span>.</span>
              </strong>
              <div className="footer-contact">
                <a
                  className="footer-email"
                  href={"mailto:" + contact.email}
                  title={en ? "Compose email" : "写邮件"}
                >
                  {contact.email}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <CopyEmail en={en} />
              </div>
            </div>
            <div className="footer-links">
              <b>{en ? "Explore" : "探索作品"}</b>
              <Link href={home + "/work"}>{en ? "Portfolio" : "作品集"}</Link>
              <Link href={home + "/ai-workflow"}>
                {en ? "AI Workflow" : "AI 工作流"}
              </Link>
              <Link href={home + "/vibe-coding"}>Vibe Coding</Link>
            </div>
            <div className="footer-links">
              <b>{en ? "Resources" : "设计资源"}</b>
              {resources.map(({ name, cn, path }) => (
                <a
                  key={path}
                  href={"/" + path}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {en ? name : cn}
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
          <div className="line">
            <span>© Moka Studio</span>
            <span>
              {en ? "Designed and built by Moka" : "由 Moka 设计与开发"}
            </span>
          </div>
        </footer>
        <BackTop en={en} />
      </body>
    </html>
  );
}
