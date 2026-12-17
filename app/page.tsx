import Image from 'next/image';
import ContactForm from '@/components/ContactForm';
import Day from '@/components/Day';
import Gallery from '@/components/Gallery';
import Header from '@/components/Header';
import Motion from '@/components/Motion';
import Photo from '@/components/Photo';
import PoolScene from '@/components/PoolScene';
import RateNotes from '@/components/RateNotes';
import Rooms from '@/components/Rooms';
import { BOOK, EMAIL, EVENTS, MAP, PHONE, ROOMS, TRIPADVISOR, WHATSAPP } from '@/lib/content';
import { FLOWER_PATH } from '@/lib/flower';

const ext = { target: '_blank', rel: 'noopener noreferrer' };

export default function Page() {
  return (
    <>
      <div className="intro" aria-hidden="true">
        <div className="intro-bg" />
        <div className="intro-mark">
          <span className="intro-word" />
          <svg viewBox="0 0 1 1" preserveAspectRatio="none"><path d={FLOWER_PATH} pathLength={1000} /></svg>
        </div>
      </div>
      <a className="skip" href="#rooms">Skip to rooms</a>
      <Header />
      <main>
        <section id="home" className="section hero" tabIndex={-1} aria-labelledby="home-h">
          <div className="wrap hero-grid">
            <div className="hero-text">
              <h1 id="home-h">The garden ends where the beach begins</h1>
              <p className="lede">Puri Saron is a four-star Balinese hotel on Seminyak beach, with 115 rooms and villas around a sea-side pool.</p>
              <div className="actions">
                <a className="btn btn-red" href={BOOK} {...ext}>Book your stay</a>
                <a className="btn btn-soft" href="#rooms">See the rooms</a>
              </div>
            </div>
            <div className="pool gate">
              <div className="pool-inner">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/img/hero.webp" srcSet="/img/hero-s.webp 800w, /img/hero.webp 1500w" sizes="(max-width: 900px) 120vw, 1000px" width={1500} height={1000} fetchPriority="high" alt="The hotel pool with its swim-up bar pavilion, a great spreading tree and the sea beyond" />
                <PoolScene />
              </div>
            </div>
          </div>
        </section>

        <section id="welcome" className="section welcome" tabIndex={-1} aria-labelledby="welcome-h">
          <svg width="0" height="0" aria-hidden="true" className="defs"><clipPath id="welcome-clip" clipPathUnits="objectBoundingBox"><path d={FLOWER_PATH} /></clipPath></svg>
          <div className="wrap welcome-grid">
            <div className="welcome-photo"><Photo name="imghome" w={900} h={605} alt="Two members of the hotel team greeting guests with joined palms in front of a carved stone relief" sizes="(max-width: 900px) 92vw, 620px" /></div>
            <div className="welcome-text">
              <h2 id="welcome-h">Welcome to Puri Saron Seminyak</h2>
              <p>The hotel sits in two hectares of landscaped tropical garden and looks out across the Indian Ocean. Shopping, art markets, restaurants and Seminyak’s nightlife are all within walking distance, and the sunset arrives on the doorstep every evening.</p>
              <dl className="facts">
                <div><dt>rooms and villas</dt><dd><span data-count="115">115</span></dd></div>
                <div><dt>of tropical garden</dt><dd><span data-count="2">2</span> ha</dd></div>
                <div><dt>to the airport</dt><dd><span data-count="7">7</span> km</dd></div>
              </dl>
            </div>
          </div>
        </section>

        <Rooms />

        <section id="rates" className="section rates runner" tabIndex={-1} aria-labelledby="rates-h">
          <div className="wrap rates-grid">
            <div>
              <h2 id="rates-h">Room rates</h2>
              <p>Per room, per night, for two people. Valid until 31 March 2027.</p>
              <table>
                <caption className="sr">Nightly rate in Indonesian rupiah, before tax and service</caption>
                <tbody>
                  {ROOMS.map((r) => <tr key={r.id}><th scope="row">{r.name}</th><td>IDR {r.price} ++</td></tr>)}
                  <tr><th scope="row">Extra bed</th><td>IDR 350,000 ++</td></tr>
                </tbody>
              </table>
            </div>
            <div className="rates-notes">
              <RateNotes />
              <a className="btn btn-white" href={BOOK} {...ext}>Book now</a>
            </div>
          </div>
        </section>

        <Day />

        <section id="events" className="section events" tabIndex={-1} aria-labelledby="events-h">
          <div className="wrap">
            <div className="head"><h2 id="events-h">Come for an occasion</h2><p>Packages for couples, families and companies, put together with our team.</p></div>
            <div className="weave">
              {EVENTS.map((e) => (
                <article key={e.title}>
                  <div className="weave-photo"><Photo name={e.img} alt={e.alt} w={1100} h={732} sizes="(max-width: 900px) 50vw, 320px" /></div>
                  <div className="weave-text"><h3>{e.title}</h3><p>{e.text}</p><a className="btn btn-soft" href="#contact" data-ask={e.ask} aria-label={`Ask us about ${e.title.toLowerCase()}`}>Ask us</a></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <Gallery />

        <section id="contact" className="section contact" tabIndex={-1} aria-labelledby="contact-h">
          <div className="wrap contact-grid">
            <div className="contact-info">
              <h2 id="contact-h">Tell us when you are coming</h2>
              <p>Our reservations team answers questions about new bookings, existing ones and special requests.</p>
              <address>
                <a href={`tel:${PHONE.replace(/\s/g, '')}`}><span>Phone</span>{PHONE}</a>
                <a href={`https://wa.me/${WHATSAPP}`} {...ext}><span>WhatsApp</span>+62 812 3868 8255</a>
                <a href={`mailto:${EMAIL}`}><span>Email</span>{EMAIL}</a>
                <a href={MAP} {...ext}><span>Find us</span>Jl. Camplung Tanduk, Seminyak, Kuta, Bali 80361</a>
              </address>
            </div>
            <ContactForm />
          </div>
          <footer className="wrap footer">
            <Image src="/img/logo.png" alt="Puri Saron Seminyak" width={200} height={40} />
            <nav aria-label="Social">
              <a href="https://www.facebook.com/SaronSeminyak" {...ext}>Facebook</a>
              <a href="https://www.instagram.com/purisaronseminyak/" {...ext}>Instagram</a>
              <a href={TRIPADVISOR} {...ext}>Tripadvisor</a>
              <a href="https://www.holidaycheck.de/hi/puri-saron-seminyak-hotel/3c48d89e-16ca-3a76-96f7-25155b5ab2a4" {...ext}>HolidayCheck</a>
            </nav>
            <p>© 2026 Puri Saron Seminyak</p>
          </footer>
        </section>
      </main>
      <Motion />
    </>
  );
}
