'use client';
import { useState } from 'react';
import { ALSO, DAY } from '@/lib/content';
import Photo from './Photo';

export default function Day() {
  const [on, setOn] = useState(1);
  return (
    <section id="facilities" className="section day" tabIndex={-1} aria-labelledby="day-h">
      <div className="wrap">
        <div className="head"><h2 id="day-h">A day here keeps easy hours</h2><p>One restaurant on the beach side, a sea-side pool with a swim-up bar, and a garden full of exotic plants.</p></div>
        <div className="panels">
          {DAY.map((d, i) => (
            <button key={d.title} className="panel" aria-expanded={i === on} onClick={() => setOn(i)} onPointerEnter={(e) => e.pointerType === 'mouse' && setOn(i)}>
              <span className="panel-photo"><Photo name={d.img} alt={d.alt} w={1000} h={749} sizes="(max-width: 760px) 92vw, 560px" /></span>
              <span className="panel-label"><span className="panel-time">{d.time}</span><span className="panel-title">{d.title}</span></span>
              <span className="panel-text"><span>{d.text} {d.hours}.</span></span>
            </button>
          ))}
        </div>
        <ul className="also" aria-label="Also at the hotel">{ALSO.map((a) => <li key={a}>{a}</li>)}</ul>
      </div>
    </section>
  );
}
