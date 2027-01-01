import { resources } from "../app/resources";
import {
  ArrowUpRight,
  Type,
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

import { MotionPreview } from "./motion-preview";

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
const previews = {
  Motion: MotionPreview,
  Icons: IconArt,
  Type: TypeArt,
  Components: ComponentArt,
};
export function Libraries({ en }: { en: boolean }) {
  return (
    <section id="lab" aria-labelledby="library-title">
      <div className="eyebrow">MOKA　/　LIBRARIES</div>
      <div className="library-head">
        <h1 id="library-title">
          <span>Moka</span>
          {en ? " Libraries" : " 设计资源库"}
        </h1>
        <div className="library-fan" aria-hidden="true">
          {[Orbit, Sparkle, Type, Layers].map((Icon, i) => (
            <i key={i}>
              <Icon strokeWidth={1.8} />
            </i>
          ))}
        </div>
      </div>
      <div className="library-grid">
        {resources.map(({ name, cn, path, zh, en: description }, i) => {
          const Art = previews[name];
          return (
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
                  <h2>{en ? name : cn}</h2>
                  <ArrowUpRight aria-hidden="true" />
                </div>
                <p>{en ? description : zh}</p>
              </a>
            </div>
          );
        })}
      </div>
    </section>
  );
}
