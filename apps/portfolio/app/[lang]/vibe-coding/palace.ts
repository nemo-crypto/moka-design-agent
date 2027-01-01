import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  LineSegments,
  LineBasicMaterial,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  SphereGeometry,
  Vector3,
} from "three";

// 风格化太和殿。一个开间为一单位，重复构件按几何体批量绘制。
export function palace() {
  const root = new Group();
  const stone = 0xeee6d6,
    shadow = 0xb2acaa,
    red = 0xbf2617,
    dark = 0x57150f,
    blue = 0x114758,
    jade = 0x188b80,
    gold = 0xffbf45;
  const cube = new BoxGeometry(),
    round = new CylinderGeometry(0.5, 0.5, 1, 12),
    ball = new SphereGeometry(0.5, 8, 6);
  const batches = new Map<
    BufferGeometry,
    { part: Object3D; color: number }[]
  >();
  function part(
    geo: BufferGeometry,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const part = new Object3D();
    part.position.set(x, y, z);
    part.scale.set(w, h, d);
    if (!batches.has(geo)) batches.set(geo, []);
    batches.get(geo)!.push({ part, color: c });
    return part;
  }
  const box = (
    ...args: [number, number, number, number, number, number, number]
  ) => part(cube, ...args);
  const post = (
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
  ) => part(round, c, x, y, z, w, h, w);
  function line(a: Vector3, b: Vector3, c: number, w: number) {
    const m = a.clone().lerp(b, 0.5);
    post(
      c,
      m.x,
      m.y,
      m.z,
      w,
      a.distanceTo(b) + 0.012,
    ).quaternion.setFromUnitVectors(
      new Vector3(0, 1, 0),
      b.clone().sub(a).normalize(),
    );
  }
  const sides = [-1, 1];
  // 须弥座、望柱、栏板与御路
  for (let tier = 0; tier < 3; tier++) {
    const w = 8 - 0.56 * tier,
      d = 4.95 - 0.58 * tier,
      y = 0.48 * tier;
    box(shadow, 0, y + 0.22, 0, 2 * w - 0.18, 0.42, 2 * d - 0.18);
    box(stone, 0, y + 0.41, 0, 2 * w, 0.14, 2 * d);
    box(stone, 0, y + 0.06, 0, 2 * w, 0.12, 2 * d);
    for (const s of sides) {
      for (const side of [true, false]) {
        const half = (side ? d : w) - 0.09,
          n = Math.ceil((2 * half) / 0.53),
          step = (2 * half) / n;
        for (let i = 0; i <= n; i++) {
          const u = -half + i * step,
            x = side ? s * (w - 0.09) : u,
            z = side ? u : s * (d - 0.09);
          if (!side && Math.abs(u) < 1.54) continue;
          box(stone, x, y + 0.66, z, 0.073, 0.39, 0.073);
          part(ball, stone, x, y + 0.88, z, 0.105, 0.125, 0.105);
          if (i < n && (side || Math.abs(u + step * 0.5) > 1.54)) {
            for (const h of [0.565, 0.747])
              box(
                stone,
                x + (side ? 0 : step / 2),
                y + h,
                z + (side ? step / 2 : 0),
                side ? 0.05 : step,
                h < 0.6 ? 0.16 : 0.046,
                side ? step : 0.05,
              );
          }
        }
      }
      for (let i = 0; i < 6; i++) {
        const h = (6 - i) * 0.08;
        box(stone, 0, y + h / 2, s * (d + i * 0.095), 3.14, h, 0.115);
        for (const x of [-1.54, -0.45, 0.45, 1.54])
          box(shadow, x, y + h, s * (d + i * 0.095), 0.085, 0.14, 0.115);
      }
    }
  }
  // 四面格扇、楹柱、额枋、斗栱
  box(dark, 0, 2.3, 0, 10.75, 1.72, 4.74);
  for (const side of [false, true])
    for (const s of sides) {
      const n = side ? 5 : 11;
      const beam = (
        c: number,
        u: number,
        y: number,
        v: number,
        w: number,
        h: number,
        d: number,
      ) =>
        box(
          c,
          side ? s * v : u,
          y,
          side ? u : s * v,
          side ? d : w,
          h,
          side ? w : d,
        );
      for (let i = 0; i < n; i++) {
        const u = i - n / 2 + 0.5;
        beam(red, u, 2.22, n === 5 ? 5.38 : 2.38, 0.92, 1.48, 0.045);
        const v = side ? 5.41 : 2.41;
        beam(0x391e1b, u, 2.45, v, 0.79, 0.73, 0.025);
        for (let j = -4; j <= 4; j++)
          beam(
            j % 2 ? 0xe38436 : 0x98251a,
            u + j * 0.09,
            2.45,
            v + 0.018,
            0.023,
            0.76,
            0.024,
          );
        for (let j = -3; j <= 3; j++)
          beam(0xd37c31, u, 2.45 + j * 0.1, v + 0.024, 0.8, 0.016, 0.018);
        for (const k of [-1, 1])
          beam(0x86170f, u + k * 0.2, 1.84, v, 0.34, 0.37, 0.04);
        for (let j = -1; j <= 1; j++)
          beam(gold, u + j * 0.29, 3.23, v + 0.225, 0.075, 0.075, 0.05);
      }
      for (let i = 0; i <= n; i++) {
        const u = i - n / 2,
          x = side ? s * 5.5 : u,
          z = side ? u : s * 2.5;
        if (!side || (i > 0 && i < n)) {
          post(stone, x, 1.57, z, 0.28, 0.18);
          post(red, x, 2.37, z, 0.183, 1.5);
          for (const h of [1.69, 2.99]) post(gold, x, h, z, 0.194, 0.047);
        }
      }
      for (const level of [0, 1]) {
        const half = n / 2 - level * 0.5,
          v = (side ? 5.5 : 2.5) - level * 0.5,
          y = 3.02 + level * 1.22;
        beam(blue, 0, y + 0.18, v, half * 2 + 0.26, 0.36, 0.25);
        for (const dy of [0.04, 0.32])
          beam(gold, 0, y + dy, v + 0.134, 2 * half + 0.25, 0.036, 0.026);
        for (let i = -half; i <= half; i += 0.5) {
          beam(jade, i, y + 0.21, v + 0.15, 0.32, 0.085, 0.08);
          beam(gold, i, y + 0.21, v + 0.2, 0.065, 0.07, 0.02);
          for (let j = 0; j < 3; j++)
            beam(
              [jade, blue, red][j],
              i,
              y + 0.37 + j * 0.07,
              v + 0.12 + j * 0.09,
              0.14 + 0.11 * j,
              0.08,
              0.36 + 0.08 * j,
            );
        }
      }
    }
  box(blue, 0, 4.19, 0, 10.13, 0.73, 4.14);
  for (const s of sides)
    for (let i = -5; i <= 5; i++) box(red, i, 4.24, s * 2.08, 0.13, 0.4, 0.13);
  // 四坡屋面，按离正脊的距离控制举折和檐角起翘。
  function roof(top: boolean) {
    const ridge = 3,
      run = top ? 3.04 : 3.55,
      inner = top ? 0 : 1.96,
      y = top ? 4.78 : 3.56;
    const height = (r: number, u: number) =>
      y +
      (top ? 1.49 : 0.73) *
        Math.pow(Math.max(0, run - r) / (run - inner), 1.63) +
      0.32 * Math.pow(Math.max(0, Math.abs(u) - ridge) / run, 5);
    for (const side of [false, true])
      for (const s of sides) {
        const pos: number[] = [],
          idx: number[] = [],
          colors: number[] = [];
        const cols = side ? 120 : 240,
          rows = 20;
        for (let j = 0; j <= rows; j++) {
          const r = inner + ((run - inner) * j) / rows;
          for (let i = 0; i <= cols; i++) {
            const u = ((i / cols) * 2 - 1) * (side ? r : ridge + r);
            const h = height(r, side ? ridge + Math.abs(u) : u);
            pos.push(
              side ? s * (ridge + r) : u,
              h + (i % 2 ? 0.014 : 0),
              side ? u : s * r,
            );
            const c = new Color(i % 2 ? 0xffb426 : 0xdd8813);
            colors.push(c.r, c.g, c.b);
            if (i && j) {
              const a = pos.length / 3 - 1,
                b = a - cols - 1;
              idx.push(b - 1, b, a, b - 1, a, a - 1);
            }
          }
        }
        const geo = new BufferGeometry();
        geo.setAttribute("position", new Float32BufferAttribute(pos, 3));
        geo.setAttribute("color", new Float32BufferAttribute(colors, 3));
        geo.setIndex(idx);
        geo.computeVertexNormals();
        const mesh = new Mesh(
          geo,
          new MeshStandardMaterial({
            vertexColors: true,
            roughness: 0.48,
            side: DoubleSide,
          }),
        );
        mesh.castShadow = mesh.receiveShadow = true;
        root.add(mesh);
        // 线框沿屋面等距抽样，避免三角网格在窄屏上产生摩尔纹。
        const grid = new BufferGeometry(),
          edges: number[] = [];
        grid.setAttribute("position", geo.getAttribute("position"));
        for (let j = 0; j <= rows; j++)
          for (let i = 0; i <= cols; i++) {
            const v = j * (cols + 1) + i;
            if (j % 4 === 0 && i) edges.push(v - 1, v);
            if (i % 8 === 0 && j) edges.push(v - cols - 1, v);
          }
        grid.setIndex(edges);
        const ribs = new LineSegments(
          grid,
          new LineBasicMaterial({ color: 0x9cfadf }),
        );
        ribs.visible = false;
        root.add(ribs);
        const edge = (t: number, h: number) =>
          new Vector3(
            side ? s * (ridge + run) : t * (ridge + run),
            height(run, side ? ridge + Math.abs(t) * run : t * (ridge + run)) +
              h,
            side ? t * run : s * run,
          );
        for (let i = -40; i < 40; i++)
          for (const dy of [0, -0.087])
            line(
              edge(i / 40, dy),
              edge((i + 1) / 40, dy),
              dy ? dark : gold,
              0.105,
            );
      }
    for (const s of sides)
      for (const k of sides) {
        const point = (r: number) =>
          new Vector3(s * (ridge + r), height(r, ridge + r) + 0.055, k * r);
        for (let i = 0; i < 28; i++)
          line(
            point(inner + (i * (run - inner)) / 28),
            point(inner + ((i + 1) * (run - inner)) / 28),
            gold,
            0.118,
          );
        for (let i = 0; i < 8; i++) {
          const p = point(run - 0.06 - i * 0.112);
          part(ball, gold, p.x, p.y + 0.09, p.z, 0.108, i ? 0.17 : 0.29, 0.12);
        }
      }
  }
  roof(false);
  roof(true);
  box(gold, 0, 6.36, 0, 6.12, 0.21, 0.18);
  for (const s of sides) {
    for (let j = 0; j < 5; j++)
      part(
        ball,
        gold,
        s * (2.88 + j * 0.07),
        6.42 + 0.085 * j,
        0,
        0.36 - j * 0.047,
        0.23,
        0.23,
      );
    for (const x of [-5.9, -3.4, 3.4, 5.9]) {
      post(0x38514b, x, 1.71, s * 3.14, 0.22, 0.48);
      post(0xc69442, x, 1.91, s * 3.14, 0.39, 0.07);
      part(ball, 0x475443, x, 1.99, s * 3.14, 0.34, 0.16, 0.34);
    }
  }
  for (const [g, parts] of batches) {
    const batch = new InstancedMesh(
      g,
      new MeshStandardMaterial({ roughness: 0.64 }),
      parts.length,
    );
    parts.forEach(({ part, color }, i) => {
      part.updateMatrix();
      batch.setMatrixAt(i, part.matrix);
      batch.setColorAt(i, new Color(color));
    });
    batch.castShadow = batch.receiveShadow = true;
    root.add(batch);
  }
  const label = document.createElement("canvas");
  label.width = 384;
  label.height = 144;
  const ctx = label.getContext("2d")!;
  ctx.fillStyle = "#153152";
  ctx.fillRect(0, 0, 384, 144);
  ctx.strokeStyle = ctx.fillStyle = "#ffda79";
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, 372, 132);
  ctx.font = "bold 95px serif";
  ctx.textAlign = "center";
  ctx.fillText("太和殿", 192, 108);
  const plaque = new Mesh(
    new PlaneGeometry(1.34, 0.5),
    new MeshBasicMaterial({ map: new CanvasTexture(label) }),
  );
  plaque.position.set(0, 3.1, 2.99);
  root.add(plaque);
  return root;
}
