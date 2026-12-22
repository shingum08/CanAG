# PT 세트 따라 만들기 좋아요판(12/22): 콘셉트마다 [원본 레퍼런스 묶음] → [새 내용 3덱]. 덱마다 5점 + 메모(db votes/<콘셉트-덱>).
# 원본 캡처는 운영자가 보낸 것으로, 비교용으로 이 비공개 판에만 싣는다(저장소에는 커밋하지 않음).
import glob, json, os, shutil
from PIL import Image
ROOT = '/home/claude/canag'; OUT = f'{ROOT}/workspace/pt/follow-board'; shutil.rmtree(OUT, ignore_errors=True); os.makedirs(f'{OUT}/img')
cards = {c['id']: c for c in json.load(open(f'{ROOT}/data/pt/concepts.json'))['concepts']}
CS = os.environ.get('CS', 'c17,c18,c19,c20,c21,c22,c23,c24,c25').split(',')
RND = os.environ.get('ROUND', '')  # 2차 판: 투표 칸 이름 앞에 붙여 1차 점수와 섞이지 않게
votes = {}
try:
    for l in open(f'{ROOT}/data/pt/follow-votes.jsonl'): v = json.loads(l); votes[v.get('deck', '')] = v
except FileNotFoundError: pass
def sheet(files, cols, w, out):
    th = int(w * 9 / 16); rows = (len(files) + cols - 1) // cols; S = Image.new('RGB', (cols * (w + 8), rows * (th + 8)), (236, 238, 242))
    for i, f in enumerate(files): S.paste(Image.open(f).convert('RGB').resize((w, th)), ((i % cols) * (w + 8), (i // cols) * (th + 8)))
    S.save(out, quality=80); return os.path.basename(out)
data = []
for c in CS:
    ref = sorted(glob.glob(f'{ROOT}/workspace/pt-ref/{c}/*.png'))
    item = {'id': c, 'name': cards[c]['name'], 'refN': len(ref), 'ref': sheet(ref, 6, 300, f'{OUT}/img/{c}-ref.jpg'), 'decks': []}
    for d in sorted(glob.glob(f'{ROOT}/workspace/pt/{c}/*/')):
        n = os.path.basename(d.rstrip('/')); ps = sorted(glob.glob(d + '*.png'))
        item['decks'].append({'id': f'{c}-{n}', 'n': len(ps), 'img': sheet(ps, 4, 470, f'{OUT}/img/{c}-{n}.jpg')})
    names = cards[c].get('verified', {}).get('decks', [])
    import re
    src = open(f'{ROOT}/scripts/pt/{c}-test.mjs').read(); order = re.findall(r'^  (\w+): \[', src[src.index('const D = {'):], re.M)
    for dk in item['decks']:
        k = order.index(dk['id'].split('-', 1)[1]) if dk['id'].split('-', 1)[1] in order else -1
        dk['title'] = names[k] if 0 <= k < len(names) else dk['id']
        pv = votes.get(dk['id']); dk['prev'] = (f"1차 {pv.get('score')}점" + (f" · {pv.get('note')}" if pv.get('note') else '')) if pv else ''
        dk['id'] = RND + dk['id']
    item['fix'] = (cards[c].get('fixes') or [''])[-1] if RND else ''
    data.append(item)
js = json.dumps(data, ensure_ascii=False).replace('<', '\\u003c')
html = '''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PT 세트 따라 만들기 c17~c25</title>
<style>*{box-sizing:border-box}body{margin:0;font:15px/1.5 system-ui,'Noto Sans KR',sans-serif;background:#f4f4f2;color:#1c1c1c}
header{position:sticky;top:0;z-index:5;background:#fff;border-bottom:1px solid #ddd;padding:12px 20px;display:flex;gap:14px;align-items:center;flex-wrap:wrap}h1{font-size:18px;margin:0}.st{color:#666;font-size:13px}
nav a{font-size:13px;margin-right:8px;color:#335}section{background:#fff;margin:16px 20px;border-radius:12px;padding:16px}h2{font-size:17px;margin:0 0 10px}
.lab{display:inline-block;font-size:12px;border-radius:20px;padding:2px 10px;margin-bottom:6px}.o{background:#eee;color:#555}.n{background:#e7f0ff;color:#245}
img{width:100%;border-radius:6px;border:1px solid #e3e3e3;cursor:zoom-in;display:block}.ref{max-width:900px}.deck{margin-top:16px;padding-top:12px;border-top:1px dashed #ddd}
.vote{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:8px}.vote button{width:40px;height:34px;border:1px solid #ccc;background:#fff;border-radius:8px;font-weight:700;cursor:pointer}.vote button.on{background:#222;color:#fff}
.vote input{flex:1;min-width:220px;padding:7px 10px;border:1px solid #ccc;border-radius:8px}.saved{font-size:12px;color:#2a7}#z{position:fixed;inset:0;background:rgba(0,0,0,.85);display:none;align-items:center;justify-content:center;z-index:9;overflow:auto}#z img{max-width:98vw;width:auto;border:0}
</style></head><body><header><h1>PT 세트 따라 만들기 c17~c25</h1><span class="st">콘셉트마다 위: 받은 원본(비교용) → 아래: 새 내용 3덱(색은 내용에서). 덱마다 5점 + 한 줄 메모.</span><span class="st" id="cnt"></span><nav id="nav"></nav></header><main id="m"></main><div id="z"><img alt=""></div>
<script>const D=__DATA__;let db=null;const mine={};const m=document.getElementById('m'),Z=document.getElementById('z');Z.onclick=()=>Z.style.display='none';
const zoom=(s)=>{Z.querySelector('img').src=s;Z.style.display='flex'};const total=D.reduce((s,c)=>s+c.decks.length,0);
function cnt(){document.getElementById('cnt').textContent='투표 '+Object.values(mine).filter(v=>v.score).length+' / '+total}
D.forEach(c=>{const a=document.createElement('a');a.href='#'+c.id;a.textContent=c.id;document.getElementById('nav').append(a);
 const s=document.createElement('section');s.id=c.id;const h=document.createElement('h2');h.textContent=c.id+' · '+c.name;s.append(h);if(c.fix){const f=document.createElement('p');f.style.cssText='margin:0 0 10px;padding:8px 12px;background:#fff7e0;border-radius:8px;font-size:14px';f.textContent='이번에 고친 것: '+c.fix;s.append(f)}
 const l1=document.createElement('span');l1.className='lab o';l1.textContent='원본 '+c.refN+'장 (운영자 제공 캡처 · 비교용)';const r=document.createElement('img');r.className='ref';r.src='img/'+c.ref;r.loading='lazy';r.onclick=()=>zoom(r.src);s.append(l1,r);
 c.decks.forEach(d=>{const w=document.createElement('div');w.className='deck';w.id='d-'+d.id;const l=document.createElement('span');l.className='lab n';l.textContent='새 덱 · '+d.title+' · '+d.n+'쪽'+(d.prev?'  ('+d.prev+')':'');
  const i=document.createElement('img');i.src='img/'+d.img;i.loading='lazy';i.onclick=()=>zoom(i.src);const v=document.createElement('div');v.className='vote';
  [1,2,3,4,5].forEach(n=>{const b=document.createElement('button');b.textContent=n;b.dataset.n=n;b.onclick=()=>{(mine[d.id]=mine[d.id]||{score:0,note:''}).score=n;paint(d.id);save(d,c)};v.append(b)});
  const inp=document.createElement('input');inp.placeholder='원본과 비교해 좋은 점 · 아쉬운 점';inp.onchange=()=>{(mine[d.id]=mine[d.id]||{score:0,note:''}).note=inp.value;save(d,c)};const sv=document.createElement('span');sv.className='saved';v.append(inp,sv);w.append(l,i,v);s.append(w)});m.append(s)});
function paint(id){const el=document.getElementById('d-'+id);if(!el)return;const s=mine[id]||{};el.querySelectorAll('.vote button').forEach(b=>b.classList.toggle('on',+b.dataset.n===s.score));const inp=el.querySelector('input');if(document.activeElement!==inp)inp.value=s.note||'';cnt()}
async function save(d,c){const s=mine[d.id],el=document.querySelector('#d-'+d.id+' .saved');if(!db){el.textContent='저장 안 됨';return}try{await db.doc('votes/'+d.id).set({score:s.score||0,note:s.note||'',concept:c.id,deck:d.title,at:new Date().toISOString()});el.textContent='저장됨'}catch(e){el.textContent='저장 실패'}}
cnt();(async()=>{try{db=window.claude&&window.claude.use?await window.claude.use('db'):null}catch(e){db=null}if(!db)return;db.collection('votes').onSnapshot(s=>{s.docs.forEach(x=>{const v=x.data();if(!v.concept)return;mine[x.id]={score:v.score||0,note:v.note||''};paint(x.id)})})})();
</script></body></html>'''.replace('__DATA__', js)
if RND: html = html.replace('<h1>PT 세트 따라 만들기 c17~c25</h1>', '<h1>PT 세트 따라 만들기 — 투표 반영 2차(' + ', '.join(CS) + ')</h1>')
open(f'{OUT}/index.html', 'w').write(html)
fs = [{'as': 'index.html', 'path': f'{OUT}/index.html'}] + [{'as': 'img/' + f, 'path': f'{OUT}/img/{f}'} for f in sorted(os.listdir(f'{OUT}/img'))]
json.dump(fs, open('/tmp/fb-files.json', 'w')); print(len(fs), 'files', sum(os.path.getsize(f['path']) for f in fs) // 1024, 'KB')
