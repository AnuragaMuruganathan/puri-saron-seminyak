// node tests/intro.mjs <out dir> : filmstrip of the intro, plus skip, deep-link, reduced-motion and reload behaviour
import { chromium } from 'playwright';
import sharp from 'sharp';
const out = process.argv[2], URL = process.env.URL || 'http://localhost:4337';
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const state = (p) => p.evaluate(() => ({ intro: document.documentElement.dataset.intro ?? null, panel: getComputedStyle(document.querySelector('.intro')).display, pool: document.querySelector('.pool').getAttribute('style') || '', vis: getComputedStyle(document.querySelector('.pool')).visibility, y: Math.round(scrollY) }));
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } }); const err = []; p.on('pageerror', (e) => err.push(e.message)); p.on('console', (m) => m.type() === 'error' && err.push(m.text().slice(0, 200)));
  const frames = [], c = await p.context().newCDPSession(p);
  c.on('Page.screencastFrame', (f) => { frames.push([f.metadata.timestamp, Buffer.from(f.data, 'base64')]); c.send('Page.screencastFrameAck', { sessionId: f.sessionId }); });
  await c.send('Page.startScreencast', { format: 'jpeg', quality: 80 });
  await p.addInitScript(() => { window.__cls = 0; window.__gap = 0; window.__run = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); let t = performance.now(); const f = (n) => { if (document.documentElement.dataset.intro === 'run') { if (window.__run) window.__gap = Math.max(window.__gap, n - t); else window.__run = n; } t = n; requestAnimationFrame(f); }; requestAnimationFrame(f); addEventListener('intro:done', () => { window.__done = Math.round(performance.now()); }); });
  await p.goto(URL); await p.waitForFunction(() => window.__done); await p.waitForSelector('.pool-canvas[data-ready]'); await p.waitForTimeout(1200); await c.send('Page.stopScreencast');
  console.log(`${w}x${h}`, JSON.stringify(await state(p)), 'done at ms', await p.evaluate(() => window.__done), 'longest frame ms', await p.evaluate(() => Math.round(window.__gap)), 'CLS', await p.evaluate(() => window.__cls.toFixed(4)), err);
  const t0 = frames[0][0] + (await p.evaluate(() => window.__run)) / 1000 - .1, T = [.2, .4, .6, .8, 1.1, 1.4, 1.6, 1.75, 1.9, 2.05, 2.25, 2.7], W = w > 600 ? 480 : 240, H = Math.round(h * W / w), C = w > 600 ? 4 : 6;
  const pick = T.map((t) => frames.reduce((a, f) => (Math.abs(f[0] - t0 - t) < Math.abs(a[0] - t0 - t) ? f : a))[1]);
  const tiles = await Promise.all(pick.map(async (f, i) => ({ input: await sharp(f).resize(W, H).toBuffer(), left: (i % C) * (W + 6), top: Math.floor(i / C) * (H + 6) })));
  await sharp({ create: { width: C * (W + 6), height: Math.ceil(12 / C) * (H + 6), channels: 3, background: '#888' } }).composite(tiles).jpeg().toFile(`${out}/intro-${w}.jpg`);
  await p.close();
}
const run = async (name, opt, f) => { const p = await b.newPage({ viewport: { width: 1440, height: 900 }, ...opt }); await f(p); console.log(name, JSON.stringify(await state(p))); await p.close(); };
await run('wheel skips', {}, async (p) => { await p.goto(URL, { waitUntil: 'commit' }); await p.waitForFunction(() => document.documentElement?.dataset.intro === 'run'); await p.mouse.move(700, 500); const t = Date.now(); await p.mouse.wheel(0, 100); await p.waitForFunction(() => !document.documentElement.dataset.intro); console.log('  finished after', Date.now() - t, 'ms'); });
await run('resize mid-intro', {}, async (p) => { await p.goto(URL, { waitUntil: 'commit' }); await p.waitForFunction(() => document.documentElement?.dataset.intro === 'run'); await p.waitForTimeout(500); await p.setViewportSize({ width: 800, height: 900 }); await p.waitForTimeout(500); });
await run('deep link', {}, async (p) => { await p.goto(URL + '/#rooms'); await p.waitForTimeout(1200); });
await run('reduced motion', { reducedMotion: 'reduce' }, async (p) => { await p.goto(URL); await p.waitForTimeout(600); });
await run('no script', { javaScriptEnabled: true }, async (p) => { await p.route('**/*.js', (r) => r.abort()); await p.goto(URL); await p.waitForTimeout(6300); });
await run('reload while scrolled', {}, async (p) => { await p.goto(URL); await p.waitForFunction(() => !document.documentElement.dataset.intro); await p.evaluate(() => scrollTo(0, 2484)); await p.waitForTimeout(500); await p.reload(); await p.waitForTimeout(900); });
await b.close();
