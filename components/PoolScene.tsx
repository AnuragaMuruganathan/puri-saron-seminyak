'use client';
import { useEffect, useRef } from 'react';

/**
 * The hotel's own pool photograph, brought to life: its water surface is rebuilt as a real
 * perspective plane that ripples under the pointer, and frangipani float on that same plane.
 */
const HORIZON = 0.437; // sea horizon in the photo, 0 = top
const FOV = 50;
const CAM_H = 2.2;
const TAN = Math.tan((FOV / 2) * (Math.PI / 180));
const ZOOM = 1.06;

const FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uPhoto, uMask;
uniform float uTime, uShift, uZoom;
uniform vec4 uRip[10];
const float K = ${(CAM_H / (2 * TAN)).toFixed(4)};
const float WX = ${(2 * TAN * 1.5).toFixed(4)};

vec2 waves(vec2 p, float t) {
  vec2 g = vec2(0.0);
  vec2 d; float f;
  d = vec2(0.80, 0.60); f = 2.1; g += d * cos(dot(p, d) * f + t * 1.10);
  d = vec2(-0.55, 0.83); f = 3.4; g += d * 0.8 * cos(dot(p, d) * f + t * 1.45 + sin(p.x * 1.3));
  d = vec2(0.20, 0.98); f = 5.7; g += d * 0.6 * cos(dot(p, d) * f + t * 1.9 + sin(p.y * 1.7 + t * .3));
  d = vec2(0.97, -0.25); f = 8.3; g += d * 0.38 * cos(dot(p, d) * f + t * 2.4 + sin(p.y * 2.9));
  d = vec2(-0.75, -0.66); f = 13.0; g += d * 0.22 * cos(dot(p, d) * f + t * 3.1 + sin(p.x * 4.0));
  return g;
}

void main() {
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  uv = (uv - 0.5) / uZoom + 0.5;
  float below = uv.y - ${HORIZON};
  uv.x += uShift * max(below, 0.10) / (K * WX);
  vec3 col = texture2D(uPhoto, vec2(uv.x, 1.0 - uv.y)).rgb;
  float m = texture2D(uMask, vec2(uv.x, 1.0 - uv.y)).r;
  if (m > 0.02 && below > 0.015) {
    float z = K / below;
    vec2 p = vec2((uv.x - 0.5) * WX * z, z);
    float far = smoothstep(0.03, 0.30, below);
    vec2 g = waves(p, uTime) * 0.30;
    for (int i = 0; i < 10; i++) {
      float age = uTime - uRip[i].z;
      if (age > 0.0 && age < 3.6) {
        vec2 d = p - uRip[i].xy;
        float r = length(d) + 1e-4;
        float ring = r - age * 0.95;
        g += d / r * cos(ring * 17.0) * exp(-ring * ring * 9.0) * exp(-age * 1.25) * 2.6 * uRip[i].w;
      }
    }
    vec2 off = vec2(g.x * 0.0085, g.y * 0.0125) * far;
    vec2 q = uv + off;
    q.y = min(q.y, 0.992);
    float mq = texture2D(uMask, vec2(q.x, 1.0 - q.y)).r;
    vec3 wet = texture2D(uPhoto, vec2(q.x, 1.0 - q.y)).rgb;
    // slopes facing the sky pick up its light, slopes facing us show the deep water
    float slope = g.y + g.x * 0.35;
    wet += vec3(0.36, 0.50, 0.62) * smoothstep(0.42, 1.5, slope) * 0.34 * far;
    wet *= 1.0 - smoothstep(0.3, 1.5, -slope) * 0.16 * far;
    col = mix(col, wet, m * mq);
  }
  gl_FragColor = vec4(col, 1.0);
}`;

export default function PoolScene() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current!;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let dead = false, dispose = () => {};

    const start = async () => {
      const THREE = await import('three');
      if (dead) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch { return; }
      const small = innerWidth < 760;
      const loader = new THREE.TextureLoader();
      const [photo, mask] = await Promise.all([loader.loadAsync(small ? '/img/hero-s.webp' : '/img/hero.webp'), loader.loadAsync('/img/hero-mask.webp')]);
      if (dead) { renderer.dispose(); return; }
      photo.generateMipmaps = false; photo.minFilter = THREE.LinearFilter;
      mask.generateMipmaps = false; mask.minFilter = THREE.LinearFilter;

      renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
      renderer.autoClear = false;
      el.appendChild(renderer.domElement);

      // Photo pass. Colours are passed straight through, so it matches the <img> beneath exactly.
      const rips = Array.from({ length: 10 }, () => new THREE.Vector4(0, 0, -99, 0));
      const uniforms = { uPhoto: { value: photo }, uMask: { value: mask }, uTime: { value: 0 }, uShift: { value: 0 }, uZoom: { value: ZOOM }, uRip: { value: rips } };
      const back = new THREE.Scene();
      const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
        uniforms, depthTest: false, depthWrite: false, fragmentShader: FRAG,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      }));
      quad.frustumCulled = false; back.add(quad);

      // Flower pass: a camera matched to the photograph's horizon.
      const scene = new THREE.Scene();
      const cam = new THREE.PerspectiveCamera(FOV, 1.5, 0.1, 60);
      const pitch = Math.atan((0.5 - HORIZON) * 2 * TAN);
      cam.position.set(0, CAM_H, 0);
      cam.rotation.x = -pitch;
      scene.add(new THREE.HemisphereLight('#dcecff', '#2c5c9c', 1.9));
      const sun = new THREE.DirectionalLight('#fff0d4', 2.5); sun.position.set(-4, 5, 2); scene.add(sun);

      // Frangipani: five obovate petals, each overlapping the next like a pinwheel.
      const NU = 16, NV = 10, pos: number[] = [], col: number[] = [], idx: number[] = [];
      const yellow = new THREE.Color('#f0a800'), white = new THREE.Color('#fffdf6'), tmp = new THREE.Color();
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2, base = pos.length / 3;
        for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) {
          const u = i / NU, v = (j / NV) * 2 - 1;
          const w = 0.40 * Math.pow(Math.sin(Math.PI * Math.pow(u * 0.965 + 0.02, 1.35)), 0.72) + 0.03 * Math.min(1, u * 8);
          const r = u - v * v * 0.05 * u, s = v * w + 0.10 * u * u;
          const h = 0.16 * Math.sin(u * 1.9) + v * 0.085 * Math.sin(Math.PI * u) + v * v * 0.07 * u - 0.10 * u * u * u;
          pos.push(Math.cos(a) * r - Math.sin(a) * s, h, Math.sin(a) * r + Math.cos(a) * s);
          const t = THREE.MathUtils.smoothstep(u + Math.abs(v) * 0.07, 0.12, 0.56);
          tmp.copy(yellow).lerp(white, t); col.push(tmp.r, tmp.g, tmp.b);
          if (i < NU && j < NV) { const n = base + i * (NV + 1) + j; idx.push(n, n + 1, n + NV + 1, n + 1, n + NV + 2, n + NV + 1); }
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      geo.setIndex(idx); geo.computeVertexNormals();

      // x, z, radius on the water plane. Kept clear of the terrace on the left.
      const spots: [number, number, number][] = [[-1.55, 4.75, .17], [-.75, 5.5, .16], [.55, 4.7, .19], [1.35, 5.35, .17], [2.25, 5.1, .18], [1.0, 6.7, .16], [2.7, 6.9, .17], [.1, 6.9, .15], [3.4, 8.3, .16], [1.9, 8.8, .16], [-1.5, 6.4, .14], [.75, 5.15, .13], [2.5, 5.75, .13]];
      const N = small ? 9 : spots.length;
      const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide });
      const mirror = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.26, color: '#7fa9d8', depthWrite: false });
      const shade = new THREE.MeshBasicMaterial({ color: '#04204a', transparent: true, opacity: 0.34, depthWrite: false, alphaMap: (() => {
        const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!;
        const g = x.createRadialGradient(32, 32, 4, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.55, '#999'); g.addColorStop(1, '#000');
        x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
      })() });
      const disc = new THREE.PlaneGeometry(2.7, 2.7).rotateX(-Math.PI / 2);
      const shadows = new THREE.InstancedMesh(disc, shade, N), refl = new THREE.InstancedMesh(geo, mirror, N), flowers = new THREE.InstancedMesh(geo, mat, N);
      shadows.renderOrder = 0; refl.renderOrder = 1; flowers.renderOrder = 2;
      [shadows, refl, flowers].forEach((m) => { m.frustumCulled = false; scene.add(m); });
      const bodies = spots.slice(0, N).map(([x, z, r], i) => ({ hx: x, hz: z, x, z, vx: 0, vz: 0, r, spin: i * 1.7, ph: i * 2.4 }));
      const o = new THREE.Object3D();

      const resize = () => { const r = el.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); };
      const ro = new ResizeObserver(resize); ro.observe(el); resize();

      let time = 0, shift = 0, aim = 0, next = 0, lastDrop = 0, exit = 0;
      const toWater = (cx: number, cy: number) => {
        const r = el.getBoundingClientRect();
        const ux = ((cx - r.left) / r.width - 0.5) / uniforms.uZoom.value, uy = ((cy - r.top) / r.height - 0.5) / uniforms.uZoom.value + 0.5 - HORIZON;
        if (uy < 0.04) return null;
        const z = CAM_H / (2 * TAN) / uy; return { x: ux * 2 * TAN * 1.5 * z + shift, z };
      };
      const drop = (x: number, z: number, power: number) => {
        rips[next].set(x, z, time, power); next = (next + 1) % rips.length;
        for (const b of bodies) { const dx = b.x - x, dz = b.z - z, d = Math.hypot(dx, dz) + 0.1; if (d < 1.5) { const f = (0.34 * power * (1.5 - d)) / d; b.vx += dx * f; b.vz += dz * f; } }
      };
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect(); aim = ((e.clientX - r.left) / r.width - 0.5) * 0.34;
        if (time - lastDrop < 0.16) return;
        const p = toWater(e.clientX, e.clientY); if (p) { lastDrop = time; drop(p.x, p.z, 0.42); }
      };
      const down = (e: PointerEvent) => { const p = toWater(e.clientX, e.clientY); if (p) drop(p.x, p.z, 1.1); };
      const parent = el.parentElement!;
      if (!calm) { parent.addEventListener('pointermove', move, { passive: true }); parent.addEventListener('pointerdown', down, { passive: true }); }

      const draw = (dt: number) => {
        time += dt; uniforms.uTime.value = time;
        shift += (aim - shift) * Math.min(1, dt * 2.4); uniforms.uShift.value = shift;
        const target = Math.min(1, Math.max(0, scrollY / innerHeight)); exit += (target - exit) * Math.min(1, dt * 7);
        uniforms.uZoom.value = ZOOM + exit * 0.16;
        cam.position.x = shift; cam.zoom = uniforms.uZoom.value; cam.updateProjectionMatrix();
        bodies.forEach((b, i) => {
          const tx = b.hx * (1 + exit * 0.5) + Math.sin(time * 0.17 + b.ph) * 0.16, tz = b.hz + Math.cos(time * 0.13 + b.ph) * 0.14;
          b.vx += (tx - b.x) * 0.35 * dt; b.vz += (tz - b.z) * 0.35 * dt;
          const drag = Math.exp(-dt * 1.1); b.vx *= drag; b.vz *= drag; b.x += b.vx * dt; b.z += b.vz * dt;
          b.spin += (0.05 * (i % 2 ? 1 : -1) + b.vx * 0.5) * dt;
          const y = Math.sin(time * 1.3 + b.ph) * 0.012, rx = Math.sin(time * 1.1 + b.x * 2) * 0.07 + b.vz * 0.25, rz = Math.cos(time * 1.25 + b.z * 2) * 0.07 - b.vx * 0.25;
          o.position.set(b.x, y + 0.02, -b.z); o.rotation.set(rx + 0.12, b.spin, rz); o.scale.setScalar(b.r); o.updateMatrix(); flowers.setMatrixAt(i, o.matrix);
          o.position.y = -y - 0.02; o.rotation.set(-rx - 0.12, b.spin, -rz); o.scale.set(b.r, -b.r, b.r); o.updateMatrix(); refl.setMatrixAt(i, o.matrix);
          o.position.set(b.x + b.r * 0.22, 0, -b.z + b.r * 0.1); o.rotation.set(0, 0, 0); o.scale.setScalar(b.r); o.updateMatrix(); shadows.setMatrixAt(i, o.matrix);
        });
        flowers.instanceMatrix.needsUpdate = refl.instanceMatrix.needsUpdate = shadows.instanceMatrix.needsUpdate = true;
        renderer.clear(); renderer.render(back, cam); renderer.render(scene, cam);
      };

      let raf = 0, last = 0, seen = true;
      const loop = (t: number) => { raf = requestAnimationFrame(loop); const dt = Math.min(0.05, (t - last) / 1000); last = t; draw(dt); };
      const run = () => { cancelAnimationFrame(raf); raf = 0; if (!calm && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
      const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }); io.observe(el);
      document.addEventListener('visibilitychange', run);
      draw(0.016); el.dataset.ready = 'true'; run();
      if (!calm) setTimeout(() => drop(0.9, 5.6, 1), 900);

      dispose = () => {
        cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', run);
        parent.removeEventListener('pointermove', move); parent.removeEventListener('pointerdown', down);
        [geo, disc, quad.geometry].forEach((g) => g.dispose()); [mat, mirror, shade, quad.material].forEach((m) => m.dispose());
        shade.alphaMap?.dispose(); photo.dispose(); mask.dispose(); renderer.dispose(); renderer.domElement.remove();
      };
    };
    // Let text and the still photo paint first.
    let idle = 0;
    const queue = () => { idle = 'requestIdleCallback' in window ? requestIdleCallback(() => void start(), { timeout: 1200 }) : setTimeout(() => void start(), 300) as unknown as number; };
    // The intro needs the main thread to itself; the scene fades in once it has landed.
    if (document.documentElement.dataset.intro) addEventListener('intro:done', queue, { once: true }); else queue();
    return () => { dead = true; removeEventListener('intro:done', queue); if ('cancelIdleCallback' in window) cancelIdleCallback(idle); else clearTimeout(idle); dispose(); };
  }, []);

  return <div ref={host} className="pool-canvas" aria-hidden="true" />;
}
