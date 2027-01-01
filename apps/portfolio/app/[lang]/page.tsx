import { CompanyWork } from "../../components/company-work";
import { experience, practice } from "./experience";
import { projects } from "../data";
import { Identity, Effects } from "../../components/studio";
import { meta, Schema } from "../seo";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Planet } from "../../components/controls";
type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props) {
  return meta((await params).lang);
}
export default async function Home({ params }: Props) {
  const { lang } = await params;
  const language = lang === "en" ? "en" : "zh",
    en = language === "en";
  const hasExperience = experience.length > 0;
  const rows = hasExperience
    ? experience.map((item) => ({
        period: item.period,
        title: item.company[language],
        role: item.role[language],
        detail: item.summary[language],
        project: projects.find((p) => p.slug === item.projectSlug),
      }))
    : practice.map((item, index) => ({
        period: "0" + (index + 1),
        title: item[language],
        role: "",
        detail: item.detail[language],
        project: { title: item.label[language], anchor: item.anchor },
      }));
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
              ? "Hi, I’m Moka. I design interfaces and interactions for web and Web3 products."
              : "您好，我是 Moka，从事互联网与 Web3 产品设计。请多指教。"}
          </p>
          <Link href={`/${lang}/work`}>
            {en ? "Explore work" : "浏览作品"} <ArrowUpRight size={20} />
          </Link>
        </div>
      </section>
      <section id="about" aria-labelledby="about-title">
        <div>
          <div className="eyebrow">01 / MOKA</div>
          <h2 id="about-title">{en ? "About me" : "关于我"}</h2>
          <p>
            {en
              ? "I often write a little code to try out an interaction on my phone. It’s how I decide things like how far a panel should glide after I lift my finger."
              : "做设计时，我常写点代码，把想法放到手机上试试。比如松开手指后，面板再滑多远才顺手？"}
          </p>
          <Identity en={en} />
        </div>
        <div id="experience">
          <h3 className="eyebrow">
            {hasExperience
              ? (en ? "Experience" : "设计经历")
              : (en ? "What I work on" : "设计方向")}
          </h3>
          <ol>
            {rows.map(({ period, title, role, detail, project }) => {
              return (
                <li key={period + title}>
                  <small>{period}</small>
                  <div>
                    <h4>{title}</h4>
                    {role && <strong>{role}</strong>}
                    <p>{detail}</p>
                    {project && (
                      <Link
                        href={
                          "anchor" in project
                            ? `/${lang}/work#${project.anchor}`
                            : `/${lang}/work/${project.slug}`
                        }
                      >
                        {project.title}
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
      <CompanyWork en={en} preview />
    </main>
  );
}
