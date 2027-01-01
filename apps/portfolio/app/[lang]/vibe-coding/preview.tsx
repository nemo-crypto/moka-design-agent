"use client";
import { useState } from "react";
import { Monitor, Smartphone, Share2, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export function PreviewSite({
  en,
  pages,
}: {
  en: boolean;
  pages: { title: string; description: string }[];
}) {
  const [mode, setMode] = useState(0);
  const [english, setEnglish] = useState(en);
  const lang = english ? "en" : "zh";
  const page = pages[Number(english)];
  return (
    <div className="vc-lab">
      <div className="vc-controls">
        {[Monitor, Smartphone, Share2].map((Icon, i) => (
          <button key={i} aria-pressed={mode === i} onClick={() => setMode(i)}>
            <Icon size={16} />
            {
              (en ? ["Desktop", "Mobile", "Share"] : ["桌面", "手机", "分享"])[
                i
              ]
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
      <div className="vc-stage">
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
  );
}
