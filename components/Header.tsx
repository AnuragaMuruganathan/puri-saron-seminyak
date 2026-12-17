'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { BOOK, NAV } from '@/lib/content';

export default function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('home');
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-50% 0px -50% 0px' });
    document.querySelectorAll('main > section[id]').forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus(); } };
    const wide = matchMedia('(min-width: 1100px)');
    const close = () => setOpen(false);
    addEventListener('keydown', key); wide.addEventListener('change', close);
    return () => { removeEventListener('keydown', key); wide.removeEventListener('change', close); };
  }, [open]);

  return (
    <header className="header" data-open={open}>
      <a href="#home" className="brand" onClick={() => setOpen(false)}>
        <Image src="/img/logo.png" alt="Puri Saron Seminyak, home" width={200} height={40} loading="eager" />
      </a>
      <nav id="site-nav" aria-label="Main">
        {NAV.map(([id, label]) => (
          <a key={id} href={`#${id}`} aria-current={active === id ? 'true' : undefined} onClick={() => setOpen(false)}>{label}</a>
        ))}
      </nav>
      <a className="btn btn-red header-book" href={BOOK} target="_blank" rel="noopener noreferrer">Book now</a>
      <button ref={toggle} className="menu" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((o) => !o)}>{open ? 'Close' : 'Menu'}</button>
    </header>
  );
}
