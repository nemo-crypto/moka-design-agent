"use client";

import { designTools } from "../app/design-tools";
import { useEffect, useRef, useState } from "react";
import {
  Search,
  X,
  PenTool,
  Layers,
  MousePointer2,
  Box,
  Orbit,
  Zap,
  SwatchBook,
  Star,
  Globe,
  Hexagon,
  Check,
  ArrowUpRight,
} from "lucide-react";

export function Identity({ en }: { en: boolean }) {
  const wire = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const [side, setSide] = useState(0);

  function split(value: number, animate: boolean) {
    const input = slider.current!;
    const stage = input.parentElement!;
    stage.toggleAttribute("data-snap", animate);
    input.value = String(value);
    stage.style.setProperty("--split", value + "%");
    setSide(value >= 75 ? 1 : value <= 25 ? -1 : 0);
  }

  function heading(direction: number, label: string) {
    const selected = side === direction;
    return (
      <h3>
        <button
          type="button"
          aria-pressed={selected}
          aria-controls="globe"
          onClick={() => split(selected ? 50 : 50 + direction * 32, true)}
        >
          {label}
        </button>
      </h3>
    );
  }

  useEffect(() => {
    const host = wire.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let active = true,
      near = false,
      loading = false;
    let dispose: (() => void) | undefined;
    function load() {
      if (!near || reduce.matches || loading || document.hidden) return;
      loading = true;
      import("./globe")
        .then(({ mountGlobe }) => {
          if (!active || reduce.matches || !near || document.hidden) {
            loading = false;
            return;
          }
          dispose = mountGlobe(host);
          stopWatching();
        })
        .catch(stopWatching);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        load();
      },
      { rootMargin: "250px" },
    );
    function stopWatching() {
      observer.disconnect();
      reduce.removeEventListener("change", load);
      document.removeEventListener("visibilitychange", load);
    }
    observer.observe(host);
    reduce.addEventListener("change", load);
    document.addEventListener("visibilitychange", load);
    return () => {
      active = false;
      stopWatching();
      dispose?.();
    };
  }, []);
  return (
    <div className="identity">
      <div>
        {heading(1, "UI Design")}
        {en ? "Product design" : "产品设计"}
        <br />
        {en ? "Design systems" : "设计系统"}
        <br />
        {en ? "Interactive prototypes" : "交互原型"}
      </div>
      <div className="compare" id="globe">
        <div className="planet-art" aria-hidden="true">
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
        </div>
        <span aria-hidden="true">↔</span>
        <input
          type="range"
          min="5"
          max="95"
          defaultValue={50}
          ref={slider}
          onInput={(e) => split(e.currentTarget.valueAsNumber, false)}
          aria-label={
            en
              ? "Compare UI design and 3D motion"
              : "拖动对比界面设计与三维动效"
          }
        />
      </div>
      <div>
        {heading(-1, "Motion & 3D")}Three.js · WebGL
        <br />
        GSAP · Motion
        <br />
        {en ? "3D animation" : "三维交互动效"}
      </div>
    </div>
  );
}
const toolkit = [
  ["视觉层次", "Visual hierarchy", PenTool, 1, 1],
  ["动效节奏", "Timing", Orbit, 2, 0],
  ["色彩系统", "Color systems", SwatchBook, 3, 2],
  ["状态反馈", "Feedback", Zap, 1, 1],
  ["组件规范", "Components", Layers, 3, 2],
  ["交互原型", "Prototyping", MousePointer2, 1, 1],
  ["Three.js", "Three.js", Globe, 2, 3],
  ["微交互", "Microinteractions", Box, 2, 4],
  ["关键帧", "Keyframes", Star, 2, 4],
  ["设计变量", "Design tokens", Hexagon, 3, 2],
] as const;
export function Tools({ en }: { en: boolean }) {
  const [filter, set] = useState(0);
  return (
    <div className="kit">
      <div className="filters">
        {(en
          ? ["All", "Product", "Motion", "Systems"]
          : ["全部", "产品体验", "交互动效", "设计系统"]
        ).map((label, i) => (
          <button key={i} aria-pressed={filter === i} onClick={() => set(i)}>
            {label}
          </button>
        ))}
      </div>
      <div className="kit-grid">
        {toolkit
          .filter((t) => !filter || filter === t[3])
          .map(([cn, name, Icon, , project]) => (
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
              <span>{en ? name : cn}</span>
              <ArrowUpRight size={15} />
            </a>
          ))}
      </div>
      <DesignShelf en={en} />
    </div>
  );
}

function DesignShelf({ en }: { en: boolean }) {
  const [category, choose] = useState(-1);
  const [query, setQuery] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const term = query.trim().toLowerCase();
  const labels = [
    en ? "Featured" : "精选",
    ...designTools.map((group) => (en ? group.en : group.zh)),
    en ? "All tools" : "全部工具",
  ];
  const all = category === designTools.length;
  const items = designTools.flatMap(({ tools, zh, en: english }, i) => {
    if (category >= 0 && !all && category !== i) return [];
    const visible = category === -1 && !term ? tools.slice(0, 1) : tools;
    return visible
      .filter(
        ([mark, name, cn, description]) =>
          !term ||
          [mark, name, cn, description, zh, english].some((value) =>
            value.toLowerCase().includes(term),
          ),
      )
      .map((tool) => ({ tool, i }));
  });
  function clear() {
    setQuery("");
    search.current?.focus();
  }
  return (
    <section
      id="design-tools"
      className="design-shelf"
      aria-labelledby="shelf-title"
    >
      <div className="line">
        <h3 id="shelf-title">{en ? "Design tools" : "设计工具"}</h3>
        <div className="shelf-search">
          <Search size={17} aria-hidden="true" />
          <input
            type="text"
            ref={search}
            role="searchbox"
            value={query}
            aria-label={en ? "Search design tools" : "搜索设计工具"}
            placeholder={en ? "Search by tool or task" : "搜索工具或用途"}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && !e.nativeEvent.isComposing) clear();
            }}
          />
          {query && (
            <button
              aria-label={en ? "Clear search" : "清空搜索"}
              onClick={clear}
            >
              <X size={16} />
            </button>
          )}
        </div>
        <span aria-live="polite" className="eyebrow">
          {items.length} /{" "}
          {designTools.reduce((sum, g) => sum + g.tools.length, 0)}
        </span>
      </div>
      <div
        className="shelf-filters"
        role="group"
        aria-label={en ? "Filter design tools" : "按用途筛选设计工具"}
      >
        {labels.map((label, i) => (
          <button
            key={label}
            aria-pressed={
              (term && category === -1 ? designTools.length : category) ===
              i - 1
            }
            onClick={() => {
              choose(i - 1);
              if (i === 0) setQuery("");
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {!items.length && (
        <div className="shelf-empty">
          {en ? "No matching tools" : "没有匹配的工具"}
          <button
            onClick={() => {
              choose(-1);
              clear();
            }}
          >
            {en ? "Reset filters" : "重置筛选"}
          </button>
        </div>
      )}
      <div className="kit-grid shelf-grid">
        {items.map(({ tool: [mark, name, zh, english, domain], i }) => (
          <a
            key={name}
            href={"https://" + domain}
            target="_blank"
            rel="noopener noreferrer"
          >
            <b
              aria-hidden="true"
              style={{
                backgroundColor: [
                  "#c3b1fa",
                  "#9fd5ff",
                  "#bcbaff",
                  "#ffbd8e",
                  "#e1b4ff",
                  "#ffcada",
                  "#a0e4d4",
                  "#b5caff",
                  "#ffe196",
                  "#cce4a6",
                ][i],
              }}
            >
              {mark}
            </b>
            <span>
              {name}
              <small>{en ? english : zh}</small>
            </span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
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
        hero.dataset.side = x < -0.17 ? "draw" : x > 0.17 ? "color" : "";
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
