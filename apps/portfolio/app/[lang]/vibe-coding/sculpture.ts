import {
  Color,
  DirectionalLight,
  HemisphereLight,
  InstancedMesh,
  Mesh,
  LineSegments,
  OrthographicCamera,
  PCFShadowMap,
  Scene,
  WebGLRenderer,
} from "three";
import { palace } from "./palace";
const light = [
  [0xffecd0, 0xfffcff, 2.35, 1.85],
  [0xff9643, 0xffc2b2, 3.3, 1.24],
  [0x95c5ff, 0x9dafff, 1.55, 0.84],
];
export function mount(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
) {
  const renderer = new WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  const scene = new Scene(),
    camera = new OrthographicCamera(-10, 10, 6, -6, 0.1, 100);
  const hall = palace();
  const sun = new DirectionalLight(),
    sky = new HemisphereLight(0xffffff, 0x99817a);
  sun.position.set(-8, 14, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -11,
    right: 11,
    top: 11,
    bottom: -11,
    far: 42,
  });
  sun.shadow.normalBias = 0.025;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  scene.add(hall, sun, sky);
  const sunColor = new Color(),
    skyColor = new Color();
  let tone = 0;
  let aspect = 1;
  let frame = 0,
    last = 0,
    visible = false,
    paused = true,
    drag = false,
    x = 0,
    y = 0,
    yaw = 0.38,
    pitch = 0.225,
    spin = 0,
    settle = 0;
  function request() {
    if (visible && !frame && !document.hidden)
      frame = requestAnimationFrame(render);
  }
  function render(now: number) {
    frame = 0;
    const dt = Math.min(0.05, (now - last) / 1000),
      ease = 1 - Math.exp(-dt * 10);
    last = now;

    if (!paused && !drag) spin += dt * 0.088;
    pitch = Math.max(0.075, Math.min(0.78, pitch));
    // 俯视时为台基的对角线留出空间。
    const height = Math.max(
      6.5,
      10.5 / aspect,
      10 * Math.sin(pitch) + 3 * Math.cos(pitch),
    );
    if (height !== camera.top) {
      camera.top = height;
      camera.bottom = -height;
      camera.right = height * aspect;
      camera.left = -camera.right;
      camera.updateProjectionMatrix();
    }
    const a = yaw + spin;
    camera.position.set(
      32 * Math.sin(a) * Math.cos(pitch),
      2.72 + 32 * Math.sin(pitch),
      32 * Math.cos(a) * Math.cos(pitch),
    );
    camera.lookAt(0, 2.72, 0);
    sun.color.lerp(sunColor, ease);
    sky.color.lerp(skyColor, ease);
    sun.intensity += (light[tone][2] - sun.intensity) * ease;
    sky.intensity += (light[tone][3] - sky.intensity) * ease;
    renderer.render(scene, camera);
    if ((!paused && !drag) || now < settle) request();
  }
  const size = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.setSize(w, h, false);
    aspect = w / h;
    camera.top = 0;
    request();
  });
  size.observe(canvas);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    request();
  });
  observer.observe(canvas);
  const events = new AbortController(),
    opts = { signal: events.signal };
  document.addEventListener("visibilitychange", request, opts);
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.isPrimary) return;
      canvas.setPointerCapture(e.pointerId);
      drag = true;
      x = e.clientX;
      y = e.clientY;
    },
    opts,
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      if (!drag || !e.isPrimary) return;
      yaw += (e.clientX - x) * 0.007;
      pitch += (e.clientY - y) * 0.007;
      x = e.clientX;
      y = e.clientY;
      request();
    },
    opts,
  );
  canvas.addEventListener(
    "lostpointercapture",
    () => {
      drag = false;
      request();
    },
    opts,
  );
  canvas.addEventListener(
    "keydown",
    (e) => {
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key))
        return;
      e.preventDefault();
      yaw += e.key === "ArrowLeft" ? -0.22 : e.key === "ArrowRight" ? 0.22 : 0;
      pitch += e.key === "ArrowUp" ? -0.22 : e.key === "ArrowDown" ? 0.22 : 0;
      request();
    },
    opts,
  );
  return {
    update(index: number, lines: boolean, stop: boolean) {
      tone = index;
      sunColor.set(light[index][0]);
      skyColor.set(light[index][1]);
      hall.children.forEach((obj) => {
        if (obj instanceof LineSegments) {
          obj.visible = lines;
          return;
        }
        if (!(obj instanceof Mesh)) return;
        if (obj.material.vertexColors) {
          obj.visible = !lines;
          return;
        }
        if (obj.material.map) {
          obj.visible = !lines;
          return;
        }
        obj.material.wireframe = lines;
        obj.material.color.set(lines ? 0x161f30 : 0xffffff);
        obj.material.emissive.set(lines ? 0x347784 : 0x000000);
      });
      paused = stop;

      settle = performance.now() + 720;
      request();
    },
    dispose() {
      observer.disconnect();
      size.disconnect();
      events.abort();
      cancelAnimationFrame(frame);
      hall.children.forEach((obj) => {
        if (obj instanceof Mesh || obj instanceof LineSegments) {
          obj.geometry.dispose();
          obj.material.map?.dispose();
          obj.material.dispose();
        }
        if (obj instanceof InstancedMesh) obj.dispose();
      });
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
