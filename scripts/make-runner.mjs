// Embroidered-runner pattern for the rates section, drawn from the traced logo flower.
import fs from 'fs';
const R = JSON.parse(fs.readFileSync('lib/flower.ts', 'utf8').match(/= (\[\[[^;]*\]\]);/)[1]);
const f = (cx, cy, s) => {
  const p = R.map(([x, y]) => [(x - 352) * s + cx, (y - 275) * s + cy]), n = p.length; let d = 'M' + p[0].map((v) => v.toFixed(1));
  for (let i = 0; i < n; i++) { const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n]; d += 'C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map((v) => v.toFixed(1)).join(' '); }
  return d + 'Z';
};
fs.writeFileSync('public/img/runner.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="260" fill="none" stroke="#fff" stroke-width="1.5"><g opacity=".12"><path d="${f(65, 65, .17)}"/><path d="${f(65, 65, .09)}"/><path d="${f(195, 195, .17)}"/><path d="${f(195, 195, .09)}"/></g><g opacity=".08"><path d="M195 45l20 20-20 20-20-20zM65 175l20 20-20 20-20-20z"/></g></svg>`);
