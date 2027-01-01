"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Moon,
  Sun,
  Search,
  X,
  ZoomIn,
  ZoomOut,
  Check,
} from "lucide-react";
import library from "./tapbit-library.json";
import "./tapbit-library.css";

const categories = [
  ["全部", "All"],
  ["基础与主题", "Foundations"],
  ["导航", "Navigation"],
  ["表单与选择", "Forms"],
  ["浮层与反馈", "Feedback"],
  ["数据展示", "Display"],
];
type Entry = (typeof library)[number];
const count = library.reduce((total, item) => total + item.boards.length, 0);
const path = (key: string) => "/tapbit/" + key + ".png";

function ThemePreview({ en }: { en: boolean }) {
  const [dark, setDark] = useState(true);
  const [size, setSize] = useState(50);
  const presets = [25, 50, 75, 100];
  return (
    <div className="tb-demo" data-dark={dark}>
      <div className="tb-flex">
        <b>{en ? "Theme preview" : "主题预览"}</b>
        <div className="tb-modes">
          {[false, true].map((mode, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={mode === dark}
              onClick={() => setDark(mode)}
            >
              {mode ? <Moon size={15} /> : <Sun size={15} />}
              {mode ? (en ? "Dark" : "深色") : en ? "Light" : "浅色"}
            </button>
          ))}
        </div>
      </div>
      <div className="tb-flex tb-values">
        {["T1", "T2", "T1-bt", "T5-1"].map((key, i) => {
          const value = (
            dark
              ? ["#F5F5F5", "#999999", "#080808", "#E9CE8C"]
              : ["#080808", "#666666", "#080808", "#CF9D1E"]
          )[i];
          return (
            <div key={key}>
              <i style={{ background: value }} />
              {key}
              <small>{value}</small>
            </div>
          );
        })}
      </div>
      <div className="tb-flex">
        <span>{en ? "Order size" : "委托比例"}</span>
        <b>{size}%</b>
      </div>
      <input
        aria-label={en ? "Order size" : "委托比例"}
        type="range"
        min={0}
        max={100}
        value={size}
        onChange={(e) => setSize(Number(e.target.value))}
      />
      <div className="tb-presets">
        {presets.map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={size === n}
            onClick={() => setSize(n)}
          >
            {n === size && <Check size={14} />}
            {n}%
          </button>
        ))}
      </div>
    </div>
  );
}

export function TapbitLibrary({ en }: { en: boolean }) {
  const t = (zh: string, english: string) => (en ? english : zh);
  const [filter, setFilter] = useState(0);
  const [query, setQuery] = useState("");
  const [item, setItem] = useState<Entry>(library[0]);
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const visible = library.filter(
    (entry) =>
      (!filter || entry.group === filter) &&
      (
        entry.zh +
        " " +
        entry.en +
        " " +
        entry.boards.map((b) => b.label).join(" ")
      )
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const current = item.boards[index];
  const stage = useRef<HTMLDivElement>(null);
  function toggleZoom(event?: React.MouseEvent<HTMLImageElement>) {
    const el = stage.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = event ? event.clientX - rect.left : el.clientWidth / 2;
    const y = event ? event.clientY - rect.top : el.clientHeight / 2;
    const rx = (el.scrollLeft + x) / el.scrollWidth;
    const ry = (el.scrollTop + y) / el.scrollHeight;
    setZoom(!zoom);
    requestAnimationFrame(() => {
      el.scrollLeft = el.scrollWidth * rx - x;
      el.scrollTop = el.scrollHeight * ry - y;
    });
  }
  function select(i: number) {
    setIndex((i + item.boards.length) % item.boards.length);
    setZoom(false);
  }
  const name = (entry: Entry) => t(entry.zh, entry.en);
  return (
    <section id="tapbit" className="consumer-study">
      <div className="consumer-meta">
        <span>MOKA　/　07　·　DESIGN SYSTEM</span>
        <span>WEB　/　H5</span>
      </div>
      <div className="tb-intro">
        <div>
          <h2>Tapbit</h2>
          <h3>{t("组件库与主题搭建", "Component library & themes")}</h3>
          <p>
            {t(
              "我负责搭建 Tapbit 的组件库和明暗主题。先按用途定义文字、图标、背景与边框的颜色，再把这些规则应用到按钮、表单和表格中。Web 和 H5 共用一套命名，分别规定尺寸、间距和交互状态。",
              "I built Tapbit’s component library and light and dark themes. Semantic colors for text, icons, surfaces and borders carry through to buttons, forms and tables. Web and H5 share naming conventions with separate sizing, spacing and interaction states.",
            )}
          </p>
          <div className="tb-stats">
            <b>{library.length}</b>
            {t("个分类页", "library pages")}
            <b>{count}</b>
            {t("张设计稿", "artboards")}
          </div>
        </div>
        <ThemePreview en={en} />
      </div>
      <div className="tb-flex tb-toolbar">
        <div className="tb-filters">
          {categories.map(([zh, english], i) => (
            <button
              type="button"
              key={zh}
              aria-pressed={filter === i}
              onClick={() => setFilter(i)}
            >
              {t(zh, english)}
            </button>
          ))}
        </div>
        <label>
          <Search size={17} />
          <input
            type="search"
            aria-label={t("搜索组件", "Search components")}
            placeholder={t("搜索组件", "Search components")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <div className="tb-gallery">
        {visible.map((entry) => (
          <button
            key={entry.en}
            type="button"
            onClick={() => {
              setItem(entry);
              setIndex(0);
              setZoom(false);
              dialog.current?.showModal();
            }}
          >
            <span className="tb-cover">
              <Image
                src={"/tapbit/" + entry.boards[0].key + ".webp"}
                alt=""
                width={720}
                height={480}
                unoptimized
              />
            </span>
            <span className="tb-flex">
              <b>{name(entry)}</b>
              <small>
                {entry.boards.length} {t("张", "")} <ArrowUpRight size={16} />
              </small>
            </span>
          </button>
        ))}
      </div>
      {!visible.length && (
        <button
          type="button"
          className="tb-reset"
          onClick={() => {
            setQuery("");
            setFilter(0);
          }}
        >
          {t("没有匹配项，查看全部", "No matches. Show all")}
        </button>
      )}
      <dialog
        ref={dialog}
        aria-label={name(item)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") select(index - 1);
          if (e.key === "ArrowRight") select(index + 1);
        }}
      >
        <div className="tb-flex tb-head">
          <div>
            <b>{name(item)}</b>
            <small>{current.label}</small>
          </div>
          <button
            type="button"
            aria-label={t("缩放", "Zoom")}
            aria-pressed={zoom}
            onClick={() => toggleZoom()}
          >
            {zoom ? <ZoomOut /> : <ZoomIn />}
          </button>
          <button
            type="button"
            aria-label={t("关闭", "Close")}
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <div
          ref={stage}
          className="tb-stage"
          key={current.key}
          data-zoom={zoom}
        >
          <Image
            src={path(current.key)}
            alt={current.label}
            width={current.width}
            height={current.height}
            unoptimized
            onClick={toggleZoom}
            style={
              zoom
                ? {
                    width: Math.max(
                      current.width,
                      Math.min(
                        1500,
                        current.width * 3,
                        (current.width * 1000) / current.height,
                      ),
                    ),
                  }
                : undefined
            }
          />
        </div>
        {item.boards.length > 1 && (
          <div className="tb-flex tb-paging">
            <button
              type="button"
              aria-label={t("上一张", "Previous")}
              onClick={() => select(index - 1)}
            >
              <ChevronLeft />
            </button>
            {index + 1} / {item.boards.length}
            <button
              type="button"
              aria-label={t("下一张", "Next")}
              onClick={() => select(index + 1)}
            >
              <ChevronRight />
            </button>
          </div>
        )}
      </dialog>
    </section>
  );
}
