"use client";

import { ArrowRight, ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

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
    const Arrow = direction === 1 ? ArrowRight : ArrowLeft;
    return (
      <h3>
        <button
          type="button"
          aria-pressed={selected}
          aria-controls="globe"
          onClick={() => split(selected ? 50 : 50 + direction * 32, true)}
        >
          {label}
          <Arrow size={18} aria-hidden="true" />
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
      <div className="discipline">
        {heading(1, "UI Design")}
        <div>{en ? "Interfaces · Design systems" : "界面设计 · 组件规范"}</div>
        <small>Figma · {en ? "Prototyping" : "交互原型"}</small>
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
        <span aria-hidden="true">
          <ChevronLeft size={16} />
          <ChevronRight size={16} />
        </span>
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
      <div className="discipline">
        {heading(-1, "Motion & 3D")}
        <div>{en ? "UI motion · 3D scenes" : "交互动效 · 三维场景"}</div>
        <small>Three.js · GSAP · Motion</small>
      </div>
    </div>
  );
}
export function Effects({ en }: { en: boolean }) {
  const cursor = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = cursor.current!,
      hero = document.querySelector<HTMLElement>(".art");
    const media = matchMedia(
      "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    let magnet: HTMLElement | null = null;
    let frame = 0;
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      el.hidden = true;
      hero?.removeAttribute("data-side");
      hero?.style.removeProperty("--tilt");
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
      if (hero?.contains(target) && !e.buttons) {
        const b = hero.getBoundingClientRect(),
          x = (e.clientX - b.left) / b.width - 0.5;
        hero.dataset.side = x < -0.17 ? "draw" : x > 0.17 ? "color" : "";
        hero.style.setProperty("--tilt", x * 12 + "deg");
      } else if (hero?.dataset.side !== undefined) {
        hero?.removeAttribute("data-side");
        hero?.style.removeProperty("--tilt");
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
