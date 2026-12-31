import {
  BufferGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  Scene,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from "three";

// 正交投影与左侧品牌图共用 300 × 300 坐标，遮挡球只写入深度。
export function mountGlobe(host: HTMLElement) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  const scene = new Scene(),
    camera = new OrthographicCamera(-150, 150, 150, -150, 1, 1000);
  camera.position.z = 500;
  const axis = new Group(),
    globe = new Group();
  axis.rotation.z = (22 * Math.PI) / 180;

  globe.rotation.x = 0.14;
  scene.add(axis);
  axis.add(globe);
  const ink = new LineBasicMaterial();
  const radius = 117,
    tilt = 0.158;
  const sphere = new SphereGeometry(radius - 0.15, 72, 48);
  const depth = new MeshBasicMaterial({ colorWrite: false });
  const mask = new Mesh(sphere, depth);
  mask.renderOrder = -1;
  scene.add(mask);
  // 同一坐标系的曲线合成一组，避免逐条提交绘制。
  const geometries: BufferGeometry[] = [];
  function batch(parent: Group | Scene, paths: Vector3[][]) {
    const vertices: Vector3[] = [];
    for (const path of paths) {
      for (let i = 0; i < path.length; i++)
        vertices.push(path[i], path[(i + 1) % path.length]);
    }
    const geometry = new BufferGeometry().setFromPoints(vertices);
    geometries.push(geometry);
    parent.add(new LineSegments(geometry, ink));
  }
  function circle(radius: number, tilt = 0, yaw = 0, y = 0) {
    return Array.from({ length: 144 }, (_, i) => {
      const a = (i * Math.PI) / 72,
        x = radius * Math.cos(a),
        h = radius * Math.sin(a);
      return new Vector3(
        x * Math.cos(yaw),
        h * Math.cos(tilt) + y,
        h * Math.sin(tilt) - x * Math.sin(yaw),
      );
    });
  }
  const grid = Array.from({ length: 14 }, (_, i) =>
    circle(radius, 0, (i * Math.PI) / 14),
  );
  for (let i = -7; i <= 7; i++) {
    const a = (i * Math.PI) / 16;
    grid.push(
      circle(radius * Math.cos(a), Math.PI / 2, 0, radius * Math.sin(a)),
    );
  }
  batch(globe, grid);
  batch(scene, [circle(radius)]);
  batch(
    axis,
    [150, 164, 170, 190, 209, 214, 228].map((r) =>
      circle(r, Math.PI / 2 + tilt),
    ),
  );
  const point = new SphereGeometry(3.2, 12, 10);
  const light = new MeshBasicMaterial();
  const satellite = new Mesh(point, light);
  axis.add(satellite);
  let frame = 0,
    last = 0,
    visible = false,
    lost = false,
    phase = 0;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  function draw() {
    const angle = phase * 0.55 + 1.08;
    globe.rotation.y = phase * 0.125;
    satellite.position.set(
      170 * Math.cos(angle),
      -170 * Math.sin(tilt) * Math.sin(angle),
      170 * Math.cos(tilt) * Math.sin(angle),
    );
    renderer.render(scene, camera);
  }
  function tick(now: number) {
    phase += last ? Math.min(now - last, 50) / 1000 : 0;
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    if (
      !visible ||
      lost ||
      document.hidden ||
      reduce.matches ||
      document.querySelector("dialog[open]")
    )
      return;
    frame = requestAnimationFrame(tick);
  }
  function resize() {
    const size = host.clientWidth;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    renderer.setSize(size, size, false);
    if (!lost) draw();
  }
  function theme() {
    ink.color.set(getComputedStyle(host).color);
    light.color.set(getComputedStyle(host).getPropertyValue("--ink").trim());
    if (!lost) draw();
  }
  const size = new ResizeObserver(resize);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  const change = new MutationObserver(theme);
  const modal = new MutationObserver(sync);
  const dialog = document.querySelector("dialog");
  if (dialog)
    modal.observe(dialog, { attributes: true, attributeFilter: ["open"] });
  change.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  observer.observe(host);
  size.observe(host);
  document.addEventListener("visibilitychange", sync);
  reduce.addEventListener("change", sync);
  canvas.addEventListener("webglcontextlost", () => {
    lost = true;
    canvas.hidden = true;
    sync();
  });
  canvas.addEventListener("webglcontextrestored", () => {
    lost = false;
    canvas.hidden = false;
    resize();
    sync();
  });
  theme();
  resize();
  host.append(canvas);
  return () => {
    cancelAnimationFrame(frame);
    size.disconnect();
    observer.disconnect();
    change.disconnect();
    modal.disconnect();
    document.removeEventListener("visibilitychange", sync);
    reduce.removeEventListener("change", sync);
    geometries.forEach((g) => g.dispose());
    sphere.dispose();
    point.dispose();
    ink.dispose();
    light.dispose();
    depth.dispose();
    renderer.dispose();
    canvas.remove();
  };
}
