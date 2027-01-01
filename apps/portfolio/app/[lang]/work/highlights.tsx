"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "./highlights.css";

const clips = [
  ["case-bgw-active", "U 卡", "Wallet Card", "active", "settings", "#62e8f3"],
  [
    "tapbit-futures",
    "合约交易",
    "Futures",
    "/tapbit/futures/dark",
    "",
    "#f9cf7d",
  ],
  [
    "case-yoyo-group",
    "世界杯预测",
    "World Cup picks",
    "/consumer/yoyo-group",
    "/consumer/yoyo-market",
    "#d7fb48",
    "Yoyo Market",
  ],
  ["case-bgw-swap", "跨链兑换", "Cross-chain swap", "quote", "swap", "#a59aff"],
  [
    "tapbit-spot",
    "现货交易",
    "Spot trading",
    "/tapbit/spot/overview",
    "",
    "#86e3af",
  ],
  [
    "case-oripa",
    "链游卡池",
    "Card pools",
    "/consumer/oripa",
    "",
    "#be89ff",
    "Oripa",
  ],
  ["case-bgw-home", "资产与行情", "Markets", "market", "home", "#78baff"],
  [
    "tapbit-copy",
    "跟单交易",
    "Copy trading",
    "/tapbit/trader/overview",
    "",
    "#72e5ba",
  ],
  [
    "case-pearl-pools",
    "矿池与挖矿",
    "Mining pools",
    "/consumer/pearl-mining",
    "",
    "#72dafa",
    "Pearl",
  ],
  ["case-bgw-earn", "稳定币理财", "Earn", "product", "earn", "#8ce9c0"],
  [
    "tapbit-futures",
    "合约行情",
    "Market chart",
    "/tapbit/futures/chart",
    "/tapbit/futures/ticket",
    "#f9909e",
  ],
  [
    "case-yoyo-order",
    "预测下单",
    "Prediction orders",
    "/consumer/yoyo-order",
    "/consumer/yoyo-limit",
    "#bcf773",
    "Yoyo Market",
  ],
  ["case-bgw-limit", "限价委托", "Limit orders", "open", "limit", "#bca8ff"],
  [
    "tapbit-spot",
    "移动端交易",
    "Spot orders",
    "/tapbit/spot/limit-buy",
    "/tapbit/spot/limit-sell",
    "#ffab72",
  ],
  [
    "case-reveal",
    "链上开包",
    "Pack reveal",
    "/consumer/reveal",
    "",
    "#ff83ba",
    "Oripa",
  ],
  ["case-bgw-fund", "钱包充值", "Deposits", "fundcoin", "fund", "#74e8e2"],
  [
    "tapbit-futures",
    "浅色交易页",
    "Light theme",
    "/tapbit/futures/light",
    "",
    "#9fcaff",
  ],
  [
    "case-pearl-margin",
    "显卡收益",
    "GPU earnings",
    "/consumer/pearl-gpu",
    "",
    "#7caaff",
    "Pearl",
  ],
  ["case-bgw-auth", "支付管理", "Payments", "paid", "auth", "#88cbff"],
  [
    "tapbit-copy",
    "交易偏好",
    "Trading history",
    "/tapbit/trader/history",
    "",
    "#fbb776",
  ],
] as const;
const src = (key: string) =>
  (key.startsWith("/") ? key : "/consumer/bgw-" + key) + ".png";
export function Highlights({ en }: { en: boolean }) {
  const [current, setCurrent] = useState(0),
    [intro, setIntro] = useState(true),
    [reduced, reduce] = useState(true),
    [visible, show] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const running = visible && !reduced;
  const move = (by: number) => {
    setIntro(false);
    setCurrent((i) => (i + by + clips.length) % clips.length);
  };
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => reduce(media.matches);
    sync();
    media.addEventListener("change", sync);
    let inView = false;
    const update = () =>
      show(
        inView && !document.hidden && !document.querySelector("dialog[open]"),
      );
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.2;
        update();
      },
      { threshold: 0.2 },
    );
    io.observe(root.current!);
    const modal = new MutationObserver(update);
    const dialog = document.querySelector("dialog");
    if (dialog) modal.observe(dialog, { attributeFilter: ["open"] });
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      modal.disconnect();
      media.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => move(1), 3200);
    return () => clearTimeout(timer);
  }, [running, current]);
  return (
    <div
      ref={root}
      id="work-top"
      className="highlights"
      role="region"
      aria-label={en ? "Project highlights" : "作品片段"}
      data-running={running}
      data-intro={intro}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          move(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <div
        className="clip-stage"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          drag.current = { x: e.clientX, y: e.clientY };
          swiped.current = false;
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onPointerUp={(e) => {
          if (!drag.current || !e.isPrimary) return;
          const dx = e.clientX - drag.current.x,
            dy = e.clientY - drag.current.y;
          drag.current = null;
          if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
            swiped.current = true;
            move(dx < 0 ? 1 : -1);
          }
        }}
        onClickCapture={(e) => {
          if (swiped.current && e.detail) {
            e.preventDefault();
            e.stopPropagation();
            swiped.current = false;
          }
        }}
      >
        {clips.map(([target, zh, english, first, second, color, brand], i) => {
          const half = clips.length / 2;
          const offset =
            ((i - current + clips.length + half) % clips.length) - half;
          if (Math.abs(offset) > 2) return null;
          return (
            <div
              className="clip"
              key={first}
              data-offset={offset}
              aria-hidden={offset !== 0}
              style={{ "--glow": color } as React.CSSProperties}
            >
              <div className="clip-copy">
                <small>
                  {brand ??
                    (target.startsWith("tapbit") ? "Tapbit" : "Bitget Wallet")}
                </small>
                <strong>{en ? english : zh}</strong>
                <span>
                  {second ? "MOBILE" : "WEB"}　/　
                  {String(i + 1).padStart(2, "0")}
                  {target.startsWith("tapbit") &&
                    (en ? " · Sample data" : " · 示例数据")}
                </span>
              </div>
              <svg
                className="clip-lines"
                viewBox="0 0 600 240"
                fill="none"
                stroke="currentColor"
                aria-hidden="true"
              >
                {Array.from({ length: 18 }, (_, n) => (
                  <path
                    key={n}
                    pathLength={1}
                    d={`M-10 ${110 + 6 * n} Q125 ${20 - 4 * n} 260 ${118 + 4 * n} T620 ${45 + n * 6}`}
                  />
                ))}
              </svg>
              <div className={second ? "clip-phones" : "clip-web"}>
                {[first, second].filter(Boolean).map((key) => (
                  <img
                    key={key}
                    src={src(key)}
                    alt=""
                    draggable={false}
                    fetchPriority={intro && offset === 0 ? "high" : "auto"}
                    decoding="async"
                  />
                ))}
              </div>
            </div>
          );
        })}
        <a
          className="clip-link"
          draggable={false}
          href={"#" + clips[current][0]}
          aria-label={clips[current][en ? 2 : 1]}
        />
        <button
          className="clip-prev"
          aria-label={en ? "Previous project" : "上一个作品"}
          onClick={() => move(-1)}
        >
          <ChevronLeft />
        </button>
        <button
          className="clip-next"
          aria-label={en ? "Next project" : "下一个作品"}
          onClick={() => move(1)}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="clip-controls">
        {clips.map(([, zh, english], i) => (
          <button
            key={english}
            aria-label={en ? english : zh}
            aria-pressed={i === current}
            onClick={() => move(i - current)}
          >
            <i />
          </button>
        ))}
      </div>
    </div>
  );
}
