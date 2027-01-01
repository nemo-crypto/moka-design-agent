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

function MotionArt() {
  return (
    <svg
      viewBox="0 0 500 210"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <g transform="translate(250 105)">
        {Array.from({ length: 30 }, (_, i) => (
          <ellipse
            key={i}
            cx={0}
            cy={0}
            rx="64"
            ry="86"
            transform={`translate(${(i - 14.5) * 6.6} ${32 * Math.cos((i * Math.PI) / 29)}) rotate(${i * 4})`}
          />
        ))}
      </g>
    </svg>
  );
}
function IconArt() {
  return (
    <div className="icon-sheet">
      {[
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
      ].map((Icon, i) => (
        <Icon
          key={i}
          strokeWidth={1.6}
          fill={[1, 5, 8].includes(i) ? "currentColor" : "none"}
        />
      ))}
    </div>
  );
}
function TypeArt() {
  return (
    <div className="type-sheet">
      <em>Aa</em>
      <strong>Aa</strong>
    </div>
  );
}
function ComponentArt() {
  return (
    <div className="control-sheet">
      <div>
        <i />
        <i />
        <i />
      </div>
      <div>
        <b />
        <Check size={22} />
      </div>
      <div>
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
    Art: MotionArt,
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
      <div className="line">
        <h2 id="library-title">{en ? "Moka Libraries" : "Moka 设计资源库"}</h2>
        <span className="eyebrow">04 / LIBRARIES</span>
      </div>
      <p className="library-intro">
        {en
          ? "I built these four libraries for my everyday design work. Try out a typeface, find an icon or fine-tune how a button responds to a tap."
          : "这四个库是我为日常设计搭建的。选字体、挑图标，或是琢磨一个按钮按下去的手感，都可以从这里开始。"}
      </p>
      <div className="library-grid">
        {resources.map(({ name, cn, path, Art, zh, en: description }, i) => (
          <a
            key={name}
            className="library-card lab"
            href={"/" + path}
            target="_blank"
            rel="noopener noreferrer"
          >
            <div
              className={"library-art art-" + name.toLowerCase()}
              aria-hidden="true"
            >
              <span>
                0{i + 1} / {name.toUpperCase()}
              </span>
              <Art />
            </div>
            <div className="library-caption">
              <h3>{en ? name : cn}</h3>
              <ArrowUpRight aria-hidden="true" />
            </div>
            <p>{en ? description : zh}</p>
          </a>
        ))}
      </div>
    </section>
  );
}
