// One-off asset pipeline: node scripts/prepare-images.mjs <folder with img/ and orig/>
import sharp from 'sharp';
const S = process.argv[2], OUT = 'public/img/';
const list = {
  'imghome': ['img/l_imghome.jpg', 900], 'lobby': ['img/l_slider2.jpg', 1100], 'garden': ['orig/garden-2-1642133102.jpg', 1100],
  'r-deluxe': ['img/l_deluxe-room-1-1642143458.jpg', 1200], 'r-chalet': ['img/l_deluxe-chalet-1-1642138638.jpg', 1200],
  'r-super': ['orig/super-deluxe-2-1520567423.jpg', 1200], 
  'r-junior2': ['img/l_junior-suite-5-1642139050.jpg', 1200],
  'r-villa1': ['img/l_1-bedroom-pool-villa-7.jpg', 1200], 'r-villa2': ['img/l_2-bedroom-pool-villa-6.jpg', 1200],
  'f-breakfast': ['img/l_hotel-factsheet.jpg', 1000], 'f-pool': ['orig/pool-7-1520494185.jpg', 1100], 'f-bbq': ['img/l_bbq-counter-4-1642143175.jpg', 1000],
  'f-spa': ['orig/room-spa.jpg', 800], 'f-spa2': ['orig/spa.jpg', 800], 'f-dinner': ['img/l_romantic-dinner-10.jpg', 1000],
  'e-honeymoon': ['orig/honeymoon-3-002.jpg', 1100], 'e-meeting': ['orig/drupadi-meetingroom.jpg', 800], 'e-beach': ['img/l_beach-2-1642133115.jpg', 1100],
  'e-brunch': ['img/l_floating-6.jpg', 800],
  'g-beach1': ['img/l_beach-1.jpg', 640], 'g-beach3': ['img/l_beach-3.jpg', 640], 'g-pool4': ['img/l_pool-4-1642143356.jpg', 640], 'g-pool5': ['img/l_pool-5.jpg', 640],
  'g-cook': ['img/l_cooking-class-5-1642143094.jpg', 640], 'g-tea': ['img/l_high-tea-5-1642137922.jpg', 640], 'g-float': ['img/l_floating-1-1642143241.jpg', 640],
  'g-villa': ['img/l_2-bedroom-pool-villa-3.jpg', 640], 'g-chalet': ['img/l_deluxe-chalet-4-1642138639.jpg', 640], 'g-satay': ['img/l_bbq-counter-5-1642143175.jpg', 640], 'g-gate': ['img/l_2-bedroom-pool-villa-1-1642139405.jpg', 640], 'g-lobby': ['img/l_lobby-5.jpg', 640],
};
for (const [n, [f, w]] of Object.entries(list)) {
  // strips the white letterbox bars baked into some originals
  let b = await sharp(`${S}/${f}`).trim({ background: '#fff', threshold: 14 }).toBuffer().catch(() => null);
  b ??= await sharp(`${S}/${f}`).toBuffer();
  const m = await sharp(b).metadata();
  const i = await sharp(b).extract({ left: 3, top: 3, width: m.width - 6, height: m.height - 6 }).resize({ width: w, withoutEnlargement: true }).webp({ quality: 78 }).toFile(OUT + n + '.webp');
  if (!n.startsWith('g-')) await sharp(OUT + n + '.webp').resize({ width: 640, withoutEnlargement: true }).webp({ quality: 74 }).toFile(OUT + n + '-s.webp');
  console.log(n, i.width, i.height, i.size >> 10);
}
await sharp(`${S}/img/i_logo.png`).toFile(OUT + 'logo.png');
await sharp(`${S}/img/o_logo-1519787903.png`).extract({ left: 18, top: 2, width: 78, height: 84 }).toFile('app/icon.png');
// hero + water mask
const H = `${S}/img/l_facilitites.jpg`;
await sharp(H).webp({ quality: 82 }).toFile(OUT + 'hero.webp');
await sharp(H).resize(800).webp({ quality: 76 }).toFile(OUT + 'hero-s.webp');
const { data, info } = await sharp(H).resize(750, 500).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const mask = Buffer.alloc(750 * 500);
for (let y = 0; y < 500; y++) for (let x = 0; x < 750; x++) {
  const i = (y * 750 + x) * 3, [r, g, b] = [data[i], data[i + 1], data[i + 2]];
  mask[y * 750 + x] = y > 262 && !(x < 188 && y < 290) && b > r + 18 && b > g - 4 ? 255 : 0;
}
await sharp(mask, { raw: { width: 750, height: 500, channels: 1 } }).median(9).blur(2.2).webp({ quality: 80 }).toFile(OUT + 'hero-mask.webp');
// tileable caustics: ridge lines of a warped periodic Voronoi
const N = 512, G = 6, c = Buffer.alloc(N * N * 4), T = Math.PI * 2;
let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
const pts = Array.from({ length: G * G }, (_, i) => [(i % G) + .1 + rnd() * .8, Math.floor(i / G) + .1 + rnd() * .8]);
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
  const a = x / N * T, b = y / N * T;
  const px = x / N * G + .22 * Math.sin(b * 3 + Math.sin(a * 2)) + .1 * Math.sin(a * 5 + b * 4), py = y / N * G + .22 * Math.cos(a * 3 + Math.sin(b * 2)) + .1 * Math.cos(b * 5 - a * 4);
  let f1 = 9, f2 = 9;
  for (const [qx, qy] of pts) { let dx = Math.abs(px - qx) % G, dy = Math.abs(py - qy) % G; dx = Math.min(dx, G - dx); dy = Math.min(dy, G - dy); const d = Math.hypot(dx, dy); if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d; }
  const e = f2 - f1, v = Math.pow(Math.max(0, 1 - e * 2.1), 5) * .85 + Math.max(0, 1 - e * .9) * .12, i = (y * N + x) * 4;
  c[i] = c[i + 1] = c[i + 2] = 255; c[i + 3] = Math.min(255, v * 255);
}
await sharp(c, { raw: { width: N, height: N, channels: 4 } }).blur(1).webp({ quality: 55, alphaQuality: 55 }).toFile(OUT + 'caustics.webp');
