"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import { projects } from "../app/data";

export function Reel({ en }: { en: boolean }) {
  const root = useRef<HTMLElement>(null),
    video = useRef<HTMLVideoElement>(null),
    drag = useRef<number | null>(null);
  const [index, setIndex] = useState(0),
    [visible, setVisible] = useState(false),
    [paused, setPaused] = useState(true),
    [hover, setHover] = useState(false);
  const project = projects[index],
    phone = project.slug === "wallet";
  const playing = visible && !paused && !hover;
  function step(delta: number) {
    setIndex((i) => (i + delta + projects.length) % projects.length);
  }
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPaused(media.matches);
    sync();
    let inView = false;
    const update = () =>
      setVisible(
        inView && !document.hidden && !document.querySelector("dialog[open]"),
      );
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting && entry.intersectionRatio >= 0.25;
        update();
      },
      { threshold: [0, 0.25] },
    );
    observer.observe(root.current!);
    const modal = new MutationObserver(update);
    const dialog = document.querySelector("dialog");
    if (dialog)
      modal.observe(dialog, { attributes: true, attributeFilter: ["open"] });
    document.addEventListener("visibilitychange", update);
    media.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      modal.disconnect();
      document.removeEventListener("visibilitychange", update);
      media.removeEventListener("change", sync);
    };
  }, []);
  const time = useRef(0);

  useEffect(() => {
    time.current = 0;
  }, [index]);
  useEffect(() => {
    const clip = video.current!;
    if (!playing) return;
    clip.play().catch(() => {});
    const start = performance.now();
    const stage = clip.parentElement!;
    const exit = setTimeout(
      () => stage.classList.add("outgoing"),
      Math.max(0, 5600 - time.current),
    );
    const timer = setTimeout(() => step(1), Math.max(0, 6000 - time.current));
    return () => {
      time.current += performance.now() - start;
      clearTimeout(timer);
      clearTimeout(exit);
      stage.classList.remove("outgoing");
      clip.pause();
    };
  }, [index, playing]);
  return (
    <section
      id="reel"
      ref={root}
      aria-label={en ? "Project showreel" : "动态作品秀"}
      data-scene={project.slug}
      data-play={playing}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          step(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div className="reel-head">
        <span>MOKA / SHOWREEL</span>
        <b>0{index + 1} — 03</b>
      </div>
      <div
        className="screen"
        data-cursor={en ? "Drag" : "拖动"}
        aria-hidden="true"
        onPointerMove={(e) => {
          if (e.pointerType === "mouse") setHover(true);
        }}
        onPointerLeave={() => setHover(false)}
        onPointerDown={(e) => {
          if (e.isPrimary) {
            drag.current = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
            setHover(true);
          }
        }}
        onPointerCancel={() => {
          drag.current = null;
          setHover(false);
        }}
        onPointerUp={(e) => {
          if (drag.current !== null) {
            const dx = e.clientX - drag.current;
            if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
            drag.current = null;
            setHover(false);
          }
        }}
      >
        <div className="set" key={project.slug}>
          <div className="backtype">
            {["Motion", "Wallet", "Moka UI"][index]}
          </div>
          {phone && (
            <>
              <img className="side left" alt="" src="/transfer.png" />
              <img className="side right" alt="" src="/confirmed.png" />
            </>
          )}
          <video
            ref={video}
            preload="none"
            playsInline
            muted
            poster={phone ? "/transfer.png" : "/" + project.slug + ".png"}
            src={"/" + project.slug + ".mp4"}
          />
        </div>
      </div>
      <div className="reel-foot">
        <a
          href={"/" + (en ? "en" : "zh") + "/work/" + project.slug}
          aria-live="polite"
        >
          {project.title}
          <ArrowUpRight />
        </a>
        <div>
          {[-1, 0, 1].map((d, i) => {
            const Icon =
              d === -1
                ? ArrowLeft
                : d === 1
                  ? ArrowRight
                  : paused
                    ? Play
                    : Pause;
            return (
              <button
                key={d}
                aria-label={
                  (en
                    ? ["Previous", paused ? "Play" : "Pause", "Next"]
                    : ["上一件", paused ? "播放" : "暂停", "下一件"])[i]
                }
                onClick={() => {
                  if (d) step(d);
                  else {
                    setPaused(!paused);
                    setHover(false);
                  }
                }}
              >
                <Icon size={18} />
              </button>
            );
          })}
        </div>
      </div>
      <div className="elapsed" key={index} />
    </section>
  );
}

export function Preview({ slug }: { slug: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current!,
      link = v.closest("a")!;
    const start = () => {
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        v.play().catch(() => {});
    };
    const stop = () => {
      v.pause();
      v.classList.remove("show");
    };
    const visibility = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", visibility);
    const watch = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) stop();
    });
    watch.observe(link);
    link.addEventListener("mouseenter", start);
    link.addEventListener("focus", start);
    link.addEventListener("mouseleave", stop);
    link.addEventListener("blur", stop);
    return () => {
      watch.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      link.removeEventListener("mouseenter", start);
      link.removeEventListener("focus", start);
      link.removeEventListener("mouseleave", stop);
      link.removeEventListener("blur", stop);
    };
  }, []);
  return (
    <video
      ref={ref}
      aria-hidden="true"
      preload="none"
      playsInline
      muted
      loop
      src={"/" + slug + ".mp4"}
      onPlaying={(e) => e.currentTarget.classList.add("show")}
    />
  );
}
