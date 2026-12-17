// Outline of the five-petal flower in the Puri Saron logo, traced to 0..1 coordinates.
const RAW: [number, number][] = [[310,25],[345,45],[400,40],[450,65],[468,105],[455,137],[510,118],[560,140],[575,200],[598,260],[572,330],[517,345],[540,400],[535,455],[500,478],[470,475],[435,518],[390,525],[355,490],[347,460],[315,500],[270,512],[235,490],[222,465],[190,460],[175,410],[162,380],[185,338],[140,310],[112,250],[130,180],[175,120],[245,115],[245,90],[285,60]];
const X0 = 110, Y0 = 25, W = 488, H = 500;

export type Pt = [number, number];
export const FLOWER: Pt[] = (() => {
  const n = RAW.length, out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [RAW[(i - 1 + n) % n], RAW[i], RAW[(i + 1) % n], RAW[(i + 2) % n]];
    for (let k = 0; k < 4; k++) {
      const t = k / 4;
      const f = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      out.push([(f(0) - X0) / W, (f(1) - Y0) / H]);
    }
  }
  return out;
})();

/** The same points pushed just past the box edges, so the morph ends on the uncropped photo. */
export const FRAME: Pt[] = FLOWER.map(([x, y]) => {
  const dx = x - 0.5, dy = y - 0.5, s = 0.6 / Math.max(Math.abs(dx), Math.abs(dy));
  return [0.5 + dx * s, 0.5 + dy * s];
});

const r = (n: number) => Math.round(n * 1e4) / 1e4;
export const toPath = (p: Pt[]) => 'M' + p.map(([x, y]) => `${r(x)},${r(y)}`).join('L') + 'Z';
export const FLOWER_PATH = toPath(FLOWER);
export const morph = (t: number) => toPath(FLOWER.map(([x, y], i) => [x + (FRAME[i][0] - x) * t, y + (FRAME[i][1] - y) * t]));
/** CSS polygon() of the flower scaled about the centre; s=1 is fitted to the box. */
export const flowerPolygon = (s: number, aspect = 1) =>
  'polygon(' + FLOWER.map(([x, y]) => `${r((0.5 + (x - 0.5) * s) * 100)}% ${r((0.5 + (y - 0.5) * s * aspect) * 100)}%`).join(',') + ')';
