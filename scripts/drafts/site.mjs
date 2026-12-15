// 시안 창고 화면 만들기: data/drafts/drafts.json → workspace/drafts/site/index.html
import fs from 'node:fs';
const d = JSON.parse(fs.readFileSync('data/drafts/drafts.json', 'utf8'));
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NAME = { 'hiphop-live': '힙합 라이브', 'dance-battle': '스트릿 댄스 배틀', 'skate-jam': '스케이트 잼', streetball: '3대3 길거리 농구', 'night-run': '야간 러닝 크루', 'wall-jam': '그래피티 라이브', 'punk-live': '펑크 록 공연', 'night-market': '한밤 거리 장터' };
const LANG = (l) => (l === 'ko' ? '한글' : l === 'mix' ? '영문 제목·한글 정보' : '영문');
const sec = d.pins.map((p) => { const its = d.items.filter((i) => i.pin === p.id);
  return `<section><header><p class="k">핀 공부 · ${esc(p.date)}</p><h2>${esc(p.name)}</h2><p class="n">오케이 ${its.length}장</p></header>
  ${p.grades ? `<p class="n">${esc(p.grades)}</p>` : ''}<details><summary>이 핀에서 배운 것</summary><ul>${p.learned.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></details>
  <div class="g">${its.map((i) => `<figure><img src="${esc(i.img)}" alt="${esc(NAME[i.theme] || i.theme)} 시안" loading="lazy"${i.ratio ? ` style="aspect-ratio:${esc(i.ratio)}"` : ''}><figcaption>${i.stage ? `<em>${esc(i.stage)}</em> · ` : ''}${esc(NAME[i.theme] || i.theme)} · ${LANG(i.lang)} · <b>${esc(i.grade || 'A')}</b><span>${esc(i.design || '')} · ${esc(i.id)}</span></figcaption></figure>`).join('')}</div></section>`; }).join('');
const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CanAG 시안 창고</title>
<style>:root{--bg:#f6f4ef;--ink:#1b1a17;--mute:#6d675d;--line:#dcd6ca}@media (prefers-color-scheme:dark){:root{--bg:#161512;--ink:#eeeae2;--mute:#a39c90;--line:#34312b}}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 system-ui,-apple-system,'Noto Sans KR',sans-serif}main{max-width:1180px;margin:0 auto;padding:40px 24px 80px}
h1{font-size:28px;margin:0 0 6px}p.lead{color:var(--mute);margin:0 0 32px}section{border-top:1px solid var(--line);padding-top:24px;margin-top:24px}
.k{font-size:13px;color:var(--mute);margin:0;letter-spacing:.04em}h2{font-size:22px;margin:4px 0}.n{color:var(--mute);margin:0 0 10px}
details{margin:0 0 18px}summary{cursor:pointer;color:var(--mute)}ul{margin:8px 0 0;padding-left:20px}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:18px}figure{margin:0}img{width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:6px;display:block;background:var(--line)}
figcaption{font-size:14px;margin-top:6px}figcaption span{display:block;color:var(--mute);font-size:12px}</style></head>
<body><main><h1>CanAG 시안 창고</h1><p class="lead">메인 창고와 따로 둔 연습용 창고입니다. 핀 한 장씩 같이 공부하고, 대표님이 오케이한 시안만 모읍니다. 문구는 지어낸 예시입니다.</p>${sec}</main></body></html>`;
fs.writeFileSync('workspace/drafts/site/index.html', html); console.log('ok', d.items.length);
