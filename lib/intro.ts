import gsap from 'gsap';
import { FLOWER, type Pt } from './flower';

const root = () => document.documentElement;
/** Where the headline should start rising, in seconds from the start of the intro. */
export const REVEAL_AT = 1.95;

/** Outline of the hero frame's stepped gate in px, centred on 0,0. Mirrors `.gate` in globals.css. */
function gate(w: number, h: number): Pt[] {
  const s = Math.min(18, Math.max(9, innerWidth * 0.013));
  const left: Pt[] = [[0, 3], [1, 3], [1, 2], [2, 2], [2, 1], [4, 1], [4, 0]].map(([x, y]) => [x * s, y * s]);
  const v: Pt[] = [...left, ...left.map(([x, y]): Pt => [w - x, y]).reverse(), [w, h], [0, h]];
  return v.flatMap(([x, y], i) => {
    const [x2, y2] = v[(i + 1) % v.length], n = Math.max(1, Math.round(Math.hypot(x2 - x, y2 - y) / 14));
    return Array.from({ length: n }, (_, k): Pt => [x + ((x2 - x) * k) / n - w / 2, y + ((y2 - y) * k) / n - h / 2]);
  });
}

/** Flower radius at any angle, so every gate point has a partner on the flower. */
function flowerAt(d: number) {
  const pts = FLOWER.map(([x, y]) => { const a = (x - 0.5) * d, b = (y - 0.5) * d * (500 / 488); return [Math.atan2(b, a), Math.hypot(a, b)]; }).sort((p, q) => p[0] - q[0]);
  return (t: number) => {
    let i = pts.findIndex((p) => p[0] >= t); if (i < 0) i = 0;
    const b = pts[i], a = pts[(i - 1 + pts.length) % pts.length];
    const span = (b[0] - a[0] + Math.PI * 2) % (Math.PI * 2) || 1, k = ((t - a[0] + Math.PI * 2) % (Math.PI * 2)) / span;
    return a[1] + (b[1] - a[1]) * k;
  };
}

/**
 * Opening sequence: the logo's flower is drawn, fills with the pool, then unfolds into the hero
 * frame while the original wordmark settles into the header. Any input fast-forwards it.
 * Returns null when there is no intro to play (deep link, restored scroll, reduced motion).
 */
export function playIntro(): (() => void) | null {
  const intro = document.querySelector<HTMLElement>('.intro'), pool = document.querySelector<HTMLElement>('.pool');
  if (!root().dataset.intro || !intro || !pool) return null;
  root().dataset.intro = 'run';

  const $ = (s: string) => intro.querySelector<HTMLElement>(s)!;
  const line = intro.querySelector<SVGPathElement>('path')!, word = $('.intro-word'), bg = $('.intro-bg');
  const from = $('svg').getBoundingClientRect(), to = pool.getBoundingClientRect(), w0 = word.getBoundingClientRect();
  const logo = document.querySelector('.brand img')!.getBoundingClientRect(), ls = logo.width / 200;

  const d = Math.min(to.width, to.height) * 0.92, scale = from.width / d;
  const G = gate(to.width, to.height), R = flowerAt(d);
  const F = G.map(([x, y]): Pt => { const a = Math.atan2(y, x), r = R(a); return [Math.cos(a) * r, Math.sin(a) * r]; });
  const s = { fill: 0, open: 0 };
  const shape = () => {
    pool.style.clipPath = 'polygon(' + F.map(([x, y], i) => `${(to.width / 2 + (x + (G[i][0] - x) * s.open) * s.fill).toFixed(1)}px ${(to.height / 2 + (y + (G[i][1] - y) * s.open) * s.fill).toFixed(1)}px`).join(',') + ')';
  };
  shape();

  const img = pool.querySelector('img')!;
  let ready = false;
  const decoded = Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 2500))]).then(() => { ready = true; });

  const done = () => {
    release(); delete root().dataset.intro;
    gsap.set([pool, word, bg, line], { clearProps: 'all' });
    dispatchEvent(new Event('intro:done'));
  };
  const tl = gsap.timeline({ onComplete: done });
  tl.set(pool, { x: from.left + from.width / 2 - to.left - to.width / 2, y: from.top + from.height / 2 - to.top - to.height / 2, scale, visibility: 'visible' }, 0)
    .fromTo(line, { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 0.95, ease: 'power2.inOut' }, 0.05)
    .fromTo(word, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.6, ease: 'power2.inOut' }, 0.4)
    .call(() => { if (!ready) { tl.pause(); void decoded.then(() => tl.play()); } }, undefined, 0.8)
    .to(s, { fill: 1, duration: 0.6, ease: 'power3.out', onUpdate: shape }, 0.82)
    .to(line, { opacity: 0, duration: 0.2 }, 1.4)
    .to(s, { open: 1, duration: 0.95, ease: 'power3.inOut', onUpdate: shape }, 1.45)
    .to(pool, { x: 0, y: 0, scale: 1, duration: 0.95, ease: 'power3.inOut' }, 1.45)
    .to(word, { x: logo.left + 38 * ls - w0.left, y: logo.top - w0.top, scale: ls, duration: 0.95, ease: 'power3.inOut' }, 1.45)
    .to(bg, { opacity: 0, duration: 0.5, ease: 'none' }, 1.75);

  const hurry = (e: Event) => { if (e.type === 'wheel' || e.type === 'touchmove') { e.preventDefault(); e.stopImmediatePropagation(); } tl.timeScale(4); };
  const finish = () => tl.progress(1);
  const events = ['wheel', 'touchmove', 'pointerdown', 'keydown'] as const;
  const release = () => { events.forEach((n) => removeEventListener(n, hurry, true)); removeEventListener('resize', finish); };
  events.forEach((n) => addEventListener(n, hurry, { capture: true, passive: false }));
  addEventListener('resize', finish);
  return release;
}
