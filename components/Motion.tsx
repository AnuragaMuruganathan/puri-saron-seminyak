'use client';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { useEffect } from 'react';
import { morph } from '@/lib/flower';
import { playIntro, REVEAL_AT } from '@/lib/intro';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const HEADER = () => document.querySelector<HTMLElement>('.header')!.offsetHeight;
const topOf = (el: HTMLElement) => Math.max(0, Math.round(el.getBoundingClientRect().top + scrollY - HEADER()));

/** Smooth scrolling, anchor navigation and every scroll-linked animation live here. */
export default function Motion() {
  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = calm ? null : new Lenis({ lerp: 0.11 });
    const tick = (t: number) => lenis?.raf(t * 1000);
    if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(tick); }
    // Keep frame smoothing for the intro; switch it off afterwards so scroll-linked motion never trails.
    const sync = () => { if (lenis) gsap.ticker.lagSmoothing(0); };
    if (document.documentElement.dataset.intro) addEventListener('intro:done', sync, { once: true }); else sync();

    // Once a wheel gesture ends, carry on in its direction to the next whole section (desktop only).
    const sections = [...document.querySelectorAll<HTMLElement>('main > section')];
    let stops: number[] = [], settle = 0, dir = 1;
    const layout = () => {
      const fits = innerWidth >= 1100 && sections.every((s) => s.offsetHeight <= innerHeight - HEADER() + 2);
      stops = lenis && fits && matchMedia('(pointer: fine)').matches ? sections.map(topOf) : [];
    };
    layout();
    const ro = new ResizeObserver(layout); ro.observe(document.body); addEventListener('resize', layout);
    const rest = () => {
      const y = lenis!.targetScroll, i = stops.findLastIndex((s) => s <= y + 1), a = stops[i], b = stops[i + 1];
      if (a === undefined || b === undefined || y - a <= 1) return;
      const moved = dir > 0 ? (y - a) / (b - a) : (b - y) / (b - a);
      lenis!.scrollTo((dir > 0) === moved > 0.02 ? b : a, { duration: 0.85 });
    };
    lenis?.on('virtual-scroll', ({ event, deltaY }: { event: Event; deltaY: number }) => {
      clearTimeout(settle);
      if (!stops.length || event.type !== 'wheel' || !deltaY || (event as WheelEvent).ctrlKey) return;
      dir = Math.sign(deltaY); settle = window.setTimeout(rest, 170);
    });

    const go = (id: string, instant = false) => {
      const el = document.getElementById(id); if (!el) return false;
      const y = topOf(el);
      if (lenis) lenis.scrollTo(y, { immediate: instant, duration: 1.1, lock: true }); else scrollTo(0, y);
      return true;
    };
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]');
      if (!a || e.metaKey || e.ctrlKey) return;
      const id = a.hash.slice(1);
      if (!go(id)) return;
      e.preventDefault(); history.pushState(null, '', `#${id}`);
      document.getElementById(id)!.focus({ preventScroll: true });
    };
    const pop = () => requestAnimationFrame(() => go(location.hash.slice(1) || 'home', true));
    document.addEventListener('click', click); addEventListener('popstate', pop);
    if (location.hash) document.fonts.ready.then(() => go(location.hash.slice(1), true));
    return () => {
      document.removeEventListener('click', click); removeEventListener('popstate', pop);
      ro.disconnect(); removeEventListener('intro:done', sync); removeEventListener('resize', layout); clearTimeout(settle); gsap.ticker.remove(tick); lenis?.destroy();
    };
  }, []);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Page load: the intro hands over to the headline as the pool reaches its frame.
      const release = playIntro();
      const title = SplitText.create('.hero h1', { type: 'lines,words', mask: 'lines' });
      const head = gsap.timeline({ delay: release ? REVEAL_AT : 0, defaults: { ease: 'power3.out' }, onComplete: () => title.revert() })
        .from(title.words, { yPercent: 110, duration: 0.9, stagger: 0.05 }, 0.05)
        .from('.hero-text > :not(h1)', { opacity: 0, y: 18, duration: 0.7, stagger: 0.08 }, 0.35);

      // Logo flower unfolds into the full photograph.
      const p = document.querySelector('#welcome-clip path')!;
      const m = { t: 0 };
      gsap.to(m, { t: 1, ease: 'none', onUpdate: () => p.setAttribute('d', morph(m.t)), scrollTrigger: { trigger: '#welcome', start: 'top 78%', end: 'top 12%', scrub: 0.4 } });

      gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
        const to = Number(el.dataset.count), o = { n: 0 };
        gsap.to(o, { n: to, duration: 1.3, ease: 'power2.out', onUpdate: () => { el.textContent = String(Math.round(o.n)); }, scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
      });

      // Runner unrolls across the rates, like the cloth on every bed.
      gsap.from('.rates table tr', { opacity: 0, x: -36, duration: 0.6, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: '#rates', start: 'top 55%', once: true } });
      gsap.fromTo('.runner', { backgroundPositionX: 0 }, { backgroundPositionX: -260, ease: 'none', scrollTrigger: { trigger: '#rates', start: 'top bottom', end: 'bottom top', scrub: true } });

      // Woven events grid: photos swing down like hung cloth, in 3D.
      gsap.from('.weave-photo', { rotateX: -70, opacity: 0, transformOrigin: '50% 0%', duration: 0.9, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.weave', start: 'top 70%', once: true } });

      return () => { release?.(); head.kill(); };
    });
    return () => mm.revert();
  });
  return null;
}
