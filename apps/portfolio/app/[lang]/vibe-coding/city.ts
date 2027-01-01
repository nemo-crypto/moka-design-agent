import { streetLife } from "./street-life";
import {
  BoxGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  Group,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  Color,
} from "three";

// 每格 3 个单位。固定种子让两种语言和静态预览拥有相同的街区。
export function city() {
  const root = new Group(),
    cube = new BoxGeometry(),
    crown = new DodecahedronGeometry(0.55),
    pole = new CylinderGeometry(0.5, 0.5, 1, 8);
  const lit = new MeshStandardMaterial({
    emissive: 0xffbd62,
    emissiveIntensity: 0.12,
  });
  const solid = new MeshStandardMaterial({ roughness: 0.8 });
  let seed = 31;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const shapes = [
    cube,
    crown,
    pole,
    cube,
    new CylinderGeometry(0.5, 0.5, 1, 56),
  ];
  const pieces = shapes.map(() => [] as { obj: Object3D; color: number }[]);
  function box(
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    kind = 0,
    angle = 0,
    pitch = 0,
  ) {
    const obj = new Object3D();
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    obj.rotation.set(pitch, angle, 0);
    obj.updateMatrix();
    pieces[kind].push({ obj, color });
  }
  const stone = 0xded3be,
    asphalt = 0x404961,
    ink = 0x213552,
    white = 0xfff6db,
    gold = 0xffbe43;
  const paint = [0xef654b, 0xffb542, 0x54cfbb, 0x3476a2, 0xf8e1bd];
  function tree(x: number, z: number) {
    const h = 0.26 + random() * 0.23;
    const palette = [
      [0x14785e, 0x42a879, 0x84cc70],
      [0x517d39, 0x89b745, 0xc1d957],
      [0x126362, 0x24978c, 0x6fc887],
      [0xcd572b, 0xf78b30, 0xffc444],
    ][Math.floor(random() * 4)];
    box(0x74432b, x, 0.2, z, 0.045, 0.29, 0.045, 2);
    box(0x926443, x, 0.092, z, 0.073, 0.047, 0.073, 2);
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4 + x;
      const r = i === 5 ? 0 : 0.089;
      box(
        palette[i >> 1],
        x + r * Math.cos(a),
        0.19 + h * (0.27 + i * 0.085),
        z + r * Math.sin(a),
        0.215,
        h * 0.58,
        0.2,
        1,
        a,
      );
    }
  }
  function garden(x: number, z: number) {
    const fountain = x < 0;
    box(0x95c961, x, 0.078, z, 2.22, 0.016, 2.22);
    // 十字入口接环形广场，长椅朝向步道。
    for (const s of [-1, 1]) {
      for (let i = 0; i < 8; i++) {
        const d = 0.0625 + i * 0.125,
          c = i % 2 ? 0xead8b7 : 0xe6d1ae;
        box(c, x + s * d, 0.091, z, 0.121, 0.014, 0.29);
        box(c, x, 0.091, z + s * d, 0.29, 0.014, 0.121);
      }
      for (const side of [-1, 1]) {
        const bx = x + side * 0.35,
          bz = z + s * 0.64;
        for (let i = -1; i <= 1; i++)
          box(0xb85d2a, bx, 0.144, bz + i * 0.024, 0.24, 0.013, 0.021);
        for (const dx of [-0.089, 0.089]) {
          box(ink, bx + dx, 0.115, bz, 0.015, 0.062, 0.061);
          box(ink, bx + dx, 0.17, bz + s * 0.035, 0.013, 0.083, 0.012);
        }
        for (const dy of [0.18, 0.206])
          box(0xcb7031, bx, dy, bz + s * 0.04, 0.245, 0.02, 0.012);
        tree(x + side * 0.86, z + s * 0.83);
        tree(x + side * 0.91, z + s * 0.35);
        tree(x + side * 0.36, z + s * 0.94);
        const lx = x + side * 0.64,
          lz = z + s * 0.34;
        box(ink, lx, 0.212, lz, 0.014, 0.255, 0.014, 2);
        box(ink, lx, 0.113, lz, 0.044, 0.06, 0.044, 2);
        box(white, lx, 0.36, lz, 0.049, 0.076, 0.049, 3);
        box(ink, lx, 0.406, lz, 0.072, 0.017, 0.072, 2);
        box(gold, lx, 0.423, lz, 0.018, 0.022, 0.018, 2);
        for (let j = 0; j < 15; j++) {
          const a = 0.48 + j * 0.047;
          const fx = x + side * (0.78 + 0.026 * Math.sin(j * 4)) * Math.cos(a),
            fz = z + s * 0.81 * Math.sin(a);
          box(
            j % 2 ? 0x418c42 : 0x6fba47,
            fx,
            0.113,
            fz,
            0.101,
            0.073,
            0.083,
            1,
            j,
          );
          box(
            [0xff5486, white, gold][j % 3],
            fx,
            0.155,
            fz,
            0.036,
            0.032,
            0.035,
            1,
          );
        }
      }
    }
    box(0xc69e78, x, 0.093, z, 1.24, 0.014, 1.24, 4);
    box(0xf6dfbc, x, 0.1, z, 1.19, 0.01, 1.19, 4);
    box(0xd4b493, x, 0.106, z, 0.925, 0.008, 0.925, 4);
    if (!fountain) {
      box(0x244675, x, 0.126, z, 0.79, 0.045, 0.79, 4);
      box(gold, x, 0.16, z, 0.72, 0.024, 0.72, 4);
      return;
    }
    box(white, x, 0.123, z, 0.86, 0.042, 0.86, 4);
    box(0x719baf, x, 0.158, z, 0.8, 0.04, 0.8, 4);
    box(white, x, 0.18, z, 0.84, 0.022, 0.84, 4);
    box(0x20bdda, x, 0.192, z, 0.752, 0.006, 0.752, 4);
    for (const [y, r, h, c] of [
      [0.215, 0.2, 0.04, white],
      [0.275, 0.091, 0.09, 0x90b9c4],
      [0.318, 0.25, 0.022, gold],
      [0.333, 0.27, 0.012, white],
      [0.343, 0.24, 0.009, 0x27cbe2],
      [0.372, 0.04, 0.052, gold],
    ]) {
      box(c, x, y, z, r, h, r, 4);
    }
    for (let j = 0; j < 16; j++) {
      const a = (j * Math.PI) / 8;
      box(
        white,
        x + 0.358 * Math.sin(a),
        0.196,
        z + 0.358 * Math.cos(a),
        0.023,
        0.004,
        0.012,
        3,
        a,
      );
    }
    for (let i = 0; i < 32; i++) {
      const a = (i * Math.PI) / 16;
      box(
        i % 4 ? 0xe1c9a5 : gold,
        x + 0.55 * Math.sin(a),
        0.106,
        z + 0.55 * Math.cos(a),
        0.009,
        0.003,
        0.085,
        0,
        a,
      );
    }
  }
  // 河岸街区。朝河的一侧留出连续步道，摊位和座椅靠街布置。
  function promenade(side: number, lane: number, z: number) {
    const x = 3 + side * 2.25,
      wood = 0xb7683d;
    box(stone, x, 0.031, z, 0.9, 0.062, 2.36);
    box(white, x + side * 0.421, 0.068, z, 0.05, 0.016, 2.36);
    for (let j = -9; j <= 9; j++)
      box(
        j % 2 ? 0xe8be92 : 0xe1b386,
        x,
        0.065,
        z + j * 0.119,
        0.72,
        0.008,
        0.115,
      );
    for (const end of [-1, 1]) {
      const edge = z + end * 1.03;
      box(white, x, 0.102, edge, 0.53, 0.066, 0.127);
      for (let i = -3; i <= 3; i++) {
        box(
          i % 2 ? 0x479657 : 0x79b353,
          x + i * 0.069,
          0.15,
          edge,
          0.098,
          0.096,
          0.103,
          1,
        );
        box(
          i % 2 ? gold : 0xf75e71,
          x + i * 0.069,
          0.195,
          edge,
          0.034,
          0.03,
          0.04,
          1,
        );
      }
      box(ink, x + side * 0.33, 0.29, edge, 0.018, 0.45, 0.018, 2);
    }
    // 悬链灯沿街侧下垂
    const cableHeight = (i: number) => 0.439 + 0.076 * (i / 10) ** 2;
    for (let i = -10; i < 10; i++) {
      const y = cableHeight(i),
        rise = cableHeight(i + 1) - y;
      box(
        ink,
        x + side * 0.33,
        y + rise / 2,
        z + (i + 0.5) * 0.103,
        0.011,
        0.011,
        Math.hypot(0.103, rise) + 0.002,
        0,
        0,
        -Math.atan2(rise, 0.103),
      );
      if (i % 2)
        box(
          white,
          x + side * 0.33,
          y - 0.018,
          z + i * 0.103,
          0.029,
          0.033,
          0.029,
          3,
        );
    }
    for (const end of [-1, 1]) {
      const at = z + end * 0.48,
        accent = paint[(lane + 2 + (end + 1) + (side > 0 ? 1 : 0)) % 4];
      if (end === side) {
        for (const sign of [-1, 1]) {
          box(wood, x, 0.227, at + sign * 0.296, 0.021, 0.316, 0.021);
          box(wood, x, 0.357, at + sign * 0.296, 0.45, 0.019, 0.021);
        }
        for (let j = -5; j <= 5; j++) {
          const stripe = j % 2 ? accent : white;
          box(stripe, x, 0.381, at + j * 0.063, 0.48, 0.033, 0.063);
          box(
            stripe,
            x - side * 0.23,
            0.35,
            at + j * 0.063,
            0.02,
            0.039,
            0.062,
          );
        }
        box(wood, x - side * 0.122, 0.127, at, 0.133, 0.116, 0.59);
        for (let j = -1; j <= 1; j++) {
          const row = at + j * 0.192;
          box(0xffd590, x - side * 0.122, 0.19, row, 0.147, 0.021, 0.181);
          for (let k = 0; k < 12; k++)
            box(
              [0xf94029, 0x96c442, gold][j + 1],
              x - side * 0.122 + ((k % 3) - 1) * 0.04,
              0.217,
              row + (Math.floor(k / 3) - 1.5) * 0.04,
              0.04,
              0.04,
              0.04,
              1,
            );
        }
      } else {
        box(ink, x, 0.225, at, 0.016, 0.312, 0.016, 2);
        box(white, x, 0.179, at, 0.26, 0.016, 0.26, 2);
        box(white, x, 0.375, at, 0.56, 0.03, 0.56, 2);
        box(accent, x, 0.402, at, 0.566, 0.032, 0.566, 2);
        box(accent, x, 0.431, at, 0.39, 0.027, 0.39, 2);
        box(white, x, 0.456, at, 0.096, 0.024, 0.096, 2);
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2,
            dx = Math.cos(a),
            dz = Math.sin(a);
          box(
            ink,
            x + dx * 0.205,
            0.098,
            at + dz * 0.205,
            0.027,
            0.06,
            0.027,
            2,
          );
          box(
            wood,
            x + dx * 0.205,
            0.13,
            at + dz * 0.205,
            0.104,
            0.018,
            0.104,
            2,
          );
          box(
            accent,
            x + dx * 0.087,
            0.208,
            at + dz * 0.087,
            0.029,
            0.043,
            0.029,
            2,
          );
        }
      }
    }
  }
  function bridge(z: number) {
    for (const side of [-1, 1]) {
      const edge = z + side * 0.31;
      box(ink, 3, 0.046, edge, 2.42, 0.092, 0.045);
      box(white, 3, 0.112, edge, 2.42, 0.024, 0.034);
      for (let n = -10; n <= 10; n++) {
        const x = 3 + n * 0.11;
        box(stone, x, 0.095, edge, 0.021, 0.065, 0.02);
        if (z !== 0) continue;
        const top = 0.245 + 0.55 * (n / 8) ** 2;
        if (Math.abs(n) <= 8) {
          box(white, x, top / 2 + 0.06, edge, 0.012, top - 0.11, 0.012);
          if (n < 8) {
            const rise = (0.55 * (2 * n + 1)) / 64;
            box(
              gold,
              x + 0.055,
              top + rise / 2,
              edge,
              Math.hypot(0.11, rise) + 0.009,
              0.028,
              0.03,
            );
            const cable = pieces[0].at(-1)!.obj;
            cable.rotation.z = Math.atan2(rise, 0.11);
            cable.updateMatrix();
          }
        }
      }
      for (const x of [2.12, 3.88]) {
        const h = z === 0 ? 0.89 : 0.225;
        box(ink, x, h / 2 - 0.06, edge, 0.096, h + 0.16, 0.098);
        box(
          z === 0 ? 0xe65137 : stone,
          x,
          h / 2 + 0.025,
          edge,
          0.084,
          h,
          0.114,
        );
        box(white, x, h + 0.052, edge, 0.097, 0.05, 0.124, 3);
        if (z === 0) {
          box(0xe85137, x, 0.72, 0, 0.097, 0.079, 0.714);
          box(0xe85137, x, 0.56, 0, 0.097, 0.046, 0.714);
        }
      }
    }
  }
  function building(x: number, z: number, tower: boolean) {
    const landmark = tower && x > -1 && z < -1.5;
    const h = tower
      ? 1.45 + random() * 2.1 + (landmark ? 2.1 : 0)
      : 0.38 + random() * 0.91;
    const body = tower
      ? x < -3
        ? 0x426082
        : z > 0
          ? 0x187581
          : 0x305379
      : [0xe98c68, 0xffcc8d, 0xe2eeed, 0x84bdbb, 0xfef3d4][
          Math.floor(random() * 5)
        ];
    const trim = paint[Math.floor(random() * 5)];
    box(body, x, 0.07 + h / 2, z, 0.92, h, 0.92);
    box(white, x, h + 0.092, z, 0.98, 0.055, 0.98);
    if (x < -6 || (z > 3 && x < 0)) {
      const tile = x < -6 ? 0xca5033 : 0x367989;
      for (const side of [-1, 1]) {
        box(tile, x, h + 0.24, z + side * 0.248, 0.997, 0.053, 0.555);
        pieces[0].at(-1)!.obj.rotation.x = side * 0.43;
        pieces[0].at(-1)!.obj.updateMatrix();
      }
      box(0xf6c693, x, h + 0.36, z, 1.015, 0.036, 0.052);
      if (x < -6) {
        box(0x96473e, x - 0.26, h + 0.37, z + 0.105, 0.123, 0.28, 0.115);
        box(white, x - 0.26, h + 0.512, z + 0.105, 0.143, 0.034, 0.135);
      }
      for (let j = 0; j < 9; j++)
        box(tile, x, h + 0.129 + j * 0.024, z, 0.92, 0.026, 0.92 - j * 0.104);
    } else if (x > 6 && z > 0 && x < 7.5) {
      box(0x80b964, x, h + 0.128, z, 0.86, 0.022, 0.86);
      for (const s of [-1, 1]) {
        box(white, x + s * 0.421, h + 0.191, z, 0.023, 0.108, 0.86);
        box(white, x, h + 0.191, z + s * 0.421, 0.86, 0.108, 0.023);
      }
      box(0x36cde9, x - 0.13, h + 0.15, z, 0.4, 0.03, 0.63);
      for (const a of [-0.22, 0, 0.22])
        box(white, x + 0.25, h + 0.165, z + a, 0.22, 0.05, 0.105);
    } else if (tower) {
      if (x < -3) {
        box(0x368497, x, h + 0.16, z, 0.82, 0.081, 0.82);
        for (const side of [-1, 1]) {
          box(ink, x + 0.25 * side, h + 0.265, z, 0.18, 0.16, 0.65);
          for (let j = -2; j < 3; j++)
            box(
              stone,
              x + 0.25 * side,
              h + 0.35,
              z + j * 0.113,
              0.14,
              0.013,
              0.048,
            );
        }
      } else if (z > 0) {
        box(ink, x, h + 0.16, z, 0.83, 0.09, 0.83);
        box(0x72ccdb, x, h + 0.24, z, 0.72, 0.095, 0.72, 4);
        box(0x285272, x, h + 0.305, z, 0.59, 0.045, 0.59, 4);
        for (const side of [-1, 1])
          box(white, x + 0.105 * side, h + 0.335, z, 0.043, 0.015, 0.31);
        box(white, x, h + 0.335, z, 0.21, 0.015, 0.044);
      } else
        for (let j = 0; j < (landmark ? 4 : 2); j++) {
          const width = 0.76 - j * 0.156;
          box(ink, x, h + 0.21 + j * 0.16, z, width, 0.162, width);
          box(
            landmark ? gold : white,
            x,
            h + 0.285 + j * 0.16,
            z,
            width + 0.022,
            0.018,
            width + 0.022,
            3,
          );
        }
      for (let j = 1; j < h - 0.2; j += 0.94)
        box(0x87bdd1, x, j, z, 0.95, 0.026, 0.95);
    } else {
      box(0x77859a, x, h + 0.125, z, 0.87, 0.02, 0.87);
      box(stone, x - 0.14, h + 0.21, z, 0.36, 0.16, 0.3);
      box(ink, x - 0.14, h + 0.3, z, 0.23, 0.024, 0.2);
      for (let n = -2; n <= 2; n++) {
        box(stone, x - 0.14 + n * 0.044, h + 0.317, z, 0.015, 0.012, 0.19);
        box(0x184776, x + 0.234, h + 0.151, z + n * 0.126, 0.269, 0.022, 0.112);
      }
    }
    if (tower && z < 0 && x > -3) {
      box(white, x, h + 0.45, z, 0.032, 0.8, 0.032, 2);
      box(0xff4327, x, h + 0.86, z, 0.06, 0.06, 0.06, 3);
    }
    for (const s of [-1, 1]) {
      for (let i = -1; i <= 1; i++) {
        const a = i * 0.29;
        for (let y = 0.24; y < h; y += 0.235) {
          const lamp = random() < 0.27;
          const c = lamp ? 0xffdaa1 : ink;
          box(c, x + a, y, z + s * 0.464, 0.218, 0.135, 0.013, lamp ? 3 : 0);
          box(c, x + s * 0.464, y, z + a, 0.013, 0.135, 0.218, lamp ? 3 : 0);
        }
        if (tower) {
          box(
            0xace4e6,
            x + a + 0.136,
            h / 2 + 0.07,
            z + s * 0.48,
            0.023,
            h,
            0.034,
          );
          box(
            0xace4e6,
            x + s * 0.48,
            h / 2 + 0.07,
            z + a + 0.136,
            0.034,
            h,
            0.023,
          );
        }
      }
      box(trim, x, 0.329, z + s * 0.5, 0.88, 0.048, 0.17);
      for (let i = -4; i <= 4; i += 2)
        box(white, x + i * 0.098, 0.33, z + s * 0.505, 0.048, 0.051, 0.172);
      for (const i of [-1, 1]) {
        box(white, x + i * 0.1, 0.18, z + s * 0.48, 0.012, 0.211, 0.019);
        box(gold, x + i * 0.063, 0.162, z + s * 0.495, 0.009, 0.045, 0.009);
        box(white, x + i * 0.29, 0.163, z + s * 0.477, 0.24, 0.018, 0.033);
        box(white, x + i * 0.29, 0.24, z + s * 0.476, 0.008, 0.134, 0.01);
      }
      box(ink, x, 0.175, z + s * 0.476, 0.18, 0.21, 0.028);
    }
  }
  box(ink, 0, -0.41, 0, 18.72, 0.29, 12.72);
  box(0x18a6b9, 3, -0.2, 0, 2.38, 0.13, 12.7);
  const glints = Array.from({ length: 180 }, () => ({
    x: 2 + random() * 2,
    z: random() * 12.6,
    length: random() * 0.24,
  }));
  const water = new InstancedMesh(
    cube,
    new MeshStandardMaterial({ color: 0x80e5df }),
    glints.length,
  );
  water.frustumCulled = false;
  root.add(water);
  const ripple = new Object3D();
  function current(time: number) {
    glints.forEach(({ x, z, length }, i) => {
      ripple.position.set(x, -0.131, ((z + time * 0.15) % 12.6) - 6.3);
      ripple.scale.set(
        0.018,
        0.006,
        0.012 + length * (0.6 + 0.4 * Math.sin(i + time * 1.6)),
      );
      ripple.updateMatrix();
      water.setMatrixAt(i, ripple.matrix);
    });
    water.instanceMatrix.needsUpdate = true;
  }
  // 河面两边界分别是 1.81 和 4.19，岸墙与步道外沿齐平。
  box(asphalt, -3.765, -0.14, 0, 11.15, 0.28, 12.68);
  box(asphalt, 6.765, -0.14, 0, 5.15, 0.28, 12.68);
  for (let z = -6; z <= 6; z += 3) {
    bridge(z);
    box(asphalt, 0, -0.034, z, 18.7, 0.078, 0.63);
    for (let i = -46; i <= 46; i++)
      if (i % 15) box(gold, i * 0.2, 0.011, z, 0.1, 0.009, 0.016);
    for (const s of [-1, 1]) {
      box(stone, 3, 0.052, z + s * 0.314, 2.42, 0.1, 0.04);
      for (const x of [1.94, 4.06])
        box(stone, x, -0.11, z + s * 0.23, 0.12, 0.29, 0.12);
    }
  }
  for (const x of [-9, -6, -3, 0, 6, 9]) {
    for (let i = -31; i <= 31; i++)
      if (i % 15) box(white, x, 0.01, i * 0.2, 0.018, 0.009, 0.1);
    for (let z = -6; z <= 6; z += 3)
      for (const s of [-1, 1])
        for (let i = -3; i <= 3; i++) {
          if (Math.abs(z + s * 0.41) < 6.3)
            box(white, x + i * 0.073, 0.016, z + s * 0.41, 0.039, 0.01, 0.144);
          if (Math.abs(x + s * 0.41) < 9.3)
            box(white, x + s * 0.41, 0.016, z + i * 0.073, 0.144, 0.01, 0.039);
        }
  }
  for (const x of [-7.5, -4.5, -1.5, 7.5])
    for (const z of [-4.5, -1.5, 1.5, 4.5]) {
      const park = (x === -4.5 && z === 1.5) || (x === 7.5 && z === -1.5);
      box(stone, x, 0.036, z, 2.4, 0.072, 2.4);
      if (park) {
        garden(x, z);
      } else
        for (const a of [-0.54, 0.54])
          for (const b of [-0.54, 0.54])
            building(x + a, z + b, Math.abs(z) < 2 && x < 0 && x > -6);
      for (const s of [-1, 1]) {
        if (!park) {
          box(stone, x + s * 1.051, 0.109, z + s * 0.76, 0.093, 0.076, 0.32);
          for (let j = -2; j <= 2; j++)
            box(
              0x4fa659,
              x + s * 1.052,
              0.168,
              z + s * 0.76 + j * 0.06,
              0.09,
              0.1,
              0.096,
              1,
            );
        }
        box(ink, x + s * 1.1, 0.235, z - s * 1.1, 0.023, 0.34, 0.023, 2);
        box(white, x + s * 1.1, 0.42, z - s * 1.1, 0.078, 0.083, 0.078, 3);
      }
    }
  // 沿河步道、码头、游艇
  for (const s of [-1, 1]) {
    const x = 3 + s * 1.49;
    box(stone, x, 0.031, 0, 0.63, 0.062, 12.65);
    for (let z = -5.4; z < 6; z += 0.45)
      if (Math.abs(z % 3) > 0.46 && Math.abs(z % 3) < 2.54) tree(x, z);
    for (let lane = -2; lane < 2; lane++) {
      const mid = lane * 3 + 1.5;
      promenade(s, lane, mid);
      for (const offset of [-0.72, 0.72]) {
        const rail = x - s * 0.297;
        box(ink, rail, 0.154, mid + offset, 0.021, 0.016, 0.89);
        for (let j = -2; j <= 2; j++)
          box(ink, rail, 0.113, mid + offset + j * 0.212, 0.018, 0.103, 0.018);
        box(white, rail, 0.179, mid + offset, 0.045, 0.047, 0.045, 3);
      }
    }
    for (const z of [-4.5, 1.5]) {
      box(0xb27853, x - s * 0.56, -0.05, z, 0.75, 0.11, 0.17);
      box(white, x - s * 0.7, -0.072, z + 0.27, 0.25, 0.14, 0.52);
      for (let n = -5; n <= 5; n++)
        box(0xe7a268, x - s * 0.56 + n * 0.065, 0.012, z, 0.059, 0.014, 0.172);
      box(white, x - s * 0.7, 0.093, z + 0.28, 0.222, 0.037, 0.26);
      box(ink, x - s * 0.7, 0.17, z + 0.28, 0.015, 0.16, 0.015);
      box(0xff5827, x - s * 0.7, 0.235, z + 0.324, 0.016, 0.054, 0.092);
      box(ink, x - s * 0.7, 0.032, z + 0.28, 0.2, 0.09, 0.22);
    }
  }
  // 摩天轮的支架保持固定，座舱随轮缘移动并始终朝上。
  const wheel = new InstancedMesh(cube, lit, 48);
  wheel.frustumCulled = false;
  root.add(wheel);
  const spoke = new Object3D();
  for (const side of [-1, 1]) {
    box(ink, 7.5, 0.76, -1.5 + side * 0.22, 0.085, 1.28, 0.085);
    box(white, 7.5, 1.4, -1.5, 0.22, 0.22, 0.56);
  }
  function spin(t: number) {
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6 + t * 0.18;
      const x = Math.cos(a),
        y = Math.sin(a);
      function set(
        j: number,
        c: number,
        r: number,
        w: number,
        h: number,
        d: number,
        angle: number,
      ) {
        spoke.position.set(7.5 + x * r, 1.4 + y * r, -1.5);
        spoke.rotation.z = angle;
        spoke.scale.set(w, h, d);
        spoke.updateMatrix();
        wheel.setMatrixAt(i * 4 + j, spoke.matrix);
        if (t === 0) wheel.setColorAt(i * 4 + j, color.setHex(c));
      }
      set(0, white, 0.5, 1, 0.027, 0.04, a);
      set(1, gold, 0.966, 0.052, 0.544, 0.08, a);
      set(2, paint[i % 5], 1, 0.193, 0.19, 0.23, 0);
      set(3, ink, 1, 0.133, 0.082, 0.242, 0);
    }
    wheel.instanceMatrix.needsUpdate = true;
  }
  const color = new Color();
  spin(0);
  pieces.forEach((items, k) => {
    const mesh = new InstancedMesh(
      shapes[k],
      k === 3 ? lit : solid,
      items.length,
    );
    items.forEach(({ obj, color: c }, i) => {
      mesh.setMatrixAt(i, obj.matrix);
      mesh.setColorAt(i, color.setHex(c));
    });
    mesh.castShadow = k !== 3;
    mesh.receiveShadow = k !== 3;
    root.add(mesh);
  });
  const cars = new InstancedMesh(cube, solid, 360),
    car = new Object3D();
  cars.frustumCulled = false;
  root.add(cars);
  const routes = Array.from({ length: 40 }, (_, i) => {
    const vertical = i % 2 === 0,
      dir = i % 4 < 2 ? 1 : -1;
    const road = vertical
      ? [-9, -6, -3, 0, 6, 9][(i / 2) % 6]
      : (Math.floor(i / 2) % 5) * 3 - 6;
    cars.setColorAt(i * 9, color.setHex(paint[i % 5]));
    cars.setColorAt(i * 9 + 1, color.setHex(ink));
    cars.setColorAt(i * 9 + 2, color.setHex(white));
    cars.setColorAt(i * 9 + 3, color.setHex(paint[i % 5]));
    cars.setColorAt(i * 9 + 4, color.setHex(0xd81e21));
    for (let j = 5; j < 9; j++)
      cars.setColorAt(i * 9 + j, color.setHex(0x161825));
    return { vertical, dir, road: road + dir * 0.145, start: (i * 0.317) % 1 };
  });
  const animate = streetLife(root, cube, crown, solid);
  function drive(t: number) {
    current(t);
    animate(t);
    spin(t);
    routes.forEach(({ vertical, dir, road, start }, i) => {
      const p =
        (((start + t * (vertical ? 0.06 : 0.045)) % 1) - 0.5) *
        (vertical ? 12.15 : 18.15) *
        dir;
      car.rotation.y = vertical ? Math.PI / 2 : 0;
      function layer(
        j: number,
        a: number,
        y: number,
        w: number,
        h: number,
        depth = 0.12,
        offset = 0,
      ) {
        car.position.set(
          vertical ? road + offset : a,
          y,
          vertical ? a : road + offset,
        );
        car.scale.set(w, h, depth);
        car.updateMatrix();
        cars.setMatrixAt(i * 9 + j, car.matrix);
      }
      layer(0, p, 0.07, 0.25, 0.086);
      layer(1, p, 0.136, 0.14, 0.054);
      layer(2, p + 0.125 * dir, 0.078, 0.013, 0.022, 0.096);
      layer(3, p, 0.159, 0.129, 0.014, 0.123);
      layer(4, p - 0.125 * dir, 0.075, 0.011, 0.018, 0.092);
      for (let j = 0; j < 4; j++)
        layer(
          5 + j,
          p + (j < 2 ? -0.078 : 0.078),
          0.036,
          0.054,
          0.052,
          0.023,
          j % 2 ? 0.055 : -0.055,
        );
    });
    cars.instanceMatrix.needsUpdate = true;
  }
  return { root, lit, drive };
}
