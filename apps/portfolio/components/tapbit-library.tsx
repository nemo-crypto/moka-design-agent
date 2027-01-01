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
import { flows } from "./tapbit-flows";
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
const path = (key: string) => "/tapbit/" + key + ".png";

const spotScreens = [
  ["overview", "交易全景", "Trading overview", 1440, 1052],
  ["book", "订单簿", "Order book", 288, 600],
  ["sell", "限价卖出", "Limit sell", 288, 658],
  ["orders", "当前委托", "Open orders", 1134, 388],
  ["history", "历史订单", "Order history", 1134, 388],
  ["trades", "成交记录", "Trade history", 1134, 388],
  ["assets", "现货资产", "Spot assets", 1134, 388],
  ["empty", "暂无委托", "No orders", 1134, 388],
  ["guest", "未登录", "Signed out", 1134, 388],
] as const;

const futuresScreens = [
  ["futures/dark", "深色交易页", "Dark trading view", 1440, 1052],
  ["futures/light", "浅色交易页", "Light trading view", 1440, 1052],
  ["futures/overview", "币种概览", "Market overview", 1440, 1077],
  [
    "futures/rules",
    "合约规则与风险限额",
    "Contract rules and limits",
    1440,
    1052,
  ],
  ["futures/ticket", "开仓与平仓", "Order ticket", 375, 958],
  ["futures/chart", "K 线与行情", "Price chart", 375, 812],
  ["futures/positions", "持仓管理", "Positions", 375, 1105],
  ["futures/orders", "当前委托", "Open orders", 375, 1105],
] as const;

const traderScreens = [
  ["trader/overview", "业绩与收益率", "Performance", 1024, 672],
  ["trader/positions", "当前持仓", "Current positions", 1024, 643],
  [
    "trader/history",
    "交易偏好与历史持仓",
    "Trading preferences and history",
    1024,
    955,
  ],
  ["trader/profit", "分润与结算记录", "Profit payouts", 1024, 857],
  ["trader/performance", "业绩概览", "Performance", 229, 1024],
  ["trader/holdings", "持仓明细", "Position details", 375, 629],
  ["trader/preferences", "交易偏好", "Trading preferences", 343, 586],
  ["trader/payouts", "分润记录", "Profit history", 295, 1024],
] as const;

const followerScreens = [
  ["follower/following", "正在跟随的交易员", "Traders followed", 1024, 605],
  ["follower/settings", "跟单金额与风控设置", "Copy settings", 1024, 897],
  ["follower/positions", "我的跟单", "My copy trades", 1024, 873],
  ["follower/closed", "历史跟单", "Past copy trades", 1024, 714],
  ["follower/traders", "跟随列表", "Following", 343, 947],
  ["follower/limits", "跟单设置", "Copy settings", 246, 1024],
  ["follower/portfolio", "跟单表现与持仓", "Copy performance", 196, 1024],
  ["follower/history", "跟单历史", "Copy history", 343, 828],
] as const;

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

export function TapbitLibrary({ en, number }: { en: boolean; number: number }) {
  const t = (zh: string, english: string) => (en ? english : zh);
  const [panel, setPanel] = useState(3);
  const spot: Entry = {
    zh: "现货交易页改版",
    en: "Spot trading redesign",
    group: 0,
    boards: spotScreens.map(([id, zh, english, width, height]) => ({
      key: "spot/" + id,
      label: t(zh, english),
      width,
      height,
    })),
  };
  const [following, setFollowing] = useState(false);
  function tradingEntry(
    zh: string,
    en: string,
    screens: readonly (readonly [string, string, string, number, number])[],
  ): Entry {
    return {
      zh,
      en,
      group: 0,
      boards: screens.map(([key, cn, eng, width, height]) => ({
        key,
        label: t(cn, eng),
        width,
        height,
      })),
    };
  }
  const futures = tradingEntry(
    "合约交易页改版",
    "Futures trading redesign",
    futuresScreens,
  );
  const copy = following
    ? tradingEntry("我的跟单", "My copy trades", followerScreens)
    : tradingEntry("交易员带单", "Lead trader", traderScreens);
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
  function openBoard(entry: Entry, i = 0) {
    setItem(entry);
    setIndex(i);
    setZoom(false);
    dialog.current?.showModal();
  }
  function screen(entry: Entry, i: number, caption = true) {
    const b = entry.boards[i];
    return (
      <button
        type="button"
        className="tb-screen"
        key={b.key}
        onClick={() => openBoard(entry, i)}
      >
        <Image
          src={path(b.key)}
          alt={b.label}
          width={b.width}
          height={b.height}
          unoptimized
        />
        {caption && (
          <span>
            {b.label}
            <ZoomIn size={15} />
          </span>
        )}
      </button>
    );
  }
  function gallery(entry: Entry) {
    return (
      <div className="tb-trading-grid">
        {entry.boards.map((_, i) => screen(entry, i))}
      </div>
    );
  }
  function flowGallery(kind: keyof typeof flows) {
    return flows[kind].map(({ zh, en: english, screens }) => {
      const entry = tradingEntry(zh, english, screens);
      return (
        <div key={english} className="tb-flow">
          <h4>{t(zh, english)}</h4>
          <div className="tb-flow-grid" data-columns={screens.length}>
            {entry.boards.map((_, i) => screen(entry, i))}
          </div>
        </div>
      );
    });
  }
  const name = (entry: Entry) => t(entry.zh, entry.en);
  return (
    <section id="tapbit" className="consumer-study">
      <div className="consumer-meta">
        <span>MOKA　/　0{number}　·　TRADING / UI</span>
        <span>WEB　/　H5</span>
      </div>
      <h2>Tapbit</h2>
      <p className="consumer-note">
        {t(
          "任职期间为 2022.04 — 2024.12。原稿中的订单、跟单记录与日期选择器使用示例数据，部分日期晚于任期。",
          "I worked at Tapbit from April 2022 to December 2024. Sample dates in orders, copy trades and date pickers extend beyond that period.",
        )}
      </p>
      <div className="tb-spot" id="tapbit-spot">
        <h3>{name(spot)}</h3>
        <p className="consumer-note">
          {t(
            "K 线、订单簿和下单区从左到右排列。交易者可以对照盘口填写限价和数量，再在下方核对委托、成交记录与可用余额。",
            "The chart, order book and order ticket sit side by side. Traders can check market depth while entering a limit price and quantity, then review orders, fills and balances below.",
          )}
        </p>
        <div className="tb-screens">
          {[0, 1, 2].map((i) => screen(spot, i))}
        </div>
        <div
          className="tb-filters"
          role="group"
          aria-label={t("订单与资产", "Orders and assets")}
        >
          {spot.boards.slice(3).map((b, i) => (
            <button
              type="button"
              key={b.key}
              aria-pressed={panel === i + 3}
              onClick={() => setPanel(i + 3)}
            >
              {b.label}
            </button>
          ))}
        </div>
        {screen(spot, panel, false)}
        {flowGallery("spot")}
        <small className="tb-caption">
          {t(
            "价格、数量和日期均为设计稿示例。",
            "Prices, amounts and dates are sample data.",
          )}
        </small>
      </div>
      <div className="tb-spot" id="tapbit-futures">
        <h3>{name(futures)}</h3>
        <p className="consumer-note">
          {t(
            "合约交易页支持明暗主题切换。桌面端把行情、盘口和开仓面板并排放置，交易者切换到合约规则时仍能看到委托。手机端将下单、K 线、持仓和委托拆成独立视图。",
            "The desktop layout keeps the order book, ticket and open orders visible while traders review contract rules. On mobile, the ticket, chart, positions and open orders each have their own view.",
          )}
        </p>
        {gallery(futures)}
        {flowGallery("futures")}
        <small className="tb-caption">
          {t(
            "委托时间和交易数据均为设计稿示例。",
            "Order dates and trades are sample data.",
          )}
        </small>
      </div>
      <div className="tb-spot" id="tapbit-copy">
        <h3>{t("跟单交易改版", "Copy trading redesign")}</h3>
        <p className="consumer-note">
          {t(
            "交易员可以从收益曲线查看表现，再核对持仓、交易偏好和分润。跟随者可以为每位交易员设置单笔金额与跟单上限，并分别查看当前仓位和历史成交。",
            "Lead traders can review returns, positions, trading preferences and payouts. Followers can set an amount per order and a limit for each trader, then check active and past copy trades.",
          )}
        </p>
        <div
          className="tb-filters"
          role="group"
          aria-label={t("跟单视角", "Copy trading role")}
        >
          <button
            type="button"
            aria-pressed={!following}
            onClick={() => setFollowing(false)}
          >
            {t("交易员", "Lead trader")}
          </button>
          <button
            type="button"
            aria-pressed={following}
            onClick={() => setFollowing(true)}
          >
            {t("跟随者", "Follower")}
          </button>
        </div>
        {gallery(copy)}
        {flowGallery(following ? "follower" : "trader")}
        <small className="tb-caption">
          {t(
            "图中账户、收益与日期均为设计稿示例。",
            "Accounts, returns and dates are sample data.",
          )}
        </small>
      </div>
      <div className="tb-intro" id="tapbit-system">
        <div>
          <h3>{t("组件库与主题搭建", "Component library & themes")}</h3>
          <p>
            {t(
              "我负责搭建 Tapbit 的组件库和明暗主题。先按用途定义文字、图标、背景与边框的颜色，再把这些规则应用到按钮、表单和表格中。Web 和 H5 共用一套命名，分别规定尺寸、间距和交互状态。",
              "I built Tapbit’s component library and light and dark themes. Semantic colors for text, icons, surfaces and borders carry through to buttons, forms and tables. Web and H5 share naming conventions with separate sizing, spacing and interaction states.",
            )}
          </p>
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
          <button key={entry.en} type="button" onClick={() => openBoard(entry)}>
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
            <small>
              {current.label} · {t("示例数据", "Sample data")}
            </small>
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
                        (current.width * 2100) / current.height,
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
