'use client';
import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { BOOK, ROOMS } from '@/lib/content';
import { flowerPolygon } from '@/lib/flower';
import Photo from './Photo';

export default function Rooms() {
  const [cur, setCur] = useState(0);
  const [prev, setPrev] = useState(0);
  const frame = useRef<HTMLDivElement>(null);
  const room = ROOMS[cur];

  // The next photo opens through the logo's flower.
  useEffect(() => {
    if (cur === prev) return;
    const img = frame.current?.querySelector<HTMLElement>('[data-now="true"]');
    if (!img || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const o = { s: 0 }, aspect = img.offsetWidth / img.offsetHeight;
    img.style.clipPath = flowerPolygon(0, aspect);
    const t = gsap.to(o, { s: 3.4, duration: 0.95, ease: 'power2.inOut', onUpdate: () => { img.style.clipPath = flowerPolygon(o.s, aspect); }, onComplete: () => { img.style.clipPath = ''; } });
    const d = gsap.from('.room-detail > *', { opacity: 0, y: 10, duration: 0.4, stagger: 0.05, delay: 0.15 });
    return () => { t.kill(); d.revert(); img.style.clipPath = ''; };
  }, [cur, prev]);

  const pick = (i: number) => { if (i !== cur) { setPrev(cur); setCur(i); } };

  return (
    <section id="rooms" className="section rooms" tabIndex={-1} aria-labelledby="rooms-h">
      <div className="wrap rooms-grid">
        <div className="rooms-side">
          <h2 id="rooms-h">Sleep among the garden, or beside your own pool</h2>
          <div className="room-list" role="group" aria-label="Choose a room type">
            {ROOMS.map((r, i) => (
              <button key={r.id} aria-pressed={i === cur} onClick={() => pick(i)}><span>{r.name}</span><span className="room-size">{r.size} m²</span></button>
            ))}
          </div>
        </div>
        <div className="rooms-main">
          <div ref={frame} className="room-frame gate">
            {ROOMS.map((r, i) => (i === cur || i === prev) && (
              <div key={r.id} data-now={i === cur} className="room-img" aria-hidden={i !== cur}><Photo name={r.img} alt={i === cur ? r.alt : ''} w={1200} h={899} sizes="(max-width: 900px) 92vw, 720px" /></div>
            ))}
          </div>
          <div className="room-detail" aria-live="polite">
            <div><h3>{room.name}</h3><p>{room.text}</p></div>
            <dl>
              <div><dt>Size</dt><dd>{room.size} m²</dd></div>
              <div><dt>Beds</dt><dd>{room.beds}</dd></div>
              <div><dt>Per night</dt><dd>IDR {room.price} ++</dd></div>
            </dl>
            <a className="btn btn-red" href={BOOK} target="_blank" rel="noopener noreferrer">Check availability</a>
          </div>
        </div>
      </div>
    </section>
  );
}
