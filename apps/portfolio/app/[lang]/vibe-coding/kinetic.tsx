"use client";
import { useEffect, useRef, useState } from "react";
import {
  Pause,
  Play,
  Hand,
  MoveHorizontal,
  Plus,
  Minus,
  Map,
  RotateCcw,
} from "lucide-react";
import type { mount } from "./sculpture";
export function Kinetic({ en }: { en: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [scene, setScene] = useState<ReturnType<typeof mount>>();
  const [tone, setTone] = useState(0),
    [pan, setPan] = useState(false),
    [paused, setPaused] = useState(true);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    const canvas = ref.current!;
    let active = true,
      controller: ReturnType<typeof mount> | undefined;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => setPaused(media.matches);
    motion();
    media.addEventListener("change", motion);
    const lazy = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        lazy.disconnect();
        import("./sculpture")
          .then(({ mount }) => {
            if (!active) return;
            const ctx = canvas.getContext("webgl2", {
              antialias: true,
              alpha: true,
            });
            if (!ctx) {
              setFallback(true);
              return;
            }
            controller = mount(canvas, ctx);
            setScene(controller);
          })
          .catch(() => {
            if (active) setFallback(true);
          });
      },
      { rootMargin: "400px" },
    );
    lazy.observe(canvas);
    return () => {
      active = false;
      lazy.disconnect();
      media.removeEventListener("change", motion);
      controller?.dispose();
    };
  }, []);
  useEffect(() => {
    scene?.update(tone, pan, paused);
  }, [scene, tone, pan, paused]);
  const toggle = paused ? (en ? "Play" : "播放") : en ? "Pause" : "暂停";
  return (
    <div className="kinetic" data-tone={tone}>
      <canvas
        ref={ref}
        data-fallback={fallback}
        tabIndex={fallback ? -1 : 0}
        aria-label={
          en
            ? "Harbor City. Drag to rotate, arrow keys to pan."
            : "港湾城，拖动旋转，方向键平移"
        }
      />
      <div className="kinetic-title">
        <code>02 / THREE.JS　·　CITY STUDY</code>
        <h2>{en ? "Harbor City" : "港湾城"}</h2>
        <p>
          {fallback ? (
            en ? (
              "Static preview · WebGL unavailable"
            ) : (
              "静态预览 · WebGL 不可用"
            )
          ) : (
            <>
              <MoveHorizontal size={17} />
              {en
                ? (pan ? "Drag to pan" : "Drag to orbit") +
                  " · Scroll or pinch to zoom"
                : (pan ? "拖动平移" : "拖动旋转") + " · 滚轮或双指缩放"}
            </>
          )}
        </p>
      </div>
      {scene && !fallback && (
        <>
          <div className="city-nav kinetic-bar">
            <div>
              <button
                aria-label={en ? "Zoom in" : "放大"}
                onClick={() => scene?.zoom(1.5)}
              >
                <Plus size={18} />
              </button>
              <button
                aria-label={en ? "Zoom out" : "缩小"}
                onClick={() => scene?.zoom(1 / 1.5)}
              >
                <Minus size={18} />
              </button>
              <button
                onClick={() => {
                  scene?.visit("park");
                  setPan(true);
                }}
              >
                {en ? "Park" : "公园"}
              </button>
              <button
                onClick={() => {
                  scene?.visit("quay");
                  setPan(true);
                }}
              >
                {en ? "Quay" : "河岸"}
              </button>
              <button
                aria-label={en ? "Street map" : "俯视路网"}
                onClick={() => {
                  scene?.view(true);
                  setPan(true);
                }}
              >
                <Map size={18} />
                {en ? "Map" : "俯视"}
              </button>
              <button
                aria-label={en ? "Reset view" : "复位"}
                onClick={() => {
                  scene?.view();
                  setPan(false);
                }}
              >
                <RotateCcw size={17} />
              </button>
            </div>
          </div>
          <div className="kinetic-bar">
            <div>
              {(en ? ["Dawn", "Dusk", "Moon"] : ["晨光", "夕照", "月夜"]).map(
                (name, i) => (
                  <button
                    key={i}
                    aria-pressed={tone === i}
                    onClick={() => setTone(i)}
                  >
                    <i />
                    {name}
                  </button>
                ),
              )}
            </div>
            <div>
              <button
                aria-pressed={pan}
                aria-label={en ? "Pan" : "平移"}
                onClick={() => setPan(!pan)}
              >
                <Hand size={18} />
                <span>{en ? "Pan" : "平移"}</span>
              </button>
              <button aria-label={toggle} onClick={() => setPaused(!paused)}>
                {paused ? <Play size={17} /> : <Pause size={17} />}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
