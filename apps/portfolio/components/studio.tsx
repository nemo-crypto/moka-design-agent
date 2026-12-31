"use client";

import { useEffect, useRef, useState } from "react";
import {
  PenTool,
  Braces,
  Layers,
  MousePointer2,
  Box,
  Orbit,
  Zap,
  Terminal,
  SwatchBook,
  Star,
  Globe,
  Hexagon,
  Check,
  ArrowUpRight,
} from "lucide-react";

export function Identity({ en }: { en: boolean }) {
  const wire = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = wire.current!;
    let active = true,
      dispose: (() => void) | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        import("./globe")
          .then(({ mountGlobe }) => {
            if (active) dispose = mountGlobe(host);
          })
          .catch(() => {
            /* 保留静态 SVG */
          });
      },
      { rootMargin: "250px" },
    );
    observer.observe(host);
    return () => {
      active = false;
      observer.disconnect();
      dispose?.();
    };
  }, []);
  return (
    <div className="identity">
      <div>
        <h3>UI Design</h3>
        {en ? "Product design" : "产品设计"}
        <br />
        {en ? "Design systems" : "设计系统"}
        <br />
        {en ? "Interactive prototypes" : "交互原型"}
      </div>
      <div className="compare" id="globe">
        <div className="solid" />
        <div className="wire" ref={wire} aria-hidden="true">
          <svg
            viewBox="0 0 300 300"
            fill="none"
            stroke="currentColor"
            strokeWidth=".9"
          >
            <g transform="rotate(-22 150 150)">
              {Array.from({ length: 13 }, (_, i) => {
                const r = 117 * Math.cos((i * Math.PI) / 26);
                return (
                  <g key={i}>
                    <ellipse cx="150" cy="150" rx={r} ry="117" />
                    <path
                      d={`M${150 - r} ${150 + 117 * Math.sin((i * Math.PI) / 26)}h${2 * r} M${150 - r} ${150 - 117 * Math.sin((i * Math.PI) / 26)}h${2 * r}`}
                    />
                  </g>
                );
              })}
              <ellipse cx="150" cy="150" rx="186" ry="29" />
            </g>
          </svg>
        </div>
        <span aria-hidden="true">↔</span>
        <input
          type="range"
          min="5"
          max="95"
          defaultValue={50}
          onInput={(e) =>
            e.currentTarget.parentElement?.style.setProperty(
              "--split",
              e.currentTarget.value + "%",
            )
          }
          aria-label={
            en
              ? "Compare UI design and 3D motion"
              : "拖动对比界面设计与三维动效"
          }
        />
      </div>
      <div>
        <h3>Motion &amp; 3D</h3>Three.js · WebGL
        <br />
        GSAP · Motion
        <br />
        {en ? "3D animation" : "三维交互动效"}
      </div>
    </div>
  );
}
const toolkit = [
  ["Figma", PenTool, 1, 2],
  ["React", Orbit, 3, 0],
  ["Design tokens", SwatchBook, 1, 2],
  ["CSS Motion", Zap, 2, 0],
  ["TypeScript", Braces, 3, 0],
  ["Prototyping", MousePointer2, 1, 1],
  ["Three.js", Globe, 2, 3],
  ["GSAP", Layers, 2, 4],
  ["Motion", Box, 2, 4],
  ["Codex", Terminal, 4, 2],
] as const;
export function Tools({ en }: { en: boolean }) {
  const [filter, set] = useState(0);
  return (
    <div className="kit">
      <div className="filters">
        {(en
          ? ["All", "Design", "Motion", "Code", "AI"]
          : ["全部", "设计", "动效", "开发", "AI"]
        ).map((label, i) => (
          <button key={i} aria-pressed={filter === i} onClick={() => set(i)}>
            {label}
          </button>
        ))}
      </div>
      <div className="kit-grid">
        {toolkit
          .filter((t) => !filter || filter === t[2])
          .map(([name, Icon, , project]) => (
            <a
              key={name}
              target={project === 4 ? "_blank" : undefined}
              rel={project === 4 ? "noopener noreferrer" : undefined}
              href={
                project === 3
                  ? "#globe"
                  : project === 4
                    ? "/motion-studio/"
                    : "/" +
                      (en ? "en" : "zh") +
                      "/work/" +
                      ["motion", "wallet", "system"][project]
              }
            >
              <Icon />
              <span>{name}</span>
              <ArrowUpRight size={15} />
            </a>
          ))}
      </div>
    </div>
  );
}
export function LabSample({ index }: { index: number }) {
  return (
    <div className={"sample sample" + index} aria-hidden="true">
      {index === 0 ? (
        [0, 1, 2, 3, 4].map((n) => (
          <b key={n} style={{ animationDelay: -n * 0.18 + "s" }} />
        ))
      ) : index === 1 ? (
        [Box, Star, Orbit, Globe, Hexagon, Layers].map((Icon, i) => (
          <Icon key={i} style={{ animationDelay: i * 0.08 + "s" }} />
        ))
      ) : index === 2 ? (
        "Moka"
      ) : (
        <>
          <b />
          <Check size={16} />
        </>
      )}
    </div>
  );
}

export function Effects({ en }: { en: boolean }) {
  const cursor = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = cursor.current!,
      hero = document.querySelector<HTMLElement>(".art")!;
    const media = matchMedia(
      "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    let magnet: HTMLElement | null = null;
    let frame = 0;
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      el.hidden = true;
      hero.removeAttribute("data-side");
      hero.style.removeProperty("--tilt");
      magnet?.style.removeProperty("translate");
      magnet = null;
    }
    let latest: PointerEvent;
    function move(e: PointerEvent) {
      latest = e;
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          paint(latest);
        });
    }
    function paint(e: PointerEvent) {
      if (!media.matches || e.pointerType !== "mouse") {
        reset();
        return;
      }
      const target = e.target as HTMLElement;
      const button = target.closest<HTMLElement>(
        "header .contact,.bio a,.reel-foot button,footer a",
      );
      if (button !== magnet) {
        magnet?.style.removeProperty("translate");
        magnet = button;
      }
      if (button) {
        const b = button.getBoundingClientRect();
        button.style.translate = `${(e.clientX - b.left - b.width / 2) * 0.12}px ${(e.clientY - b.top - b.height / 2) * 0.12}px`;
      }
      const action = target.closest<HTMLElement>("[data-cursor]");
      if (el.hidden === Boolean(action)) el.hidden = !action;
      if (action) {
        if (el.textContent !== action.dataset.cursor)
          el.textContent = action.dataset.cursor || "";
        el.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
      }
      if (hero.contains(target) && !e.buttons) {
        const b = hero.getBoundingClientRect(),
          x = (e.clientX - b.left) / b.width - 0.5;
        hero.dataset.side = x < -0.17 ? "draw" : x > 0.17 ? "code" : "";
        hero.style.setProperty("--tilt", x * 12 + "deg");
      } else if (hero.dataset.side !== undefined) {
        hero.removeAttribute("data-side");
        hero.style.removeProperty("--tilt");
      }
    }
    document.addEventListener("pointermove", move);
    document.addEventListener("scroll", reset);
    document.documentElement.addEventListener("pointerleave", reset);
    return () => {
      reset();
      document.removeEventListener("pointermove", move);
      document.removeEventListener("scroll", reset);
      document.documentElement.removeEventListener("pointerleave", reset);
    };
  }, []);
  return (
    <div hidden ref={cursor} className="pointer" aria-hidden="true">
      {en ? "View" : "查看"}
    </div>
  );
}
