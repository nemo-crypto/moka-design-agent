import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { notFound } from "next/navigation";
import { Theme } from "../../components/controls";
import { Contact } from "../../components/contact";
import "../style.css";
import "../motion.css";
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
            {["work", "about", "design-tools", "lab"].map((n, i) => (
              <Link href={home + "#" + n} key={n}>
                {en
                  ? ["Work", "About", "Tools", "Libraries"][i]
                  : ["作品", "关于我", "设计工具", "资源库"][i]}
              </Link>
            ))}
            <Link className="workflow-link" href={home + "/ai-workflow"}>
              {en ? "AI Workflow" : "AI 工作流"}
            </Link>
          </nav>
          <div className="tools">
            <Theme en={en} />
            <Contact en={en} />
          </div>
        </header>
        {children}
        <footer>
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
