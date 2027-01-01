"use client";
import { useState, useRef } from "react";
import { Monitor, Smartphone, Share2, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export function PreviewSite({
  en,
  pages,
  features,
  children,
}: {
  en: boolean;
  features: string[][];
  children: React.ReactNode;
  pages: { title: string; description: string }[];
}) {
  const lab = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState(0);
  const [english, setEnglish] = useState(en);
  const lang = english ? "en" : "zh";
  const page = pages[Number(english)];
  return (
    <>
      <div className="vc-hero">
        {children}
        <div className="vc-lab" ref={lab}>
          <div className="vc-controls">
            {[Monitor, Smartphone, Share2].map((Icon, i) => (
              <button
                key={i}
                aria-pressed={mode === i}
                onClick={() => setMode(i)}
              >
                <Icon size={16} />
                {
                  (en
                    ? ["Desktop", "Mobile", "Share"]
                    : ["桌面", "手机", "分享"])[i]
                }
              </button>
            ))}
            <button
              className="vc-lang"
              aria-label={en ? "Switch preview language" : "切换预览语言"}
              onClick={() => setEnglish(!english)}
            >
              {english ? "中文" : "EN"}
            </button>
          </div>
          <div className="vc-stage" data-mode={mode}>
            <svg
              className="vc-orbits"
              viewBox="0 0 700 510"
              fill="none"
              aria-hidden="true"
            >
              {Array.from({ length: 26 }, (_, i) => (
                <ellipse
                  key={i}
                  cx="350"
                  cy="255"
                  rx={380 + i * 3}
                  ry={125 + i * 4}
                  transform={"rotate(" + (-38 + i * 0.95) + " 350 255)"}
                />
              ))}
            </svg>
            <div
              key={mode + lang}
              className={["vc-desktop", "vc-phone", "vc-share"][mode]}
            >
              {mode === 0 && (
                <div className="vc-chrome">
                  <i />
                  <i />
                  <i />
                  moka-design.vercel.app/{lang}
                </div>
              )}
              {mode === 2 ? (
                <>
                  <Image
                    src="/share/moka-orbit.jpg"
                    alt=""
                    width={1200}
                    height={630}
                  />
                  <div lang={lang}>
                    <b>{page.title}</b>
                    <p>{page.description}</p>
                  </div>
                </>
              ) : (
                <Image
                  unoptimized
                  src={"/vibe/" + lang + mode + ".jpg"}
                  width={mode ? 390 : 1440}
                  height={mode ? 844 : 900}
                  alt={en ? "Moka homepage preview" : "Moka 首页实拍预览"}
                />
              )}
            </div>
          </div>
          <div className="vc-foot">
            <code>{["1440 × 900", "390 × 844", "OG / 1200 × 630"][mode]}</code>
            <Link href={"/" + lang}>
              {en ? "Visit homepage" : "访问首页"}
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </div>
      <div className="vc-features">
        {features.map(([tag, title, body], i) => (
          <article key={tag}>
            <code>{tag}</code>
            <h3>{title}</h3>
            <p>{body}</p>
            <button
              onClick={() => {
                setMode([2, 0, 1][i]);
                setEnglish(i === 1 ? !en : en);
                lab.current?.scrollIntoView({ block: "center" });
                lab.current
                  ?.querySelector<HTMLButtonElement>(
                    ".vc-controls button:nth-child(" + [3, 1, 2][i] + ")",
                  )
                  ?.focus({ preventScroll: true });
              }}
            >
              {
                (en
                  ? [
                      "Preview share card",
                      "View Chinese homepage",
                      "Preview mobile",
                    ]
                  : ["查看分享卡片", "预览英文首页", "查看手机布局"])[i]
              }
              <ArrowUpRight size={16} />
            </button>
          </article>
        ))}
      </div>
    </>
  );
}
