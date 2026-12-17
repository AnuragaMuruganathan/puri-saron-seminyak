// node tests/snap.mjs : one wheel notch should land on a whole section, both directions
import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto(process.env.URL || 'http://localhost:4337'); await p.waitForTimeout(2500); await p.mouse.move(500, 500);
console.log('fine pointer', await p.evaluate(() => matchMedia('(pointer: fine)').matches));
const at = () => p.evaluate(() => { const s = [...document.querySelectorAll('main > section')].map((x) => [x.id, Math.round(x.getBoundingClientRect().top - 72)]).sort((a, b) => Math.abs(a[1]) - Math.abs(b[1]))[0]; return `${s[0]} ${s[1]} y=${Math.round(scrollY)}`; });
for (const d of [100, 100, 300, -100, -100]) { await p.mouse.wheel(0, d); const tr = []; for (let i = 0; i < 4; i++) { await p.waitForTimeout(150); tr.push(await p.evaluate(() => Math.round(scrollY))); } await p.waitForTimeout(1500); console.log('wheel', d, tr.join(','), '->', await at()); }
await b.close();
