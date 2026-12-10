// 대표님 선택 화면 만들기 (AI 0). 캡처를 한 장에 모아 보고 100개를 고른다.
// 결과: workspace/selection/index.html  (캡처를 쓰므로 커밋하지 않음)
// 고른 뒤 "고른 것 저장" → selection.json 이 내려받아짐 → node scripts/make-cards.mjs selection.json
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ROLE_KO } from '../src/skeleton.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const MDIR = join(ROOT, 'data/measurements');
const out = join(ROOT, 'workspace/selection');
mkdirSync(out, { recursive: true });
const dd = existsSync(join(ROOT, 'data/dedupe.json')) ? JSON.parse(readFileSync(join(ROOT, 'data/dedupe.json'), 'utf8')) : null;
const kept = new Set(dd?.kept || []);
const dupOf = {};
for (const g of dd?.groups || []) for (const d of g.drop) dupOf[d.id] = g.keep;

const items = readdirSync(MDIR).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(MDIR, f), 'utf8'))).map((m) => ({
  id: m.id, source: m.source, name: m.name, kind: m.kind, page: m.page, warn: (m.warnings || []).length > 0,
  kept: dd ? kept.has(m.id) : true, dupOf: dupOf[m.id] || null,
  seq: m.pc.sequence.map((r) => ROLE_KO[r] || r).join(' › '), len: m.pc.lengthScreens, dark: m.pc.color.dark, ratio: m.pc.type.ratio,
})).filter((i) => !i.warn); // 빈 화면·안내 화면은 뺀다
items.sort((a, b) => a.source.localeCompare(b.source) || a.name.localeCompare(b.name));

const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>CanAG 뼈대 고르기</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
:root{--ink:#1b1b1f;--mute:#6b6b75;--line:#e4e4ea;--pick:#1f6feb;--bg:#f6f6f8}
*{box-sizing:border-box}body{margin:0;font:14px/1.45 system-ui,"Malgun Gothic",sans-serif;color:var(--ink);background:var(--bg)}
header{position:sticky;top:0;z-index:5;background:#fff;border-bottom:1px solid var(--line);padding:12px 20px;display:flex;gap:16px;align-items:center;flex-wrap:wrap}
h1{font-size:16px;margin:0 12px 0 0}.count{font-weight:700;font-variant-numeric:tabular-nums}.count.ok{color:#1a7f37}
select,button,label{font:inherit}button{border:1px solid var(--line);background:#fff;border-radius:6px;padding:6px 12px;cursor:pointer}
button.main{background:var(--pick);border-color:var(--pick);color:#fff}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px;padding:20px}
.card{background:#fff;border:2px solid transparent;border-radius:10px;overflow:hidden;cursor:pointer;position:relative}
.card.on{border-color:var(--pick)}.card.on::after{content:"✓";position:absolute;top:8px;right:8px;background:var(--pick);color:#fff;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-weight:700}
.shot{aspect-ratio:16/10;background:#ddd center top/cover no-repeat}
.meta{padding:8px 10px 10px}.name{font-weight:600}.sub{color:var(--mute);font-size:12px}
.meta a{color:var(--mute);font-size:12px}.dup{font-size:12px;color:#9a6700}
.hide{display:none}
</style></head><body>
<header><h1>CanAG 뼈대 고르기</h1>
<span>고른 수 <span class="count" id="n">0</span> / 100</span>
<label>출처 <select id="fs"><option value="">전체</option>${[...new Set(items.map((i) => i.source))].map((s) => `<option>${s}</option>`).join('')}</select></label>
<label>종류 <select id="fk"><option value="">전체</option><option value="home">홈</option><option value="app">앱</option></select></label>
<label><input type="checkbox" id="fd"> 비슷해서 묶인 것도 보기</label>
<button id="save" class="main">고른 것 저장</button><button id="clear">모두 해제</button>
<span class="sub">카드를 누르면 고르기 · 사진을 두 번 누르면 전체 화면 캡처</span></header>
<main id="grid">${items.map((i) => `<div class="card${i.kept ? '' : ' dupitem'}" data-id="${i.id}" data-src="${i.source}" data-kind="${i.kind}">
<div class="shot" style="background-image:url('../captures/${i.id}.pc.first.jpg')" data-full="../captures/${i.id}.pc.full.jpg"></div>
<div class="meta"><div class="name">${i.name} <span class="sub">· ${i.source} · ${i.kind}</span></div>
<div class="sub">${i.seq}</div><div class="sub">길이 ${i.len}화면 · 제목/본문 ${i.ratio}배 · ${i.dark ? '어두운' : '밝은'} 바탕</div>
${i.dupOf ? `<div class="dup">비슷한 대표: ${i.dupOf}</div>` : ''}<a href="${i.page}" target="_blank" rel="noopener">원본 보기</a></div></div>`).join('')}</main>
<script>
const KEY='canag-selection';let picked=new Set();try{picked=new Set(JSON.parse(localStorage.getItem(KEY)||'[]'))}catch(e){}
const $=(s)=>document.querySelector(s);
function paint(){document.querySelectorAll('.card').forEach(c=>c.classList.toggle('on',picked.has(c.dataset.id)));const n=picked.size;$('#n').textContent=n;$('#n').classList.toggle('ok',n===100);try{localStorage.setItem(KEY,JSON.stringify([...picked]))}catch(e){}}
function filter(){const s=$('#fs').value,k=$('#fk').value,d=$('#fd').checked;document.querySelectorAll('.card').forEach(c=>{c.classList.toggle('hide',(s&&c.dataset.src!==s)||(k&&c.dataset.kind!==k)||(!d&&c.classList.contains('dupitem')))})}
$('#grid').addEventListener('click',e=>{if(e.target.closest('a'))return;const c=e.target.closest('.card');if(!c)return;const id=c.dataset.id;picked.has(id)?picked.delete(id):picked.add(id);paint()});
$('#grid').addEventListener('dblclick',e=>{const s=e.target.closest('.shot');if(s)window.open(s.dataset.full,'_blank')});
['#fs','#fk','#fd'].forEach(s=>$(s).addEventListener('change',filter));
$('#clear').onclick=()=>{if(confirm('모두 해제할까요?')){picked.clear();paint()}};
$('#save').onclick=()=>{const blob=new Blob([JSON.stringify({chosenBy:'대표님',at:new Date().toISOString(),ids:[...picked]},null,1)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='selection.json';a.click()};
filter();paint();
</script></body></html>`;
writeFileSync(join(out, 'index.html'), html);
console.log(`선택 화면: ${join(out, 'index.html')} (후보 ${items.length}개, 대표 ${items.filter((i) => i.kept).length}개)`);
