import {
  Color,
  TorusGeometry,
  MeshBasicMaterial,
  Group,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  type BufferGeometry,
} from "three";

// 动态物件按形状合批，颜色只写一次，行走时只更新实例矩阵。
export function streetLife(
  root: Group,
  cube: BufferGeometry,
  round: BufferGeometry,
  material: MeshStandardMaterial,
) {
  const people = new InstancedMesh(cube, material, 1500);
  const spray = new InstancedMesh(
    round,
    new MeshStandardMaterial({ color: 0x91edff, emissive: 0x42899f }),
    240,
  );
  const rings = new InstancedMesh(
    new TorusGeometry(1, 0.034, 4, 24),
    new MeshBasicMaterial({
      color: 0xc0faff,
      transparent: true,
      opacity: 0.62,
    }),
    16,
  );
  for (const mesh of [people, spray, rings]) {
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    root.add(mesh);
  }
  const part = new Object3D(),
    color = new Color();
  const shirts = [0xef463a, 0xffbc17, 0x21c39c, 0x4d74ff, 0xe072b4, 0xf0eee6];
  const skins = [0x9b5838, 0xffca96, 0xd78957, 0xffdbb9];
  let index = 0,
    initial = true;
  function walker(
    id: number,
    x: number,
    y: number,
    z: number,
    yaw: number,
    t: number,
    seated = false,
  ) {
    const cs = Math.cos(yaw),
      sn = Math.sin(yaw);
    const skin = skins[id % 4],
      shirt = shirts[id % 6],
      hair = [0x321e29, 0x643125, 0xfca737][id % 3];
    const walk = seated ? 0 : Math.sin(t * 9 + id),
      bob = 0.003 * Math.abs(walk);
    function piece(
      c: number,
      u: number,
      v: number,
      w: number,
      sx: number,
      sy: number,
      sz: number,
      angle = 0,
    ) {
      part.position.set(x + cs * u + sn * w, y + v, z + cs * w - sn * u);
      part.rotation.set(angle, yaw, 0, "YXZ");
      part.scale.set(sx, sy, sz);
      part.updateMatrix();
      people.setMatrixAt(index, part.matrix);
      if (initial) people.setColorAt(index, color.setHex(c));
      index++;
    }
    if (!seated) piece(0x8c8276, 0, 0.001, 0, 0.057, 0.002, 0.043);
    piece(shirt, 0, 0.074 + bob, 0, 0.039, 0.048, 0.028);
    piece(skin, 0, 0.115 + bob, 0, 0.035, 0.034, 0.034);
    piece(hair, 0, 0.133 + bob, -0.003, 0.04, 0.014, 0.039);
    piece(hair, 0, 0.12 + bob, -0.016, 0.038, 0.022, 0.011);
    if (id % 3 === 0) piece(shirt, 0, 0.134 + bob, 0.016, 0.044, 0.007, 0.031);
    if (id % 2) piece(0x453b5b, 0, 0.075 + bob, -0.02, 0.032, 0.038, 0.016);
    for (const side of [-1, 1]) {
      piece(0x251827, side * 0.008, 0.118 + bob, 0.017, 0.004, 0.005, 0.002);
      const step = side * walk;
      if (seated) {
        piece(0x203456, side * 0.011, 0.049, 0.011, 0.016, 0.016, 0.041);
        piece(0x203456, side * 0.011, 0.031, 0.026, 0.016, 0.032, 0.016);
        piece(0xfff8e5, side * 0.011, 0.014, 0.03, 0.017, 0.011, 0.025);
      } else {
        piece(
          0x203456,
          side * 0.011,
          0.031,
          step * 0.011,
          0.016,
          0.047,
          0.017,
          -step * 0.45,
        );
        piece(
          0xfff8e5,
          side * 0.011,
          0.007 + 0.008 * Math.max(0, side * Math.cos(t * 9 + id)),
          0.004 + step * 0.021,
          0.017,
          0.011,
          0.025,
        );
      }
      piece(
        shirt,
        side * 0.025,
        0.084 + bob,
        -step * 0.006,
        0.014,
        0.024,
        0.018,
        step * 0.54,
      );
      piece(
        skin,
        side * 0.025,
        0.064 + bob,
        -step * 0.017,
        0.012,
        0.022,
        0.014,
        step * 0.54,
      );
    }
  }
  return (t: number) => {
    index = 0;
    const starts = [0.12, 0.39, 2.3, 3.4, 4.6, 5.28];
    starts.forEach((start, i) => {
      const dir = i % 2 ? 1 : -1,
        r = dir === 1 ? 0.477 : 0.56;
      const a = start + dir * t * (dir === 1 ? 0.28 : 0.21);
      walker(
        i,
        -4.5 + r * Math.sin(a),
        0.106,
        1.5 + r * Math.cos(a),
        a + (dir * Math.PI) / 2,
        t,
      );
    });
    for (const [x, z] of [
      [-4.5, 1.5],
      [7.5, -1.5],
    ]) {
      walker(53, x - 0.39, 0.11, z - 0.63, 0, t, true);
      walker(56, x - 0.3, 0.11, z - 0.63, 0, t, true);
      walker(54, x + 0.35, 0.11, z + 0.63, Math.PI, t, true);
    }
    // 沿街区外侧绕行，避开路灯和花箱。
    for (let i = 0; i < 32; i++) {
      const x = [-7.5, -4.5, -1.5, 7.5][i % 4],
        z = [-4.5, -1.5, 1.5, 4.5][Math.floor(i / 4) % 4];
      const d = (i * 0.873 + t * 0.14) % 9.26,
        side = Math.floor(d / 2.315),
        offset = (d % 2.315) - 1.1575;
      walker(
        i + 7,
        x + [offset, 1.1575, -offset, -1.1575][side],
        0.072,
        z + [-1.1575, offset, 1.1575, -offset][side],
        ((1 - side) * Math.PI) / 2,
        t,
      );
    }
    for (let i = 0; i < 12; i++) {
      const a = (i * 2 * Math.PI) / 3 + t * 0.15;
      walker(
        i + 39,
        3 + (i % 2 ? 1 : -1) * (1.67 + 0.09 * Math.cos(a)),
        0.062,
        Math.floor(i / 3) * 3 - 4.5 + 1.01 * Math.sin(a),
        Math.atan2((i % 2 ? -1 : 1) * 0.09 * Math.sin(a), Math.cos(a)),
        t,
      );
    }
    // 每段河岸的两位顾客相对而坐。
    for (let i = 0; i < 8; i++) {
      const side = i % 2 ? 1 : -1,
        x = 3 + side * 2.25,
        z = Math.floor(i / 2) * 3 - 4.5 - side * 0.48;
      walker(60 + i, x - 0.205, 0.097, z, Math.PI / 2, t, true);
      walker(70 + i, x + 0.205, 0.097, z, -Math.PI / 2, t, true);
    }
    people.count = index;
    people.instanceMatrix.needsUpdate = true;
    initial = false;
    // 八股水弧与中央水柱，水珠沿抛物线落回水面。
    for (let i = 0; i < 240; i++) {
      const a = (Math.floor(i / 20) * Math.PI) / 4,
        u = ((i % 20) / 20 + t * 1.35) % 1;
      const jet = i >= 160,
        r = jet ? 0.036 * u : 0.106 + 0.204 * u;
      const y = jet
        ? 0.4 + 0.48 * u - 0.535 * u * u
        : 0.35 + 0.32 * u - 0.473 * u * u;
      part.position.set(-4.5 + r * Math.sin(a), y, 1.5 + r * Math.cos(a));
      part.rotation.set(0, 0, 0);
      part.scale.setScalar(0.014 + 0.006 * u);
      part.updateMatrix();
      spray.setMatrixAt(i, part.matrix);
    }
    spray.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 4,
        r = 0.008 + 0.05 * ((t * 1.2 + i * 0.31) % 1);
      part.position.set(
        -4.5 + 0.31 * Math.sin(a),
        0.198,
        1.5 + 0.31 * Math.cos(a),
      );
      part.rotation.set(Math.PI / 2, 0, 0);
      part.scale.setScalar(r);
      part.updateMatrix();
      rings.setMatrixAt(i, part.matrix);
    }
    rings.instanceMatrix.needsUpdate = true;
  };
}
