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
const T = Object.fromEntries(['themes100.json', 'themes-extra.json'].flatMap((f) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'data/templates', f), 'utf8')).themes; } catch { return []; } }).map((t) => [t.id, t]));
const OUT = path.join(DIR, 'posters'); fs.mkdirSync(path.join(OUT, 'html'), { recursive: true });
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// 정보 자리 디자인 3가지(같은 판이 반복되지 않게): plain 위·아래 작은 글자 / band 아래 짙은 띠 + 큰 날짜 / ticket 아래 표 모양 카드
const STYLES = ['plain', 'band', 'ticket'];
const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
function infoBlock(t, style) {
  const d = String(t.date || ''); const m = d.match(/(\d+)월\s*(\d+)일(.*)/); let big = m ? `${m[1]}.${m[2]}` : ''; let rest = m ? m[3].trim() : d;
  const r2 = rest.match(/^[—–-]\s*(?:(\d+)월\s*)?(\d+)일\s*(.*)/); if (r2) { big += '–' + (r2[1] ? `${r2[1]}.` : '') + r2[2]; rest = r2[3].trim(); } // 기간: 12.19–25
  if (style === 'band') return `<div class="ab" style="left:0;right:0;bottom:0;height:270px;background:linear-gradient(180deg,rgba(14,12,10,0),rgba(14,12,10,.92) 36%)"></div>
    <div class="ab" style="left:70px;right:70px;bottom:62px;display:flex;align-items:flex-end;gap:36px;color:#fff;white-space:normal">
      ${big ? `<div style="font:400 120px/0.9 'Anton','Noto Sans KR';white-space:nowrap">${esc(big)}</div>` : ''}
      <div style="font:700 30px/1.45 'Noto Sans KR'">${esc(rest || (big ? '' : d))}${rest || !big ? '<br>' : ''}${esc(t.place || '')}${t.price ? ' · ' + esc(t.price) : ''}<br><span style="font-weight:400;opacity:.9">${esc(t.sub || '')}</span></div></div>`;
  // classic: 클래식 공연 — 아래 짙은 그라데이션 위에 가운데 정렬 명조, 가는 선, 프로그램
  if (style === 'classic') return `<div class="ab" style="left:0;right:0;bottom:0;height:330px;background:linear-gradient(180deg,rgba(8,6,4,0),rgba(8,6,4,.9) 40%)"></div>
    <div class="ab" style="left:0;right:0;bottom:66px;text-align:center;color:#f3e7cf;white-space:normal">
      <div style="font:700 26px 'Noto Serif KR';letter-spacing:.42em">${esc(t.sub || '')}</div>
      <div style="width:220px;margin:18px auto;border-top:1px solid #c9a96a"></div>
      <div style="font:400 28px/1.6 'Noto Serif KR'">${esc((t.items || []).slice(0, 3).join('  ·  '))}</div>
      <div style="font:700 30px/1.6 'Noto Serif KR';margin-top:8px">${esc(t.date || '')}  |  ${esc(t.place || '')}</div></div>`;
  // gallery: 미술관 — 왼쪽 정렬, 작은 산세리프, 전시 라벨처럼 칸 나눔
  if (style === 'gallery') return `<div class="ab" style="left:56px;right:56px;bottom:52px;background:rgba(250,250,248,.94);color:#151515;display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:0;font:400 22px/1.5 'Noto Sans KR'">
      <div style="padding:22px 24px;border-right:1px solid #151515"><b style="font:700 30px/1.3 'Noto Sans KR'">${esc(t.sub || '')}</b><br>${esc(t.desc || '')}</div>
      <div style="padding:22px 24px;border-right:1px solid #151515"><span style="font:700 16px 'Space Mono';letter-spacing:.12em">DATE</span><br><b style="font-size:26px">${esc(big || d)}</b><br>${esc(rest)}</div>
      <div style="padding:22px 24px"><span style="font:700 16px 'Space Mono';letter-spacing:.12em">PLACE</span><br><b style="font-size:26px">${esc(t.place || '')}</b><br>${esc(t.price || '')}</div></div>`;
  if (style === 'ticket') return `<div class="ab" style="left:60px;right:60px;bottom:56px;height:170px;background:#f6f1e7;border-radius:22px;box-shadow:0 14px 40px rgba(0,0,0,.35);display:flex;align-items:center;color:#1c1a18">
    <div style="width:300px;text-align:center;font:400 78px/1 'Anton','Noto Sans KR'">${esc(big || '')}</div>
    <div style="height:120px;border-left:3px dashed #1c1a18;opacity:.5"></div>
    <div style="padding-left:40px;font:700 30px/1.5 'Noto Sans KR';white-space:normal">${esc(t.sub || '')}<br><span style="font-weight:400">${esc(rest || d)} · ${esc(t.place || '')}</span></div></div>`;
  return '';
}
function html(t, img, style = 'plain') {
  const info = [t.date, t.place, t.price].filter(Boolean);
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;700&family=Noto+Serif+KR:wght@400;700&family=Space+Mono:wght@700&family=Anton&display=swap">
<style>html,body{margin:0}section.tpl{position:relative;width:1080px;height:1350px;overflow:hidden;font-family:'Noto Sans KR',sans-serif;word-break:keep-all}
.bg{position:absolute;inset:0;background:url('${img}') center/cover}.ab{position:absolute;white-space:nowrap}
.en{left:0;right:0;top:64px;text-align:center;font:700 30px 'Space Mono';letter-spacing:.32em}
.info{left:70px;right:70px;bottom:64px;display:flex;justify-content:space-between;font:700 30px 'Noto Sans KR'}
.sub{left:0;right:0;bottom:132px;text-align:center;font:400 28px 'Noto Sans KR'}</style></head><body><section class="tpl">
<div class="bg"></div><div class="ab en" data-z="top"><span>${esc(t.en)}</span></div>
${style === 'plain' ? `<div class="ab sub" data-z="bot"><span>${esc(t.sub || '')}</span></div><div class="ab info" data-z="bot">${info.slice(0, 2).map((x) => `<span>${esc(x)}</span>`).join('')}</div>` : infoBlock(t, style)}</section>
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
  const style = arg('style') || it.posterStyle || STYLES[hash(id) % STYLES.length]; fs.writeFileSync(f, html(t, img, style));
  const pg = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  await pg.goto('file:///' + f.replace(/\\/g, '/'), { waitUntil: 'networkidle' }); await pg.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 30000 });
  await pg.evaluate(() => document.fonts.ready); await pg.locator('section.tpl').screenshot({ path: path.join(OUT, id + '.png') }); await pg.close();
  const q = await checkFile(b, f, { size: [1080, 1350] }); const errs = (q.issues || []).filter((i) => i.level === 'error').map((i) => i.kind + ': ' + i.msg);
  done.push({ id, style, theme: it.theme, mat: it.mat, seed: it.seed, png: path.join(OUT, id + '.png'), pass: !errs.length, errors: errs });
  console.log(errs.length ? '✗' : '✓', id, style, errs.join(' | '));
}
await b.close();
fs.writeFileSync(path.join(OUT, 'posters.json'), JSON.stringify(done, null, 1)); console.log('포스터', done.length, '장 →', OUT);
