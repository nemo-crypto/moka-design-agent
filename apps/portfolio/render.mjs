// 正交投影，按深度分别绘制行星、星环和投影。只在更新封面时离线运行。
import sharp from "sharp";
const w = 1720,
  h = 1120,
  pixels = Buffer.alloc(w * h * 4);
const { sin, cos, sqrt, abs, exp, hypot, pow } = Math;
const clamp = (x) => Math.max(0, Math.min(1, x));
let seed = 12;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const colors = [
  [17, 7, 40],
  [58, 24, 125],
  [117, 66, 218],
  [178, 141, 252],
  [226, 207, 255],
  [255, 250, 255],
];
function violet(t) {
  const f = clamp(t) * 4.999,
    i = Math.floor(f);
  return colors[i].map((x, k) => x + (colors[i + 1][k] - x) * (f - i));
}
for (let j = 0; j < h; j++)
  for (let i = 0; i < w; i++) {
    const x = (i - w / 2) / 422,
      y = (j - h / 2) / 422,
      u = 0.914 * x - 0.405 * y,
      v = 0.405 * x + 0.914 * y;
    const d = hypot(u, v),
      z = sqrt(Math.max(0, 1 - d * d)),
      r = hypot(u, v / 0.212);
    let rgb = [130, 70, 255],
      a = 0.43 * exp(-6 * abs(d - 1));
    const grain = random() - 0.5;
    if (d < 1) {
      const t =
        v -
        0.215 * z +
        0.014 * sin(10 * u + v * 15) +
        0.009 * sin(19 * v - 3 * u) +
        0.004 * sin(37 * v + 8 * u) +
        0.002 * sin(100 * v + 20 * u);
      const bands =
        0.048 * sin(26 * t + sin(40 * t)) +
        0.02 * sin(158 * t) +
        0.013 * cos(349 * t) +
        0.01 * cos(690 * t);
      const l = clamp(-0.52 * x - 0.72 * y + 0.26 * z),
        rim = pow(1 - z, 3);
      const shade = v > 0 && r > 1.25 && r < 1.88 ? 0.14 : 0;
      rgb = violet(
        0.079 +
          0.77 * pow(l, 0.72) +
          0.4 * rim +
          bands * (0.35 + l) +
          grain * 0.06 -
          shade,
      );
      a = 1;
    }
    if ((v > 0 || d >= 1) && r > 1.16 && r < 2.02) {
      const light =
        0.68 +
        0.11 * sin(65 * r) +
        0.09 * sin(387 * r) +
        grain * 0.19 +
        0.11 * sin(127 * r) +
        0.09 * cos(781 * r);
      const dust =
        (r < 1.24
          ? 0.17
          : r < 1.64
            ? 0.94
            : r < 1.68
              ? 0.08
              : r < 1.86
                ? 0.66
                : r < 1.87
                  ? 0.96
                  : 0.1) *
        (1 - 0.56 * clamp((u - 0.65) * 2));
      const k = clamp(dust + 0.16 * grain),
        ring = violet(light + 0.13);
      const alpha = a + (1 - a) * k;
      rgb = rgb.map((c, n) => (c * a * (1 - k) + ring[n] * k) / alpha);
      a = alpha;
    }
    const off = (j * w + i) * 4;
    for (let c = 0; c < 3; c++) pixels[off + c] = rgb[c];
    pixels[off + 3] =
      255 * a * clamp(Math.min(i, w - 1 - i, j, h - 1 - j) / 105);
  }
await sharp(pixels, { raw: { width: w, height: h, channels: 4 } })
  .webp({ quality: 93 })
  .toFile("public/planet.webp");
