import sharp from 'sharp';
const [d, s, cols, w] = process.argv.slice(2); const [W, H] = s.split('x').map(Number), C = +cols, w2 = +w, h2 = Math.round(H * w2 / W);
const ids = ['home', 'welcome', 'rooms', 'rates', 'facilities', 'events', 'gallery', 'contact'];
const c = await Promise.all(ids.map(async (i, k) => ({ input: await sharp(`${d}/${s}-${i}.png`).resize(w2).toBuffer(), left: (k % C) * (w2 + 8), top: Math.floor(k / C) * (h2 + 8) })));
await sharp({ create: { width: C * (w2 + 8), height: Math.ceil(9 / C) * (h2 + 8), channels: 3, background: '#f0f' } }).composite(c).jpeg({ quality: 85 }).toFile(`${d}/sheet-${s}.jpg`);
