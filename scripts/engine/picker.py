"""엔진 시안 → 좋아요 고르기 화면(12/19). 운영자 등급이 artifact db에 쌓이고, Claude가 읽어 data/engine/likes.jsonl로 옮긴다.
  python3 scripts/engine/picker.py swing7 cafe6 …   → workspace/engine/picker/ (index.html + img/)
등급 4단계(핀 공부와 같음): 바로 사용 · 나쁘지 않음 · 다듬기 · 별로. 문서 id = <run>__<kind>-v<n> — runs.jsonl의 run · template · palette와 이어진다.
db 모양: likes/<id> = {grade, note, run, kind, variant, template, palette, brief, at}
"""
import os, sys, json, html
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
OUT = os.path.join(ROOT, 'workspace/engine/picker'); os.makedirs(os.path.join(OUT, 'img'), exist_ok=True)
items = []
for run in sys.argv[1:]:
    rep = json.load(open(os.path.join(ROOT, 'workspace/engine', run, 'report.json')))
    for r in rep['report']:
        iid = f"{run}__{r['kind']}-v{r['variant']}"
        im = Image.open(os.path.join(ROOT, r['png'])).convert('RGB'); im.thumbnail((900, 900))
        im.save(os.path.join(OUT, 'img', iid + '.jpg'), quality=86)
        items.append(dict(id=iid, run=run, brief=rep['brief'], kind=r['kind'], variant=r['variant'], template=r['template'], palette=r['palette'], img='img/' + iid + '.jpg'))
data = json.dumps(items, ensure_ascii=False).replace('<', '\\u003c')
page = """<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>엔진 시안 고르기</title>
<meta name="claude:search" content="디자인 엔진이 만든 포스터 · 리플릿 · 카드뉴스 · 발표 시안을 한 장씩 보고 네 단계 등급과 한 줄 메모를 다는 고르기 화면. 카드 격자에 큰 보기, 등급은 공용 저장소에 바로 저장된다. 좋아요 고르기, 시안 평가판.">
<style>
:root{--bg:#f6f4ef;--ink:#1d1d1f;--mute:#6b6b70;--line:#dedad2;--card:#fff;--a:#2f5d50}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--bg:#18181a;--ink:#eee;--mute:#9a9aa0;--line:#333;--card:#232326;--a:#7cc0a8}}
:root[data-theme=dark]{--bg:#18181a;--ink:#eee;--mute:#9a9aa0;--line:#333;--card:#232326;--a:#7cc0a8}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,'Apple SD Gothic Neo','Noto Sans KR',sans-serif}
header{padding:20px 20px 8px;max-width:1200px;margin:auto}h1{font-size:20px;margin:0 0 4px}header p{margin:0;color:var(--mute);font-size:13px}
#st{font-size:12px;color:var(--mute);margin-top:6px}
section{max-width:1200px;margin:auto;padding:8px 20px 24px}h2{font-size:15px;margin:18px 0 10px;font-weight:600}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px}
.c{background:var(--card);border:1px solid var(--line);border-radius:10px;overflow:hidden;display:flex;flex-direction:column}
.c img{width:100%;display:block;background:#ddd;cursor:zoom-in}.m{padding:8px 10px;font-size:12px;color:var(--mute)}
.b{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:0 10px 10px}
.b button{font:inherit;font-size:13px;min-height:44px;padding:7px 4px;border:1px solid var(--line);border-radius:7px;background:transparent;color:var(--ink);cursor:pointer}
.b button.on{background:var(--a);border-color:var(--a);color:#fff}
.n{margin:0 10px 10px;font:inherit;font-size:16px;padding:6px 8px;border:1px solid var(--line);border-radius:7px;background:transparent;color:var(--ink)}
dialog{border:0;padding:0;background:transparent;max-width:96vw;max-height:96vh}dialog img{max-width:96vw;max-height:94vh;display:block}
dialog::backdrop{background:rgba(0,0,0,.8)}
</style></head><body>
<header><h1>엔진 시안 고르기</h1><p>CanvaAG 엔진이 만든 시안입니다. 등급을 누르면 바로 저장되고, 엔진이 다음에 틀 · 배색을 고르는 학습 자료가 됩니다.</p><div id="st">저장소 연결 중…</div></header>
<main id="m"></main><dialog id="d"><img id="di" alt=""></dialog>
<script>
const ITEMS=""" + data + """;
const G=['바로 사용','나쁘지 않음','다듬기','별로'];
const mine={};let db=null;
const m=document.getElementById('m'),st=document.getElementById('st');
const by={};ITEMS.forEach(it=>{(by[it.run+'|'+it.brief]=by[it.run+'|'+it.brief]||[]).push(it)});
for(const k of Object.keys(by)){const s=document.createElement('section');const h=document.createElement('h2');h.textContent=k.split('|')[1]+' · '+k.split('|')[0];s.appendChild(h);
 const g=document.createElement('div');g.className='grid';
 for(const it of by[k]){const c=document.createElement('div');c.className='c';c.id='c-'+it.id;
  const im=document.createElement('img');im.src=it.img;im.alt=it.kind+' '+it.variant;im.loading='lazy';im.onclick=()=>{di.src=it.img;d.showModal()};c.appendChild(im);
  const me=document.createElement('div');me.className='m';me.textContent=it.kind+' '+it.variant+' · 틀 '+it.template+' · 배색 '+it.palette;c.appendChild(me);
  const b=document.createElement('div');b.className='b';
  G.forEach(gr=>{const x=document.createElement('button');x.textContent=gr;x.onclick=()=>save(it,{grade:gr});b.appendChild(x)});c.appendChild(b);
  const n=document.createElement('input');n.className='n';n.placeholder='한 줄 메모(선택)';n.onchange=()=>save(it,{note:n.value});c.appendChild(n);
  g.appendChild(c)}
 s.appendChild(g);m.appendChild(s)}
const d=document.getElementById('d'),di=document.getElementById('di');d.onclick=()=>d.close();
function paint(id){const c=document.getElementById('c-'+id);if(!c)return;const r=mine[id]||{};
 c.querySelectorAll('.b button').forEach(x=>x.classList.toggle('on',x.textContent===r.grade));
 const n=c.querySelector('.n');if(document.activeElement!==n)n.value=r.note||''}
async function save(it,patch){
 const cur=Object.assign({grade:'',note:''},mine[it.id]||{},patch);
 if(patch.grade&&mine[it.id]&&mine[it.id].grade===patch.grade)cur.grade='';
 mine[it.id]=cur;paint(it.id);
 if(!db){st.textContent='저장소에 연결되지 않아 이 화면에만 표시됩니다.';return}
 try{await db.doc('likes/'+it.id).set({grade:cur.grade,note:cur.note,run:it.run,kind:it.kind,variant:it.variant,template:it.template,palette:it.palette,brief:it.brief,at:new Date().toISOString()});
  st.textContent='저장됨 · '+Object.values(mine).filter(r=>r.grade).length+'장 등급 매김'}catch(e){st.textContent='저장 실패: '+(e&&e.message||e)}}
(async()=>{const t=setTimeout(()=>{if(!db)st.textContent='저장소 연결이 늦습니다. 등급은 연결되면 저장됩니다.'},10000);
 try{db=window.claude&&window.claude.use?await window.claude.use('db'):null}catch(e){db=null}
 clearTimeout(t);
 if(!db){st.textContent='저장소를 쓸 수 없는 보기입니다(로그인 필요).';return}
 st.textContent='연결됨 · 등급을 누르면 바로 저장';
 db.collection('likes').onSnapshot(s=>{s.docs.forEach(x=>{const v=x.data();mine[x.id]={grade:v.grade||'',note:v.note||''};paint(x.id)});
  st.textContent='연결됨 · '+Object.values(mine).filter(r=>r.grade).length+'장 등급 매김'},e=>{st.textContent='읽기 실패: '+(e&&e.message||e)})
})();
</script></body></html>"""
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf8').write(page)
print(len(items), 'items →', OUT)
