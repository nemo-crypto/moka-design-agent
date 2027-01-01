"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

const scenes = ["Knot", "Galaxy", "Pearls", "Signal"];
const tau = Math.PI * 2;
const colors = [
  "#84ffef",
  "#4fbfff",
  "#9873ff",
  "#ff6dd7",
  "#ff925d",
  "#ffeb85",
];

function draw(c: CanvasRenderingContext2D, scene: number, t: number) {
  c.save();
  c.translate(300, 132);
  if (scene === 0) {
    c.translate(0, 7);
    c.scale(0.92, 0.87);
    // 扭结沿深度排序，留出前后遮挡。
    const rings = Array.from({ length: 155 }, (_, i) => {
      const a = (i * tau) / 155 + t * 0.32,
        r = 93 + 33 * Math.cos(3 * a + t);
      return {
        x: r * Math.cos(2 * a) * 1.36,
        y: r * Math.sin(2 * a) * 0.69,
        z: Math.sin(3 * a + t),
        a,
      };
    });
    c.lineWidth = 1.5;
    for (const { x, y, z, a } of rings.sort((a, b) => a.z - b.z)) {
      c.beginPath();
      c.ellipse(x, y, 35 + z * 5, 24, a * 2 + t, 0, tau);
      c.fillStyle = "#130c2c";
      c.fill();
      c.strokeStyle = `hsl(${202 + 113 * Math.sin(a * 2 + t) + t * 28} 100% ${65 + z * 10}%)`;
      c.stroke();
    }
  } else if (scene === 1) {
    c.rotate(-0.19);
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 1450; i++) {
      const r = 10 + 215 * (i / 1450) ** 1.25;
      const a = i * 2.4 + r * 0.026 + t * (0.26 + 32 / r);
      const spread = 12 * Math.sin(i * 12.87 + t);
      c.fillStyle = colors[Math.floor(r / 38) % 6];
      c.globalAlpha = 0.38 + 0.6 * Math.cos(i + t) ** 2;
      c.beginPath();
      c.arc(
        r * Math.cos(a),
        r * 0.34 * Math.sin(a) + spread,
        0.48 + 1.45 * Math.sin(i * 93) ** 8,
        0,
        tau,
      );
      c.fill();
    }
    c.globalAlpha = 1;
    const light = c.createRadialGradient(0, 0, 1, 0, 0, 75);
    light.addColorStop(0, "white");
    light.addColorStop(0.17, "#9792ff");
    light.addColorStop(1, "#833ffd00");
    c.fillStyle = light;
    c.fillRect(-75, -75, 150, 150);
  } else if (scene === 2) {
    for (let i = 0; i < 26; i++) {
      const x = (i - 12.5) * 17,
        a = i * 0.36 - t * 3;
      const y = 62 * Math.sin(a),
        r = 12 + 8 * (1 + Math.cos(a));
      const g = c.createRadialGradient(x - r * 0.36, y - r * 0.45, 0, x, y, r);
      const hue = 180 + i * 8 + t * 32;
      g.addColorStop(0, "white");
      g.addColorStop(0.32, `hsl(${hue} 95% 75%)`);
      g.addColorStop(0.86, `hsl(${hue + 30} 95% 43%)`);
      g.addColorStop(1, "#ffd1fa");
      c.beginPath();
      c.arc(x, y, r, 0, tau);
      c.fillStyle = g;
      c.fill();
    }
  } else {
    const gradient = c.createLinearGradient(-260, 0, 260, 0);
    colors.forEach((color, i) => gradient.addColorStop(i / 5, color));
    c.strokeStyle = gradient;
    c.globalAlpha = 0.69;
    for (let i = 0; i < 44; i++) {
      c.beginPath();
      for (let j = 0; j <= 150; j++) {
        const u = j / 150,
          a = u * tau;
        c.lineTo(
          (u - 0.5) * 530,
          Math.sin(u * Math.PI) *
            (68 * Math.sin(2 * a + t * 2 + i * 0.061) +
              28 * Math.sin(a * 3 - t + i * 0.045)),
        );
      }
      c.stroke();
    }
  }
  c.restore();
}

export function LibraryPlayback({ en }: { en: boolean }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const root = ref.current!.closest("section")!;
    const cards = root.querySelectorAll(".library-art");
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries)
        e.target.toggleAttribute("data-visible", e.isIntersecting);
    });
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);
  return (
    <button
      className="library-play"
      ref={ref}
      onClick={() => setPaused(!paused)}
      aria-pressed={paused}
    >
      {paused ? <Play size={16} /> : <Pause size={16} />}
      {paused
        ? en
          ? "Resume previews"
          : "继续预览"
        : en
          ? "Pause previews"
          : "暂停预览"}
    </button>
  );
}

export function MotionPreview({ en }: { en: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [scene, select] = useState(0);
  const changeScene = useRef<(index: number) => void>(() => {});
  useEffect(() => {
    const el = canvas.current!;
    const output = el.getContext("2d");
    if (!output) return;
    const host = el.closest(".library-art")!;
    const pause = host.closest("section")!.querySelector(".library-play")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const layer = document.createElement("canvas");
    layer.width = el.width;
    layer.height = el.height;
    const buffer = layer.getContext("2d");
    if (!buffer) return;
    const period = 4200;
    let current = 0,
      elapsed = 0,
      frame = 0,
      last = 0;
    let previous:
      | {
          index: number;
          time: number;
          duration: number;
          snapshot?: HTMLCanvasElement;
        }
      | undefined;
    const playing = () =>
      !document.hidden &&
      host.hasAttribute("data-visible") &&
      !reduce.matches &&
      pause.getAttribute("aria-pressed") !== "true";

    // 整幕绘完再混合，保留扭结的遮挡和星尘的叠加亮度。
    const paint = (index: number, time: number) => {
      buffer.clearRect(0, 0, 600, 264);
      draw(buffer, index, time / 1000);
      return layer;
    };
    const render = () => {
      output.clearRect(0, 0, 600, 264);
      if (!previous || elapsed >= previous.duration) {
        previous = undefined;
        draw(output, current, elapsed / 1000);
        return;
      }
      const t = elapsed / previous.duration;
      const mix = t * t * (3 - 2 * t);
      output.save();
      output.globalAlpha = 1 - mix;
      output.drawImage(
        previous.snapshot ?? paint(previous.index, previous.time + elapsed),
        0,
        0,
        600,
        264,
      );
      output.globalCompositeOperation = "lighter";
      output.globalAlpha = mix;
      output.drawImage(paint(current, elapsed), 0, 0, 600, 264);
      output.restore();
    };
    function switchTo(index: number, duration: number) {
      if (index === current) return;
      // 快速连点时直接接续屏幕上已经混合的帧。
      const snapshot =
        previous && duration
          ? (el.cloneNode(false) as HTMLCanvasElement)
          : undefined;
      snapshot?.getContext("2d")?.drawImage(el, 0, 0);
      previous = duration
        ? { index: current, time: elapsed, duration, snapshot }
        : undefined;
      current = index;
      elapsed = 0;
      select(index);
      if (!duration) render();
    }
    changeScene.current = (index) => switchTo(index, playing() ? 620 : 0);
    function tick(now: number) {
      elapsed += last ? Math.min(64, now - last) : 0;
      last = now;
      if (elapsed >= period) switchTo((current + 1) % scenes.length, 900);
      render();
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (playing()) frame = requestAnimationFrame(tick);
      else if (reduce.matches && previous) {
        previous = undefined;
        render();
      }
    }
    output.setTransform(2, 0, 0, 2, 0, 0);
    buffer.setTransform(2, 0, 0, 2, 0, 0);
    render();
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(host, { attributeFilter: ["data-visible"] });
    observer.observe(pause, { attributeFilter: ["aria-pressed"] });
    document.addEventListener("visibilitychange", sync);
    reduce.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", sync);
      reduce.removeEventListener("change", sync);
    };
  }, []);
  return (
    <>
      <canvas ref={canvas} aria-hidden="true" width={1200} height={528} />
      <div
        className="scene-controls"
        role="group"
        aria-label={en ? "Motion previews" : "动效预览"}
      >
        {scenes.map((name, i) => (
          <button
            key={name}
            aria-pressed={scene === i}
            aria-label={
              en ? name : ["霓虹绳结", "星尘旋涡", "彩珠波浪", "流光曲线"][i]
            }
            onClick={() => changeScene.current(i)}
          />
        ))}
      </div>
    </>
  );
}
