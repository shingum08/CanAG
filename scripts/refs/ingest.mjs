// 레퍼런스 HTML(요청서 형식: section.tpl[data-id][data-size]...)을 한 장씩 떼어 내고,
//  1) 원래 크기 HTML + PNG  2) 자동 검수  3) 구조·글자 수치(뼈대 카드 재료)를 뽑는다. AI 0.
//   node scripts/refs/ingest.mjs --src workspace/refs/genspark/src --out workspace/refs/genspark --source genspark
// 원본·캡처는 workspace/(git 제외). 수치 JSON만 data/refs/에 남긴다(글·색 값·그림 없음).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { openBrowser } from '../../src/browser.mjs';
import { checkFile } from '../qa/check.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const a = Object.fromEntries(process.argv.slice(2).reduce((m, v, i, arr) => (v.startsWith('--') && m.push([v.slice(2), arr[i + 1]]), m), []));
const SRC = path.resolve(ROOT, a.src); const OUT = path.resolve(ROOT, a.out);
for (const d of ['one', 'png', 'qa']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const PFX = a.prefix ? a.prefix + '-' : '';
// 미리보기 틀(viewer.css)의 '공통: 템플릿' 부분(사진 칸 기본 모양)만 가져온다. 사진 칸 안내 문구는 숨김
const vcss = fs.existsSync(path.join(SRC, 'viewer.css')) ? (() => { const v = fs.readFileSync(path.join(SRC, 'viewer.css'), 'utf8'); const i = v.indexOf('공통: 템플릿'); return i < 0 ? '' : v.slice(v.lastIndexOf('/*', i)) + '\n.slot::after{display:none!important}'; })() : '';

const b = await openBrowser();
const all = [];
for (const file of fs.readdirSync(SRC).filter((f) => f.endsWith('.html')).sort()) {
  let html = fs.readFileSync(path.join(SRC, file), 'utf8');
  // 만든 곳이 덧붙인 바깥 스크립트(접속 통계·메일 가리기)는 떼어 낸다
  html = html.replace(/<script[^>]*(cloudflareinsights|cdn-cgi|viewer\.js)[^>]*><\/script>/g, '');
  const head = [...html.matchAll(/<link[^>]+fonts\.googleapis\.com\/css[^>]+>/g)].map((m) => m[0]).join('\n');
  const css = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
  const page = await b.newPage({ viewport: { width: 2200, height: 2200 } });
  await page.setContent(html, { waitUntil: 'networkidle' });
  const secs = await page.$$eval('section.tpl', (ss) => ss.map((s) => ({ id: s.dataset.id, name: s.dataset.name, size: s.dataset.size, fonts: s.dataset.fonts, point: s.dataset.point, html: s.outerHTML })));
  await page.close();
  for (const s of secs) {
    const [W, H] = s.size.split('x').map(Number);
    const one = `<!doctype html><html lang="ko"><head><meta charset="utf-8">${head}<style>${vcss}\n${css}\nbody{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:#fff}.tpl{transform:none!important;width:${W}px!important;height:${H}px!important;position:relative!important;left:0!important;top:0!important}</style></head><body>${s.html}
<script>document.fonts.ready.then(()=>{document.body.dataset.ready=1})</script></body></html>`;
    s.id = PFX + s.id; const f1 = path.join(OUT, 'one', s.id + '.html'); fs.writeFileSync(f1, one);
    const pg = await b.newPage({ viewport: { width: W, height: H } });
    await pg.goto(pathToFileURL(f1).href, { waitUntil: 'networkidle' });
    await pg.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 15000 }).catch(() => {});
    await pg.waitForTimeout(250);
    await pg.screenshot({ path: path.join(OUT, 'png', s.id + '.png') });
    // 구조·글자 수치: 비율과 단위 없는 값만(글·색 값 없음)
    const m = await pg.evaluate(([W, H]) => {
      const R = (v) => Math.round(v * 1000) / 1000;
      const root = document.querySelector('section.tpl');
      const box = (el) => { const r = el.getBoundingClientRect(); return { x: R(r.left / W), y: R(r.top / H), w: R(r.width / W), h: R(r.height / H) }; };
      const texts = []; const seen = new Set();
      for (const el of root.querySelectorAll('*')) {
        const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        if (!own || el.closest('svg')) continue;
        const cs = getComputedStyle(el); const fs = parseFloat(cs.fontSize);
        if (seen.has(el)) continue; seen.add(el);
        const ls = cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing) / fs;
        const lh = cs.lineHeight === 'normal' ? null : parseFloat(cs.lineHeight) / fs;
        let tr = 'none'; for (let p = el; p && p !== root.parentElement; p = p.parentElement) { const t = getComputedStyle(p).transform; if (t && t !== 'none') { tr = t; break; } }
        let deg = 0; const mm = tr.match(/matrix\(([^)]+)\)/); if (mm) { const [a, bb, c] = mm[1].split(',').map(Number); deg = Math.round(Math.atan2(bb, a) * 180 / Math.PI); if (Math.abs(c) > 0.05 && Math.abs(bb) < 0.01) deg = 'skew'; }
        const len = el.textContent.trim().length;
        texts.push({ tag: el.tagName.toLowerCase(), family: cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(), weight: +cs.fontWeight, italic: cs.fontStyle === 'italic', size: R(fs / W), track: R(ls), lead: lh && R(lh), upper: cs.textTransform === 'uppercase' || /^[^a-z가-힣]*[A-Z][^a-z가-힣]*$/.test(el.textContent.trim()), hangul: /[가-힣]/.test(el.textContent), len,
          vertical: cs.writingMode.startsWith('vertical'), clip: cs.backgroundClip === 'text' || cs.webkitBackgroundClip === 'text', stroke: parseFloat(cs.webkitTextStrokeWidth) > 0, shadow: cs.textShadow !== 'none' ? cs.textShadow.split('),').length : 0, rotate: deg, ...box(el) });
      }
      const slots = [...root.querySelectorAll('.slot')].map((el) => { const cs = getComputedStyle(el); let tr = 'none'; for (let p = el; p && p !== root; p = p.parentElement) { const t = getComputedStyle(p).transform; if (t !== 'none') { tr = t; break; } } const mm = tr.match(/matrix\(([^)]+)\)/); const deg = mm ? Math.round(Math.atan2(+mm[1].split(',')[1], +mm[1].split(',')[0]) * 180 / Math.PI) : 0;
        return { ...box(el), radius: cs.borderRadius !== '0px', clip: cs.clipPath !== 'none' ? cs.clipPath.split('(')[0] : null, rotate: deg, hidden: el.hidden }; });
      return { texts, slots, svg: root.querySelectorAll('svg').length, fontsLoaded: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/["']/g, '')) };
    }, [W, H]);
    await pg.close();
    const qa = await checkFile(b, f1, { size: [W, H], outDir: path.join(OUT, 'qa') }).catch((e) => ({ pass: false, issues: [{ level: 'error', kind: '검수 실패', msg: String(e).slice(0, 120) }] }));
    all.push({ id: s.id, name: s.name, size: s.size, fonts: s.fonts, point: s.point, file, metrics: m, qa: { pass: qa.pass, errors: (qa.issues || []).filter((i) => i.level === 'error').map((i) => `${i.kind}: ${i.msg}`), warns: (qa.issues || []).filter((i) => i.level !== 'error').length } });
    console.log(s.id, qa.pass ? '통과' : '오류 ' + all.at(-1).qa.errors.length);
  }
}
await b.close();
fs.writeFileSync(path.join(OUT, 'all.json'), JSON.stringify(all, null, 1));
console.log('끝', all.length, '장, 검수 통과', all.filter((x) => x.qa.pass).length);
