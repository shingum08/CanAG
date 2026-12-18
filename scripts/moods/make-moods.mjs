// 분위기 카드 만들기 (AI 0). 팔레트 하나마다 카드 하나. 글꼴·사진 처리·모서리는 규칙에 따라 시드로 섞는다(다시 돌려도 같은 결과).
// 입력: data/moods/fonts.json, data/moods/palettes.json, data/measurements(사진 처리 꼬리표가 얼마나 드문지)
// 결과: library/moods/<id>.json   (data/moods/chosen.json 이 있으면 대표님이 고른 것에 chosen: true)
// 사용: node scripts/moods/make-moods.mjs
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { MOOD_DIR, rng } from '../../src/mood.mjs';

const ROOT = resolve(import.meta.dirname, '../..');
const fonts = JSON.parse(readFileSync(join(ROOT, 'data/moods/fonts.json'), 'utf8'));
const pals = [
  ...JSON.parse(readFileSync(join(ROOT, 'data/moods/palettes.json'), 'utf8')).map((p) => ({ ...p, from: 'museum' })),
  ...(existsSync(join(ROOT, 'data/moods/palettes-wada.json')) ? JSON.parse(readFileSync(join(ROOT, 'data/moods/palettes-wada.json'), 'utf8')).map((p) => ({ ...p, from: 'wada' })) : []),
  ...(existsSync(join(ROOT, 'data/moods/palettes-pt.json')) ? JSON.parse(readFileSync(join(ROOT, 'data/moods/palettes-pt.json'), 'utf8')).map((p) => ({ ...p, from: 'pt' })) : []), // 12/18 PT 레퍼런스 배색(창고에 없던 조합만)
];
const chosen = new Set(existsSync(join(ROOT, 'data/moods/chosen.json')) ? JSON.parse(readFileSync(join(ROOT, 'data/moods/chosen.json'), 'utf8')).ids : []);

// 사진 처리 꼬리표: 흔한 것(꽉 찬 사진·사진 위 글자·크기 대비)은 빼고, 드문 것일수록 자주 나오게
const MDIR = join(ROOT, 'data/measurements');
const freq = {};
let total = 0;
for (const f of readdirSync(MDIR).filter((x) => x.endsWith('.json'))) {
  const m = JSON.parse(readFileSync(join(MDIR, f), 'utf8'));
  if ((m.warnings || []).length || !m.pc.imageDesign) continue;
  total++;
  for (const t of m.pc.imageDesign.tags) freq[t] = (freq[t] || 0) + 1;
}
const IMG = ['circle', 'rounded', 'shaped', 'overlap', 'rotated', 'overlay', 'gray', 'tinted', 'cutout', 'illus', 'shadow', 'portrait'];
const imgWeight = Object.fromEntries(IMG.map((t) => [t, Math.log(total / Math.max(1, freq[t] || 1)) + 0.3]));
// 같이 쓰면 어색한 조합
const CLASH = [['gray', 'tinted'], ['circle', 'shaped'], ['cutout', 'overlay'], ['illus', 'gray']];

// 글자 대비 보정: 본문은 7:1 이상(WCAG AAA). 모자라면 글자를 흑/백 쪽으로, 그래도 모자라면 바탕을 밝게/어둡게.
const toRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const L = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const CR = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
function safeRoles(ro) {
  let bg = toRgb(ro.bg), ink = toRgb(ro.ink);
  if (CR(bg, ink) < 7) { const k = [17, 17, 17], w = [246, 244, 238]; ink = CR(bg, k) >= CR(bg, w) ? k : w; }
  for (let i = 0; i < 12 && CR(bg, ink) < 7; i++) bg = L(ink) < 0.5 ? bg.map((v) => v + (255 - v) * 0.15) : bg.map((v) => v * 0.85);
  return { ...ro, bg: toHex(bg), ink: toHex(ink), inkContrast: +CR(bg, ink).toFixed(1), accentContrast: +CR(bg, toRgb(ro.accent)).toFixed(1), tone: L(bg) >= 0.4 ? 'light' : 'dark' };
}

// 글자로 읽을 수 없는 글꼴(바코드·아이콘·가림 글꼴 등)은 빼다
const UNREADABLE = /barcode|icons?\b|emoji|symbol|redacted|^flow |linefont|wavefont|blank|bitmap|tiny5|jersey|rubik (doodle|maze|puddles|microbe|glitch|burned|wet paint)/i;

const wpick = (r, items, w) => { const s = items.reduce((a, x) => a + w(x), 0); let t = r() * s; for (const x of items) { t -= w(x); if (t <= 0) return x; } return items[items.length - 1]; };
const pickOne = (r, list) => list[Math.floor(r() * list.length)];

mkdirSync(MOOD_DIR, { recursive: true });
for (const f of readdirSync(MOOD_DIR)) if (/^mood-(aic|wada|pt)-/.test(f)) rmSync(join(MOOD_DIR, f)); // 클래식 카드만 다시 만든다
const usedDisplay = new Map();
let n = 0;
for (const p of pals) {
  const r = rng(`mood-${p.id}`);
  const dark = safeRoles(p.roles).tone === 'dark', vivid = p.meanSat >= 0.35;
  // 제목 글꼴 갈래: 색의 성격에 따라 무게를 다르게 (밝고 차분하면 세리프, 어둡고 강하면 디스플레이·고정폭)
  const catW = { Serif: dark ? 1 : vivid ? 1.2 : 2.2, Display: vivid ? 2 : dark ? 1.6 : 0.9, 'Sans Serif': 1.4, Monospace: dark ? 1 : 0.5 };
  const cat = wpick(r, Object.keys(catW), (c) => catW[c]);
  const dpool = fonts.display.filter((f) => f.category === cat && !UNREADABLE.test(f.family));
  // 같은 제목 글꼴이 너무 자주 나오지 않게 (이미 쓴 횟수만큼 덜 뽑힘)
  const display = wpick(r, dpool, (f) => 1 / (1 + 2 * (usedDisplay.get(f.family) || 0)));
  usedDisplay.set(display.family, (usedDisplay.get(display.family) || 0) + 1);
  const bodyCat = cat === 'Serif' ? (r() < 0.65 ? 'Sans Serif' : 'Serif') : (r() < 0.5 ? 'Serif' : 'Sans Serif');
  const body = pickOne(r, fonts.body.filter((f) => f.category === bodyCat && f.family !== display.family));
  const koW = cat === 'Serif' ? { myeongjo: 6, gothic: 3, display: 1, hand: 0.3 } : cat === 'Display' ? { myeongjo: 1, gothic: 4, display: 5, hand: 1 } : { myeongjo: 2.5, gothic: 6, display: 1.5, hand: 0.5 };
  const koGroup = wpick(r, Object.keys(koW), (g) => koW[g]);
  const korean = pickOne(r, fonts.korean.filter((f) => f.group === koGroup));
  const dWeight = display.weights.length ? (cat === 'Display' ? display.weights[0] : display.weights.includes(700) && r() < 0.5 ? 700 : display.weights[Math.floor(r() * display.weights.length)]) : 400;
  // 사진 처리 1~2개 (10%는 사진 없이 글자와 색면만)
  const tags = [];
  if (r() >= 0.1) {
    tags.push(wpick(r, IMG, (t) => imgWeight[t]));
    if (r() < 0.6) {
      const second = wpick(r, IMG.filter((t) => t !== tags[0] && !CLASH.some(([a, b]) => (a === tags[0] && b === t) || (b === tags[0] && a === t))), (t) => imgWeight[t]);
      tags.push(second);
    }
  }
  const corners = wpick(r, ['직각(0px)', '살짝 둥글게(4px)', '둥글게(16px)', '알약 모양(완전히 둥근 끝)'], (c) => (tags.includes('rounded') && c.includes('16') ? 4 : 1));
  const rules = pickOne(r, ['굵은 가로줄(3px 이상)', '가는 실선(1px)', '선 없이 여백으로만', '점선', '색면으로 구역 나누기']);
  const a = p.artwork;
  const shortTitle = (a.title || '').replace(/\s*\(.*?\)\s*/g, ' ').trim().split(/\s+/).slice(0, 5).join(' ');
  const card = {
    id: `mood-${p.id}`,
    name: p.from === 'wada' ? `와다 배색 ${a.id} · ${p.colors.map((c) => c.name).slice(0, 2).join(' + ')}` : p.from === 'pt' ? `발표 배색 ${a.id} · ${a.title.split(' · ').slice(1).join(' · ')}` : `${shortTitle} · ${a.artist?.split(' ').slice(-1)[0] || ''}`.replace(/ · $/, ''),
    category: p.from === 'pt' ? 'presentation' : 'classic', categoryName: p.from === 'pt' ? '발표·비즈니스 배색' : '클래식·빈티지', effects: [],
    from: p.from, noImage: !!p.noImage,
    palette: { ...safeRoles(p.roles), colors: p.colors, meanSat: p.meanSat, query: p.query,
      source: { title: a.title, artist: a.artist, date: a.date, url: a.url, license: a.license, credit: a.credit } },
    fonts: {
      display: { family: display.family, category: display.category, weight: dWeight, license: display.license, license_url: display.license_url },
      body: { family: body.family, category: body.category, license: body.license, license_url: body.license_url },
      korean: { family: korean.family, group: korean.group, license: korean.license, license_url: korean.license_url },
    },
    image: { tags },
    shape: { corners, rules },
    avoidFonts: fonts.overused,
    chosen: chosen.has(`mood-${p.id}`),
  };
  writeFileSync(join(MOOD_DIR, `${card.id}.json`), JSON.stringify(card, null, 1));
  n++;
}
const top = [...usedDisplay.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
console.log(`분위기 카드 ${n}개, 제목 글꼴 ${usedDisplay.size}종 (가장 많이 쓴 것: ${top.map(([f, c]) => `${f} ${c}`).join(', ')})`);
