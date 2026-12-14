// 생성 결과 다시 보기: 컨셉 틀의 칸 글자 투명, 크게 남은 원래 문구(장식 한글 포함). node scripts/templates/recheck.mjs workspace/tplgen-v10
// 9차 통과본 다시 보기: (1) 컨셉 틀 + 칸 글자 레터링(글자가 투명해짐) (2) 크게 남은 장식 한글
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { openBrowser } from '/home/claude/canag/src/browser.mjs';
const OUT = process.argv[2]; const all = JSON.parse(fs.readFileSync(path.join(OUT, 'all.json'), 'utf8'));
const refsOf = {}; for (const s of ['genspark','set-B','set-C','set-H','set-K']) for (const x of JSON.parse(fs.readFileSync(`/home/claude/canag/workspace/refs/${s}/all.json`,'utf8'))) refsOf[s==='genspark'?'A-'+x.id:x.id] = `/home/claude/canag/workspace/refs/${s}/one/${x.id}.html`;
const themes = Object.fromEntries(JSON.parse(fs.readFileSync('/home/claude/canag/data/templates/themes100.json','utf8')).themes.map(t=>[t.id,t]));
const segs = (html) => [...new Set(html.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g,'').replace(/<head[\s\S]*?<\/head>/,'').split(/<[^>]+>/).map(x=>x.replace(/&amp;/g,'&').replace(/\s+/g,' ').trim()).filter(x=>/[가-힣]{2,}|[A-Za-z]{4,}|[가-힣]/.test(x)))];
let b = await openBrowser(); const bad = {}; let n = 0;
for (const c of all.filter(x=>x.qa.pass && (!process.env.ONE || x.id===process.env.ONE))) {
  if (c.ref.startsWith('K-') && c.log.some(x=>x.startsWith('레터링:cells'))) { bad[c.id]='칸 글자 투명'; continue; }
  if (++n % 60 === 0) { await b.close(); b = await openBrowser(); }
  const t = themes[c.theme]; const keep = [t.ko,t.en,t.sub,t.extra,t.place,t.date,t.price,t.desc,...(t.items||[])].filter(Boolean).map(x=>String(x).replace(/\s+/g,' ').trim());
  const p = await b.newPage(); await p.goto(pathToFileURL(path.join(OUT,'html',c.id+'.html')).href, {waitUntil:'networkidle'}).catch(()=>{});
  await p.waitForFunction(()=>document.body.dataset.ready==='1',null,{timeout:15000}).catch(()=>{});
  const W = await p.evaluate(()=>document.querySelector('section.tpl')?.getBoundingClientRect().width||1080);
  const left = await p.evaluate(([segs, keep, W]) => { const S=new Set(segs),K=new Set(keep),out=[];
    for (const el of document.body.querySelectorAll('*')) { const own=[...el.childNodes].filter(x=>x.nodeType===3).map(x=>x.textContent).join('').replace(/\s+/g,' ').trim();
      if (!own||!S.has(own)||K.has(own)||/^[A-Za-z]{1,6}[!.]?$/.test(own)) continue; const cs=getComputedStyle(el), r=el.getBoundingClientRect(); const hidden=el.closest('[aria-hidden="true"]');
      if (parseFloat(cs.fontSize)>=W*(hidden?.08:.025) && r.width>2 && cs.visibility!=='hidden' && +cs.opacity>.15 && (!hidden||/[가-힣]/.test(own))) out.push(own); } return out; }, [segs(fs.readFileSync(refsOf[c.ref],'utf8')), keep, W]);
  if (left.length) bad[c.id] = '남은 문구: ' + left.slice(0,2).join(' / ');
  await p.close();
}
await b.close();
fs.writeFileSync(path.join(OUT,'recheck.json'), JSON.stringify(bad,null,1)); console.log(Object.keys(bad).length, Object.values(bad).slice(0,12));
