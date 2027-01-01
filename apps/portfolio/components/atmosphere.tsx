"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { skies } from "./sky-scenes";

export function Atmosphere() {
  const path = usePathname().split("/").slice(2).join("/");
  const canvas = useRef<HTMLCanvasElement>(null);
  const previous = useRef(path);
  const clock = useRef(0);
  useEffect(() => {
    const el = canvas.current!;
    const context = el.getContext("2d");
    if (!context) return;
    const c = context;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const old = previous.current;
    previous.current = path;
    let w = 0,
      h = 0,
      last = 0,
      frame = 0;
    let fade = old === path ? 1 : 0;
    let light = false;
    let x = 0,
      y = 0,
      goalX = 0,
      goalY = 0;
    function pointer(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      goalX = (e.clientX / w - 0.5) * 24;
      goalY = (e.clientY / h - 0.5) * 18;
    }
    function paint(key: string, opacity: number) {
      if (!skies[key]) return;
      const [draw, start, end, alpha] = skies[key];
      const gradient = c.createLinearGradient(0, 0, w, h * 0.7);
      const color = (hue: number, opacity = 1) =>
        `hsl(${hue} 84% ${light ? 35 : 74}% / ${opacity})`;
      gradient.addColorStop(0, color(start));
      if (key === "ai-workflow" || key === "vibe-coding") {
        gradient.addColorStop(0.28, color(start, 0.42));
        gradient.addColorStop(0.55, color((start + end) / 2, 0.93));
      }
      gradient.addColorStop(1, color(end));
      c.save();
      c.translate(x, y);
      c.strokeStyle = c.fillStyle = gradient;
      c.globalAlpha = alpha * opacity * (light ? 0.74 : 1);
      draw(c, w, h, clock.current);
      c.restore();
    }
    function tick(now: number) {
      if (last && now - last < 31 && fade === 1) {
        frame = requestAnimationFrame(tick);
        return;
      }
      const dt = last ? Math.min(0.07, (now - last) / 1000) : 0;
      last = now;
      if (reduced.matches) {
        fade = 1;
        x = y = 0;
      } else {
        clock.current += dt;
        fade = Math.min(1, fade + dt / 0.85);
        const ease = 1 - Math.exp(-dt * 4);
        x += (goalX - x) * ease;
        y += (goalY - y) * ease;
      }
      c.clearRect(0, 0, w, h);
      const mix = fade * fade * (3 - 2 * fade);
      if (mix < 1) paint(old, 1 - mix);
      paint(path, mix);
      if (!reduced.matches && (path || mix < 1))
        frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (document.hidden) return;
      light = document.documentElement.dataset.theme === "light";
      w = el.clientWidth;
      h = el.clientHeight;
      const ratio = Math.min(
        devicePixelRatio,
        1.5,
        Math.sqrt(2800000 / Math.max(1, w * h)),
      );
      el.width = Math.round(w * ratio);
      el.height = Math.round(h * ratio);
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      tick(performance.now());
    }
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributeFilter: ["data-theme"],
    });
    window.addEventListener("resize", sync);
    window.addEventListener("pointermove", pointer, { passive: true });
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    sync();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", sync);
      window.removeEventListener("pointermove", pointer);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
    };
  }, [path]);
  return (
    <>
      <div
        aria-hidden="true"
        className="home-light"
        data-active={path === ""}
      />
      <canvas aria-hidden="true" className="site-sky" ref={canvas} />
    </>
  );
}
