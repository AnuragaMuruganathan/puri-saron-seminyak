'use client';
import { useEffect, useRef, useState } from 'react';
import { EMAIL, WHATSAPP } from '@/lib/content';

const ASK = 'I would like to know more about: ';

/** No backend: the message is handed, pre-filled, to WhatsApp or the visitor's mail app. */
export default function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const [err, setErr] = useState<Record<string, string>>({});
  const [note, setNote] = useState('');

  // "Ask us" links in Events carry their topic into the message.
  useEffect(() => {
    const click = (e: MouseEvent) => {
      const t = (e.target as Element).closest?.<HTMLElement>('[data-ask]')?.dataset.ask;
      const m = form.current?.elements.namedItem('message') as HTMLTextAreaElement | null;
      if (t && m && (!m.value || m.value.startsWith(ASK))) m.value = `${ASK}${t}. `;
    };
    document.addEventListener('click', click);
    return () => document.removeEventListener('click', click);
  }, []);

  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const el = e.currentTarget, f = new FormData(el), g = (k: string) => String(f.get(k) ?? '').trim();
    const bad: Record<string, string> = {};
    if (!g('name')) bad.name = 'Enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(g('email'))) bad.email = 'Enter an email such as name@example.com.';
    if (!g('message')) bad.message = 'Write a short message.';
    setErr(bad); setNote('');
    const first = Object.keys(bad)[0];
    if (first) { (el.elements.namedItem(first) as HTMLElement).focus(); return; }
    const body = `${g('message')}\n\n${g('name')}\n${g('email')}${g('phone') ? `\n${g('phone')}` : ''}`;
    const via = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value;
    if (via === 'email') {
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Enquiry from ' + g('name'))}&body=${encodeURIComponent(body)}`;
      setNote('Your message is ready in your email app. Press send there.');
    } else {
      window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(body)}`, '_blank', 'noopener');
      setNote('Your message is ready in WhatsApp. Press send there.');
    }
  };

  const field = (id: string, label: string, type: string, auto: string) => (
    <div className={`field f-${id}`}>
      <label htmlFor={id}>{label}</label>
      <input id={id} name={id} type={type} autoComplete={auto} spellCheck={type === 'email' ? false : undefined} aria-invalid={!!err[id]} aria-describedby={err[id] ? `${id}-e` : undefined} />
      {err[id] && <p className="err" id={`${id}-e`}>{err[id]}</p>}
    </div>
  );

  return (
    <form ref={form} className="form" noValidate onSubmit={send}>
      {field('name', 'Name', 'text', 'name')}
      {field('email', 'Email', 'email', 'email')}
      {field('phone', 'Phone (optional)', 'tel', 'tel')}
      <div className="field f-message">
        <label htmlFor="message">Message</label>
        <textarea id="message" name="message" rows={3} aria-invalid={!!err.message} aria-describedby={err.message ? 'message-e' : undefined} />
        {err.message && <p className="err" id="message-e">{err.message}</p>}
      </div>
      <div className="form-act">
        <button className="btn btn-red" name="via" value="whatsapp">Send on WhatsApp</button>
        <button className="btn btn-soft" name="via" value="email">Send by email</button>
      </div>
      <p className="note" role="status">{note}</p>
    </form>
  );
}
