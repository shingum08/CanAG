// 공개 데이터 SlideHTML-100(MIT)에서 슬라이드마다 글자 · 그림 상자를 재기(12/20, AI 0).
//   node scripts/rules/open_slidehtml.mjs [몇 개만]
// 덱을 크롬으로 열고 오른쪽 화살표로 넘기며, 보이는 요소의 상자 · 글자 크기 · 색을 잰다.
// 같은 화면인지 확인: 찍은 화면과 데이터의 정답 PNG를 작게 줄여 비교(차이 값 diff)한다.
// 결과(원본에서 잰 숫자만): workspace/open-data/measure/slidehtml.jsonl  — 커밋하지 않음, 요약 숫자만 data/rules/로.
import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright-core';
const ROOT = path.resolve(import.meta.dirname, '../..');
const DS = path.join(ROOT, 'workspace/open-data/slidehtml100');
const OUT = path.join(ROOT, 'workspace/open-data/measure'); fs.mkdirSync(OUT, { recursive: true });
const limit = +(process.argv[2] || 0);
let tpls = fs.readdirSync(path.join(DS, 'templates')).filter((d) => fs.existsSync(path.join(DS, 'templates', d, 'template.json'))).sort();
if (limit) tpls = tpls.slice(0, limit);

const GRAB = () => {
  const W = innerWidth, H = innerHeight, out = [];
  const vis = (el) => { const s = getComputedStyle(el); return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0.05; };
  const alive = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) if (!vis(e)) return false; return true; };
  const inView = (r) => r.width > 2 && r.height > 2 && r.right > 0 && r.bottom > 0 && r.left < W && r.top < H;
  // 글자: 직접 글자를 가진 요소
  for (const el of document.querySelectorAll('body *')) {
    const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
    if (!own || !alive(el)) continue;
    const rg = document.createRange(); rg.selectNodeContents(el); const r = rg.getBoundingClientRect();
    if (!inView(r)) continue;
    const s = getComputedStyle(el);
    out.push({ t: 'text', x: r.left, y: r.top, w: r.width, h: r.height, n: own.length, txt: own.slice(0, 40),
      fs: parseFloat(s.fontSize), fw: s.fontWeight, ff: s.fontFamily.split(',')[0].replace(/["']/g, '').trim(),
      ls: s.letterSpacing, lh: s.lineHeight, ta: s.textAlign, c: s.color, tt: s.textTransform });
  }
  // 그림 · 색 면
  for (const el of document.querySelectorAll('img, svg, canvas, video, picture, figure, [style*="background"], div, section')) {
    if (!alive(el)) continue; const r = el.getBoundingClientRect(); if (!inView(r)) continue;
    const s = getComputedStyle(el);
    const tag = el.tagName.toLowerCase();
    if (['img', 'svg', 'canvas', 'video', 'picture'].includes(tag)) { if (r.width * r.height > W * H * 0.003) out.push({ t: 'img', x: r.left, y: r.top, w: r.width, h: r.height }); continue; }
    const bg = s.backgroundColor; const bi = s.backgroundImage;
    if (bi && bi !== 'none' && bi.includes('url(') && r.width * r.height > W * H * 0.01) out.push({ t: 'img', x: r.left, y: r.top, w: r.width, h: r.height });
    else if (bg && !/rgba\(.*, 0\)$/.test(bg) && bg !== 'transparent' && r.width * r.height > W * H * 0.002) out.push({ t: 'box', x: r.left, y: r.top, w: r.width, h: r.height, c: bg });
  }
  return { W, H, els: out };
};

const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--allow-file-access-from-files'] });
const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 } });
const rows = []; let n = 0;
for (const t of tpls) {
  const j = JSON.parse(fs.readFileSync(path.join(DS, 'templates', t, 'template.json')));
  const page = await ctx.newPage();
  try {
    await page.setViewportSize({ width: j.viewport_width, height: j.viewport_height });
    await page.goto('file://' + path.join(DS, 'templates', t, j.entry), { waitUntil: 'load', timeout: 20000 });
    await page.waitForTimeout(1200);
    for (let k = 1; k <= j.slide_count; k++) {
      const g = await page.evaluate(GRAB);
      const shot = path.join(OUT, 'shots', t, `s${String(k).padStart(2, '0')}.jpg`); fs.mkdirSync(path.dirname(shot), { recursive: true });
      await page.screenshot({ path: shot, type: 'jpeg', quality: 70 });
      rows.push({ tpl: t, cat: j.category, lang: j.language, aspect: j.aspect_ratio, k, ref: path.join('templates', t, j.slides[k - 1]?.file || ''), shot: path.relative(ROOT, shot), ...g });
      n++;
      await page.keyboard.press('ArrowRight'); await page.waitForTimeout(900);
    }
  } catch (e) { rows.push({ tpl: t, error: String(e).slice(0, 160) }); }
  await page.close();
}
await b.close();
fs.writeFileSync(path.join(OUT, 'slidehtml.jsonl'), rows.map((r) => JSON.stringify(r)).join('\n'));
console.log('templates', tpls.length, 'slides', n, 'errors', rows.filter((r) => r.error).length);
