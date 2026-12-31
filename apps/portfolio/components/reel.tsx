"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import { projects } from "../app/data";

export function Reel({ en }: { en: boolean }) {
  const root = useRef<HTMLElement>(null),
    video = useRef<HTMLVideoElement>(null),
    drag = useRef<{
      id: number;
      x: number;
      y: number;
      width: number;
      start: number;
    } | null>(null);
  const progress = useRef<HTMLSpanElement>(null);
  const [failed, setFailed] = useState(false);
  const [index, setIndex] = useState(0),
    [visible, setVisible] = useState(false),
    [paused, setPaused] = useState(true),
    [hover, setHover] = useState(false);
  const project = projects[index],
    phone = project.slug === "wallet";
  const playing = visible && !paused && !hover && !failed;
  function select(next: number) {
    if (next === index) return;
    setFailed(false);
    setIndex(next);
  }
  function step(delta: number) {
    setFailed(false);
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
  // 缓冲、暂停和弹窗遮挡时，计时跟随媒体自然停止。
  useEffect(() => {
    if (!playing) return;
    const clip = video.current!,
      bar = progress.current!,
      stage = clip.parentElement!;
    let active = true,
      frame = 0;
    function update() {
      if (!active || !Number.isFinite(clip.duration) || !clip.duration) return;
      bar.style.transform = `scaleX(${clip.currentTime / clip.duration})`;
      stage.classList.toggle(
        "outgoing",
        clip.duration - clip.currentTime < 0.38,
      );
    }
    function paint() {
      if (!active) return;
      update();
      frame = clip.requestVideoFrameCallback(paint);
    }
    function fallback() {
      if (!active) return;
      setFailed(true);
      setPaused(true);
    }
    if (typeof clip.requestVideoFrameCallback === "function")
      frame = clip.requestVideoFrameCallback(paint);
    else clip.addEventListener("timeupdate", update);
    clip.play().catch(fallback);
    return () => {
      active = false;
      if (frame) clip.cancelVideoFrameCallback(frame);
      clip.removeEventListener("timeupdate", update);
      stage.classList.remove("outgoing");
      clip.pause();
    };
  }, [index, playing]);

  function release(e: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.id !== e.pointerId) return;
    drag.current = null;
    e.currentTarget.removeAttribute("data-dragging");
    e.currentTarget.style.removeProperty("--offset");
    setHover(false);
    if (e.type !== "pointerup") return;
    const dx = e.clientX - gesture.x,
      dy = e.clientY - gesture.y;
    const flick =
      Math.abs(dx) > 22 &&
      Math.abs(dx) / Math.max(1, e.timeStamp - gesture.start) > 0.55;
    if (
      Math.abs(dx) > Math.abs(dy) * 1.2 &&
      (Math.abs(dx) > Math.min(72, gesture.width * 0.14) || flick)
    )
      step(dx < 0 ? 1 : -1);
  }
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
        <b>
          0{index + 1} — 0{projects.length}
        </b>
      </div>
      <div
        className="screen"
        data-cursor={en ? "Drag" : "拖动"}
        aria-hidden="true"
        onPointerMove={(e) => {
          const g = drag.current;
          if (!g) {
            if (e.pointerType === "mouse" && !hover) setHover(true);
            return;
          }
          if (g.id !== e.pointerId) return;
          const dx = e.clientX - g.x;
          if (Math.abs(dx) < Math.abs(e.clientY - g.y)) return;
          const limit = g.width * 0.26;
          e.currentTarget.style.setProperty(
            "--offset",
            limit * Math.tanh(dx / limit) + "px",
          );
        }}
        onPointerLeave={() => {
          if (!drag.current) setHover(false);
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          drag.current = {
            id: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            width: e.currentTarget.clientWidth,
            start: e.timeStamp,
          };
          e.currentTarget.dataset.dragging = "true";
          e.currentTarget.setPointerCapture(e.pointerId);
          setHover(true);
        }}
        onPointerCancel={release}
        onLostPointerCapture={release}
        onPointerUp={release}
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
            onEnded={() => step(1)}
            preload="none"
            playsInline
            muted
            poster={phone ? "/transfer.png" : "/" + project.slug + ".png"}
            src={failed ? undefined : "/" + project.slug + ".mp4"}
          />
        </div>
      </div>
      <div className="reel-foot">
        <a
          href={"/" + (en ? "en" : "zh") + "/work/" + project.slug}
          aria-live={playing ? "off" : "polite"}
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
                    if (failed) setFailed(false);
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
      {failed && (
        <small className="reel-error" role="status">
          {en
            ? "Preview unavailable · Press play to retry"
            : "预览加载失败，点击播放重试"}
        </small>
      )}
      <div
        className="chapters"
        role="group"
        aria-label={en ? "Choose a project" : "选择作品"}
      >
        {projects.map((item, i) => (
          <button
            key={item.slug}
            aria-label={item.title}
            aria-current={i === index ? "true" : undefined}
            onClick={() => select(i)}
          >
            <span
              ref={i === index ? progress : undefined}
              key={i === index ? "active" : "idle"}
            />
          </button>
        ))}
      </div>
    </section>
  );
}

export function Preview({ slug }: { slug: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current!,
      link = v.closest("a")!;
    const start = (event: Event) => {
      if (
        event.type === "focus"
          ? !link.matches(":focus-visible")
          : !matchMedia("(hover: hover) and (pointer: fine)").matches
      )
        return;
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
