"use client";
import { Sun, Moon, RotateCcw } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Language({ en }: { en: boolean }) {
  const path = usePathname();
  const locale = en ? "zh" : "en";
  return (
    <Link className="language" href={path.replace(/^\/(zh|en)\b/, "/" + locale)}
      lang={locale} aria-label={en ? "切换到中文" : "Switch to English"}>
      {en ? "中文" : "EN"}
    </Link>
  );
}

export function Theme({ en }: { en: boolean }) {
  return (
    <button
      className="theme"
      aria-label={en ? "Toggle theme" : "切换明暗主题"}
      onClick={(event) => {
        const root = document.documentElement;
        const toggle = () => {
          root.dataset.theme =
            root.dataset.theme === "light" ? "dark" : "light";
          try {
            localStorage.setItem("moka-theme", root.dataset.theme);
          } catch {}
        };
        if (
          !document.startViewTransition ||
          matchMedia("(prefers-reduced-motion:reduce)").matches
        )
          return toggle();
        const rect = event.currentTarget.getBoundingClientRect();
        root.style.setProperty(
          "--origin",
          rect.x + rect.width / 2 + "px " + (rect.y + rect.height / 2) + "px",
        );
        root.classList.add("theme-wipe");
        document
          .startViewTransition(toggle)
          .finished.finally(() => root.classList.remove("theme-wipe"));
      }}
    >
      <Sun size={18} />
      <Moon size={18} />
    </button>
  );
}
export function Planet({ en }: { en: boolean }) {
  const [angle, set] = useState(0);
  const start = useRef(0);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  return (
    <div className="planet" style={{ transform: "rotate(" + angle + "deg)" }}>
      <div
        role="slider"
        tabIndex={0}
        aria-label={en ? "Rotate planet" : "旋转星球"}
        aria-valuenow={angle}
        aria-valuemin={-180}
        aria-valuemax={180}
        onPointerDown={(e) => {
          start.current = e.clientX - angle;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const value = Math.max(
            -180,
            Math.min(180, Math.round(e.clientX - start.current)),
          );
          cancelAnimationFrame(frame.current);
          frame.current = requestAnimationFrame(() => set(value));
        }}
        onKeyDown={(e) => {
          if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key))
            e.preventDefault();
          if (e.key === "End") set(180);
          if (e.key === "ArrowLeft") set(Math.max(-180, angle - 10));
          if (e.key === "ArrowRight") set(Math.min(180, angle + 10));
          if (e.key === "Home") set(0);
        }}
      />
      {angle !== 0 && (
        <button
          className="reset"
          style={{ transform: "rotate(" + -angle + "deg)" }}
          aria-label={en ? "Reset rotation" : "重置旋转"}
          onClick={() => set(0)}
        >
          <RotateCcw size={16} />
        </button>
      )}
    </div>
  );
}
