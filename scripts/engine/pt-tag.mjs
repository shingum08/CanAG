// PT 레이어 창고 777쪽에 이름표 붙이기 (12/23, AI 0).
//   node scripts/engine/pt-dump.mjs && node scripts/engine/pt-tag.mjs → data/engine/pt-tags.json
// 이름표 = 쓰임새(role) · 묶음 수(n) · 사진 수 · 글 자리(자리 이름 → 넣을 수 있는 글자 수). 원본 글은 넣지 않고 숫자만.
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../..');
const dump = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/engine/pt-decks.json'), 'utf8').replaceAll('@photo/', path.join(ROOT, 'workspace/photos') + '/'));
const LX = path.join(ROOT, 'workspace/layer/pt/index.json'); const layer = new Map((fs.existsSync(LX) ? JSON.parse(fs.readFileSync(LX)) : []).map((r) => [r.id, r]));
const ROLES = { // 쪽 종류 → 쓰임새. 여러 개면 앞이 으뜸
  cover: 'cover', contents: 'contents', toc: 'contents', index: 'contents', agenda: 'contents', welcome: 'contents', section: 'section', chapter: 'section',
  thanks: 'closing', closing: 'closing', end: 'closing', contact: 'closing', question: 'closing', qa: 'closing',
  compare: 'compare', beforeAfter: 'compare', before_after: 'compare', dodont: 'compare', two_cards: 'compare,points', ring_compare: 'compare',
  history: 'history', history5: 'history', timeline4: 'history,process', timeline: 'schedule', gantt: 'schedule', roadmap: 'schedule,process', timetable: 'schedule', quarters: 'schedule',
  swot: 'swot', pest: 'swot', quad: 'points', matrix: 'other', quadrant: 'other',
  stats: 'stats', stats4: 'stats', metrics: 'stats', kpi: 'stats', kpi2: 'stats', kpiSide: 'stats', growth: 'stats', results: 'stats', achieve: 'stats', diamonds: 'stats', effect: 'stats,points', goals2: 'points', people: 'stats',
  chart: 'chart', charts: 'chart', bars: 'chart', area: 'chart', donut: 'chart', donut2: 'chart', pie3d: 'chart', graph: 'chart', usage: 'chart', line_kpi: 'chart', perf: 'chart', market: 'chart',
  table: 'table', table_photo: 'table', table_side: 'table', table_full: 'table', info: 'facts', about: 'facts', overview: 'facts', profile: 'facts', photo_info: 'facts', rules: 'facts',
  org: 'team', team: 'team', teams: 'team', members: 'team', jobs6: 'team', roles: 'team',
  venn: 'relation', venn2: 'relation', venn3: 'relation', venn_line: 'relation', hub: 'relation', hub3: 'relation', hub4: 'relation', side_hub4: 'relation', mindmap4: 'relation', model6: 'relation', triangle: 'relation', dome: 'relation', pyramid: 'relation,points', layers: 'relation,points', branch: 'relation',
  text_photo: 'message', message: 'message', quote: 'message', quote_photo: 'message', photo_quote: 'message', photo_split: 'message', violet_split: 'message', quote_band: 'message', banner: 'message', text_banner: 'message', keyword: 'message', photo_band: 'message', longtext: 'message', intro: 'message', photo1: 'message', image: 'message', believe: 'message', mission: 'message', vision: 'message', brand2: 'points',
  issues: 'issues', issuesSide: 'issues', problems: 'issues,points', pains3: 'issues,points', challenges: 'issues', solutions: 'issues', interview: 'voices', reviews: 'voices', bubbles: 'voices', closing_: 'closing' };
const roleOf = (t) => (ROLES[t] || (/process|steps|cycle|flow|stairs|chevron|scurve/.test(t) ? 'process' : /image|photos|two_photos|portfolio|work|field|photoRows|rows$|events|clients|partners/.test(t) ? 'gallery,points' : /signature|colors|web|print|dont|shot/.test(t) ? 'other' : 'points')).split(',');
export const ICONS = new Set(fs.readFileSync(path.join(ROOT, 'scripts/pt/ptkit.mjs'), 'utf8').split('export const icon')[1].slice(0, 9000).matchAll(/\b([a-z]+): [`'"]</g).map((m) => m[1]));
const isPhoto = (v) => typeof v === 'string' && v.startsWith('/') && /\.(jpe?g|png|webp)$/i.test(v);
function fields(p) { const F = {}; let photos = 0;
  const add = (k, o) => { const f = F[k] ||= { kind: o.kind, len: 0 }; f.len = Math.max(f.len, o.len || 0); if (o.n) { f.n = Math.max(f.n || 0, o.n); } };
  const walk = (v, k) => { if (Array.isArray(v)) { const same = v.length && v.every((x) => typeof x === typeof v[0]) && (typeof v[0] === 'object' || v.length > 2 || !k.includes('[]')); add(k, { kind: 'list', n: v.length }); v.forEach((x, i) => walk(x, same ? k + '[]' : k + '.' + i)); }
    else if (v && typeof v === 'object') for (const [a, b] of Object.entries(v)) walk(b, k ? k + '.' + a : a);
    else if (isPhoto(v)) { photos++; add(k, { kind: 'photo' }); } else if (typeof v === 'number') add(k, { kind: 'number' }); else if (ICONS.has(v)) add(k, { kind: 'icon' }); else if (typeof v === 'string') add(k, { kind: 'text', len: v.length }); };
  for (const [k, v] of Object.entries(p)) if (k !== 'type' && k !== 'credit') walk(v, k); return { F, photos }; }
const pages = [], miss = [];
for (const [c, d] of Object.entries(dump)) for (const [deck, ps] of Object.entries(d.decks)) ps.forEach((p, i) => {
  const id = `${c}/${deck}/${String(i + 1).padStart(2, '0')}-${p.type}`, L = layer.get(id); if (!L) miss.push(id); const { F, photos } = fields(p);
  const n = Math.max(0, ...Object.values(F).map((f) => f.n || 0)); pages.push({ id, set: c, deck, type: p.type, role: roleOf(p.type), n, photos, layers: L?.layers, slots: F }); });
if (process.argv[1].endsWith('pt-tag.mjs')) {
  fs.writeFileSync(path.join(ROOT, 'data/engine/pt-tags.json'), '{"_설명":"PT 777쪽 이름표(12/23, scripts/engine/pt-tag.mjs). 원본 글 없음 — 자리 이름과 글자 수만","pages":[\n' + pages.map((p) => JSON.stringify(p)).join(',\n') + '\n]}\n');
  const cnt = {}; pages.forEach((p) => (cnt[p.role[0]] = (cnt[p.role[0]] || 0) + 1)); console.log(pages.length, '쪽', cnt, '아이콘', ICONS.size, '레이어 문서 없음', miss.length, miss.slice(0, 5));
}
