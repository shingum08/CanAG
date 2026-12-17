// 레퍼런스 HTML(section.tpl)을 한 장씩 찍고, 배치 구조(글 상자·사진 칸·색 면의 위치·크기)를 뽑는다(12/17 중복 검사용).
//   node scripts/refs/scan.mjs <세트이름> <출력폴더> a.html b.html ...
//   → <출력>/png/<세트>_<id>.png, <출력>/<세트>.json [{id,name,size,point,file,boxes:[{k,x,y,w,h,fs}]}]
//   k: text(글, fs=글자 크기 대비 높이), slot(사진 칸), fill(색 면·선), svg(그림)
import { chromium } from 'playwright-core';
import fs from 'node:fs'; import path from 'node:path';
const [set, outDir, ...files] = process.argv.slice(2);
fs.mkdirSync(path.join(outDir, 'png'), { recursive: true });
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 1600, height: 1200 } }); const meta = [];
for (const f of files) {
  await p.goto('file://' + path.resolve(f), { waitUntil: 'networkidle', timeout: 60000 });
  await p.evaluate(() => document.fonts.ready);
  const secs = await p.evaluate(() => [...document.querySelectorAll('section.tpl')].map((el) => ({ html: el.outerHTML, id: el.dataset.id, name: el.dataset.name, size: el.dataset.size, point: el.dataset.point })));
  await p.evaluate(() => { document.querySelectorAll('link[href*="viewer"], link[href*="v2.css"], script').forEach((n) => n.remove()); document.body.removeAttribute('class'); document.body.style.cssText = 'margin:0;padding:0;background:#fff'; });
  for (const s of secs) {
    const [w, h] = (s.size || '1080x1350').split('x').map(Number); await p.setViewportSize({ width: w, height: h });
    await p.evaluate(({ html, w, h }) => { document.body.innerHTML = html; const el = document.body.firstElementChild; el.style.cssText += `;width:${w}px;height:${h}px;transform:none;margin:0;position:relative`; }, { html: s.html, w, h });
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(100);
    s.boxes = await p.evaluate(() => {
      const root = document.body.firstElementChild, R = root.getBoundingClientRect(), out = [];
      const tr = (c) => !c || c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c);
      for (const el of root.querySelectorAll('*')) {
        const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
        const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
        const bx = { x: (r.left - R.left) / R.width, y: (r.top - R.top) / R.height, w: r.width / R.width, h: r.height / R.height };
        if (el.classList.contains('slot')) { out.push({ k: 'slot', ...bx }); continue; }
        if (el.tagName === 'svg') { out.push({ k: 'svg', ...bx }); continue; }
        if (el.closest('svg')) continue;
        const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        if (own) { const rg = document.createRange(); rg.selectNodeContents(el); const t = rg.getBoundingClientRect();
          out.push({ k: 'text', x: (t.left - R.left) / R.width, y: (t.top - R.top) / R.height, w: t.width / R.width, h: t.height / R.height, fs: parseFloat(cs.fontSize) / R.height }); }
        else if (!tr(cs.backgroundColor) || cs.backgroundImage !== 'none' || parseFloat(cs.borderTopWidth) + parseFloat(cs.borderLeftWidth) > 0) out.push({ k: 'fill', ...bx });
      }
      return out;
    });
    const fn = path.join(outDir, 'png', `${set}_${s.id.replace(/[^\w-]/g, '_')}.png`);
    await p.screenshot({ path: fn, clip: { x: 0, y: 0, width: w, height: h } }); delete s.html; s.file = fn; s.set = set; meta.push(s);
  }
}
fs.writeFileSync(path.join(outDir, set + '.json'), JSON.stringify(meta)); console.log(set, meta.length); await b.close();
