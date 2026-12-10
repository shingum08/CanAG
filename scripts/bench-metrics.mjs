// 비교 실험 지표 (AI 0). PNG 시안들을 같은 방법으로 잰다.
// 사용: node scripts/bench-metrics.mjs <png 폴더>   (폴더 구조: <쪽>/<종류>-<번호>.png)
// 결과: <png 폴더>/metrics.json, 화면에 요약 표
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { PNG } from 'pngjs';

const DIR = resolve(process.argv[2] || 'workspace/bench/png');
const G = 48; // 구성 비교용 격자

// --- 색 변환 ---
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
function lab([r, g, b]) {
  const R = lin(r), Gg = lin(g), B = lin(b);
  let x = (R * 0.4124 + Gg * 0.3576 + B * 0.1805) / 0.95047, y = R * 0.2126 + Gg * 0.7152 + B * 0.0722, z = (R * 0.0193 + Gg * 0.1192 + B * 0.9505) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  [x, y, z] = [f(x), f(y), f(z)];
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const dE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

function load(p) {
  const png = PNG.sync.read(readFileSync(p));
  const { width: W, height: H, data } = png;
  // 표본: 가로 160칸 기준으로 고르게
  const sw = 160, sh = Math.round((160 * H) / W);
  const px = [];
  for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) { const x = Math.floor(((i + 0.5) * W) / sw), y = Math.floor(((j + 0.5) * H) / sh), k = (y * W + x) * 4; px.push([data[k], data[k + 1], data[k + 2]]); }
  // 격자 평균 밝기
  const grid = new Float32Array(G * G), cnt = new Float32Array(G * G);
  px.forEach((c, n) => { const i = n % sw, j = Math.floor(n / sw); const gi = Math.min(G - 1, Math.floor((i * G) / sw)), gj = Math.min(G - 1, Math.floor((j * G) / sh)); grid[gj * G + gi] += lab(c)[0]; cnt[gj * G + gi]++; });
  for (let i = 0; i < grid.length; i++) grid[i] /= cnt[i] || 1;
  return { px, sw, sh, grid, W, H };
}

function kmeans(labs, k = 6, iter = 10) {
  let cs = Array.from({ length: k }, (_, i) => labs[Math.floor(((i + 0.5) * labs.length) / k)].slice());
  const lb = new Array(labs.length);
  for (let t = 0; t < iter; t++) {
    for (let i = 0; i < labs.length; i++) { let b = 0, bd = 1e9; for (let j = 0; j < k; j++) { const d = dE(labs[i], cs[j]); if (d < bd) { bd = d; b = j; } } lb[i] = b; }
    const s = Array.from({ length: k }, () => [0, 0, 0, 0]);
    labs.forEach((c, i) => { const q = s[lb[i]]; q[0] += c[0]; q[1] += c[1]; q[2] += c[2]; q[3]++; });
    cs = s.map((q, j) => (q[3] ? [q[0] / q[3], q[1] / q[3], q[2] / q[3]] : cs[j]));
  }
  const n = new Array(k).fill(0); lb.forEach((l) => n[l]++);
  return cs.map((c, j) => ({ lab: c, share: n[j] / labs.length })).filter((c) => c.share > 0).sort((a, b) => b.share - a.share);
}

function stats(img) {
  const labs = img.px.map(lab);
  const pal = kmeans(labs);
  // 색감(Hasler-Süsstrunk colorfulness)
  let rg = [], yb = [];
  for (const [r, g, b] of img.px) { rg.push(r - g); yb.push(0.5 * (r + g) - b); }
  const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length, sd = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((v) => (v - m) ** 2))); };
  const colorfulness = Math.sqrt(sd(rg) ** 2 + sd(yb) ** 2) + 0.3 * Math.sqrt(mean(rg) ** 2 + mean(yb) ** 2);
  // 여백: 가장 넓은 색과 거의 같은 픽셀 비율
  const bg = pal[0].lab;
  const whitespace = labs.filter((c) => dE(c, bg) < 10).length / labs.length;
  // 윤곽 밀도(복잡함): 이웃 픽셀 밝기 차이가 큰 곳의 비율
  let edges = 0, tot = 0;
  for (let j = 1; j < img.sh - 1; j++) for (let i = 1; i < img.sw - 1; i++) {
    const L = (x, y) => labs[y * img.sw + x][0];
    const gx = L(i + 1, j) - L(i - 1, j), gy = L(i, j + 1) - L(i, j - 1);
    if (Math.hypot(gx, gy) > 20) edges++; tot++;
  }
  const strong = pal.filter((c) => c.share >= 0.03);
  const chroma = (c) => Math.hypot(c[1], c[2]);
  return {
    palette: pal.map((c) => ({ lab: c.lab.map((v) => +v.toFixed(1)), share: +c.share.toFixed(3) })),
    colors: strong.length, colorfulness: +colorfulness.toFixed(1), whitespace: +whitespace.toFixed(3), edgeDensity: +(edges / tot).toFixed(3),
    maxChroma: +Math.max(...strong.map((c) => chroma(c.lab))).toFixed(1), lightRange: +(Math.max(...strong.map((c) => c.lab[0])) - Math.min(...strong.map((c) => c.lab[0]))).toFixed(1),
  };
}

// 두 시안의 거리 (0~1 근처): 색 팔레트 거리 + 구성(밝기 지도) 거리
function palDist(a, b) {
  const one = (p, q) => p.reduce((s, c) => s + c.share * Math.min(...q.map((d) => dE(c.lab, d.lab))), 0);
  return (one(a, b) + one(b, a)) / 2 / 100;
}
function compDist(a, b) { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length / 100; }

// --- 실행 ---
const arms = readdirSync(DIR, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
const items = [];
for (const arm of arms) for (const f of readdirSync(join(DIR, arm)).filter((x) => x.endsWith('.png'))) {
  const [kind, no] = f.replace('.png', '').split('-');
  const img = load(join(DIR, arm, f));
  items.push({ arm, kind, no: +no, file: `${arm}/${f}`, grid: img.grid, ...stats(img) });
}
const pairs = (list) => { const out = []; for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) out.push([list[i], list[j]]); return out; };
const avg = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : null);
const r2 = (v) => (v == null ? null : +v.toFixed(3));
const kinds = [...new Set(items.map((i) => i.kind))];
const result = { arms: {}, byKind: {}, items: items.map(({ grid, ...rest }) => rest) };
for (const arm of arms) {
  const mine = items.filter((i) => i.arm === arm);
  // ① 다양성: 같은 의뢰 안 시안끼리 거리
  const within = kinds.flatMap((k) => pairs(mine.filter((i) => i.kind === k)).map(([a, b]) => ({ pal: palDist(a.palette, b.palette), comp: compDist(a.grid, b.grid) })));
  // ② 의뢰가 달라도 비슷한가: 다른 의뢰 시안끼리 팔레트 거리 (구성은 크기가 달라 비교하지 않음)
  const across = pairs(mine).filter(([a, b]) => a.kind !== b.kind).map(([a, b]) => palDist(a.palette, b.palette));
  result.arms[arm] = {
    n: mine.length,
    diversityPalette: r2(avg(within.map((w) => w.pal))), diversityComposition: r2(avg(within.map((w) => w.comp))),
    acrossBriefPalette: r2(avg(across)),
    colorfulness: r2(avg(mine.map((i) => i.colorfulness))), colors: r2(avg(mine.map((i) => i.colors))), maxChroma: r2(avg(mine.map((i) => i.maxChroma))),
    whitespace: r2(avg(mine.map((i) => i.whitespace))), edgeDensity: r2(avg(mine.map((i) => i.edgeDensity))), lightRange: r2(avg(mine.map((i) => i.lightRange))),
  };
}
// 캔바 시안과 얼마나 다른가 (같은 의뢰 기준)
for (const k of kinds) {
  const c = items.find((i) => i.arm === 'canva' && i.kind === k);
  result.byKind[k] = {};
  for (const arm of arms.filter((a) => a !== 'canva')) {
    const mine = items.filter((i) => i.arm === arm && i.kind === k);
    result.byKind[k][arm] = c ? { vsCanvaPalette: r2(avg(mine.map((m) => palDist(m.palette, c.palette)))), vsCanvaComposition: r2(avg(mine.map((m) => compDist(m.grid, c.grid)))) } : null;
  }
}
writeFileSync(join(DIR, 'metrics.json'), JSON.stringify(result, null, 1));
console.table(result.arms);
console.log(JSON.stringify(result.byKind));
