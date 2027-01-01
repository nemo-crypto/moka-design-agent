"use client";

import { ToolArt } from "./tool-art";
import { designTools } from "../app/design-tools";
import { useRef, useState } from "react";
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
  ArrowUpRight,
} from "lucide-react";

const shades = [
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
];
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
                  ? (en ? "/en" : "/zh") + "/vibe-coding#motion-demo"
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
    </div>
  );
}

export function DesignShelf({ en }: { en: boolean }) {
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
      <div className="tool-hero">
        <div>
          <div className="eyebrow">MOKA　/　TOOLKIT</div>
          <h1>{en ? "Design tools" : "设计工具"}</h1>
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
        </div>
        <ToolArt />
      </div>
      <div className="line">
        <h2 id="shelf-title">{en ? "Browse by use" : "按用途找工具"}</h2>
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
          {en ? "No matches. Try another search." : "没找到相关工具，试试其他关键词。"}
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
        {items.map(({ tool: [mark, name, zh, english, domain], i }, order) => (
          <a
            key={name}
            style={
              {
                "--shade": shades[i],
                "--order": Math.min(order, 9),
              } as React.CSSProperties
            }
            href={"https://" + domain}
            target="_blank"
            rel="noopener noreferrer"
          >
            <b aria-hidden="true">{mark}</b>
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
