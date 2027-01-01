"use client";

import { useEffect, useRef } from "react";

export function BackTop({ en }: { en: boolean }) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = button.current!;
    let frame = 0;
    function paint() {
      frame = 0;
      const range = document.documentElement.scrollHeight - innerHeight;
      const visible =
        range > 0 && scrollY > Math.min(innerHeight * 0.75, range * 0.6);
      el.toggleAttribute("data-visible", visible);
      el.inert = !visible;
      el.style.setProperty(
        "--read",
        String(1 - Math.min(1, Math.max(0, scrollY / Math.max(1, range)))),
      );
      if (!visible) el.removeAttribute("data-launch");
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    paint();
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  const label = en ? "Back to top" : "返回顶部";
  return (
    <button
      ref={button}
      className="back-top"
      aria-label={label}
      title={label}
      onAnimationEnd={(event) => {
        if (event.animationName === "liftoff")
          event.currentTarget.removeAttribute("data-launch");
      }}
      onClick={(e) => {
        e.currentTarget.setAttribute("data-launch", "");
        document
          .querySelector<HTMLElement>("header .logo")
          ?.focus({ preventScroll: true });
        window.scrollTo({
          top: 0,
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        });
      }}
    >
      <svg aria-hidden="true" viewBox="0 0 56 56">
        <circle
          cx="28"
          cy="28"
          r="26"
          fill="none"
          stroke="currentColor"
          opacity=".15"
        />
        <circle
          className="read-ring"
          cx="28"
          cy="28"
          r="26"
          pathLength="1"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          transform="rotate(-90 28 28)"
        />
        <g className="rocket">
          <path
            fill="#ff9d47"
            className="jet"
            d="M24 36Q23 42 28 47Q33 42 32 36Z"
          />
          <path
            fill="#8462e8"
            d="M22 24Q14 29 16 39L24 35H32L40 39Q42 29 34 24Z"
          />
          <path
            fill="#fcfaff"
            stroke="#412475"
            strokeWidth="1.4"
            d="M22 36Q17 20 28 10Q39 20 34 36Z"
          />
          <path fill="#a58afa" d="M23 18Q25 13 28 11Q31 13 33 18Z" />
          <rect x="22" y="22" width="12" height="8" rx="4" fill="#28174d" />
          <path
            stroke="#b6fff6"
            strokeWidth="1.8"
            strokeLinecap="round"
            d="M26 25.5v1M30 25.5v1"
          />
        </g>
      </svg>
    </button>
  );
}
