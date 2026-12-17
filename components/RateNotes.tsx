'use client';
import { useEffect, useState } from 'react';

const NOTES = [
  ['Every stay includes', 'A welcome drink, daily breakfast for two, mineral water, Wi-Fi and the shuttle to the Kuta area. Villas add a daily floating breakfast.'],
  ['Season surcharges', '1 July to 31 August, IDR 300,000 nett per night. 22 December to 5 January, IDR 350,000 nett per night. New Year’s Eve dinner, IDR 800,000 ++ per person, half price for children.'],
  ['Good to know', 'Check in from 14.00, check out by 12.00. Prices marked ++ exclude tax and service. Cancel 14 days ahead, or 21 in high season and 30 in peak season, to avoid a one-night charge.'],
];

/** All three notes read in full on wide screens; on phones they open one at a time. */
export default function RateNotes() {
  const [on, setOn] = useState(0);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const m = matchMedia('(max-width: 620px)'), f = () => setNarrow(m.matches);
    f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f);
  }, []);
  return NOTES.map(([t, p], i) => (
    <div key={t} className="rate-note" data-on={on === i}>
      <h3>{narrow ? <button aria-expanded={on === i} aria-controls={`note-${i}`} onClick={() => setOn(i)}>{t}</button> : t}</h3>
      <p id={`note-${i}`}>{p}</p>
    </div>
  ));
}
