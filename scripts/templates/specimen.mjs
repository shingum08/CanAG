// 타이포 레시피 견본: 같은 구성·같은 사진·같은 문구에 레시피(글자 한 벌 + 색 한 벌)만 바꿔 그린다.
//   node scripts/templates/specimen.mjs --theme film --img <사진> --out workspace/typeset
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { openBrowser } from '../../src/browser.mjs';
import { RECIPES, fontHref, headline, koLine, headPx, finishPal } from './typeset.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const a = Object.fromEntries(process.argv.slice(2).reduce((m, v, i, arr) => (v.startsWith('--') && m.push([v.slice(2), arr[i + 1]]), m), []));
const OUT = path.resolve(ROOT, a.out || 'workspace/typeset'); fs.mkdirSync(OUT, { recursive: true });
const t = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/templates/themes.json'), 'utf8')).themes.find((x) => x.id === (a.theme || 'film'));
const img = pathToFileURL(path.resolve(ROOT, a.img)).href;
const desc = a.desc || '밤 9시, 오래된 극장 마당에서 독립영화 세 편을 이어서 상영합니다.';
const W = 1080, H = 1350, P = 84;

function page(rc) {
  const p = finishPal(rc.sample);
  const hero = rc.koHero;
  const hl = `<div class="fitw" style="font-size:${headPx(rc, W)}px">${headline(rc, t.en, p)}</div>`;
  const head = hero ? `${hl}<div style="height:18px"></div>${koLine(rc, t.ko, p, `font-size:${Math.round(W * rc.ko.size)}px`)}` : `${hl}<div style="height:26px"></div>${koLine(rc, t.ko, p, `font-size:${Math.round(W * .058)}px`)}`;
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><link rel="stylesheet" href="${fontHref(rc)}">
<style>*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:${p.bg};color:${p.ink};font-family:${rc.small},${rc.koSmall},sans-serif}
.glow{position:absolute;inset:0;background:radial-gradient(60% 45% at 78% 22%,${p.glow},transparent 70%),radial-gradient(50% 40% at 10% 90%,${p.glow},transparent 70%)}
.top{position:absolute;left:${P}px;right:${P}px;top:56px;display:flex;justify-content:space-between;font-size:24px;letter-spacing:.08em;color:${p.muted};font-family:${rc.koSmall},sans-serif;font-weight:500}
.head{position:absolute;left:${P}px;right:${P}px;top:150px}
.desc{width:400px;margin-top:56px;font:400 26px/1.6 ${rc.koSmall},sans-serif;color:${p.muted};word-break:keep-all}
.btn{display:inline-block;margin-top:34px;padding:16px 30px;border-radius:999px;background:${p.accent};color:${p.bg};font:600 24px ${rc.koSmall},sans-serif}
.card{position:absolute;right:${P}px;bottom:${P}px;width:500px;height:560px;border-radius:22px;overflow:hidden;box-shadow:0 30px 60px rgba(0,0,0,.28)}
.card img{width:100%;height:100%;object-fit:cover;display:block}
.info{position:absolute;left:${P}px;bottom:${P}px;width:400px;color:${p.ink};font-family:${rc.koSmall},sans-serif}
.info b{display:block;font-size:34px;font-weight:700;letter-spacing:-.02em}.info span{display:block;margin-top:10px;font-size:22px;color:${p.muted}}
</style></head><body><div class="glow"></div>
<div class="top"><span>${t.sub}</span><span>${rc.name}</span></div>
<div class="head">${head}<div class="desc">${desc}<br><span class="btn">예매하기</span></div></div>
<div class="card"><img src="${img}"></div>
<div class="info"><b>${t.date}</b><span>${t.place} · ${t.extra}</span></div>
<script>document.fonts.ready.then(()=>{const h=document.querySelector('.head');for(const el of h.querySelectorAll('.fitw,.ko')){let s=parseFloat(getComputedStyle(el).fontSize);while(el.scrollWidth>h.clientWidth+1&&s>20){s*=.96;el.style.fontSize=s+'px'}}document.body.dataset.ready=1})</script></body></html>`;
}

const b = await openBrowser();
for (const rc of RECIPES) {
  const f = path.join(OUT, rc.id + '.html'); fs.writeFileSync(f, page(rc));
  const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.goto(pathToFileURL(f).href, { waitUntil: 'networkidle' });
  await pg.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 15000 }).catch(() => {});
  await pg.waitForTimeout(200);
  await pg.screenshot({ path: path.join(OUT, rc.id + '.png') }); await pg.close();
}
await b.close();
console.log('견본', RECIPES.length, '→', OUT);
