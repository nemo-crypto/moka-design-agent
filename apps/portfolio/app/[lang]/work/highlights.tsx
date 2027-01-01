"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Wifi } from "lucide-react";
import "./highlights.css";

const clips = [
  ["Moka Wallet", "/work/wallet", "wallet", "transfer.png"],
  ["Motion Studio", "/work/motion", "motion", "motion.png"],
  ["Harbor City", "/vibe-coding#motion-demo", "city", "vibe/city.webp"],
  ["Moka UI", "/work/system", "system", "system.png"],
  ["Orbit Pass", "/vibe-coding#pass-demo", "pass", ""],
] as const;

function Card() {
  return (
    <div className="mint-card">
      <svg viewBox="0 0 360 224" fill="none">
        {Array.from({ length: 22 }, (_, i) => (
          <path
            key={i}
            d={`M${64 + i * 6} -5 C ${305 + i * 4} 84 ${112 + i * 6} 146 ${400 + i * 4} 213`}
            stroke="#273966"
            strokeWidth="1.3"
          />
        ))}
        <rect
          x="25"
          y="91"
          width="45"
          height="35"
          rx="7"
          fill="#ffe9a9"
          stroke="#ae965b"
        />
        <path d="M25 101H70M25 115H70M37 91V126M58 91V126" stroke="#aa8e4e" />
        <rect
          x="37"
          y="100"
          width="21"
          height="16"
          rx="4"
          fill="#ffe59b"
          stroke="#aa8e4e"
        />
      </svg>
      <strong>Moka</strong>
      <Wifi />
      <span>••••　2048</span>
    </div>
  );
}

function Pass() {
  return (
    <div className="pass-print">
      <span>
        Orbit
        <br />
        Pass
      </span>
      <svg viewBox="-110 -110 220 220" fill="none" stroke="currentColor">
        {Array.from({ length: 64 }, (_, i) => (
          <ellipse
            key={i}
            rx="51"
            ry="23"
            cx="51"
            transform={`rotate(${(i * 360) / 64}) rotate(47 51 0)`}
          />
        ))}
      </svg>
      <i />
    </div>
  );
}

export function Highlights({ en }: { en: boolean }) {
  const [current, set] = useState(0),
    [paused, pause] = useState(true),
    [visible, show] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const running = visible && !paused;
  const move = (by: number) =>
    set((i) => (i + by + clips.length) % clips.length);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => pause(media.matches);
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
    const video = root.current?.querySelector<HTMLVideoElement>(
      '[data-offset="0"] video',
    );
    if (!running) return;
    video?.play().catch(() => {});
    const timer = setTimeout(() => move(1), 5500);
    return () => {
      clearTimeout(timer);
      video?.pause();
    };
  }, [running, current]);
  return (
    <div
      ref={root}
      className="highlights"
      role="region"
      aria-label={en ? "Project highlights" : "作品片段"}
      data-running={running}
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
        {clips.map(([, , id, poster], i) => {
          const half = Math.floor(clips.length / 2);
          const offset =
            ((i - current + clips.length + half) % clips.length) - half;
          return (
            <div
              className={"clip clip-" + id}
              key={id}
              data-offset={offset}
              aria-hidden={offset !== 0}
            >
              {id === "wallet" && <Card />}
              {id === "pass" ? (
                <Pass />
              ) : id === "city" ? (
                <img src={"/" + poster} alt="" draggable={false} />
              ) : (
                <video
                  muted
                  playsInline
                  loop
                  preload="none"
                  poster={"/" + poster}
                  src={"/" + id + ".mp4"}
                />
              )}
            </div>
          );
        })}
        <a
          className="clip-link"
          draggable={false}
          href={(en ? "/en" : "/zh") + clips[current][1]}
          aria-label={clips[current][0]}
          onFocus={(e) => {
            if (e.currentTarget.matches(":focus-visible")) pause(true);
          }}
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
        {clips.map(([name], i) => (
          <button
            key={name}
            aria-label={name}
            aria-pressed={i === current}
            onClick={() => set(i)}
          >
            <i />
          </button>
        ))}
        <button
          aria-label={paused ? (en ? "Play" : "播放") : en ? "Pause" : "暂停"}
          onClick={() => pause(!paused)}
        >
          {paused ? <Play size={15} /> : <Pause size={15} />}
        </button>
      </div>
    </div>
  );
}
