# PT 합성 좋아요판(12/22): workspace/pt/synth*/<덱>/*.png → workspace/pt/board/(index.html + img/*.jpg)
# 덱마다 5점 + 한 줄 메모, db votes/<덱 id>. 표는 data/pt/synth-votes.jsonl로 옮겨 기록한다.
import glob, json, os, html
from PIL import Image
import shutil
ROOT = '/home/claude/canag'; OUT = f'{ROOT}/workspace/pt/board'; shutil.rmtree(OUT, ignore_errors=True); os.makedirs(f'{OUT}/img', exist_ok=True)
rec = {r['id']: r for r in json.load(open(f'{ROOT}/data/pt/synth-recipes.json'))['recipes']}
for line in open(f'{ROOT}/data/pt/synth-random.jsonl'):
    if line.strip(): r = json.loads(line); rec[r['id']] = r
decks = []
for d in sorted(glob.glob(f'{ROOT}/workspace/pt/synth/h*')) + sorted(glob.glob(f'{ROOT}/workspace/pt/synth-rand/r*')):
    did = os.path.basename(d); r = rec.get(did, {}); pages = []
    for f in sorted(glob.glob(d + '/*.png')):
        name = f'{did}-{os.path.basename(f)[:-4]}.jpg'
        Image.open(f).convert('RGB').resize((960, 540)).save(f'{OUT}/img/{name}', quality=82); pages.append(name)
    kind = '손으로 고른 짝' if did.startswith('h') else f'랜덤(씨앗 {r.get("seed")})'
    DN = {'editorial': '잡지형', 'bold': '힘있는형', 'soft': '다정형', 'clean': '단정형', 'collage': '스크랩형'}
    kind = f'{DN.get(r.get("direction"), "")} · {kind}'
    info = f'{r.get("frame")}({r.get("frameFrom")}) × {r.get("shape")}({r.get("shapeFrom")})'
    extra = f'배색 {r["palette"]} · 글꼴 {r["head"]}' if 'palette' in r else f'글꼴 {r.get("theme", {}).get("head", "")}'
    decks.append({'id': did, 'topic': r.get('topic', ''), 'kind': kind, 'info': info, 'extra': extra, 'pages': pages})
data = json.dumps(decks, ensure_ascii=False).replace('<', '\\u003c')
page = '''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PT 합성 좋아요판</title>
<style>*{box-sizing:border-box}body{margin:0;font:15px/1.5 system-ui,'Noto Sans KR',sans-serif;background:#f4f4f2;color:#1c1c1c}
header{position:sticky;top:0;z-index:5;background:#fff;border-bottom:1px solid #ddd;padding:12px 20px;display:flex;gap:16px;align-items:center;flex-wrap:wrap}
h1{font-size:18px;margin:0}.st{color:#666;font-size:13px}.deck{background:#fff;margin:16px 20px;border-radius:12px;padding:14px 16px;box-shadow:0 1px 3px rgba(0,0,0,.06)}
.hd{display:flex;gap:12px;align-items:baseline;flex-wrap:wrap}.hd b{font-size:16px}.tag{font-size:12px;background:#eef;border-radius:20px;padding:2px 10px;color:#335}.meta{font-size:12px;color:#777}
.row{display:flex;gap:8px;overflow-x:auto;padding:10px 0}.row img{height:200px;border-radius:6px;border:1px solid #e3e3e3;cursor:zoom-in;flex:none}
.vote{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.vote button{width:40px;height:34px;border:1px solid #ccc;background:#fff;border-radius:8px;font-weight:700;cursor:pointer}
.vote button.on{background:#222;color:#fff;border-color:#222}.vote input{flex:1;min-width:200px;padding:7px 10px;border:1px solid #ccc;border-radius:8px}
.saved{font-size:12px;color:#2a7}#zoom{position:fixed;inset:0;background:rgba(0,0,0,.85);display:none;align-items:center;justify-content:center;z-index:9}#zoom img{max-width:96vw;max-height:94vh}
</style></head><body><header><h1>PT 합성 좋아요판</h1><span class="st">판(바탕 틀) × 상징 도형 × 주제 · 원본에 없던 짝만. 덱마다 5점 + 한 줄 이유(섞고 싶은 부분도 적어 주세요).</span><span class="st" id="cnt"></span></header>
<main id="m"></main><div id="zoom"><img alt=""></div>
<script>const D=__DATA__;let db=null;const mine={};
const m=document.getElementById('m'),Z=document.getElementById('zoom');Z.onclick=()=>Z.style.display='none';
function cnt(){document.getElementById('cnt').textContent=`투표 ${Object.values(mine).filter(v=>v.score).length} / ${D.length}`}
D.forEach(d=>{const el=document.createElement('section');el.className='deck';el.id='d-'+d.id;
 const hd=document.createElement('div');hd.className='hd';const b=document.createElement('b');b.textContent=d.topic;const t=document.createElement('span');t.className='tag';t.textContent=d.kind;
 const mt=document.createElement('span');mt.className='meta';mt.textContent=`${d.id} · ${d.info} · ${d.extra}`;hd.append(b,t,mt);
 const row=document.createElement('div');row.className='row';d.pages.forEach(p=>{const i=document.createElement('img');i.loading='lazy';i.src='img/'+p;i.alt=p;i.onclick=()=>{Z.querySelector('img').src=i.src;Z.style.display='flex'};row.append(i)});
 const v=document.createElement('div');v.className='vote';[1,2,3,4,5].forEach(n=>{const bt=document.createElement('button');bt.textContent=n;bt.dataset.n=n;bt.onclick=()=>{(mine[d.id]=mine[d.id]||{score:0,note:''}).score=n;paint(d.id);save(d)};v.append(bt)});
 const inp=document.createElement('input');inp.placeholder='이유 · 섞고 싶은 부분 (예: 판은 좋은데 도형이 어색)';inp.onchange=()=>{(mine[d.id]=mine[d.id]||{score:0,note:''}).note=inp.value;save(d)};
 const sv=document.createElement('span');sv.className='saved';v.append(inp,sv);el.append(hd,row,v);m.append(el)});
function paint(id){const el=document.getElementById('d-'+id),s=mine[id]||{};el.querySelectorAll('.vote button').forEach(b=>b.classList.toggle('on',+b.dataset.n===s.score));const inp=el.querySelector('input');if(document.activeElement!==inp)inp.value=s.note||'';cnt()}
async function save(d){const s=mine[d.id],el=document.querySelector('#d-'+d.id+' .saved');if(!db){el.textContent='저장 안 됨(로그인 필요)';return}
 try{await db.doc('votes/'+d.id).set({score:s.score||0,note:s.note||'',topic:d.topic,info:d.info,at:new Date().toISOString()});el.textContent='저장됨'}catch(e){el.textContent='저장 실패'}}
cnt();(async()=>{try{db=window.claude&&window.claude.use?await window.claude.use('db'):null}catch(e){db=null}if(!db)return;
 db.collection('votes').onSnapshot(s=>{s.docs.forEach(x=>{const v=x.data();mine[x.id]={score:v.score||0,note:v.note||''};if(document.getElementById('d-'+x.id))paint(x.id)})})})();
</script></body></html>'''.replace('__DATA__', data)
open(f'{OUT}/index.html', 'w').write(page)
print(len(decks), 'decks', sum(len(d['pages']) for d in decks), 'pages')
