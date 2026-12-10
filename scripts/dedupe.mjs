// 너무 비슷한 것 묶기 (AI 0). 측정값 거리로 무리를 만들고 무리마다 대표 하나만 남긴다.
// 결과: data/dedupe.json  { threshold, kept:[id], groups:[{keep, drop:[id], dist}] , bySource }
// 사용: node scripts/dedupe.mjs [--threshold 0.12]
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const T = +(args[args.indexOf('--threshold') + 1] || 0) || 0.12;

const MDIR = join(ROOT, 'data/measurements');
const items = readdirSync(MDIR).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(MDIR, f), 'utf8')))
  .filter((m) => !(m.warnings || []).length);

// 구역 순서 차이 (편집 거리, 0~1)
function seqDist(a, b) {
  const n = a.length, m = b.length;
  if (!n || !m) return 1;
  const d = Array.from({ length: n + 1 }, (_, i) => [i, ...Array(m).fill(0)]);
  for (let j = 1; j <= m; j++) d[0][j] = j;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[n][m] / Math.max(n, m);
}
export function distance(a, b) {
  const v = Math.sqrt(a.vector.reduce((s, x, i) => s + (x - b.vector[i]) ** 2, 0) / a.vector.length);
  return +(0.7 * v + 0.3 * seqDist(a.pc.sequence, b.pc.sequence) * 0.5).toFixed(4);
}

// 출처가 적은 쪽을 먼저 대표로 (한 출처에 몰리지 않게)
const srcCount = items.reduce((m, x) => ((m[x.source] = (m[x.source] || 0) + 1), m), {});
items.sort((a, b) => srcCount[a.source] - srcCount[b.source] || a.id.localeCompare(b.id));
const kept = [], groups = [];
for (const it of items) {
  let best = null;
  for (const k of kept) { const d = distance(it, k); if (d < T && (!best || d < best.d)) best = { k, d }; }
  if (best) { const g = groups.find((g) => g.keep === best.k.id); g.drop.push({ id: it.id, dist: best.d }); }
  else { kept.push(it); groups.push({ keep: it.id, drop: [] }); }
}
const bySource = kept.reduce((m, x) => ((m[x.source] = (m[x.source] || 0) + 1), m), {});
const byKind = kept.reduce((m, x) => ((m[x.kind] = (m[x.kind] || 0) + 1), m), {});
// 가장 가까운 쌍 거리의 분포(문턱 정하는 참고용)
const nn = items.map((a) => Math.min(...items.filter((b) => b !== a).map((b) => distance(a, b))));
nn.sort((a, b) => a - b);
const q = (p) => +nn[Math.floor((nn.length - 1) * p)]?.toFixed(3);
const out = { threshold: T, total: items.length, kept: kept.map((k) => k.id), bySource, byKind, nearestNeighbor: { p10: q(0.1), p50: q(0.5), p90: q(0.9) }, groups: groups.filter((g) => g.drop.length) };
writeFileSync(join(ROOT, 'data/dedupe.json'), JSON.stringify(out, null, 1));
console.log(`전체 ${items.length} → 남김 ${kept.length} (문턱 ${T})`, bySource, byKind, '가장 가까운 이웃 거리', out.nearestNeighbor);
