"""Figma 커뮤니티 후보 → 5점 투표판(12/21). 대표님 점수가 artifact db에 쌓이고, Claude가 읽어 data/refs/figma-votes.jsonl로 옮긴다.
  python3 scripts/refs/figma_vote.py   → workspace/figma/vote/ (index.html + img/)
입력: workspace/figma/candidates.json, workspace/figma/thumbs/<kind>-NN.jpg, workspace/figma/drop.json(눈으로 뺀 것)
db 모양: votes/<id> = {score 1~5 | 0, off(종류 아님), why[이유 칩], note, kind, name, pub, url, at}  — 이유 칩은 docs/느낌-사전.md
CC BY 4.0: 카드마다 작가 이름 · 원본 주소를 보이게 적는다.
"""
import os, json
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
FD = os.path.join(ROOT, 'workspace/figma'); OUT = os.path.join(FD, 'vote'); os.makedirs(os.path.join(OUT, 'img'), exist_ok=True)
KO = {'menu': '메뉴판', 'flyer': '전단 · 리플릿', 'card': '명함', 'invite': '초대장 · 카드', 'banner': '배너 · SNS', 'info': '인포그래픽', 'ui': '앱 · 웹 UI', 'logo': '로고 · 엠블럼'}
cand = json.load(open(os.path.join(FD, 'candidates.json')))
drop = set(json.load(open(os.path.join(FD, 'drop.json')))) if os.path.exists(os.path.join(FD, 'drop.json')) else set()
items = []
for k, v in cand.items():
    for i, p in enumerate(v['pick']):
        key = f'{k}-{i:02d}'
        src = os.path.join(FD, 'thumbs', key + '.jpg')
        if key in drop or not os.path.exists(src): continue
        im = Image.open(src).convert('RGB'); im.thumbnail((480, 480)); im.save(os.path.join(OUT, 'img', key + '.jpg'), quality=80)
        url = p['url'] if (p.get('url') or '').startswith('https://www.figma.com/') else ''
        items.append(dict(id=key, kind=k, name=p['name'], pub=p.get('pub') or p.get('handle') or '', url=url, likes=p['likes'], img='img/' + key + '.jpg'))
data = json.dumps(items, ensure_ascii=False).replace('<', '\\u003c')
kinds = json.dumps([[k, KO[k]] for k in KO if any(x['kind'] == k for x in items)], ensure_ascii=False)
page = """<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Figma 레퍼런스 5점 투표</title>
<meta name="claude:search" content="Figma 커뮤니티 무료 파일 썸네일을 종류별 탭(메뉴판, 전단, 명함, 초대장, 배너, 인포그래픽, UI, 로고)으로 보고 1~5점을 매기는 투표판. 카드마다 작가 이름과 원본 링크, '종류 아님' 표시와 메모 칸이 있고 점수는 공용 저장소에 바로 저장된다. 레퍼런스 고르기, 디자인 평가판.">
<style>
:root{color-scheme:light dark;--bg:light-dark(#f4f1ea,#161618);--ink:light-dark(#1c1c1e,#ececec);--mute:light-dark(#66646a,#9c9ca2);--line:light-dark(#dcd7cc,#34343a);--card:light-dark(#fff,#222226);--a:light-dark(#1f5c4a,#7cc6ab);--s:light-dark(#e0a21b,#f2c14e)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,'Apple SD Gothic Neo','Noto Sans KR',sans-serif;overflow-x:clip}
</style></head><body>
<style>
header{max-width:1240px;margin:auto;padding:22px 16px 6px}h1{font-size:28px;line-height:1.1;margin:0 0 6px}header p{margin:0;color:var(--mute);font-size:14px;max-width:70ch}
#st{font-size:13px;color:var(--mute);margin-top:8px}
nav{position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--line)}
nav div{max-width:1240px;margin:auto;padding:8px 16px;display:flex;gap:6px;overflow-x:auto}
nav button{flex:none;font:inherit;font-size:14px;min-height:44px;padding:6px 14px;border:1px solid var(--line);border-radius:22px;background:var(--card);color:var(--ink);cursor:pointer}
nav button.on{background:var(--a);border-color:var(--a);color:#fff}nav small{opacity:.75;margin-left:4px}
button:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid var(--s);outline-offset:2px}
</style>
<header><h1>Figma 레퍼런스 5점 투표</h1><p>Figma 커뮤니티 무료 파일(CC BY 4.0) 중 종류마다 인기순으로 고른 후보입니다. 점수를 누르면 바로 저장되고, 4~5점은 종류별 구조 공부 자료가 됩니다. 아래 칩으로 '왜'도 눌러 주시면 느낌 사전이 자랍니다. 종류에 안 맞으면 '종류 아님'을 눌러 주세요.</p><div id="st">저장소 연결 중…</div></header>
<nav><div id="tabs"></div></nav>
<style>
main{max-width:1240px;margin:auto;padding:14px 16px 40px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));gap:16px}
.c{background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden;display:flex;flex-direction:column}
.c.off{opacity:.45}.c img{width:100%;aspect-ratio:5/3;object-fit:cover;display:block;background:var(--line);cursor:zoom-in}
.t{padding:10px 12px 2px;font-size:14px;font-weight:600;overflow-wrap:anywhere}
.m{padding:0 12px 8px;font-size:12px;color:var(--mute)}.m a{color:inherit}
.r{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;padding:0 10px}
.r button,.x{font:inherit;font-size:15px;min-height:44px;border:1px solid var(--line);border-radius:8px;background:transparent;color:var(--ink);cursor:pointer}
.r button.on{background:var(--s);border-color:var(--s);color:#1c1c1e;font-weight:700}
.w{display:flex;gap:6px;padding:8px 10px 10px}.x{flex:none;font-size:13px;padding:0 10px}.x.on{background:var(--ink);color:var(--bg)}
.y{display:flex;flex-wrap:wrap;gap:4px;padding:0 10px 4px}.y button{font:inherit;font-size:12px;min-height:32px;padding:2px 9px;border:1px solid var(--line);border-radius:16px;background:transparent;color:var(--mute);cursor:pointer}.y button.on{background:var(--a);border-color:var(--a);color:#fff}.y button.neg.on{background:#9a3b32;border-color:#9a3b32}
.n{flex:1;font:inherit;font-size:16px;padding:6px 8px;border:1px solid var(--line);border-radius:8px;background:transparent;color:var(--ink)}
dialog{border:0;padding:0;background:transparent;max-width:96vw}dialog img{max-width:96vw;max-height:92vh;display:block}dialog::backdrop{background:rgba(0,0,0,.82)}
footer{max-width:1240px;margin:auto;padding:0 16px 30px;font-size:12px;color:var(--mute)}
</style>
<main id="m"></main><dialog id="d"><img id="di" alt=""></dialog>
<footer>썸네일: Figma 커뮤니티 무료 파일, CC BY 4.0 — 카드마다 작가 이름과 원본 링크를 적었습니다. 공부용으로 줄인 미리보기이며, 구조 숫자만 재고 그림 · 글은 CanvaAG에 넣지 않습니다.</footer>
<script>
{
const ITEMS=""" + data + """;
const KINDS=""" + kinds + """;
const WHY=[['빛',0],['기세',0],['입체감',0],['눈빛',0],['색',0],['재질',0],['글자',0],['주제',0],['밋밋',1],['유치',1],['복잡',1],['글자 먹힘',1],['색 탁함',1],['안 맞음',1]];
const mine={};let db=null,cur=KINDS[0][0];
const m=document.getElementById('m'),st=document.getElementById('st'),tabs=document.getElementById('tabs'),d=document.getElementById('d'),di=document.getElementById('di');
try{const h=location.hash.slice(1);if(KINDS.some(k=>k[0]===h))cur=h}catch(e){}
function count(k){const a=ITEMS.filter(x=>x.kind===k);return [a.filter(x=>mine[x.id]&&(mine[x.id].score||mine[x.id].off)).length,a.length]}
function drawTabs(){tabs.innerHTML='';for(const [k,ko] of KINDS){const b=document.createElement('button');const [a,n]=count(k);b.textContent=ko;const s=document.createElement('small');s.textContent=a+'/'+n;b.appendChild(s);b.className=k===cur?'on':'';b.onclick=()=>{cur=k;try{history.replaceState(null,'','#'+k)}catch(e){}drawTabs();draw()};tabs.appendChild(b)}}
function draw(){m.innerHTML='';const g=document.createElement('div');g.className='grid';
 for(const it of ITEMS.filter(x=>x.kind===cur)){const c=document.createElement('div');c.className='c';c.id='c-'+it.id;
  const im=document.createElement('img');im.src=it.img;im.alt=it.name;im.loading='lazy';im.onclick=()=>{di.src=it.img;d.showModal()};c.appendChild(im);
  const t=document.createElement('div');t.className='t';t.textContent=it.name;c.appendChild(t);
  const me=document.createElement('div');me.className='m';me.append('작가 '+(it.pub||'—')+' · 좋아요 '+it.likes+' · ');
  if(it.url){const a=document.createElement('a');a.href=it.url;a.target='_blank';a.rel='noopener';a.textContent='원본 보기';me.appendChild(a)}c.appendChild(me);
  const r=document.createElement('div');r.className='r';for(let s=1;s<=5;s++){const b=document.createElement('button');b.textContent=s;b.setAttribute('aria-label',s+'점');b.onclick=()=>save(it,{score:s});r.appendChild(b)}c.appendChild(r);
  const y=document.createElement('div');y.className='y';for(const [t,neg] of WHY){const b=document.createElement('button');b.textContent=t;if(neg)b.classList.add('neg');b.onclick=()=>{const cw=((mine[it.id]&&mine[it.id].why)||[]).slice();const i=cw.indexOf(t);if(i<0)cw.push(t);else cw.splice(i,1);save(it,{why:cw})};y.appendChild(b)}c.appendChild(y);
  const w=document.createElement('div');w.className='w';const x=document.createElement('button');x.className='x';x.textContent='종류 아님';x.onclick=()=>save(it,{off:!(mine[it.id]&&mine[it.id].off)});w.appendChild(x);
  const n=document.createElement('input');n.className='n';n.id='n-'+it.id;n.placeholder='한 줄 메모(선택)';n.onchange=()=>save(it,{note:n.value});w.appendChild(n);c.appendChild(w);
  g.appendChild(c);paint(it.id)}
 m.appendChild(g)}
function paint(id){const c=document.getElementById('c-'+id);if(!c)return;const r=mine[id]||{};
 c.querySelectorAll('.r button').forEach((b,i)=>b.classList.toggle('on',(i+1)===r.score));
 c.querySelector('.x').classList.toggle('on',!!r.off);c.querySelectorAll('.y button').forEach(b=>b.classList.toggle('on',(r.why||[]).includes(b.textContent)));c.classList.toggle('off',!!r.off);
 const n=c.querySelector('.n');if(document.activeElement!==n)n.value=r.note||''}
d.onclick=()=>d.close();
async function save(it,patch){
 const v=Object.assign({score:0,off:false,why:[],note:''},mine[it.id]||{},patch);
 if(patch.score&&mine[it.id]&&mine[it.id].score===patch.score)v.score=0;
 if(patch.score)v.off=false; if(patch.off)v.score=0;
 mine[it.id]=v;paint(it.id);drawTabs();
 if(!db){st.textContent='저장소에 연결되지 않아 이 화면에만 표시됩니다.';return}
 try{await db.doc('votes/'+it.id).set({score:v.score,off:v.off,why:v.why,note:v.note,kind:it.kind,name:it.name,pub:it.pub,url:it.url,at:new Date().toISOString()});
  st.textContent='저장됨 · 전체 '+Object.values(mine).filter(r=>r.score||r.off).length+'/'+ITEMS.length}catch(e){st.textContent='저장 실패: '+(e&&e.message||e)}}
drawTabs();draw();
(async()=>{const t=setTimeout(()=>{if(!db)st.textContent='저장소 연결이 늦습니다. 점수는 연결되면 저장됩니다.'},10000);
 try{db=window.claude&&window.claude.use?await window.claude.use('db'):null}catch(e){db=null}
 clearTimeout(t);
 if(!db){st.textContent='저장소를 쓸 수 없는 보기입니다(로그인 필요).';return}
 st.textContent='연결됨 · 점수를 누르면 바로 저장';
 db.collection('votes').onSnapshot(s=>{s.docs.forEach(x=>{const v=x.data();mine[x.id]={score:v.score||0,off:!!v.off,why:Array.isArray(v.why)?v.why.slice():[],note:v.note||''};paint(x.id)});drawTabs();
  st.textContent='연결됨 · 전체 '+Object.values(mine).filter(r=>r.score||r.off).length+'/'+ITEMS.length},e=>{st.textContent='읽기 실패: '+(e&&e.message||e)})
})();
}
</script></body></html>"""
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf8').write(page)
print(len(items), 'items →', OUT)
