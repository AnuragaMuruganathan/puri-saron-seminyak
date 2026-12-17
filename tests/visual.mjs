// node tests/visual.mjs <out dir> [WxH ...] : section fit, overflow, errors and screenshots
import { chromium } from 'playwright';
const [out, ...only] = process.argv.slice(2);
const sizes = only.length ? only : ['1440x900', '1280x720', '1920x1080', '1024x768', '768x1024', '390x844', '360x740'];
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
for (const s of sizes) {
  const [width, height] = s.split('x').map(Number), touch = width < 1000;
  const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor: 1, hasTouch: touch, isMobile: touch });
  const p = await c.newPage(); const errs = [];
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && errs.push(m.text().slice(0, 160))); p.on('pageerror', (e) => errs.push('PAGE ' + e.message));
  await p.goto(process.env.URL || 'http://localhost:4337'); await p.waitForSelector('.pool-canvas[data-ready]', { timeout: 15000 }).catch(() => errs.push('NO 3D')); await p.waitForTimeout(1800);
  const ids = ['home', 'welcome', 'rooms', 'rates', 'facilities', 'events', 'gallery', 'contact'], rep = [];
  for (const id of ids) {
    if (id !== 'home') {
      const link = p.locator(`#site-nav a[href="#${id}"]`);
      if (!(await link.isVisible())) await p.locator('.menu').click();
      await link.click(); await p.waitForTimeout(2100);
    }
    const r = await p.evaluate((i) => { const q = document.getElementById(i).getBoundingClientRect(), h = document.querySelector('.header').offsetHeight; return [Math.round(q.top - h), Math.round(q.height - (innerHeight - h))]; }, id);
    rep.push(`${id} off=${r[0]} over=${r[1]}`); await p.screenshot({ path: `${out}/${s}-${id}.png` });
  }
  const x = await p.evaluate(() => { const w = document.documentElement.clientWidth; return { sw: document.documentElement.scrollWidth - w, clipped: [...document.querySelectorAll('main h1,main h2,main h3,main p,main a,main button,main dd,main td')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > w + 1 || r.left < -1) && !e.closest('.panel-text,.ring-view'); }).map((e) => e.className + e.textContent.slice(0, 30)).slice(0, 5) }; });
  console.log(s, rep.join(' | '), JSON.stringify(x), [...new Set(errs)]);
  await c.close();
}
await b.close();
