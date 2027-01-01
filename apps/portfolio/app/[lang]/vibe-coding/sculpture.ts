import {
  Color,
  DirectionalLight,
  HemisphereLight,
  InstancedMesh,
  Mesh,
  MOUSE,
  TOUCH,
  Vector3,
  OrthographicCamera,
  PCFShadowMap,
  Scene,
  WebGLRenderer,
} from "three";
import { city } from "./city";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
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
  const { root: district, lit, drive } = city();
  const sun = new DirectionalLight(),
    sky = new HemisphereLight(0xffffff, 0x99817a);
  sun.position.set(-8, 14, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -15,
    right: 15,
    top: 15,
    bottom: -15,
    far: 42,
  });
  sun.shadow.normalBias = 0.025;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  scene.add(district, sun, sky);
  const sunColor = new Color(),
    skyColor = new Color();
  let tone = 0;
  let aspect = 1;
  let frame = 0,
    last = 0,
    visible = false,
    paused = true,
    time = 0,
    settle = 0;
  const controls = new OrbitControls(camera, canvas);
  controls.minZoom = 0.75;
  controls.maxZoom = 14;
  controls.maxPolarAngle = 1.33;
  controls.screenSpacePanning = false;
  controls.zoomToCursor = true;
  controls.autoRotateSpeed = 0.45;
  controls.enableDamping = true;
  controls.dampingFactor = 0.14;
  controls.listenToKeyEvents(canvas);
  const center = new Vector3();
  const visitTarget = new Vector3(-4.5, 0, 1.5),
    visitEye = new Vector3(4.5, 24, 21.5);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visiting = false;
  function visit(place: "park" | "quay") {
    const quay = place === "quay";
    visitTarget.set(quay ? 0.89 : -4.5, quay ? 0.16 : 0, 1.5);
    visitEye
      .copy(visitTarget)
      .add(new Vector3(quay ? 21 : 9, 24, quay ? 11 : 20));
    visiting = true;
    request();
  }
  function view(map = false) {
    visiting = false;
    controls.enableDamping = false;
    controls.autoRotate = false;
    controls.update();
    controls.target.copy(center);
    if (map) camera.position.set(0, 32, 0.001);
    else camera.position.set(13, 21, 23);
    camera.zoom = 1;
    camera.updateProjectionMatrix();
    controls.update();
    controls.enableDamping = true;
    request();
  }
  function zoom(scale: number) {
    visiting = false;
    camera.zoom = Math.max(0.75, Math.min(14, camera.zoom * scale));
    camera.updateProjectionMatrix();
    request();
  }
  controls.addEventListener("change", request);
  controls.addEventListener("start", () => {
    visiting = false;
    controls.autoRotate = false;
  });
  view();
  function request() {
    if (visible && !frame && !document.hidden)
      frame = requestAnimationFrame(render);
  }
  function render(now: number) {
    frame = 0;
    const dt = Math.min(0.05, (now - last) / 1000),
      ease = 1 - Math.exp(-dt * 10);
    last = now;

    if (!paused) time += dt;
    drive(time);
    canvas.toggleAttribute("data-close", camera.zoom > 1.12);
    if (visiting) {
      const k = reduced.matches ? 1 : 1 - Math.exp(-dt * 6);
      const desired = Math.min(14, camera.right / 1.42, camera.top / 1.26);
      camera.zoom += (desired - camera.zoom) * k;
      camera.updateProjectionMatrix();
      controls.target.lerp(visitTarget, k);
      camera.position.lerp(visitEye, k);
      visiting =
        k < 1 &&
        (Math.abs(desired - camera.zoom) > 0.002 ||
          camera.position.distanceTo(visitEye) > 0.01);
    }
    controls.autoRotate =
      !visiting &&
      !paused &&
      camera.zoom < 1.2 &&
      controls.target.length() < 0.1 &&
      camera.position.y < 31;
    controls.update(dt);
    const target = controls.target;
    const x = Math.max(-9.3, Math.min(9.3, target.x)),
      z = Math.max(-6.3, Math.min(6.3, target.z));
    camera.position.x += x - target.x;
    camera.position.z += z - target.z;
    camera.position.y -= target.y;
    target.set(x, 0, z);
    lit.emissiveIntensity +=
      ([0.05, 0.52, 1.5][tone] - lit.emissiveIntensity) * ease;
    sun.color.lerp(sunColor, ease);
    sky.color.lerp(skyColor, ease);
    sun.intensity += (light[tone][2] - sun.intensity) * ease;
    sky.intensity += (light[tone][3] - sky.intensity) * ease;
    renderer.render(scene, camera);
    if (visiting || !paused || now < settle) request();
  }
  const size = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.setSize(w, h, false);
    aspect = w / h;
    camera.top = Math.max(9.7, 11.8 / aspect);
    camera.bottom = -camera.top;
    camera.right = camera.top * aspect;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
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
  return {
    view,
    visit,
    zoom,
    update(index: number, pan: boolean, stop: boolean) {
      tone = index;
      sunColor.set(light[index][0]);
      skyColor.set(light[index][1]);
      controls.mouseButtons.LEFT = pan ? MOUSE.PAN : MOUSE.ROTATE;
      controls.mouseButtons.RIGHT = pan ? MOUSE.ROTATE : MOUSE.PAN;
      controls.touches.ONE = pan ? TOUCH.PAN : TOUCH.ROTATE;
      paused = stop;
      settle = performance.now() + 720;
      request();
    },
    dispose() {
      controls.dispose();
      observer.disconnect();
      size.disconnect();
      events.abort();
      cancelAnimationFrame(frame);
      district.children.forEach((obj) => {
        if (obj instanceof Mesh) {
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
