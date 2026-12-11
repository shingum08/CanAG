// 템플릿 생성기 (AI 0): 구성 카드 16종 × 분위기 카드 × 주제·그림 → 한 장짜리 템플릿 HTML
//
//   node scripts/templates/generate.mjs --count 320 --keep 200 --seed 7 [--out workspace/tplgen]
//
// 단계: 후보 만들기 → 그림 처리(scripts/images/treat.py) → 브라우저로 그리기 → 자동 검수(scripts/qa/check.mjs)
//       → 오류 없는 것 중 구성·주제·분위기가 고르게 섞이게 --keep 개 고르기 → manifest.json
// 그림 풀: workspace/templates-pool.json (주제별 그림과 출처), 누끼: workspace/tplgen/cut/<해시>.png (+ cut.log 면적 비율)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { loadMoods, pickMoods, rng } from '../../src/mood.mjs';
import { openBrowser } from '../../src/browser.mjs';
import { checkFile } from '../qa/check.mjs';
import { LAYOUTS, bgFx } from './layouts.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const a = Object.fromEntries(process.argv.slice(2).reduce((m, v, i, arr) => (v.startsWith('--') && m.push([v.slice(2), arr[i + 1]]), m), []));
const COUNT = +(a.count || 320), KEEP = +(a.keep || 200), SEED = a.seed || 7, PREFIX = a.prefix || 't';
const OUT = path.resolve(ROOT, a.out || 'workspace/tplgen');
for (const d of ['html', 'img', 'png', 'qa', 'thumb']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const r = rng(SEED);
const pick = (arr) => arr[Math.floor(r() * arr.length)];

const themes = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/templates/themes.json'), 'utf8')).themes;
const pool = JSON.parse(fs.readFileSync(path.join(ROOT, 'workspace/templates-pool.json'), 'utf8'));
const comps = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/compositions.json'), 'utf8')).compositions;
const cutFrac = Object.fromEntries(fs.existsSync(path.join(OUT, 'cut.log')) ? fs.readFileSync(path.join(OUT, 'cut.log'), 'utf8').trim().split('\n').map((l) => l.split(' ')).filter((x) => x.length === 3).map(([, h, f]) => [h, +f]) : []);
const hashOf = (f) => crypto.createHash('md5').update(f).digest('hex').slice(0, 10);
const moodsAll = loadMoods();
const SIZES = [{ id: 'poster', W: 1080, H: 1528 }, { id: 'insta', W: 1080, H: 1350 }];

// 읽기 쉬운 한글 작은 글꼴 (분위기 카드의 한글 글꼴이 장식체일 때 작은 글자용)
const SMALL_SERIF = 'Nanum Myeongjo', SMALL_SANS = 'IBM Plex Sans KR';
const DECOR_KO = /Moirai|Black And White Picture|Kirang|Dokdo|Bagel|Dongle|Yeon Sung|Nanum Brush|Grandiflora|Gugi|Orbit|Single Day|Cute Font|Hi Melody|East Sea|Stylish/i;

function fontsFor(m) {
  const disp = m.fonts.display.family, ko = m.fonts.korean.family;
  const serif = /serif/i.test(m.fonts.korean.category || '') && !/sans/i.test(m.fonts.korean.category || '');
  const small = DECOR_KO.test(ko) ? (serif ? SMALL_SERIF : SMALL_SANS) : ko;
  const fams = [...new Set([disp, ko, small, SMALL_SANS])];
  const href = 'https://fonts.googleapis.com/css2?' + fams.map((f) => 'family=' + f.replace(/ /g, '+')).join('&') + '&display=swap';
  return { href, f: { disp: `'${disp}',sans-serif`, ko: `'${ko}','${SMALL_SANS}',sans-serif`, small: `'${small}','${SMALL_SANS}',sans-serif`, koRead: DECOR_KO.test(ko) ? `'${small}','${SMALL_SANS}',sans-serif` : `'${ko}','${SMALL_SANS}',sans-serif`, dispW: m.fonts.display.weight || 400 }, fams };
}

// 분위기 카드의 사진 처리 꼬리표 → treat.py 옵션
function treatOps(m, W, H) {
  const tags = new Set(m.image?.tags || []); const p = m.palette;
  const dark = p.tone === 'dark' ? p.bg : p.ink, light = p.tone === 'dark' ? p.ink : p.bg;
  if (tags.has('halftonePhoto')) return ['--halftone', `${Math.round(W / 120)},${dark},${light}`];
  if (tags.has('duotone')) return ['--duotone', `${dark},${p.accent}`, '--contrast', '1.1'];
  if (tags.has('glitchPhoto')) return ['--duotone', `${dark},${p.support || p.accent}`, '--grain', '0.08'];
  if (tags.has('gray')) return ['--mono', '--contrast', '1.15', '--grain', '0.03'];
  if (tags.has('grainPhoto')) return ['--grain', '0.09', '--contrast', '1.05'];
  if (tags.has('tinted') || tags.has('overlay')) return ['--tint', `${p.accent},0.22`];
  return ['--contrast', '1.04'];
}
const treatCache = new Map();
function treated(file, ops) {
  const key = hashOf(file + ops.join(' '));
  const out = path.join(OUT, 'img', key + '.jpg');
  if (!fs.existsSync(out) && !treatCache.has(key)) {
    const res = spawnSync('python3', [path.join(ROOT, 'scripts/images/treat.py'), path.join(ROOT, file), out, ...ops], { encoding: 'utf8' });
    if (res.status !== 0) throw new Error('treat 실패 ' + file + ' ' + res.stderr.slice(-300));
    treatCache.set(key, 1);
  }
  return fs.existsSync(out) ? '../img/' + key + '.jpg' : '../img/' + key + '.png';
}

// ---- 1) 후보 만들기 ----
const moodPools = {};
for (const t of themes) moodPools[t.id] = pickMoods({ brief: t.brief, n: 40, seed: SEED + t.id, moods: moodsAll });
const cands = [];
const usedCombo = new Set();
for (let i = 0; cands.length < COUNT && i < COUNT * 5; i++) {
  const t = themes[cands.length % themes.length];
  const comp = pick(comps);
  const m = pick(moodPools[t.id]);
  const size = SIZES[r() < 0.55 ? 0 : 1];
  const combo = `${t.id}|${comp.id}|${m.id}`;
  if (usedCombo.has(combo)) continue; usedCombo.add(combo);
  const items = pool[t.id] || []; if (!items.length) continue;
  const order = [...items].sort(() => r() - 0.5);
  const main = order[0];
  // 누끼가 필요한 구성은 누끼가 쓸 만한 그림(면적 4~75%)을 고른다
  let cut = null;
  if (['comp-cutout-hero', 'comp-big-number'].includes(comp.id)) {
    const ok = order.filter((it) => { const fr = cutFrac[hashOf(it.file)]; return fr > 0.04 && fr < 0.75; });
    if (ok.length) cut = ok[0];
  }
  cands.push({ id: `${PREFIX}${String(cands.length + 1).padStart(3, '0')}`, theme: t, comp, mood: m, size, main, extra: order.slice(1, 3), cut });
}
console.log('후보', cands.length);

// ---- 2) HTML 쓰기 ----
for (const c of cands) {
  const { W, H } = c.size; const m = c.mood; const p = m.palette;
  const { href, f } = fontsFor(m);
  const ops = treatOps(m, W, H);
  const img = treated(c.main.file, ops);
  const imgs = [img, ...c.extra.map((it) => treated(it.file, ops))];
  const cut = c.cut ? '../cut/' + hashOf(c.cut.file) + '.png' : null;
  const fx = new Set((m.effects || []).map((e) => e.id));
  const ctx = { W, H, pal: { bg: p.bg, ink: p.ink, accent: p.accent, support: p.support || p.accent, tone: p.tone }, f, fx, t: c.theme, img, imgs, cut, r, tags: new Set(m.image?.tags || []) };
  const { css, html } = LAYOUTS[c.comp.id](ctx);
  const doc = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><link rel="stylesheet" href="${href}">
<style>*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;background:${p.bg};color:${p.ink};position:relative;overflow:hidden;font-family:${f.small}}
img{display:block}.grain{position:absolute;inset:0;z-index:45;pointer-events:none;opacity:.18;background-image:radial-gradient(rgba(0,0,0,.6) 1px,transparent 1px);background-size:3px 3px}${css}</style></head>
<body data-template="${c.id}" data-comp="${c.comp.id}" data-mood="${m.id}">${bgFx(ctx)}${html}
<script>document.fonts.ready.then(()=>{for(const el of document.querySelectorAll('.fit')){let s=parseFloat(getComputedStyle(el).fontSize);while((el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)&&s>14){s-=Math.max(1,s*0.04);el.style.fontSize=s+'px'}}document.body.dataset.ready=1})</script></body></html>`;
  fs.writeFileSync(path.join(OUT, 'html', c.id + '.html'), doc);
  c.fontsUsed = { display: m.fonts.display, korean: m.fonts.korean };
}

// ---- 3) 그리기 + 검수 ----
const b = await openBrowser();
const results = [];
const qaSize = (c) => [c.size.W, c.size.H];
for (const c of cands) {
  const file = path.join(OUT, 'html', c.id + '.html');
  try {
    const page = await b.newPage({ viewport: { width: c.size.W, height: c.size.H } });
    await page.goto(pathToFileURL(file).href, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(OUT, 'png', c.id + '.png') });
    await page.close();
    const q = await checkFile(b, file, { size: qaSize(c), must: [c.theme.ko, c.theme.date], outDir: path.join(OUT, 'qa') });
    c.qa = { pass: q.pass, errors: q.errors, warns: q.warns, kinds: [...new Set(q.issues.map((i) => i.kind))] };
  } catch (e) { c.qa = { pass: false, errors: 99, warns: 0, kinds: ['그리기 실패: ' + e.message.slice(0, 80)] }; }
  results.push(c);
  if (results.length % 20 === 0) console.log('검수', results.length, '/', cands.length, '통과', results.filter((x) => x.qa.pass).length);
}
await b.close();

// ---- 4) 고르기: 오류 0, 주의 적은 순, 구성·주제·분위기 카테고리 고르게 ----
const passed = results.filter((c) => c.qa.pass).sort((x, y) => x.qa.warns - y.qa.warns);
const cnt = { comp: {}, theme: {}, cat: {} };
const capComp = Math.ceil(KEEP / comps.length) + 3, capTheme = Math.ceil(KEEP / themes.length) + 3;
const kept = [];
for (const c of passed) {
  if (kept.length >= KEEP) break;
  if ((cnt.comp[c.comp.id] || 0) >= capComp || (cnt.theme[c.theme.id] || 0) >= capTheme) continue;
  kept.push(c); for (const [k, v] of [['comp', c.comp.id], ['theme', c.theme.id], ['cat', c.mood.category]]) cnt[k][v] = (cnt[k][v] || 0) + 1;
}
for (const c of passed) if (kept.length < KEEP && !kept.includes(c)) kept.push(c);

const manifest = {
  at: new Date().toISOString(), seed: SEED, candidates: results.length, passed: passed.length, kept: kept.length,
  counts: cnt, failKinds: results.filter((c) => !c.qa.pass).flatMap((c) => c.qa.kinds).reduce((m, k) => (m[k] = (m[k] || 0) + 1, m), {}),
  items: kept.map((c) => ({
    id: c.id, size: c.size.id, W: c.size.W, H: c.size.H, theme: c.theme.id, comp: c.comp.id, compName: c.comp.name,
    mood: c.mood.id, moodName: c.mood.name, category: c.mood.category, palette: { bg: c.mood.palette.bg, ink: c.mood.palette.ink, accent: c.mood.palette.accent, support: c.mood.palette.support, source: c.mood.palette.source?.credit },
    fonts: c.fontsUsed, effects: (c.mood.effects || []).map((e) => e.id), imageTags: c.mood.image?.tags || [],
    images: [c.main, ...c.extra, ...(c.cut ? [c.cut] : [])].map((it) => ({ file: it.file, source: it.source, credit: it.credit, page: it.page, license: it.license })),
    qa: c.qa,
  })),
};
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 1));
console.log('끝: 후보', results.length, '통과', passed.length, '고름', kept.length, JSON.stringify(manifest.failKinds));
