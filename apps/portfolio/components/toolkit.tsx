"use client";

import { ToolArt } from "./tool-art";
import { designTools } from "../app/design-tools";
import { useRef, useState } from "react";
import { Search, X, ArrowUpRight } from "lucide-react";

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
  const term = query.trim().toLowerCase();
  const keywords = term === "动效" ? ["动效", "动画"] : [term];
  const labels = [
    en ? "Featured" : "精选",
    ...designTools.map((group) => (en ? group.en : group.zh)),
    en ? "All tools" : "全部工具",
  ];
  const all = category === designTools.length;
  const items = designTools.flatMap(({ tools, zh, en: english }, i) => {
    if (category >= 0 && !all && category !== i) return [];
    const visible =
      category === -1 && !term
        ? tools.slice(0, zh === "界面与原型" || zh === "用户研究" ? 2 : 1)
        : tools;
    return visible
      .filter(
        ([mark, name, cn, description]) =>
          !term ||
          [mark, name, cn, description, zh, english].some((value) =>
            keywords.some((word) => value.toLowerCase().includes(word)),
          ),
      )
      .map((tool) => ({ tool, i }));
  });
  const active = term && category === -1 ? designTools.length : category;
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
        <span aria-live="polite" className="eyebrow">
          {items.length} /{" "}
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
          {labels.map((label, i) => (
            <button
              key={label}
              aria-pressed={active === i - 1}
              onClick={() => selectCategory(i - 1)}
            >
              {label}
            </button>
          ))}
        </div>
        <div>
          {!items.length && (
            <div className="shelf-empty">
              {en
                ? "No matches. Try another search."
                : "没找到相关工具，试试其他关键词。"}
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
        </div>
      </div>
    </section>
  );
}
