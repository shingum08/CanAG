// 재질 글자 그림 → 포스터 한 장(1080×1350). 그림을 판 전체에 깔고, 위에 영문 이름, 아래에 날짜·장소·가격을 얹는다.
// 글자 색은 그 자리 그림의 밝기를 재서 정한다(어두우면 흰 글자, 밝으면 짙은 글자). 그다음 자동 검수(scripts/qa/check.mjs)를 돌린다.
//   node tools/comfy/poster.mjs            (workspace/comfy/made.json의 그림 전부)
// 결과: workspace/comfy/posters/*.png + posters.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openBrowser } from '../../src/browser.mjs';
import { checkFile } from '../../scripts/qa/check.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const arg = (k, d) => (process.argv.includes('--' + k) ? process.argv[process.argv.indexOf('--' + k) + 1] : d);
const DIR = path.resolve(ROOT, arg('dir', 'workspace/comfy'));
const made = JSON.parse(fs.readFileSync(path.join(DIR, 'made.json'), 'utf8')).items;
const T = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/templates/themes100.json'), 'utf8')).themes.map((t) => [t.id, t]));
const OUT = path.join(DIR, 'posters'); fs.mkdirSync(path.join(OUT, 'html'), { recursive: true });
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function html(t, img) {
  const info = [t.date, t.place, t.price].filter(Boolean);
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;700&family=Space+Mono:wght@700&display=swap">
<style>html,body{margin:0}section.tpl{position:relative;width:1080px;height:1350px;overflow:hidden;font-family:'Noto Sans KR',sans-serif;word-break:keep-all}
.bg{position:absolute;inset:0;background:url('${img}') center/cover}.ab{position:absolute;white-space:nowrap}
.en{left:0;right:0;top:64px;text-align:center;font:700 30px 'Space Mono';letter-spacing:.32em}
.info{left:70px;right:70px;bottom:64px;display:flex;justify-content:space-between;font:700 30px 'Noto Sans KR'}
.sub{left:0;right:0;bottom:132px;text-align:center;font:400 28px 'Noto Sans KR'}</style></head><body><section class="tpl">
<div class="bg"></div><div class="ab en" data-z="top"><span>${esc(t.en)}</span></div><div class="ab sub" data-z="bot"><span>${esc(t.sub || '')}</span></div>
<div class="ab info" data-z="bot">${info.slice(0, 2).map((x) => `<span>${esc(x)}</span>`).join('')}</div></section>
<script>
// 위·아래 띠의 밝기를 재서 글자 색을 정한다
const im=new Image(); im.onload=()=>{ const c=document.createElement('canvas'); c.width=108; c.height=135; const g=c.getContext('2d'); g.drawImage(im,0,0,108,135);
  const avg=(y0,y1)=>{ const d=g.getImageData(0,y0,108,y1-y0).data; let r=0,gg=0,b=0,n=d.length/4; for(let i=0;i<d.length;i+=4){r+=d[i];gg+=d[i+1];b+=d[i+2];} r/=n;gg/=n;b/=n;
    const mx=Math.max(r,gg,b),mn=Math.min(r,gg,b),s=mx?(mx-mn)/mx:0; let h=0; if(mx>mn){ h=mx===r?((gg-b)/(mx-mn))%6:mx===gg?(b-r)/(mx-mn)+2:(r-gg)/(mx-mn)+4; h=(h*60+360)%360; }
    return { L:(.2126*r+.7152*gg+.0722*b)/255, hue:(s>.25)&&((h>=190&&h<=265)||h>=340||h<=15) }; };
  const z={top:avg(0,16),bot:avg(110,135)};
  for(const e of document.querySelectorAll('[data-z]')){ const {L,hue}=z[e.dataset.z];
    if((L>.55&&hue)||(L>.38&&L<.62)){ e.style.color='#ffffff'; for(const x of (e.children.length?e.children:[e])){ x.style.background='rgba(18,22,34,.62)'; x.style.padding='6px 16px'; x.style.borderRadius='999px'; } } // 밝은 파랑·빨강 바탕(검정 글자 금지)이나 어중간한 밝기 → 흰 글자 + 어두운 띠
    else { e.style.color=L>.55?'#1c1a18':'#ffffff'; e.style.textShadow=L>.55?'0 1px 8px rgba(255,255,255,.6)':'0 2px 12px rgba(0,0,0,.55)'; } }
  document.body.dataset.ready='1'; }; im.src='${img}';
</script></body></html>`;
}

const b = await openBrowser(); const done = [];
for (const it of made) {
  const t = T[it.theme]; if (!t || !fs.existsSync(it.file)) continue;
  const id = path.basename(it.file, '.png'); const f = path.join(OUT, 'html', id + '.html');
  const img = 'data:image/png;base64,' + fs.readFileSync(it.file).toString('base64');
  fs.writeFileSync(f, html(t, img));
  const pg = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  await pg.goto('file:///' + f.replace(/\\/g, '/'), { waitUntil: 'networkidle' }); await pg.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 30000 });
  await pg.evaluate(() => document.fonts.ready); await pg.locator('section.tpl').screenshot({ path: path.join(OUT, id + '.png') }); await pg.close();
  const q = await checkFile(b, f, { size: [1080, 1350] }); const errs = (q.issues || []).filter((i) => i.level === 'error').map((i) => i.kind + ': ' + i.msg);
  done.push({ id, theme: it.theme, mat: it.mat, seed: it.seed, png: path.join(OUT, id + '.png'), pass: !errs.length, errors: errs });
  console.log(errs.length ? '✗' : '✓', id, errs.join(' | '));
}
await b.close();
fs.writeFileSync(path.join(OUT, 'posters.json'), JSON.stringify(done, null, 1)); console.log('포스터', done.length, '장 →', OUT);
