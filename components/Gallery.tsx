'use client';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, useState } from 'react';
import { GALLERY } from '@/lib/content';

const STEP = 360 / GALLERY.length;

/** A circular pavilion of photographs seen from its centre. Drag, arrow keys or scrolling turn it. */
export default function Gallery() {
  const view = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [front, setFront] = useState(0);
  const turn = useRef<(i: number) => void>(() => {});

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const v = view.current!, r = ring.current!;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const s = { drag: 0, scroll: 0 };
    let vel = 0, raf = 0, down = false, x0 = 0, moved = 0, shown = 0;
    const paint = () => {
      const a = s.drag + s.scroll;
      r.style.setProperty('--turn', `${a}deg`);
      const n = GALLERY.length, i = ((Math.round(a / STEP) % n) + n) % n;
      if (i !== shown) { shown = i; setFront(i); }
    };
    const glide = () => { vel *= 0.94; s.drag += vel; paint(); if (Math.abs(vel) > 0.02) raf = requestAnimationFrame(glide); };
    const pd = (e: PointerEvent) => { if (e.button) return; down = true; moved = 0; x0 = e.clientX; vel = 0; cancelAnimationFrame(raf); gsap.killTweensOf(s, 'drag'); };
    const pm = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - x0; x0 = e.clientX; moved += Math.abs(dx);
      if (moved > 6 && !v.hasPointerCapture(e.pointerId)) v.setPointerCapture(e.pointerId);
      vel = -dx * 0.06; s.drag += vel; paint();
    };
    const pu = () => { if (!down) return; down = false; if (!calm && moved > 6) raf = requestAnimationFrame(glide); };
    const to = (i: number) => {
      const a = s.drag + s.scroll; let d = (i * STEP - a) % 360; if (d > 180) d -= 360; if (d < -180) d += 360;
      cancelAnimationFrame(raf); gsap.to(s, { drag: s.drag + d, duration: calm ? 0 : 0.8, ease: 'power3.out', onUpdate: paint, overwrite: 'auto' });
    };
    turn.current = (i) => { if (moved <= 6) to(i); };
    const key = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') to(shown + 1); else if (e.key === 'ArrowLeft') to(shown - 1); else return; e.preventDefault(); };
    v.addEventListener('pointerdown', pd); v.addEventListener('pointermove', pm); v.addEventListener('pointerup', pu); v.addEventListener('pointercancel', pu); v.addEventListener('keydown', key);
    const st = calm ? null : ScrollTrigger.create({ trigger: v, start: 'top bottom', end: 'bottom top', onUpdate: (t) => { s.scroll = (t.progress - 0.5) * STEP * 4; paint(); } });
    return () => {
      cancelAnimationFrame(raf); st?.kill(); gsap.killTweensOf(s);
      v.removeEventListener('pointerdown', pd); v.removeEventListener('pointermove', pm); v.removeEventListener('pointerup', pu); v.removeEventListener('pointercancel', pu); v.removeEventListener('keydown', key);
    };
  }, []);

  return (
    <section id="gallery" className="section gallery" tabIndex={-1} aria-labelledby="gallery-h">
      <div className="caustics" aria-hidden="true" />
      <div className="wrap head"><h2 id="gallery-h">Stand in the middle and look around</h2><p>Drag to turn the view.</p></div>
      <div ref={view} className="ring-view" tabIndex={0} role="group" aria-roledescription="rotating gallery" aria-label="Hotel photographs. Use the left and right arrow keys to turn.">
        <div ref={ring} className="ring">
          {GALLERY.map(([img, alt], i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={img} src={`/img/${img}.webp`} alt={alt} width={640} height={427} loading="lazy" decoding="async" draggable={false} onClick={() => turn.current(i)} style={{ '--a': `${-i * STEP}deg` } as React.CSSProperties} />
          ))}
        </div>
      </div>
      <p className="ring-caption">{GALLERY[front][1]}</p>
    </section>
  );
}
