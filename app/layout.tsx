import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const display = localFont({ src: './fonts/Belleza-400.woff2', variable: '--font-display', display: 'swap', adjustFontFallback: 'Arial' });
const body = localFont({
  src: [{ path: './fonts/NanumGothic-400.woff2', weight: '400' }, { path: './fonts/NanumGothic-700.woff2', weight: '700' }],
  variable: '--font-body', display: 'swap', adjustFontFallback: 'Arial',
});

export const metadata: Metadata = {
  title: 'Puri Saron Seminyak | Beachfront hotel in Seminyak, Bali',
  description: '115 rooms and pool villas in two hectares of tropical garden on Seminyak beach, with a sea-side pool, swim-up bar, spa and Mawar Saron Restaurant.',
};
export const viewport: Viewport = { themeColor: '#ffffff', width: 'device-width', initialScale: 1 };

// Runs before first paint. Skips the intro for deep links, reduced motion and restored scroll positions,
// and clears it after 6s if the app script never arrives.
const INTRO = `(function(){var d=document.documentElement,k='intro-y',y=0;try{y=+sessionStorage.getItem(k)||0;sessionStorage.removeItem(k)}catch(e){}
var n=(performance.getEntriesByType('navigation')[0]||{}).type;
addEventListener('pagehide',function(){try{sessionStorage.setItem(k,scrollY)}catch(e){}});
if(location.hash||(n!=='navigate'&&y>40)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
d.dataset.intro='wait';setTimeout(function(){if(d.dataset.intro==='wait'){delete d.dataset.intro;dispatchEvent(new Event('intro:done'))}},6000)})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: INTRO }} /></head>
      <body>{children}</body>
    </html>
  );
}
