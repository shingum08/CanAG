// PT 랜덤 합성(12/22) — 운영자: "레이어화해서 랜덤한 디자인으로 응용하는 것까지".
//   node scripts/pt/synth-random.mjs [개수=6] [씨앗=1]
// 한 덱 = 주제(synth-topics) × 판(FRAMES) × 상징 도형(SHAPES) × 창고 배색(palettes-pt.json) × 글꼴 × 쪽 고르기.
// 규칙: ① 원본에 있던 (판, 도형) 짝은 뽑지 않는다 ② 배색은 창고에서 고르되 주제 색(hue)과 가까운 것만(색은 콘텐츠를 따른다)
//       ③ 같은 (주제, 판, 도형)은 다시 뽑지 않는다 ④ 표지 처음 · 마무리 끝, 가운데 쪽은 순서 유지하며 4~5장.
// 결과: workspace/pt/synth-rand/<id>/NN-type.{html,png}, 기록 data/pt/synth-random.jsonl(커밋). 레이어화: node scripts/layer/batch.mjs synth
import fs from 'fs';
import { renderWith } from './ptkit.mjs';
import { pageHtml, ORIGINAL, FRAMES, SHAPES } from './synth.mjs';
import { TOPICS } from './synth-topics.mjs';
const ROOT = '/home/claude/canag';
const N = +(process.argv[2] || 6), SEED = +(process.argv[3] || 1);
let st = SEED >>> 0; const rnd = () => { st = (st + 0x6d2b79f5) >>> 0; let x = st; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)];

// ---- 색 도구 ----
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const hex = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('');
const mix = (a, b, k) => hex(rgb(a).map((v, i) => v * (1 - k) + rgb(b)[i] * k));
function hsl(h) { const [r, g, b] = rgb(h), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1)); let hh = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(hh * 60 + 360) % 360, s, l]; }
const hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
const lum = (h) => rgb(h).map((v) => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };

// 창고 배색 → 주제에 맞는 테마. 주제 색과 hue 35° 안의 '주인공 색'이 있는 배색만.
// 창고 = PT 배색(palettes-pt.json) + 분위기 카드 배색(library/moods). PT 배색을 먼저(2배 가중) 쓴다.
const PT = JSON.parse(fs.readFileSync(`${ROOT}/data/moods/palettes-pt.json`)).map((x) => ({ id: x.id, colors: x.colors, w: 2 }));
const MOODS = fs.readdirSync(`${ROOT}/library/moods`).map((f) => JSON.parse(fs.readFileSync(`${ROOT}/library/moods/${f}`))).filter((m) => m.palette?.colors?.length).map((m) => ({ id: m.id, colors: m.palette.colors, w: 1 }));
const STORE = [...PT, ...PT, ...MOODS];
function themeFrom(pal, topic) {
  const th = hsl(topic.t.main)[0];
  const cands = pal.colors.map((c) => c.hex).filter((h) => { const [hh, s, l] = hsl(h); return s > .3 && l > .22 && l < .58 && hueGap(hh, th) < 35 && contrast(h, '#ffffff') >= 3.2; });
  if (!cands.length) return null;
  const main = cands.sort((a, b) => hueGap(hsl(a)[0], th) - hueGap(hsl(b)[0], th))[0];
  const others = pal.colors.map((c) => c.hex).filter((h) => h !== main && hsl(h)[1] > .25 && hsl(h)[2] > .3 && hsl(h)[2] < .75);
  const mid = others.find((h) => hueGap(hsl(h)[0], hsl(main)[0]) < 50) || mix(main, '#ffffff', .3);
  const accent = others.find((h) => hueGap(hsl(h)[0], hsl(main)[0]) > 60) || topic.t.accent;
  const dark = pal.colors.map((c) => c.hex).find((h) => hsl(h)[2] < .2) || mix(main, '#000000', .72);
  return { main, mid, accent, ink: dark, ink2: mix(dark, '#ffffff', .38), soft: mix(main, '#ffffff', .74), soft2: mix(main, '#ffffff', .6), pale: mix(main, '#ffffff', .92), bgOut: mix(mix(main, '#ffffff', .9), '#eeeeee', .5), paper: '#ffffff', tab: mix(main, '#ffffff', .8) };
}
// 주제 성격에 맞는 제목 글꼴 후보(읽기 어려운 장식 글꼴 금지)
const FONTS = { h1: ['Gothic A1', 'IBM Plex Sans KR', 'Do Hyeon'], h2: ['Hahmlet', 'Nanum Myeongjo', 'Gowun Batang'], h3: ['Jua', 'Do Hyeon', 'Gowun Dodum'], h4: ['Do Hyeon', 'Black Han Sans', 'Gothic A1'], h5: ['IBM Plex Sans KR', 'Gowun Dodum', 'Noto Sans KR'], h6: ['Gowun Dodum', 'Jua', 'Hahmlet'] };
const KICK = { contents: 'Contents', cards: 'Overview', process: 'Process', compare: 'Before & After', center: 'Core', stats: 'Numbers', chart: 'Data', photoText: 'Story' };

const used = new Set(), log = [];
let tries = 0;
while (log.length < N && tries++ < 500) {
  const topic = pick(TOPICS), frame = pick(Object.keys(FRAMES)), shape = pick(Object.keys(SHAPES));
  const key = `${topic.id}|${frame}|${shape}`;
  if (ORIGINAL.includes(`${frame}|${shape}`) || used.has(key) || (frame === topic.frame && shape === topic.shape)) continue;
  const fits = STORE.map((p) => [p, themeFrom(p, topic)]).filter((x) => x[1]);
  if (!fits.length) continue;
  const [pal, col] = pick(fits); used.add(key);
  const head = pick(FONTS[topic.id] || [topic.t.head]);
  const t = { ...topic.t, ...col, head, coverW: ['Hahmlet', 'Nanum Myeongjo', 'Gowun Batang', 'Gowun Dodum', 'Jua', 'Do Hyeon', 'Black Han Sans'].includes(head) ? 400 : 700 };
  const all = topic.pages(topic.photos), mids = all.slice(1, -1).filter(() => rnd() < .8).slice(0, 5);
  const pages = [all[0], ...(mids.length >= 3 ? mids : all.slice(1, 4)), all.at(-1)].map((p, i, a) => ({ ...p,
    kick: p.kick || (p.type in KICK ? KICK[p.type] : p.kick), page: String(i).padStart(2, '0'), num: frame === 'halo' && i && i < a.length - 1 ? String(i).padStart(2, '0') : undefined,
    tabs: frame === 'folder' ? (topic.id === 'h2' ? p.tabs : ['PLAN', 'CORE', 'NEXT']) : p.tabs, tabOn: frame === 'folder' ? Math.min(2, Math.floor(i / 2)) : p.tabOn, shards: p.type === 'cover' || p.type === 'closing' }));
  const id = `r${SEED}-${String(log.length + 1).padStart(2, '0')}`;
  const out = await renderWith((p) => pageHtml(t, frame, shape, p), pages, `${ROOT}/workspace/pt/synth-rand/${id}`);
  const over = out.filter((x) => x.over).map((x) => x.png.split('/').pop());
  const rec = { id, seed: SEED, topic: topic.topic, frame, frameFrom: FRAMES[frame].from, shape, shapeFrom: SHAPES[shape].from, palette: pal.id, main: t.main, head, pages: pages.map((p) => p.type), over };
  log.push(rec); console.log(id, topic.id, `${frame}(${rec.frameFrom}) × ${shape}(${rec.shapeFrom})`, pal.id, t.main, head, pages.length, '넘침', over.join(' ') || '없음');
}
fs.appendFileSync(`${ROOT}/data/pt/synth-random.jsonl`, log.map((x) => JSON.stringify({ ...x, date: '2026-12-22' })).join('\n') + '\n');
