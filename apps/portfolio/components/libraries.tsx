import {
  ArrowUpRight,
  Box,
  Orbit,
  Aperture,
  Layers,
  Command,
  Sparkle,
  Heart,
  Fingerprint,
  AudioLines,
  Globe,
  Zap,
  Hexagon,
  Check,
} from "lucide-react";
import "./libraries.css";

import { LibraryPlayback, MotionPreview } from "./motion-preview";

function IconArt() {
  const icons = [
    Orbit,
    Heart,
    Box,
    Fingerprint,
    Command,
    Sparkle,
    Layers,
    Globe,
    Zap,
    Aperture,
    AudioLines,
    Hexagon,
  ];
  return (
    <div className="icon-sheet">
      {[0, 1].map((row) => (
        <div key={row}>
          {Array.from({ length: 16 }, (_, n) => {
            const i = (row * 6 + (n % 8)) % icons.length,
              Icon = icons[i];
            return (
              <b
                key={n}
                style={{
                  background: [
                    "#633bfc",
                    "#ff5981",
                    "#ffcc55",
                    "#1760ec",
                    "#18112e",
                    "#ecfc67",
                    "#ff8548",
                    "#065b4c",
                    "#f9fffb",
                    "#a350eb",
                    "#49f1bb",
                    "#ff5736",
                  ][i],
                  color: [2, 5, 8, 10].includes(i) ? "#17132d" : "white",
                }}
              >
                <Icon
                  strokeWidth={1.7}
                  fill={[1, 5, 8].includes(i) ? "currentColor" : "none"}
                />
              </b>
            );
          })}
        </div>
      ))}
    </div>
  );
}
function TypeArt() {
  return (
    <div className="type-sheet">
      {["Sans", "Serif", "Mono"].map((style) => (
        <div key={style}>Moka</div>
      ))}
    </div>
  );
}
function ComponentArt() {
  return (
    <div className="control-sheet">
      <div className="meter">
        {Array.from({ length: 14 }, (_, i) => (
          <i
            key={i}
            style={{
              animationDelay: -i * 0.17 + "s",
              height: 30 + Math.abs(Math.sin(i * 1.4)) * 65 + "%",
            }}
          />
        ))}
      </div>
      <div className="toggles">
        <b />
        <Check />
      </div>
      <div className="spectrum">
        <i />
      </div>
    </div>
  );
}
const resources = [
  {
    name: "Motion",
    cn: "动效库",
    path: "motion-studio/",
    Art: MotionPreview,
    zh: "拖动时间轴，逐帧调整动效的节奏。",
    en: "Scrub the timeline to fine-tune the timing of a tap.",
  },
  {
    name: "Icons",
    cn: "图标库",
    path: "design-system/icon-library.html",
    Art: IconArt,
    zh: "按风格挑选图标，预览动效，复制 SVG。",
    en: "Browse by style, preview animated icons and copy SVGs.",
  },
  {
    name: "Type",
    cn: "字体库",
    path: "design-system/font-library.html",
    Art: TypeArt,
    zh: "用同一句话试排不同字体，比较字形与字重。",
    en: "Set the same phrase in different typefaces and compare weights.",
  },
  {
    name: "Components",
    cn: "组件库",
    path: "design-system/catalog/",
    Art: ComponentArt,
    zh: "切换明暗主题，亲手试用组件的不同交互状态。",
    en: "Try component states in both light and dark themes.",
  },
];

export function Libraries({ en }: { en: boolean }) {
  return (
    <section id="lab" aria-labelledby="library-title">
      <div className="eyebrow">04 / LIBRARIES</div>
      <div className="line">
        <h2 id="library-title">{en ? "Moka Libraries" : "Moka 设计资源库"}</h2>
        <LibraryPlayback en={en} />
      </div>
      <p className="library-intro">
        {en
          ? "I built these four libraries for my everyday design work. Try out a typeface, find an icon or fine-tune how a button responds to a tap."
          : "这四个库是我为日常设计搭建的。选字体、挑图标，或是琢磨一个按钮按下去的手感，都可以从这里开始。"}
      </p>
      <div className="library-grid">
        {resources.map(({ name, cn, path, Art, zh, en: description }, i) => (
          <div className="library-card" key={name}>
            <div className={"library-art art-" + name.toLowerCase()}>
              <span aria-hidden="true">
                0{i + 1} / {name.toUpperCase()}
              </span>
              {Art === MotionPreview ? (
                <MotionPreview en={en} />
              ) : (
                <div className="library-demo" aria-hidden="true">
                  <Art en={en} />
                </div>
              )}
            </div>
            <a
              className="lab"
              href={"/" + path}
              target="_blank"
              rel="noopener noreferrer"
            >
              <div className="library-caption">
                <h3>{en ? name : cn}</h3>
                <ArrowUpRight aria-hidden="true" />
              </div>
              <p>{en ? description : zh}</p>
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
