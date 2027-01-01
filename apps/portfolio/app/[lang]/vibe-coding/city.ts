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
  const pieces = [cube, crown, pole, cube].map(
    () => [] as { obj: Object3D; color: number }[],
  );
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
  ) {
    const obj = new Object3D();
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    obj.rotation.y = angle;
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
    box(0x794233, x, 0.15, z, 0.048, 0.28, 0.048, 2);
    box(
      [0x168977, 0x5aa854, 0x93bf52, 0xf09932][Math.floor(random() * 4)],
      x,
      0.24 + h * 0.35,
      z,
      0.3,
      h,
      0.3,
      1,
    );
  }
  function building(x: number, z: number, tower: boolean) {
    const h = tower ? 1.55 + random() * 2.6 : 0.38 + random() * 0.91;
    const body = tower
      ? 0x35648a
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
      for (let j = 0; j < 9; j++)
        box(tile, x, h + 0.129 + j * 0.024, z, 0.92, 0.026, 0.92 - j * 0.104);
    } else if (x > 6 && z > 0) {
      box(0x80b964, x, h + 0.128, z, 0.86, 0.022, 0.86);
      box(0x36cde9, x - 0.13, h + 0.15, z, 0.4, 0.03, 0.63);
      for (const a of [-0.22, 0, 0.22])
        box(white, x + 0.25, h + 0.165, z + a, 0.22, 0.05, 0.105);
    } else {
      box(0x77859a, x, h + 0.125, z, 0.87, 0.02, 0.87);
      box(stone, x - 0.14, h + 0.21, z, 0.36, 0.16, 0.3);
      box(ink, x - 0.14, h + 0.3, z, 0.23, 0.024, 0.2);
    }
    if (tower) {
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
      box(ink, x, 0.175, z + s * 0.476, 0.18, 0.21, 0.028);
    }
  }
  box(ink, 0, -0.41, 0, 18.72, 0.29, 12.72);
  box(0x18a6b9, 3, -0.2, 0, 2.38, 0.13, 12.7);
  for (let i = 0; i < 180; i++)
    box(
      0x70dedd,
      2 + random() * 2,
      -0.131,
      random() * 12.6 - 6.3,
      0.045,
      0.01,
      random() * 0.36,
    );
  for (const x of [-4, 6.5])
    box(asphalt, x, -0.14, 0, x < 0 ? 10.68 : 5.68, 0.28, 12.68);
  for (let z = -6; z <= 6; z += 3) {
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
        box(0x91bf5d, x, 0.078, z, 2.22, 0.016, 2.22);
        box(stone, x, 0.093, z, 0.25, 0.018, 2.22);
        box(stone, x, 0.093, z, 2.22, 0.018, 0.25);
        box(white, x, 0.125, z, 0.84, 0.08, 0.84, 2);
        box(0x24bcda, x, 0.17, z, 0.73, 0.02, 0.73, 2);
        box(0xbaf9fc, x, 0.32, z, 0.056, 0.32, 0.056, 2);
        for (let i = 0; i < 18; i++)
          tree(x + Math.cos(i * 0.35) * 0.94, z + Math.sin(i * 0.35) * 0.94);
      } else
        for (const a of [-0.54, 0.54])
          for (const b of [-0.54, 0.54])
            building(x + a, z + b, Math.abs(z) < 2 && x < 0 && x > -6);
      for (const s of [-1, 1]) {
        tree(x + s * 1.08, z + s * 0.73);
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
    for (const z of [-4.5, 1.5]) {
      box(0xb27853, x - s * 0.56, -0.05, z, 0.75, 0.11, 0.17);
      box(white, x - s * 0.7, -0.072, z + 0.27, 0.25, 0.14, 0.52);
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
      [cube, crown, pole, cube][k],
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
  const cars = new InstancedMesh(cube, solid, 120),
    car = new Object3D();
  cars.frustumCulled = false;
  root.add(cars);
  const routes = Array.from({ length: 40 }, (_, i) => {
    const vertical = i % 2 === 0,
      dir = i % 4 < 2 ? 1 : -1;
    const road = vertical
      ? [-9, -6, -3, 0, 6, 9][(i / 2) % 6]
      : (Math.floor(i / 2) % 5) * 3 - 6;
    cars.setColorAt(i * 3, color.setHex(paint[i % 5]));
    cars.setColorAt(i * 3 + 1, color.setHex(ink));
    cars.setColorAt(i * 3 + 2, color.setHex(white));
    return { vertical, dir, road: road + dir * 0.145, start: random() };
  });
  function drive(t: number) {
    spin(t);
    routes.forEach(({ vertical, dir, road, start }, i) => {
      const p =
        (((start + t * (vertical ? 0.06 : 0.045)) % 1) - 0.5) *
        (vertical ? 12.15 : 18.15) *
        dir;
      car.rotation.y = vertical ? Math.PI / 2 : 0;
      function layer(j: number, a: number, y: number, w: number, h: number) {
        car.position.set(vertical ? road : a, y, vertical ? a : road);
        car.scale.set(w, h, 0.12);
        car.updateMatrix();
        cars.setMatrixAt(i * 3 + j, car.matrix);
      }
      layer(0, p, 0.07, 0.25, 0.086);
      layer(1, p, 0.136, 0.14, 0.054);
      layer(2, p + 0.125 * dir, 0.078, 0.013, 0.028);
    });
    cars.instanceMatrix.needsUpdate = true;
  }
  return { root, lit, drive };
}
