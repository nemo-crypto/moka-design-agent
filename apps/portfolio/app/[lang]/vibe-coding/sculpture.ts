import {
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  Float32BufferAttribute,
  Mesh,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  ShaderMaterial,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from "three";

const palettes = [
  ["#9760ff", "#69f7ff", "#ff9eea"],
  ["#ff602b", "#ffdc88", "#fc497c"],
  ["#2171ff", "#d4ffff", "#58ffd2"],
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
    camera = new PerspectiveCamera(40, 1, 0.1, 60);
  const path = new CatmullRomCurve3(
    Array.from({ length: 180 }, (_, i) => {
      const t = (i * Math.PI) / 90;
      return new Vector3(
        Math.sin(t) + 2 * Math.sin(2 * t),
        Math.cos(t) - 2 * Math.cos(2 * t),
        -Math.sin(3 * t),
      );
    }),
    true,
  );
  const geometry = new TubeGeometry(path, 360, 0.62, 64, true);
  const colors = palettes[0].map((c) => new Color(c));
  const target = colors.map((c) => c.clone());
  const uniforms = {
    base: { value: colors[0] },
    edge: { value: colors[1] },
    glint: { value: colors[2] },
    time: { value: 0 },
    grid: { value: 0 },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: `
 varying vec3 vN,vEye;
 varying vec2 vUv;
 void main(){
  vec4 pos=modelViewMatrix*vec4(position,1.);
  vEye=-pos.xyz;
  vN=normalMatrix*normal;
  vUv=uv;
  gl_Position=projectionMatrix*pos;
 }`,
    fragmentShader: `
 uniform vec3 base,edge,glint;
 uniform float time,grid;
 varying vec3 vN,vEye;
 varying vec2 vUv;
 float strip(float d,float k){return exp(-d*d*k);}
 void main(){
  vec3 n=normalize(vN),v=normalize(vEye),r=reflect(-v,n);
  float rim=1.-max(dot(n,v),0.);
  float y=r.y+.23*sin(4.*r.x+time)+.12*r.z;
  float shift=.5+.5*sin(3.5*r.x+2.*r.z+time);
  vec3 tint=mix(base,glint,shift*.72);
  vec3 col=tint*(.021+.47*strip(y+.26,10.)+.34*strip(y-.9,15.));
  col+=mix(edge,base,shift)*(.85*strip(y-.35,32.)+.54*strip(y+.87,55.));
  col+=vec3(1.,.94,1.)*(1.25*strip(y-.53,390.)+.74*strip(y+.65,640.));
  col+=edge*(.95*strip(r.x+.84,130.)+.55*strip(r.x-.87,340.));
  col+=glint*pow(rim,2.)+.56*pow(rim,5.);
  col*=.95+.05*sin(vUv.x*628.3185);
  vec2 q=vUv*vec2(120.,20.);
  vec2 d=abs(fract(q-.5)-.5)/max(fwidth(q),vec2(.0001));
  float line=1.-smoothstep(.2,1.1,min(d.x,d.y));
  col=mix(col,col*.047+mix(edge,glint,shift)*line,grid);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`,
  });
  const knot = new Mesh(geometry, material);
  scene.add(knot);
  const stars = new BufferGeometry();
  const xyz = [];
  for (let i = 0; i < 950; i++)
    xyz.push(
      Math.random() * 24 - 12,
      Math.random() * 15 - 7.5,
      -Math.random() * 5 - 3,
    );
  stars.setAttribute("position", new Float32BufferAttribute(xyz, 3));
  const dust = new Points(
    stars,
    new PointsMaterial({
      color: 0xcfc5ff,
      size: 0.028,
      transparent: true,
      opacity: 0.6,
    }),
  );
  scene.add(dust);
  let frame = 0,
    last = 0,
    visible = false,
    paused = true,
    wire = false,
    drag = false,
    x = 0,
    y = 0,
    yaw = 0,
    pitch = -0.14,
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
    if (!paused && !drag) {
      spin += dt * 0.32;
      uniforms.time.value += dt * 0.58;
    }
    knot.rotation.set(
      pitch + 0.26 * Math.sin(spin),
      yaw + 0.48 * Math.sin(spin * 0.83),
      spin,
      "YXZ",
    );
    dust.rotation.z = spin * 0.14;
    colors.forEach((c, i) => c.lerp(target[i], ease));
    uniforms.grid.value += (Number(wire) - uniforms.grid.value) * ease;
    renderer.render(scene, camera);
    if ((!paused && !drag) || now < settle) request();
  }
  const size = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = 11.95 / Math.min(1, w / h);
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
      yaw += (e.clientX - x) * 0.012;
      pitch += (e.clientY - y) * 0.012;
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
      target.forEach((c, i) => c.set(palettes[index][i]));
      paused = stop;
      wire = lines;
      settle = performance.now() + 720;
      request();
    },
    dispose() {
      observer.disconnect();
      size.disconnect();
      events.abort();
      cancelAnimationFrame(frame);
      stars.dispose();
      dust.material.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
