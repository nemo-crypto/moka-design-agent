"use client";

import { ToolSkeleton } from "./tool-skeleton";
import { ToolArt } from "./tool-art";
import { designTools } from "../app/design-tools";
import { useEffect, useRef, useState } from "react";
import {
  Search,
  X,
  ArrowUpRight,
  SearchX,
  LoaderCircle,
  Star,
  PanelsTopLeft,
  PenTool,
  Orbit,
  Box,
  Clapperboard,
  Image,
  Video,
  Globe,
  AudioLines,
  Lightbulb,
  Users,
  Accessibility,
  Layers,
  LayoutGrid,
  type LucideIcon,
} from "lucide-react";

const categoryIcons: Record<string, LucideIcon> = {
  "UI & UX": PanelsTopLeft,
  Graphics: PenTool,
  Animation: Orbit,
  "3D": Box,
  "Video editing": Clapperboard,
  "AI images": Image,
  "AI video": Video,
  "Web design": Globe,
  Audio: AudioLines,
  Inspiration: Lightbulb,
  "User research": Users,
  Accessibility,
  "Design systems": Layers,
};
const icons = [
  Star,
  ...designTools.map((group) => categoryIcons[group.en] ?? LayoutGrid),
  LayoutGrid,
];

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
  "#ffb8ba",
  "#a2e5d6",
  "#c9b5ff",
];
export function DesignShelf({ en }: { en: boolean }) {
  const [category, choose] = useState(-1);
  const [query, setQuery] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const input = query.trim().toLowerCase();
  const [settled, setSettled] = useState("");
  useEffect(() => {
    if (!input) {
      setSettled("");
      return;
    }
    const timer = window.setTimeout(() => setSettled(input), 180);
    return () => window.clearTimeout(timer);
  }, [input]);
  const pending = Boolean(input && input !== settled);
  const term = input ? settled : "";
  const keywords = term === "动效" ? ["动效", "动画"] : [term];
  const labels = [
    en ? "Featured" : "精选",
    ...designTools.map((group) => (en ? group.en : group.zh)),
    en ? "All tools" : "全部工具",
  ];

  const groups = designTools.map(({ tools, zh, en: english }, i) => {
    return tools
      .filter(
        ([mark, name, cn, description]) =>
          !term ||
          [mark, name, cn, description, zh, english].some((value) =>
            keywords.some((word) => value.toLowerCase().includes(word)),
          ),
      )
      .map((tool) => ({ tool, i }));
  });
  const matches = groups.flat();
  const featured = groups.flatMap((group, i) =>
    group.slice(
      0,
      ["界面与原型", "用户研究"].includes(designTools[i].zh) ? 2 : 1,
    ),
  );
  const active = input && category === -1 ? designTools.length : category;
  const items =
    active === -1
      ? featured
      : active === designTools.length
        ? matches
        : groups[active];
  const counts = [
    featured.length,
    ...groups.map((group) => group.length),
    matches.length,
  ];
  const elsewhere = !items.length && matches.length > 0;
  const searching = en ? "Searching…" : "正在查找…";
  const status = pending
    ? searching
    : items.length
      ? en
        ? `${items.length} ${items.length === 1 ? "tool" : "tools"} found`
        : `找到 ${items.length} 款工具`
      : elsewhere
        ? en
          ? "No matches in this category"
          : "当前分类无匹配结果"
        : en
          ? "No tools found"
          : "未找到相关工具";
  function selectCategory(index: number) {
    choose(index);
    if (index === -1) setQuery("");
  }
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
          <h1>{en ? "Design tools" : "工具箱"}</h1>
          <p className="shelf-intro">
            {en
              ? "Find a tool for the next step, from user interviews to a final contrast check."
              : "从用户访谈到界面验收，按手头的任务挑一件工具。"}
          </p>
          <div className="shelf-search">
            {pending ? (
              <LoaderCircle
                className="tool-spinner"
                size={17}
                aria-hidden="true"
              />
            ) : (
              <Search size={17} aria-hidden="true" />
            )}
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
          <div className="search-feedback" role="status">
            {input && (
              <>
                <span>{status}</span>
                {!pending &&
                  (items.length ? (
                    <a href="#shelf-title">
                      {en ? "View results ↓" : "查看结果 ↓"}
                    </a>
                  ) : elsewhere ? (
                    <button onClick={() => choose(designTools.length)}>
                      {en ? "Search all tools" : "搜索全部工具"}
                    </button>
                  ) : (
                    <button onClick={clear}>
                      {en ? "Clear search" : "清空搜索"}
                    </button>
                  ))}
              </>
            )}
          </div>
          <div className="quick-tasks">
            {(en
              ? ["Interview", "Prototype", "Contrast", "Motion"]
              : ["访谈", "原型", "对比度", "动效"]
            ).map((task) => (
              <button
                key={task}
                onClick={() => {
                  choose(-1);
                  setQuery(task);
                  search.current?.focus();
                }}
              >
                {task}
              </button>
            ))}
          </div>
        </div>
        <ToolArt />
      </div>
      <div className="line">
        <h2 id="shelf-title">{en ? "Browse by use" : "按用途找工具"}</h2>
        <span className="eyebrow">
          {pending ? "…" : items.length} /{" "}
          {designTools.reduce((sum, g) => sum + g.tools.length, 0)}
        </span>
      </div>
      <div className="shelf-layout">
        <select
          className="shelf-select"
          aria-label={en ? "Category" : "工具分类"}
          value={active}
          onChange={(e) => selectCategory(Number(e.target.value))}
        >
          {labels.map((label, i) => (
            <option key={label} value={i - 1}>
              {label}
            </option>
          ))}
        </select>
        <div
          className="shelf-filters"
          role="group"
          aria-label={en ? "Filter design tools" : "按用途筛选设计工具"}
        >
          {labels.map((label, i) => {
            const Icon = icons[i];
            return (
              <button
                key={label}
                aria-pressed={active === i - 1}
                onClick={() => selectCategory(i - 1)}
              >
                <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
                {label}
                {input && i !== 0 && (
                  <small aria-hidden="true">{pending ? "…" : counts[i]}</small>
                )}
              </button>
            );
          })}
        </div>
        <div className="tool-results" aria-busy={pending}>
          {pending ? (
            <ToolSkeleton />
          ) : !items.length ? (
            <div className="no-tools">
              <SearchX size={32} aria-hidden="true" />
              <h3>{status}</h3>
              <p>
                {elsewhere
                  ? en
                    ? `${matches.length} results for “${query.trim()}” in other categories.`
                    : `其他分类有 ${matches.length} 款工具与「${query.trim()}」匹配。`
                  : en
                    ? `Try a shorter keyword than “${query.trim()}” or search by task.`
                    : `没有与「${query.trim()}」匹配的工具。试试「原型」或「动效」。`}
              </p>
              <div>
                {elsewhere && (
                  <button onClick={() => choose(designTools.length)}>
                    {en ? "Search all tools" : "搜索全部工具"}
                  </button>
                )}
                <button
                  onClick={() => {
                    choose(-1);
                    clear();
                  }}
                >
                  {en ? "Reset filters" : "重置筛选"}
                </button>
              </div>
            </div>
          ) : (
            <div className="kit-grid shelf-grid">
              {items.map(
                ({ tool: [mark, name, zh, english, domain], i }, order) => (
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
                    <em>{en ? designTools[i].en : designTools[i].zh}</em>
                    <span>
                      {name}
                      <small>{en ? english : zh}</small>
                    </span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                ),
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
