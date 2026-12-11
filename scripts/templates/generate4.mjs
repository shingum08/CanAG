// 템플릿 생성기 2차 (12/11 운영자 피드백 반영, AI 0) — docs/디자인-원칙.md
//   node scripts/templates/generate2.mjs --count 400 --keep 200 --seed v2 [--prefix v] [--out workspace/tplgen-v2]
// 1차와 다른 점
//  - 글꼴: 분위기 카드 글꼴 대신 주제의 "목소리"(data/templates/fonts.json)에서, 읽기 쉬운 글꼴만
//  - 색: 주제 color 모드 — image(그림에서 뽑은 색), mood(분위기 카드), mixed. hue 범위·꽃(원래 색) 지킴
//  - 그림 처리: 주제가 허용한 것만(꽃·음식·바다는 처리 없음, 망점 없음)
//  - 구성: 주제의 기운(dynamic/mid/static)에 맞는 구성만, 새 구성 12종 + 변형
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { loadMoods, pickMoods, rng } from '../../src/mood.mjs';
import { openBrowser } from '../../src/browser.mjs';
import { checkFile } from '../qa/check.mjs';
import { LAYOUTS, bgFx } from './layouts.mjs';
import { LAYOUTS2, BY_ENERGY, LAYOUT_NAMES } from './layouts2.mjs';
import { freeLayout } from './layouts3.mjs';
import { RECIPES, fontHref, finishPal, AFFINITY } from './typeset.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const a = Object.fromEntries(process.argv.slice(2).reduce((m, v, i, arr) => (v.startsWith('--') && m.push([v.slice(2), arr[i + 1]]), m), []));
const COUNT = +(a.count || 400), KEEP = +(a.keep || 200), SEED = a.seed || 'v2', PREFIX = a.prefix || 'v';
const OUT = path.resolve(ROOT, a.out || 'workspace/tplgen-v2');
for (const d of ['html', 'img', 'png', 'qa']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const CUTDIR = path.join(ROOT, 'workspace/tplgen/cut');
const r = rng(SEED);
const pick = (arr) => arr[Math.floor(r() * arr.length)];
const ALL = { ...LAYOUTS, ...LAYOUTS2, free: freeLayout };
// 2차 평가에서 디자인 좋음이 낮았던 구성은 뺀다(big-number 1/6, stacked-two 2/7, grid-info 2/7)
const DROP = new Set(['comp-big-number', 'n-stacked-two', 'comp-grid-info']);
const FREE_SHARE = +(a.free ?? 1);
const recipeUse = {};

const themes = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/templates/themes.json'), 'utf8')).themes;
const voices = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/templates/fonts.json'), 'utf8')).voices;
const pool = JSON.parse(fs.readFileSync(path.join(ROOT, 'workspace/templates-pool.json'), 'utf8'));
const compNames = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/compositions.json'), 'utf8')).compositions.map((c) => [c.id, c.name]));
Object.assign(compNames, LAYOUT_NAMES);
const cutFrac = Object.fromEntries(fs.readFileSync(path.join(ROOT, 'workspace/tplgen/cut.log'), 'utf8').trim().split('\n').map((l) => l.split(' ')).filter((x) => x.length === 3).map(([, h, f]) => [h, +f]));
const hashOf = (f) => crypto.createHash('md5').update(f).digest('hex').slice(0, 10);
const moodsAll = loadMoods();
const SIZES = [{ id: 'poster', W: 1080, H: 1528 }, { id: 'insta', W: 1080, H: 1350 }];

// ---- 색 계산 ----
const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgb2hex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
function rgb2hsl([r, g, b]) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
function hsl2rgb([h, s, l]) { const k = (n) => (n + h / 30) % 12, A = s * Math.min(l, 1 - l), f = (n) => l - A * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [f(0) * 255, f(8) * 255, f(4) * 255]; }
const lin = (c) => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
const lum = (h) => { const [r, g, b] = hex2rgb(h); return .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b); };
const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const withL = (hex, l) => { const [h, s] = rgb2hsl(hex2rgb(hex)); return rgb2hex(hsl2rgb([h, s, l])); };
// 대비가 need 이상 되도록 밝기만 움직임(색상은 지킴)
function fitContrast(fg, bg, need) {
  if (cr(fg, bg) >= need) return fg;
  const [h, s, l] = rgb2hsl(hex2rgb(fg)); const dark = lum(bg) > .35;
  for (let i = 1; i <= 20; i++) { const nl = dark ? l - i * .04 : l + i * .04; if (nl < 0 || nl > 1) break; const c = rgb2hex(hsl2rgb([h, s, nl])); if (cr(c, bg) >= need) return c; }
  return dark ? '#111111' : '#f7f5f0';
}
const hueIn = (h, [lo, hi]) => h >= lo && h <= hi;

function paletteFromImage(item, theme, wantDark) {
  const cols = item.colors || [];
  const vivid = [...cols].filter((c) => c.s > .3 && c.l > .2 && c.l < .8 && c.share > .02 && (!theme.hue || hueIn(c.h, theme.hue))).sort((x, y) => y.s * Math.sqrt(y.share) - x.s * Math.sqrt(x.share));
  const base = cols[0]?.hex || '#888888';
  const [bh, bs] = rgb2hsl(hex2rgb(base));
  let bg = wantDark ? rgb2hex(hsl2rgb([bh, Math.min(bs, .35), .1])) : rgb2hex(hsl2rgb([bh, Math.min(bs, .3), .94]));
  if (theme.hue && !wantDark) { const blue = vivid[0]; if (blue) bg = withL(blue.hex, .93); }
  let accent = vivid[0]?.hex || (theme.hue ? '#1f8fc0' : wantDark ? '#e8b04a' : '#b4532a');
  accent = fitContrast(accent, bg, 3.2);
  const ink = wantDark ? withL(bg, .95) : withL(bg, .1);
  return { bg, ink: fitContrast(ink, bg, 7), accent, support: vivid[1]?.hex || accent, tone: wantDark ? 'dark' : 'light', source: '그림에서 뽑은 색' };
}
function paletteFromMood(m) { const p = m.palette; return { bg: p.bg, ink: p.ink, accent: fitContrast(p.accent, p.bg, 3), support: p.support || p.accent, tone: p.tone, source: p.source?.credit || m.name }; }
function finish(p) {
  const onAccent = cr('#111111', p.accent) >= cr('#fafaf8', p.accent) ? '#111111' : '#fafaf8';
  const paper = p.tone === 'dark' ? '#f4f1ea' : withL(p.bg, Math.min(.98, rgb2hsl(hex2rgb(p.bg))[2] + .04));
  return { ...p, onAccent, accentOnDark: fitContrast(p.accent, '#111111', 4.5), paper, inkOnPaper: '#1a1a1a', accentOnPaper: fitContrast(p.accent, paper, 4) };
}

// ---- 그림 처리 ----
function treatOps(kind, p) {
  const dark = p.tone === 'dark' ? p.bg : p.ink, light = p.tone === 'dark' ? p.ink : p.bg;
  if (kind === 'gray') return ['--mono', '--contrast', '1.12'];
  if (kind === 'duotone') return ['--duotone', `${dark},${p.accent}`, '--contrast', '1.08'];
  if (kind === 'tint') return ['--tint', `${p.accent},0.14`];
  if (kind === 'grain') return ['--grain', '0.06'];
  return [];
}
function treated(file, ops) {
  if (!ops.length) return '../../' + path.relative(path.join(ROOT, 'workspace'), path.join(ROOT, file)).replace(/\\/g, '/');
  const key = hashOf(file + ops.join(' '));
  const out = path.join(OUT, 'img', key + '.jpg'), outPng = out.replace(/\.jpg$/, '.png');
  if (!fs.existsSync(out) && !fs.existsSync(outPng)) {
    const res = spawnSync('python3', [path.join(ROOT, 'scripts/images/treat.py'), path.join(ROOT, file), out, ...ops], { encoding: 'utf8' });
    if (res.status !== 0) throw new Error('treat 실패 ' + file + ' ' + res.stderr.slice(-300));
  }
  return fs.existsSync(out) ? '../img/' + key + '.jpg' : '../img/' + key + '.png';
}
function moodTreat(m, theme) {
  const tags = new Set(m?.image?.tags || []);
  const want = tags.has('duotone') || tags.has('glitchPhoto') ? 'duotone' : tags.has('gray') ? 'gray' : tags.has('tinted') || tags.has('overlay') ? 'tint' : tags.has('grainPhoto') ? 'grain' : 'none';
  return theme.treat.includes(want) ? want : (r() < .35 && theme.treat.includes('tint') ? 'tint' : 'none');
}

// ---- 글꼴 ----
function fontsFromVoice(vName) {
  const v = voices[vName]; const [df, dw] = pick(v.display); const [kf, kw] = pick(v.korean);
  const small = /Myeongjo|Batang|Song Myung|Hahmlet/.test(kf) ? ['Nanum Myeongjo', 700] : ['IBM Plex Sans KR', 500];
  const fams = [[df, dw], [kf, kw], small, ['IBM Plex Sans KR', 500]];
  const uniq = {}; for (const [f, w] of fams) (uniq[f] ||= new Set()).add(w);
  const href = 'https://fonts.googleapis.com/css2?' + Object.entries(uniq).map(([f, ws]) => `family=${f.replace(/ /g, '+')}:wght@${[...ws].sort((x, y) => x - y).join(';')}`).join('&') + '&display=swap';
  return { href, voice: vName, display: df, korean: kf, f: { disp: `'${df}',sans-serif`, dispW: dw, ko: `'${kf}','IBM Plex Sans KR',sans-serif;font-weight:${kw}`.split(';')[0], koW: kw, small: `'${small[0]}','IBM Plex Sans KR',sans-serif`, koRead: `'${kf}','IBM Plex Sans KR',sans-serif` } };
}

// ---- 1) 후보 ----
const moodPools = {};
for (const t of themes) {
  const p = pickMoods({ brief: t.brief, category: t.moodCats, n: 40, seed: SEED + t.id, moods: moodsAll });
  moodPools[t.id] = p.length ? p : pickMoods({ brief: t.brief, n: 40, seed: SEED + t.id, moods: moodsAll });
}
const cands = []; const used = new Set();
const layoutCount = {};
for (let i = 0; cands.length < COUNT && i < COUNT * 8; i++) {
  const t = themes[cands.length % themes.length];
  // 덜 쓴 구성을 먼저 (색칠놀이 방지)
  const opts = BY_ENERGY[t.energy].filter((id) => !DROP.has(id) && !(id === 'comp-cutout-hero' && !t.food && t.id !== 'flower' && t.id !== 'coffee'));
  const minUse = Math.min(...opts.map((id) => layoutCount[id] || 0));
  const lay = r() < FREE_SHARE ? 'free' : pick(opts.filter((id) => (layoutCount[id] || 0) <= minUse + 2));
  const vName = pick(t.voices);
  const items = pool[t.id] || []; if (!items.length) continue;
  const order = [...items].sort(() => r() - .5);
  const main = order[0];
  const combo = lay === 'free' ? `free${cands.length}` : `${t.id}|${lay}|${vName}|${main.file}`;
  if (used.has(combo)) continue; used.add(combo);
  let cut = null;
  const CUT_OK = ['bakery', 'coffee', 'flower', 'film', 'fashion', 'hiphop', 'rock-fest']; // 사물이 주인공인 주제만 누끼
  if (['comp-cutout-hero', 'comp-big-number'].includes(lay) && CUT_OK.includes(t.id)) { const ok = order.filter((it) => { const fr = cutFrac[hashOf(it.file)]; return fr > .06 && fr < .7; }); if (ok.length) cut = ok[0]; else if (lay === 'comp-cutout-hero') continue; }
  const mode = t.color === 'mixed' ? (r() < .5 ? 'image' : 'mood') : t.color;
  const mood = pick(moodPools[t.id]);
  const wantDark = t.hue || t.vivid ? r() < .15 : t.energy === 'dynamic' ? r() < .6 : r() < .35; // 바다·꽃은 밝게
  layoutCount[lay] = (layoutCount[lay] || 0) + 1;
  cands.push({ id: `${PREFIX}${String(cands.length + 1).padStart(3, '0')}`, theme: t, lay, vName, main, extra: order.slice(1, 3), cut, mode, mood, wantDark, size: SIZES[r() < .55 ? 0 : 1], v: [r(), r(), r()] });
}
console.log('후보', cands.length, JSON.stringify(layoutCount));

// ---- 2) HTML ----
for (const c of cands) {
  const { W, H } = c.size; const t = c.theme;
  let pal = c.mode === 'image' ? paletteFromImage(c.main, t, c.wantDark) : paletteFromMood(c.mood);
  if (t.hue && c.mode !== 'image') { const [h] = rgb2hsl(hex2rgb(pal.accent)); if (!hueIn(h, t.hue)) pal = paletteFromImage(c.main, t, c.wantDark); }
  pal = finish(pal);
  let fo = fontsFromVoice(c.vName);
  // 4차: 타이포 레시피(글자 한 벌)를 통째로. 덜 쓴 레시피부터, 기운·바탕 밝기에 맞는 것만
  const palDark = finishPal(pal).dark;
  const okR = RECIPES.filter((x) => (AFFINITY[t.id] ? AFFINITY[t.id].includes(x.id) : x.energy.includes(t.energy)) && !(x.tone === 'light' && palDark));
  const useKey = (x) => t.id + '|' + x.id;
  const minR = Math.min(...okR.map((x) => recipeUse[useKey(x)] || 0));
  const rc = c.lay === 'free' ? pick(okR.filter((x) => (recipeUse[useKey(x)] || 0) <= minR)) : null;
  if (rc) {
    recipeUse[useKey(rc)] = (recipeUse[useKey(rc)] || 0) + 1; c.rcId = rc.id;
    const fam = (x) => x.replace(/'/g, '');
    fo = { href: fontHref(rc), voice: 'recipe:' + rc.id, display: fam(rc.disp.f), korean: fam(rc.ko.f), f: { disp: `${rc.disp.f},sans-serif`, dispW: rc.disp.w, ko: `${rc.ko.f},'IBM Plex Sans KR',sans-serif`, koW: rc.ko.w, small: `${rc.small},${rc.koSmall},'IBM Plex Sans KR',sans-serif`, koRead: `${rc.koSmall},'IBM Plex Sans KR',sans-serif` } };
  }
  const tk = moodTreat(c.mood, t);
  const ops = treatOps(tk, pal);
  const img = treated(c.main.file, ops);
  const imgs = [img, ...c.extra.map((it) => treated(it.file, ops))];
  const cut = c.cut ? '../../tplgen/cut/' + hashOf(c.cut.file) + '.png' : null;
  // 효과: 분위기 카드 효과 중 읽기를 해치지 않는 것만(외곽선은 큰 제목에만, 글리치·스캔라인은 클럽·테크만)
  const fx = new Set((c.mood.effects || []).map((e) => e.id).filter((e) => ['offsetShadow', 'outline', 'glow', 'grain', 'sticker', 'thickBorder', 'wideType', 'gradientMesh'].includes(e) || (['club', 'tech'].includes(t.id) && ['glitch', 'scanline', 'glowLine', 'hud'].includes(e))));
  if (t.energy === 'static') { fx.delete('offsetShadow'); fx.delete('glow'); fx.delete('gradientMesh'); }
  if (c.mode === 'image') fx.delete('gradientMesh');
  const ctx = { W, H, pal, f: fo.f, fx, t, img, imgs, cut, r, v: c.v, energy: t.energy, rc, palDark, tags: new Set(c.mood.image?.tags || []) };
  if (rc) for (const e of [...fx]) if (e !== 'grain') fx.delete(e);
  if (c.lay === 'free') { for (const e of ['thickBorder', 'sticker', 'outline', 'wideType']) fx.delete(e); }
  const { css, html, spec } = ALL[c.lay](ctx); c.spec = spec;
  const doc = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><link rel="stylesheet" href="${fo.href}">
<style>*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;background:${pal.bg};color:${pal.ink};position:relative;overflow:hidden;font-family:${fo.f.small}}
img{display:block}.grain{position:absolute;inset:0;z-index:45;pointer-events:none;opacity:.14;background-image:radial-gradient(rgba(0,0,0,.6) 1px,transparent 1px);background-size:3px 3px}${css}</style></head>
<body data-template="${c.id}" data-comp="${c.lay}">${bgFx(ctx)}${html}
<script>document.fonts.ready.then(()=>{for(const el of document.querySelectorAll('.fit')){const c=el.children.length===1&&el.firstElementChild.tagName==='SPAN'?el.firstElementChild:null;const over=()=>c?(c.scrollWidth>el.clientWidth+1||c.offsetHeight>el.clientHeight+1):(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1);let s=parseFloat(getComputedStyle(el).fontSize);while(over()&&s>14){s-=Math.max(1,s*0.04);el.style.fontSize=s+'px'}}document.body.dataset.ready=1})</script></body></html>`;
  fs.writeFileSync(path.join(OUT, 'html', c.id + '.html'), doc);
  Object.assign(c, { pal, fo: { voice: fo.voice, display: fo.display, korean: fo.korean }, treat: tk, fxList: [...fx] });
}

// ---- 3) 그리기 + 검수 (--reselect 면 이미 있는 검수 결과로 고르기만 다시) ----
const RER = a.rerender ? String(a.rerender).split(',') : null;
if (a.reselect || RER) {
  for (const c of cands.filter((c) => !RER || !RER.includes(c.lay))) { const q = JSON.parse(fs.readFileSync(path.join(OUT, 'qa', c.id + '.qa.json'), 'utf8')); c.qa = { pass: q.pass, errors: q.errors, warns: q.warns, kinds: [...new Set(q.issues.map((i) => i.kind))] }; }
}
if (!a.reselect) {
const b = await openBrowser();
let done = 0;
for (const c of cands.filter((c) => !RER || RER.includes(c.lay))) {
  const file = path.join(OUT, 'html', c.id + '.html');
  try {
    const page = await b.newPage({ viewport: { width: c.size.W, height: c.size.H } });
    await page.goto(pathToFileURL(file).href, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(OUT, 'png', c.id + '.png') });
    // 제목이 상자에 맞추느라 너무 작아졌으면 떨어뜨린다(4차 운영자 화면: 제목이 작게 줄어든 시안)
    const fitMin = await page.evaluate(() => Math.min(...[...document.querySelectorAll('.fit')].map((e) => parseFloat(e.style.fontSize || getComputedStyle(e).fontSize)), 9999));
    await page.close();
    c.fitMin = fitMin;
    const q = await checkFile(b, file, { size: [c.size.W, c.size.H], must: [c.theme.ko, c.theme.date], outDir: path.join(OUT, 'qa') });
    c.qa = { pass: q.pass, errors: q.errors, warns: q.warns, kinds: [...new Set(q.issues.map((i) => i.kind))] };
    const vis = (c.rcId && RECIPES.find((x) => x.id === c.rcId)?.koHero && RECIPES.find((x) => x.id === c.rcId).ko.vis) || 1;
    if (c.fitMin < c.size.W * .055 * vis) { c.qa.pass = false; c.qa.errors++; c.qa.kinds.push('제목이 너무 작게 줄어듦'); }
  } catch (e) { c.qa = { pass: false, errors: 99, warns: 0, kinds: ['그리기 실패: ' + e.message.slice(0, 80)] }; }
  if (++done % 25 === 0) console.log('검수', done, '/', cands.length, '통과', cands.filter((x) => x.qa?.pass).length);
}
await b.close();

}
// ---- 4) 고르기: 오류 0, 구성·주제 고르게 ----
const passed = cands.filter((c) => c.qa.pass).sort((x, y) => x.qa.warns - y.qa.warns);
const nLay = new Set(passed.map((c) => c.lay)).size;
// 구성마다 돌아가며 하나씩(주의 적은 순) — 구성이 고르게, 주제도 상한
const keyOf = (c) => c.lay === 'free' ? 'free-' + (c.spec.recipe || c.spec.arr) : c.lay;
const byLay = {}; for (const c of passed) (byLay[keyOf(c)] ||= []).push(c);
const capTheme = Math.ceil(KEEP / themes.length) + 3; const cnt = { lay: {}, theme: {} }; const kept = [];
while (kept.length < KEEP) {
  let added = 0;
  for (const lay of Object.keys(byLay)) {
    // 자유 배치는 한 바퀴에 3개씩(사진 자리·모양이 매번 달라서 겹치지 않음)
    for (let k = 0; k < 1; k++) {
      const q = byLay[lay]; const i = q.findIndex((c) => (cnt.theme[c.theme.id] || 0) < capTheme);
      if (i < 0 || kept.length >= KEEP) break;
      const [c] = q.splice(i, 1); kept.push(c); added++;
      cnt.lay[lay] = (cnt.lay[lay] || 0) + 1; cnt.theme[c.theme.id] = (cnt.theme[c.theme.id] || 0) + 1;
    }
  }
  if (!added) break;
}
fs.writeFileSync(path.join(OUT, 'all.json'), JSON.stringify(cands.map((c) => ({ id: c.id, theme: c.theme.id, lay: c.lay, spec: c.spec, qa: c.qa })), null, 0));
const manifest = {
  at: new Date().toISOString(), version: 4, seed: SEED, candidates: cands.length, passed: passed.length, kept: kept.length, counts: cnt,
  failKinds: cands.filter((c) => !c.qa.pass).flatMap((c) => c.qa.kinds).reduce((m, k) => (m[k] = (m[k] || 0) + 1, m), {}),
  items: kept.map((c) => ({
    id: c.id, size: c.size.id, W: c.size.W, H: c.size.H, theme: c.theme.id, energy: c.theme.energy, comp: c.lay, compName: c.lay === 'free' ? `${c.spec.recipe ? RECIPES.find((x) => x.id === c.spec.recipe).name + ' · ' : ''}${c.spec.arr}·${c.spec.shapes[0]}` : (compNames[c.lay] || c.lay), spec: c.spec,
    colorMode: c.mode, palette: c.pal, mood: c.mood.id, moodName: c.mood.name, category: c.mode === 'image' ? 'image' : c.mood.category,
    fonts: { display: { family: c.fo.display }, korean: { family: c.fo.korean }, voice: c.fo.voice }, treat: c.treat, effects: c.fxList,
    images: [c.main, ...c.extra, ...(c.cut ? [c.cut] : [])].map((it) => ({ file: it.file, source: it.source, credit: it.credit, page: it.page, license: it.license })), qa: c.qa,
  })),
};
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 1));
console.log('끝: 후보', cands.length, '통과', passed.length, '고름', kept.length, '구성', nLay, JSON.stringify(manifest.failKinds));
