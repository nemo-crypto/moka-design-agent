"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, Box, MoveHorizontal } from "lucide-react";
import type { mount } from "./sculpture";
export function Kinetic({ en }: { en: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [scene, setScene] = useState<ReturnType<typeof mount>>();
  const [tone, setTone] = useState(0),
    [wire, setWire] = useState(false),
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
    scene?.update(tone, wire, paused);
  }, [scene, tone, wire, paused]);
  const toggle = paused ? (en ? "Play" : "播放") : en ? "Pause" : "暂停";
  return (
    <div className="kinetic" data-tone={tone}>
      <canvas
        ref={ref}
        data-fallback={fallback}
        tabIndex={fallback ? -1 : 0}
        aria-label={
          en
            ? "Hall of Supreme Harmony. Drag or use arrow keys to rotate."
            : "太和殿，拖动或使用方向键旋转"
        }
      />
      <div className="kinetic-title">
        <code>02 / THREE.JS　·　BEIJING</code>
        <h2>{en ? "Taihe Hall" : "故宫 · 太和殿"}</h2>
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
              {en ? "Drag to rotate" : "拖动旋转"}
            </>
          )}
        </p>
      </div>
      {!fallback && (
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
              aria-pressed={wire}
              aria-label={en ? "Wireframe" : "线框"}
              onClick={() => setWire(!wire)}
            >
              <Box size={18} />
              <span>{en ? "Wireframe" : "线框"}</span>
            </button>
            <button aria-label={toggle} onClick={() => setPaused(!paused)}>
              {paused ? <Play size={17} /> : <Pause size={17} />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
