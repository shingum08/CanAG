// 시안 자동 검수 (AI 0): HTML 시안을 화면에 그려서 흔한 실수를 잡는다.
//
//   node scripts/qa/check.mjs <시안.html 또는 폴더> [--size 1080x1620] [--must "흑임자 크림 소금빵|3,800원"] [--out 폴더]
//   크기를 안 주면 파일 이름 앞부분으로 정한다: poster 1080x1620, sns 1080x1080, web 1440x810.
//
// 잡는 것
//   오류(error): 글자 잘림(틀·화면 밖), 글자끼리 겹침, 그림·도형이 글자를 덮음, 글자 대비 부족, 의뢰 문구 빠짐·오타, 그림 안 불러와짐
//   주의(warn) : 너무 작은 글자, 가장자리에 붙은 글자, 글자 크기 단계가 너무 많음, 색이 너무 많음,
//               글꼴이 안 불러와져 다른 글꼴로 보임, 같은 글자 겹침(장식일 수 있음), 사진 위 글자 일부 대비 낮음
// 결과: <out>/<이름>.qa.json, <out>/<이름>.qa.png(문제 위치에 빨강·주황 상자)

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { PNG } from 'pngjs';
import { openBrowser } from '../../src/browser.mjs';

const SIZE = { poster: [1080, 1620], sns: [1080, 1080], web: [1440, 810] };

function args() {
  const a = { _: [] }; const v = process.argv.slice(2);
  for (let i = 0; i < v.length; i++) {
    if (v[i].startsWith('--')) a[v[i].slice(2)] = v[i + 1] === undefined || v[i + 1].startsWith('--') ? true : v[++i];
    else a._.push(v[i]);
  }
  return a;
}

// ---- 색 계산 ----
const lin = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
function parseColor(s) {
  const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null;
  const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
  return { rgb: p.slice(0, 3), a: p[3] === undefined ? 1 : p[3] };
}
function toLab([r, g, b]) {
  const [R, G, B] = [r, g, b].map(lin);
  let X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, Y = R * 0.2126 + G * 0.7152 + B * 0.0722, Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const f = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  [X, Y, Z] = [f(X), f(Y), f(Z)];
  return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)];
}
const dE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// ---- 화면 안에서 재기 ----
function inPage() {
  const W = innerWidth, H = innerHeight;
  const out = { texts: [], boxes: [], images: [], fonts: [], text: document.body.innerText };
  const els = new Map();
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = tw.nextNode());) {
    if (!n.textContent.trim()) continue;
    const el = n.parentElement; if (!els.has(el)) els.set(el, []); els.get(el).push(n);
  }
  let id = 0;
  const elOf = [];
  for (const [el, nodes] of els) {
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    if (el.closest('[aria-hidden="true"]')) continue; // 장식(잔상·배경 큰 글자): 읽는 글자가 아님 — 같은 글이 따로 있다
    let op = 1; for (let e = el; e; e = e.parentElement) op *= +getComputedStyle(e).opacity;
    if (op < 0.05) continue;
    const lines = [];
    for (const n of nodes) { const r = document.createRange(); r.selectNodeContents(n); for (const q of r.getClientRects()) if (q.width > 1 && q.height > 1) lines.push([q.left, q.top, q.right, q.bottom]); }
    if (!lines.length) continue;
    const box = [Math.min(...lines.map(l => l[0])), Math.min(...lines.map(l => l[1])), Math.max(...lines.map(l => l[2])), Math.max(...lines.map(l => l[3]))];
    // 잘림: overflow가 막힌 조상 밖으로 나간 글자
    let clipped = null;
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (/(hidden|clip)/.test(s.overflow + s.overflowX + s.overflowY)) {
        const r = e.getBoundingClientRect();
        if (box[0] < r.left - 2 || box[1] < r.top - 2 || box[2] > r.right + 2 || box[3] > r.bottom + 2) { clipped = e.tagName.toLowerCase() + (e.className ? '.' + String(e.className).split(' ')[0] : ''); break; }
      }
    }
    const offscreen = box[0] < -1 || box[1] < -1 || box[2] > W + 1 || box[3] > H + 1;
    const strokeW = parseFloat(cs.webkitTextStrokeWidth || '0');
    // 가림: 글자 줄 위 여러 점에서 맨 위에 있는 요소가 이 글자(또는 그 안·밖 한 덩어리)가 아니면 가려진 것
    let pts = 0, hid = 0, coverBy = null;
    for (const l of lines) for (const fx of [.08, .22, .36, .5, .64, .78, .92]) {
      const vert = (l[3] - l[1]) > (l[2] - l[0]) * 1.5; const x = vert ? (l[0] + l[2]) / 2 : l[0] + (l[2] - l[0]) * fx, y = vert ? l[1] + (l[3] - l[1]) * fx : (l[1] + l[3]) / 2; if (x < 0 || y < 0 || x > W || y > H) continue; pts++;
      let hit = document.elementFromPoint(x, y);
      // 투명한 svg 틀·반투명·겹침 모드 도형은 가림으로 치지 않는다(12/13 레퍼런스 121장으로 맞춤)
      // 아무것도 그리지 않는 투명한 상자(글자를 묶는 틀 등)도 가림이 아니다
      const paints = (q) => { if (/^(img|video|canvas|picture|path|rect|circle|ellipse|polygon|line|image|use)$/i.test(q.tagName)) return true; for (const ps of [null, '::before', '::after']) { const cs = getComputedStyle(q, ps); if (ps && (cs.content === 'none' || cs.content === 'normal')) continue; if (!/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor) || cs.backgroundImage !== 'none' || cs.maskImage && cs.maskImage !== 'none' && !ps) return true; } return false; };
      if (hit && !paints(hit) && ![...hit.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) hit = null;
      if (hit && (hit.tagName.toLowerCase() === 'svg' || +getComputedStyle(hit).opacity < .55 || getComputedStyle(hit).mixBlendMode !== 'normal')) hit = null;
      if (hit && hit !== el && !el.contains(hit) && !hit.contains(el) && (![...hit.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || [hit, hit.parentElement].some((q) => q && (/rgba?\((?![^)]*,\s*0(\.0+)?\))/.test(getComputedStyle(q).backgroundColor) && !/rgba\(0, 0, 0, 0\)/.test(getComputedStyle(q).backgroundColor)) && !q.contains(el))) && !hit.closest('[aria-hidden="true"]')) { hid++; coverBy = coverBy || (hit.tagName.toLowerCase() + (hit.className && typeof hit.className === 'string' ? '.' + hit.className.split(' ')[0] : '')); }
    }
    const covered = pts && hid / pts > 0.12 ? coverBy : null; // 한 글자만 가려져도 읽기가 깨진다
    // 단어 중간 줄바꿈(운영자 12/14: AFTERGLOW → AFTE/RGL/OW처럼 끊으면 다른 말이 된다): 한 단어 안의 이웃 글자가 다른 줄에 있으면 오류
    let midBreak = null;
    // 한 단어(공백 없는 글자 묶음)의 글자 상자가 두 줄 이상으로 나뉘면 단어 중간 줄바꿈(돌린 글자에도 맞음)
    for (const n of nodes) { if (n.parentElement && n.parentElement.closest('textPath')) continue; // 곡선 위 글자는 줄이 아니다
      const t = n.textContent; const re = /[^\s]+/g; let mm;
      while (!midBreak && (mm = re.exec(t))) { if (!/[A-Za-z가-힣0-9].*[A-Za-z가-힣0-9]/.test(mm[0])) continue;
        const r = document.createRange(); r.setStart(n, mm.index); r.setEnd(n, mm.index + mm[0].length);
        const rs = [...r.getClientRects()].filter((q) => q.width > .5 && q.height > .5);
        if (rs.length > 1) { const a0 = rs[0], a1 = rs[rs.length - 1]; const sameLine = Math.abs(a0.top - a1.top) < 2 || Math.abs(a0.left - a1.left) < 2 && Math.abs(a0.right - a1.right) < 2 ? false : true; if (sameLine) midBreak = mm[0]; } } }
    elOf.push(el);
    out.texts.push({ covered, midBreak,
      id: id++, text: nodes.map(n => n.textContent).join('').replace(/\s+/g, ' ').trim().slice(0, 60), full: nodes.map(n => n.textContent).join('').replace(/\s+/g, ' ').trim().slice(0, 400),
      lines, box, clipped, offscreen, fontSize: parseFloat(cs.fontSize), fontWeight: cs.fontWeight,
      family: cs.fontFamily, color: cs.color, stroke: strokeW > 0 ? cs.webkitTextStrokeColor : null,
      clipText: /text/.test(cs.webkitBackgroundClip || cs.backgroundClip || ''), opacity: op,
    });
  }
  // 한 덩어리(조상·자손) 관계: 같은 줄 안의 작은 단위 글자("3,800" + "원")는 겹침 검사에서 뺀다
  for (const t of out.texts) t.kin = out.texts.filter(u => u !== t && (elOf[t.id].contains(elOf[u.id]) || elOf[u.id].contains(elOf[t.id]))).map(u => u.id);
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
    if (r.width * r.height < W * H * 0.01) continue;
    if (cs.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor)) out.boxes.push({ color: cs.backgroundColor, area: r.width * r.height });
  }
  out.bodyBg = getComputedStyle(document.body).backgroundColor;
  for (const im of document.images) out.images.push({ src: im.getAttribute('src'), ok: im.complete && im.naturalWidth > 0 });
  const fams = new Set();
  for (const t of out.texts) fams.add(t.family.split(',')[0].trim().replace(/^["']|["']$/g, ''));
  const generic = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui)$/i;
  for (const f of fams) if (!generic.test(f)) out.fonts.push({ family: f, loaded: [...document.fonts].some(ff => ff.family.replace(/["']/g, '') === f && ff.status === 'loaded') });
  return out;
}

// 줄 상자는 글꼴의 위아래 여유까지 포함하므로, 실제 글자 잉크에 가까운 띠(글자 크기의 75%)로 줄여서 겹침을 잰다
function ink(l, fs) { const h = Math.min(l[3] - l[1], fs * 0.75); const c = (l[1] + l[3]) / 2 + (l[3] - l[1]) * 0.04; return [l[0], c - h / 2, l[2], c + h / 2]; }
// 같은 말이 3번 넘게 되풀이되는 긴 줄 = 흐르는 띠(티커) 장식
function ticker(t) { const w = (t.full || t.text).split(/[\s✦·•|/★*]+/).filter(Boolean); if (w.length < 6) return false; const c = {}; for (const x of w) c[x] = (c[x] || 0) + 1; return Math.max(...Object.values(c)) >= 3; }
function inter(a, b) { const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); return w > 0 && h > 0 ? w * h : 0; }
const area = r => (r[2] - r[0]) * (r[3] - r[1]);

function hsvOf([r, g, b]) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) h = (mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60; return [(h + 360) % 360, mx ? d / mx : 0, mx]; }
function darkOnHue(fg, bg) {
  const L = (p) => (.299 * p[0] + .587 * p[1] + .114 * p[2]) / 255; if (L(fg) > .22) return null;
  const med = [0, 1, 2].map((k) => bg.map((p) => p[k]).sort((x, y) => x - y)[bg.length >> 1]); const [h, sv, v] = hsvOf(med);
  if (L(med) < .32) return '어두운'; if (sv > .5 && v > .3 && (h >= 340 || h <= 15)) return '빨간'; if (sv > .45 && v > .25 && h >= 200 && h <= 265) return '파란'; return null;
}
function sampleBg(png, rect, W, H) {
  const px = [];
  const x0 = Math.max(0, Math.floor(rect[0])), y0 = Math.max(0, Math.floor(rect[1])), x1 = Math.min(W - 1, Math.ceil(rect[2])), y1 = Math.min(H - 1, Math.ceil(rect[3]));
  const step = Math.max(1, Math.floor(Math.sqrt(((x1 - x0) * (y1 - y0)) / 900)));
  for (let y = y0; y <= y1; y += step) for (let x = x0; x <= x1; x += step) { const i = (y * W + x) * 4; px.push([png.data[i], png.data[i + 1], png.data[i + 2]]); }
  return px;
}

function drawRect(png, r, color, W, H, t = 4) {
  const [x0, y0, x1, y1] = r.map(Math.round);
  for (let k = 0; k < t; k++) for (let x = Math.max(0, x0 - k); x <= Math.min(W - 1, x1 + k); x++) for (const y of [y0 - k, y1 + k]) if (y >= 0 && y < H) { const i = (y * W + x) * 4; png.data.set(color, i); }
  for (let k = 0; k < t; k++) for (let y = Math.max(0, y0 - k); y <= Math.min(H - 1, y1 + k); y++) for (const x of [x0 - k, x1 + k]) if (x >= 0 && x < W) { const i = (y * W + x) * 4; png.data.set(color, i); }
}

export async function checkFile(browser, file, { size, must = [], outDir, url } = {}) {
  const base = path.basename(file, '.html');
  const [W, H] = size || SIZE[base.split('-')[0]] || [1080, 1080];
  const short = Math.min(W, H);
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await page.goto(url || pathToFileURL(path.resolve(file)).href, { waitUntil: 'networkidle' });
  if (url) await page.waitForFunction(() => document.body.dataset.ready, null, { timeout: 90000 }).catch(() => 0);
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: '*{animation:none!important;transition:none!important}' });
  await page.waitForTimeout(300);
  const shotA = PNG.sync.read(await page.screenshot());
  const m = await page.evaluate(inPage);
  await page.addStyleTag({ content: '*{color:transparent!important;text-shadow:none!important;-webkit-text-stroke-color:transparent!important;caret-color:transparent!important}' });
  await page.waitForTimeout(100);
  const shotB = PNG.sync.read(await page.screenshot());
  await page.close();

  const issues = [];
  const add = (level, kind, msg, rect) => issues.push({ level, kind, msg, rect: rect && rect.map(v => Math.round(v)) });

  // 1) 잘림·화면 밖
  for (const t of m.texts) {
    const giant = t.fontSize >= short * 0.4; // 화면을 넘치게 쓴 장식용 큰 숫자·글자
    const lv = ticker(t) || giant ? 'warn' : 'error', note = ticker(t) ? ' (흐르는 띠 장식이면 괜찮음)' : giant ? ' (가장자리 넘치게 자른 장식 글자면 괜찮음)' : '';
    if (t.clipped) add(lv, '글자 잘림', `"${t.text}" 글자가 ${t.clipped} 틀 밖으로 나가 잘림${note}`, t.box);
    else if (t.offscreen) add(lv, '화면 밖', `"${t.text}" 글자가 화면 밖으로 나감${note}`, t.box);
  }
  // 1-2) 그림·도형·사진 칸이 글자를 덮음(12/13: 네모칸이 "사중주"를 가림)
  for (const t of m.texts) if (t.midBreak) add('error', '단어 중간 줄바꿈', `"${t.text}" 단어 '${t.midBreak}'가 두 줄로 나뉨`, t.box);
  for (const t of m.texts) if (t.covered) { const big = t.fontSize >= short * 0.25; add(big ? 'warn' : 'error', '글자 가림', `"${t.text}" 글자를 ${t.covered} 이(가) 덮음${big ? ' (사진 뒤로 일부러 숨긴 큰 장식 글자면 괜찮음)' : ''}`, t.box); }
  // 2) 글자끼리 겹침
  for (let i = 0; i < m.texts.length; i++) for (let j = i + 1; j < m.texts.length; j++) {
    const a = m.texts[i], b = m.texts[j];
    if (a.kin.includes(b.id)) continue;
    let ov = 0, small = 0;
    for (const la of a.lines.map(l => ink(l, a.fontSize))) for (const lb of b.lines.map(l => ink(l, b.fontSize))) { const x = inter(la, lb); if (x > ov) { ov = x; small = Math.min(area(la), area(lb)); } }
    if (ov > 0.15 * small) {
      const same = a.text === b.text;
      const ratio = Math.max(a.fontSize, b.fontSize) / Math.min(a.fontSize, b.fontSize);
      const layered = ratio >= 2.5 || ticker(a) || ticker(b); // 큰 글자 위 작은 글자·흐르는 띠는 의도일 수 있음
      const lvl = same || layered ? 'warn' : 'error';
      const kind = same ? '같은 글자 겹침' : layered ? '글자 위 글자' : '글자 겹침';
      add(lvl, kind, `"${a.text}" 와 "${b.text}" 겹침${lvl === 'warn' ? '(장식이면 괜찮음, 눈으로 확인)' : ''}`, [Math.min(a.box[0], b.box[0]), Math.min(a.box[1], b.box[1]), Math.max(a.box[2], b.box[2]), Math.max(a.box[3], b.box[3])]);
    }
  }
  // 3) 대비 (글자를 지운 화면에서 글자 밑 배경을 잰다)
  for (const t of m.texts) {
    if (t.clipText) continue; // 그림·그라데이션으로 채운 글자는 건너뜀
    let c = parseColor(t.color);
    if ((!c || c.a < 0.05) && t.stroke) c = parseColor(t.stroke);
    if (!c || c.a < 0.05) continue;
    const bg = t.lines.flatMap(l => sampleBg(shotB, l, W, H));
    if (!bg.length) continue;
    const a = c.a * t.opacity;
    const ratios = bg.map(p => { const fg = c.rgb.map((v, k) => v * a + p[k] * (1 - a)); return contrast(fg, p); }).sort((x, y) => x - y);
    const med = ratios[Math.floor(ratios.length / 2)], low = ratios[Math.floor(ratios.length * 0.1)];
    const large = t.fontSize >= short * 0.045 || (t.fontSize >= short * 0.035 && +t.fontWeight >= 700);
    const need = large ? 3 : 4.5;
    t.contrast = +med.toFixed(2);
    if (med < need * 0.67 && t.fontSize >= short * 0.25) add('warn', '배경 글자', `"${t.text}" 대비 ${med.toFixed(1)}:1 — 아주 큰 글자라 바탕 무늬로 쓴 것일 수 있음(눈으로 확인)`, t.box);
    // 운영자(12/14): 검정 글자는 어두운 바탕, 빨강·파랑 바탕에서 잘 안 읽힌다 → 대비 숫자가 넘어도 오류
    else if (darkOnHue(c.rgb, bg)) add('error', '검정 글자 가독성', `"${t.text}" 짙은 글자가 ${darkOnHue(c.rgb, bg)} 바탕 위에 있음 — 흰 글자로`, t.box);
    else if (med < need * 0.67) add('error', '대비 부족', `"${t.text}" 글자 대비 ${med.toFixed(1)}:1 (최소 ${(need * 0.67).toFixed(1)}:1, 권장 ${need}:1)`, t.box);
    else if (med < need) add('warn', '대비 낮음', `"${t.text}" 글자 대비 ${med.toFixed(1)}:1 (권장 ${need}:1)`, t.box);
    else if (low < need * 0.75) add('warn', '부분 대비 낮음', `"${t.text}" 일부 배경에서 대비 ${low.toFixed(1)}:1 (사진 위 글자?)`, t.box);
  }
  // 4) 작은 글자, 가장자리
  const minPx = short * 0.018, edge = short * 0.03;
  for (const t of m.texts) {
    if (t.fontSize < minPx) add('warn', '작은 글자', `"${t.text}" ${t.fontSize}px (권장 ${Math.ceil(minPx)}px 이상)`, t.box);
    if (!t.offscreen && (t.box[0] < edge || t.box[1] < edge || W - t.box[2] < edge || H - t.box[3] < edge)) add('warn', '가장자리', `"${t.text}" 가장자리에서 ${Math.round(Math.min(t.box[0], t.box[1], W - t.box[2], H - t.box[3]))}px`, t.box);
  }
  // 5) 글자 크기 단계
  const sizes = [...new Set(m.texts.map(t => Math.round(t.fontSize)))].sort((a, b) => b - a);
  const levels = []; for (const s of sizes) if (!levels.length || levels[levels.length - 1] / s > 1.15) levels.push(s);
  if (levels.length > 4) add('warn', '크기 단계 많음', `글자 크기 ${levels.length}단계 (${levels.join('/')}px) — 3단계 권장`);
  // 6) 색 개수 (넓은 면 + 글자 색, 사진 제외)
  const cols = [];
  const pushC = (s, w) => { const c = parseColor(s); if (!c || c.a < 0.5) return; const L = toLab(c.rgb); const f = cols.find(x => dE(x.L, L) < 15); if (f) f.w += w; else cols.push({ L, w, rgb: c.rgb }); };
  pushC(m.bodyBg, W * H * 0.2);
  for (const b of m.boxes) pushC(b.color, b.area);
  for (const t of m.texts) pushC(t.color, area(t.box));
  const sig = cols.filter(c => c.w > W * H * 0.002);
  const chroma = sig.filter(c => Math.hypot(c.L[1], c.L[2]) > 12);
  if (chroma.length > 3) add('warn', '색 많음', `유채색 ${chroma.length}가지 (바탕·주색·강조 3가지 권장)`);
  // 7) 의뢰 문구
  const norm = s => String(s).replace(/\s+/g, '').toLowerCase();
  const body = norm(m.text);
  for (const s of must) if (s && !body.includes(norm(s))) add('error', '문구 빠짐', `의뢰 문구 "${s}" 가 시안에 없음(오타·빠짐)`);
  // 8) 그림·글꼴
  for (const im of m.images) if (!im.ok) add('error', '그림 안 나옴', `그림을 불러오지 못함: ${im.src}`);
  for (const f of m.fonts) if (!f.loaded) add('warn', '글꼴 대체', `"${f.family}" 글꼴이 불러와지지 않아 다른 글꼴로 보임`);

  const result = {
    file: path.relative(process.cwd(), file), size: [W, H], at: new Date().toISOString(),
    errors: issues.filter(i => i.level === 'error').length, warns: issues.filter(i => i.level === 'warn').length,
    pass: !issues.some(i => i.level === 'error'),
    stats: { texts: m.texts.length, levels, colors: sig.length, chromatic: chroma.length, minContrast: Math.min(...m.texts.filter(t => t.contrast).map(t => t.contrast), 99) },
    issues,
  };
  if (outDir) {
    fs.mkdirSync(outDir, { recursive: true });
    for (const i of issues) if (i.rect) drawRect(shotA, i.rect, i.level === 'error' ? [230, 30, 30, 255] : [255, 150, 0, 255], W, H);
    fs.writeFileSync(path.join(outDir, base + '.qa.png'), PNG.sync.write(shotA));
    fs.writeFileSync(path.join(outDir, base + '.qa.json'), JSON.stringify(result, null, 1));
  }
  return result;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = args();
  if (!a._.length) { console.error('사용: node scripts/qa/check.mjs <시안.html|폴더> [--size WxH] [--must "a|b"] [--out 폴더]'); process.exit(1); }
  const files = a._.flatMap(p => fs.statSync(p).isDirectory() ? fs.readdirSync(p).filter(f => f.endsWith('.html')).sort().map(f => path.join(p, f)) : [p]);
  const size = a.size ? a.size.split('x').map(Number) : null;
  const must = a.must ? String(a.must).split('|') : [];
  const b = await openBrowser();
  const all = [];
  for (const f of files) {
    const r = await checkFile(b, f, { size, must, outDir: a.out || path.join(path.dirname(f), 'qa') });
    all.push(r);
    console.log(`${r.pass ? '통과' : '고칠 것'}  ${path.basename(f)}  오류 ${r.errors} · 주의 ${r.warns}`);
    for (const i of r.issues) console.log(`   ${i.level === 'error' ? '✗' : '·'} [${i.kind}] ${i.msg}`);
  }
  await b.close();
  if (a.json) fs.writeFileSync(a.json, JSON.stringify(all, null, 1));
}
