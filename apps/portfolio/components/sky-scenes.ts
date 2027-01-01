type Pen = CanvasRenderingContext2D;
type Scene = (c: Pen, w: number, h: number, t: number) => void;
const { sin, cos, PI } = Math;
const tau = PI * 2;
// 固定序列，切换主题和改变屏幕尺寸时保留相同的空间分布。
const noise = (n: number) => {
  const v = sin(n * 73.41 + 39) * 4719.12;
  return v - Math.floor(v);
};

const galaxy: Scene = (c, w, h, t) => {
  const size = Math.max(w, h * 0.87);
  c.translate(w * 0.52, h * 0.39);
  c.rotate(-0.26);
  c.beginPath();
  for (let i = 0; i < (w < 700 ? 510 : 1150); i++) {
    const r = 0.13 + noise(i) * 0.58;
    const a = i * 2.4 + t * (0.018 / r);
    const x = r * cos(a),
      z = r * sin(a);
    const y = (noise(i + 1500) - 0.5) * 0.15 + z * 0.4;
    const depth = 1.5 / (1.5 - z);
    const radius = depth * (i % 13 === 0 ? 1.65 : 0.82);
    c.moveTo(x * size * depth + radius, y * size * depth);
    c.arc(x * size * depth, y * size * depth, radius, 0, tau);
  }
  c.fill();
};

const beams: Scene = (c, w, h, t) => {
  c.translate(w * 0.78, h * 0.2);
  c.rotate(0.48);
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * w * 0.054 + sin(t * 0.35 + i * 0.4) * 28;
    const y = h * (0.42 + 0.21 * sin(i + t * 0.2));
    c.save();
    c.globalAlpha *= 0.24;
    c.beginPath();
    c.moveTo(x, -h);
    c.lineTo(x + w * 0.052, -h);
    c.lineTo(x, y);
    c.fill();
    c.restore();
    c.fillRect(x, -h, 1, h + y);
  }
};
const ripples: Scene = (c, w, h, t) => {
  c.translate(w * 0.83, h * 0.34);
  c.rotate(-0.32);
  const alpha = c.globalAlpha;
  for (let i = 0; i < 23; i++) {
    const p = ((i + t * 0.43) % 23) / 23,
      r = Math.max(w * 0.7, h) * p;
    c.globalAlpha = alpha * sin(PI * p);
    c.beginPath();
    c.ellipse(0, 0, r, r * 0.53, 0, 0, tau);
    c.stroke();
    c.beginPath();
    c.arc(r * cos(i), r * 0.53 * sin(i), 2.4, 0, tau);
    c.fill();
  }
};
const silk: Scene = (c, w, h, t) => {
  for (let i = 0; i < 30; i++) {
    const f = i / 30;
    c.beginPath();
    c.moveTo(-30, h * (0.28 + f * 0.29));
    c.bezierCurveTo(
      w * 0.4,
      h * (0.95 + 0.2 * sin(t * 0.28) - f * 0.58),
      w * 0.57,
      h * (-0.36 + f * 0.5),
      w + 30,
      h * (0.38 + 0.24 * sin(t * 0.3 + f * 2)),
    );
    c.stroke();
  }
};
const modules: Scene = (c, w, h, t) => {
  const unit = w < 700 ? 47 : 72;
  for (let x = 0; x < w + unit; x += unit)
    for (let y = 0; y < h + unit; y += unit) {
      const s = (sin((x + y) * 0.009 - t * 0.6) + 1) * unit * 0.31;
      c.fillRect(x - 3, y, 7, 1);
      c.fillRect(x, y - 3, 1, 7);
      if (s > unit * 0.4) c.strokeRect(x - s / 2, y - s / 2, s, s);
    }
};
const curves: Scene = (c, w, h, t) => {
  for (let i = 0; i < 4; i++) {
    const y = h * (0.24 + i * 0.17 + 0.065 * cos(t * 0.31 + i));
    const x = w * (0.44 + 0.07 * sin(t * 0.21 + i));
    const dx = w * 0.09,
      dy = h * (0.08 + 0.04 * sin(t * 0.31 + i));
    c.beginPath();
    c.moveTo(-18, y + h * 0.21);
    c.bezierCurveTo(w * 0.16, y - h * 0.22, x - dx, y - dy, x, y);
    c.bezierCurveTo(
      x + dx,
      y + dy,
      w * 0.8,
      y + h * 0.22,
      w + 20,
      y - h * 0.13,
    );
    c.stroke();
    if (i % 2) continue;
    c.beginPath();
    c.moveTo(x - dx, y - dy);
    c.lineTo(x + dx, y + dy);
    c.stroke();
    for (const sign of [-1, 1]) {
      c.beginPath();
      c.arc(x + sign * dx, y + sign * dy, 3, 0, tau);
      c.fill();
    }
    c.fillRect(x - 4, y - 4, 8, 8);
  }
};
const lenses: Scene = (c, w, h, t) => {
  for (let i = 0; i < 12; i++) {
    const x = w * noise(i) + 35 * sin(i + t * 0.21),
      y = h * noise(i + 28) + 42 * cos(i * 0.8 + t * 0.26);
    const radius = Math.min(w, h) * (0.042 + noise(i + 9) * 0.155);
    c.beginPath();
    c.arc(x, y, radius, 0, tau);
    c.stroke();
    c.save();
    c.globalAlpha *= 0.21;
    c.fill();
    c.restore();
    const a = t * 0.21 + i;
    c.beginPath();
    c.arc(x, y, radius - 4, a, a + 0.98);
    c.lineWidth = 2.3;
    c.stroke();
    c.lineWidth = 1;
  }
};
const network: Scene = (c, w, h, t) => {
  const nodes = Array.from({ length: w < 700 ? 42 : 85 }, (_, i) => ({
    x: w * noise(i) + 38 * cos(t * 0.24 + i),
    y: h * noise(i + 91) + 32 * sin(t * 0.32 + i * 0.51),
  }));
  const alpha = c.globalAlpha,
    range = Math.min(230, Math.max(w, h) * 0.19);
  nodes.forEach(({ x, y }, i) => {
    c.globalAlpha = alpha;
    c.beginPath();
    c.arc(x, y, i % 4 ? 1.7 : 3.3, 0, tau);
    c.fill();
    for (let j = 0; j < i; j++) {
      const dx = nodes[j].x - x,
        dy = nodes[j].y - y;
      const strength = 1 - (dx * dx + dy * dy) / (range * range);
      if (strength <= 0) continue;
      c.globalAlpha = alpha * strength * 0.7;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + dx, y + dy);
      c.stroke();
      if ((i + j) % 4 === 0) {
        const p = (t * 0.18 + noise(i)) % 1;
        c.globalAlpha = alpha * strength * 2 * sin(PI * p);
        c.fillRect(x + p * dx, y + p * dy, 3, 3);
      }
    }
  });
};
const terrain: Scene = (c, w, h, t) => {
  const scale = Math.max(w, h * 0.93);
  c.translate(w * 0.56, h * 0.14);
  c.beginPath();
  for (let i = 0; i < 35; i++) {
    const z = 1 + i * 0.074;
    for (let j = -40; j <= 40; j++) {
      const x = j * 0.028;
      const y =
        0.58 +
        0.1 * sin(6 * x + z * 3 + t * 0.42) +
        0.12 * cos(z * 4 - x * 3 + t * 0.3);
      const size = 3.2 / z;
      c.rect((scale * x) / z, (h * y) / z, size, size);
    }
  }
  c.fill();
};
// 每页单独控制图形、亮度与两端色相。
export const skies: Record<string, [Scene, number, number, number]> = {
  "": [galaxy, 258, 201, 0.47],
  work: [beams, 17, 328, 0.23],
  "work/wallet": [ripples, 194, 233, 0.32],
  "work/motion": [silk, 320, 265, 0.21],
  "work/system": [modules, 161, 210, 0.23],
  "design-tools": [curves, 167, 36, 0.29],
  libraries: [lenses, 274, 181, 0.28],
  "ai-workflow": [network, 230, 293, 0.48],
  "vibe-coding": [terrain, 213, 270, 0.43],
};
