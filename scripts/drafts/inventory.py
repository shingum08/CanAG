"""저장소 한눈에 보기 페이지: 창고(글자 템플릿·시안·고른 것·분위기 카드·뼈대·주제·글꼴)를 모아 한 장의 HTML로.
python3 scripts/drafts/inventory.py → workspace/inventory/index.html (그림은 작은 JPG로 줄여 HTML 안에 넣음, 커밋 안 함)"""
import json, os, re, glob, base64, io, collections, html
from PIL import Image
R = os.path.join(os.path.dirname(__file__), '../..'); os.chdir(R)
E = html.escape
def thumb(p, w=300):
    try: im = Image.open(p).convert('RGB')
    except Exception: return None
    s = w / im.width; im = im.resize((w, int(im.height * s)), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'JPEG', quality=74)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
def size(p):
    try: return Image.open(p).size
    except Exception: return None

t = json.load(open('data/templates/lettering.json'))['templates']
FMT = [('사진이 주인공', {9, 10, 27, 29, 31, 33, 34, 36, 48, 49, 50, 69, 70, 71, 73, 78, 92}),
       ('생활 실무물(메뉴·티켓·명함·달력·라벨·지도·표)', {46, 47, 51, 52, 57, 62, 74, 75, 76, 77, 83, 84, 86, 87, 89, 91, 98, 102, 103, 148, 155}),
       ('글꼴 견본·글꼴 짝', {11, 12, 14, 17, 18, 20, 37, 152}),
       ('입체·재질 글자', {4, 22, 23, 32, 82, 99, 106, 110, 112, 113, 114, 115, 116, 117, 123, 124, 128, 129, 133, 135, 137, 138, 140, 142})]
def fmt(n):
    for k, s in FMT:
        if n in s: return k
    return '글자 중심 포스터'
groups = collections.defaultdict(list); ratios = collections.Counter(); grades = collections.Counter()
for x in t:
    n = int(re.search(r't(\d+)', x['id']).group(1)); ex = x['examples'][0]
    p = ex if ex.startswith('workspace') else f'workspace/lettering/{ex}.png'
    if not os.path.exists(p): p = next(iter(sorted(glob.glob(f'workspace/lettering/{ex}*.png'))), p)
    sz = size(p); ratios['3:4 세로' if sz and abs(sz[0] / sz[1] - .75) < .02 else ('정사각' if sz and abs(sz[0] / sz[1] - 1) < .02 else ('세로(기타)' if sz and sz[0] < sz[1] else ('가로' if sz else '그림 없음')))] += 1
    ok = x['grade'].startswith(('OK', '템플릿(운영자')); grades['OK' if ok else '판정 대기'] += 1
    groups[fmt(n)].append((n, x['name'], p, ok))

def grid(items, cls=''):
    out = []
    for cap, p, sub in items:
        u = thumb(p)
        out.append(f'<figure class="{cls}">' + (f'<img src="{u}" alt="{E(cap)}" loading="lazy">' if u else '<div class="miss">그림 없음</div>') + f'<figcaption>{E(cap)}<span>{E(sub)}</span></figcaption></figure>')
    return '<div class="g">' + ''.join(out) + '</div>'

S = []
# 1 글자 템플릿
order = ['글자 중심 포스터', '입체·재질 글자', '사진이 주인공', '생활 실무물(메뉴·티켓·명함·달력·라벨·지도·표)', '글꼴 견본·글꼴 짝']
body = ''
for k in order:
    its = sorted(groups[k]); body += f'<h3>{E(k)} <small>{len(its)}개</small></h3>' + grid([(f'T{n} {nm}', p, '대표님 OK' if ok else '판정 대기') for n, nm, p, ok in its])
S.append(('글자 템플릿 창고', len(t), 'data/templates/lettering.json · 만든 코드 scripts/lettering/', body))
# 2 무작위 조합 좋음
rg = sorted(glob.glob('workspace/remix/good/*.png'))
S.append(('무작위 100장 중 좋음', len(rg), 'data/remix/run-1217-r1.json · 수정 예정 16장은 data/remix/fix-queue.json',
          grid([(os.path.basename(p)[:-4].split('-', 2)[-1], p, os.path.basename(p).split('-')[1].upper()) for p in rg])))
# 3 템플릿 자유 주제 변형
d = json.load(open('data/drafts/drafts.json')); var = [i for i in d['items'] if i['pin'] == 'variation-1217']
S.append(('템플릿 자유 주제 변형', len(var), 'data/drafts/drafts.json (variation-1217)', grid([(i['id'], i['img'], '') for i in var])))
# 4 10차에서 고른 것
pv = sorted(glob.glob('workspace/prev/10차 템플릿 고르기/*.png')) + sorted(glob.glob('workspace/prev/채널B*/*.png'))
S.append(('앞단 CanvaAG 10차에서 고른 시안', len(pv), 'data/templates/v10-approved-1214.json', grid([(os.path.basename(p)[:-4], p, '') for p in pv])))
# 5 포트폴리오
pf = sorted(glob.glob('workspace/portfolio/png/*.png')); liked = json.load(open('data/portfolio/picks-1217.json'))
S.append(('포트폴리오 시안(이장훈)', len(pf), 'scripts/portfolio/ · 받은 사람이 고른 5장은 data/portfolio/picks-1217.json', grid([(os.path.basename(p)[:-4], p, '') for p in pf])))

# 6 분위기 카드: 카테고리마다 배색 띠
moods = [json.load(open(f)) for f in sorted(glob.glob('library/moods/*.json'))]; mc = collections.defaultdict(list)
for m in moods: mc[(m.get('category'), m.get('categoryName', m.get('category')))].append(m)
mb = ''
for (c, nm), ms in sorted(mc.items(), key=lambda kv: -len(kv[1])):
    sw = ''
    for m in ms[:24]:
        cols = [q['hex'] for q in m['palette']['colors']]
        sw += '<div class="pal">' + ''.join(f'<i style="background:{E(h)};flex:{q["share"]}"></i>' for h, q in zip(cols, m['palette']['colors'])) + '</div>'
    mb += f'<h3>{E(str(nm))} <small>{len(ms)}장</small></h3><div class="pals">{sw}</div>'
S.append(('분위기 카드(색·글꼴·효과)', len(moods), 'library/moods/ · 색 출처 data/moods/', mb))

# 7 숫자만 있는 것들(그림 없음)
sk = [json.load(open(f)) for f in glob.glob('library/skeletons/*.json')]; kinds = collections.Counter(s.get('kind') for s in sk)
comp = json.load(open('data/compositions.json'))['compositions']
fonts = json.load(open('data/moods/fonts.json')); fp = json.load(open('data/templates/font-pairs.json'))
gs1 = len([k for k in json.load(open('data/references/genspark-1217-picks.json')) if not k.startswith('_')])
gs2 = json.load(open('data/references/genspark-vol2-1217-picks.json')); muse = json.load(open('data/references/muse-1217-picks.json'))
pool = {k: len(v) for k, v in json.load(open('data/templates/image-pool.json')).items() if isinstance(v, list)}
rows = [
 ('웹페이지 뼈대 카드', f'{len(sk)}장', ', '.join(f'{k} {v}' for k, v in kinds.most_common()), 'library/skeletons/ (원본 사이트 측정 {0}개: data/measurements/)'.format(len(glob.glob('data/measurements/*.json')))),
 ('한 장 구성 카드', f'{len(comp)}장', ' · '.join(c['name'] for c in comp), 'data/compositions.json'),
 ('주제 목록', f"{len(json.load(open('data/templates/concepts.json'))['themes'])} + {len(json.load(open('data/templates/concepts100.json'))['themes'])} + {len(json.load(open('data/templates/themes-extra.json'))['themes'])} + 100", '주제마다 핵심어·색·금지 색 / 무작위 조합용 100가지', 'data/templates/concepts*.json, data/remix/topics100.txt'),
 ('글꼴', f"제목 {len(fonts['display'])} · 본문 {len(fonts['body'])} · 한글 {len(fonts['korean'])}", f"글꼴 짝 영문 {len(fp['en'])} · 한글 {len(fp['ko'])} · 한글 메뉴 {len(fp['ko_menu'])}", 'data/moods/fonts.json, data/templates/font-pairs.json, assets/fonts'),
 ('사진 풀(주제별)', f'{sum(pool.values())}장', ', '.join(f'{k} {v}' for k, v in list(pool.items())[:12]) + ' …', 'data/templates/image-pool.json (출처 credits)'),
 ('레퍼런스에서 고른 것', f"젠스파크 1차 {gs1} · 2차 117(같은 구조 17장 뺌) · 뮤즈 {len(muse['picks'])}", '그림은 workspace에만(커밋 안 함)', 'data/references/'),
 ('ComfyUI 재질·장면', f"재질 {len(json.load(open('data/comfy/materials.json'))['materials'])} · 장면 {len(json.load(open('data/comfy/materials.json'))['scenes'])}", '저녁 GPU 작업 대기 19장', 'data/comfy/'),
]
tb = '<table><tr><th>무엇</th><th>얼마나</th><th>내용</th><th>어디</th></tr>' + ''.join(f'<tr><td>{E(a)}</td><td>{E(b)}</td><td>{E(c)}</td><td><code>{E(d_)}</code></td></tr>' for a, b, c, d_ in rows) + '</table>'

summary = ''.join(f'<div class="card"><b>{n}</b><span>{E(k)}</span></div>' for k, n, _, _ in S)
fmtc = ''.join(f'<li>{E(k)}: <b>{len(groups[k])}</b>개</li>' for k in order)
ratc = ''.join(f'<li>{E(k)}: <b>{v}</b>개</li>' for k, v in ratios.most_common())
head = f'''<section><h2>글자 템플릿을 형식으로 나눠 보면</h2><div class="two"><div><h4>형식</h4><ul>{fmtc}</ul></div><div><h4>비율</h4><ul>{ratc}</ul></div>
<div><h4>판정</h4><ul><li>대표님 OK: <b>{grades["OK"]}</b>개</li><li>판정 대기: <b>{grades["판정 대기"]}</b>개</li></ul></div></div></section>'''
secs = ''.join(f'<section><header><h2>{E(k)} <small>{n}</small></h2><p class="src"><code>{E(src)}</code></p></header>{b}</section>' for k, n, src, b in S)
page = f'''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CanAG 저장소 한눈에</title>
<style>:root{{--bg:#f5f3ee;--ink:#1b1a17;--mute:#6d675d;--line:#dcd6ca;--card:#fff}}@media (prefers-color-scheme:dark){{:root{{--bg:#151412;--ink:#eeeae2;--mute:#a39c90;--line:#34312b;--card:#1f1d1a}}}}
body{{margin:0;background:var(--bg);color:var(--ink);font:15px/1.6 system-ui,-apple-system,'Noto Sans KR',sans-serif}}main{{max-width:1240px;margin:0 auto;padding:36px 22px 90px}}
h1{{font-size:28px;margin:0 0 4px}}.lead{{color:var(--mute);margin:0 0 22px}}small{{color:var(--mute);font-weight:500;font-size:.7em;margin-left:6px}}
.cards{{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;margin-bottom:8px}}.card{{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:12px 14px}}
.card b{{display:block;font-size:26px}}.card span{{color:var(--mute);font-size:13px}}section{{border-top:1px solid var(--line);margin-top:30px;padding-top:20px}}
h2{{margin:0 0 4px;font-size:21px}}h3{{margin:22px 0 10px;font-size:16px}}h4{{margin:0 0 4px}}.src{{margin:0 0 6px;color:var(--mute);font-size:12px}}code{{font-size:12px;color:var(--mute)}}
.g{{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}}figure{{margin:0}}img,.miss{{width:100%;border-radius:4px;display:block;background:var(--line)}}.miss{{aspect-ratio:3/4;display:grid;place-items:center;color:var(--mute)}}
figcaption{{font-size:12px;line-height:1.35;margin-top:4px}}figcaption span{{display:block;color:var(--mute);font-size:11px}}
.two{{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}}ul{{margin:0;padding-left:18px}}
.pals{{display:grid;grid-template-columns:repeat(auto-fill,minmax(90px,1fr));gap:6px}}.pal{{display:flex;height:30px;border-radius:4px;overflow:hidden;border:1px solid var(--line)}}.pal i{{display:block}}
table{{border-collapse:collapse;width:100%;font-size:14px}}th,td{{border-bottom:1px solid var(--line);padding:8px 6px;text-align:left;vertical-align:top}}th{{color:var(--mute);font-weight:600}}</style></head>
<body><main><h1>CanAG 저장소 한눈에</h1><p class="lead">12/17 기준. 그림이 있는 창고는 작게 줄여 보여 주고, 그림이 없는 것(뼈대·주제·글꼴)은 숫자로 정리했습니다. 문구는 모두 지어낸 예시입니다.</p>
<div class="cards">{summary}</div>{head}<section><h2>그림이 없는 재료</h2>{tb}</section>{secs}
<section><h2>그림 파일을 못 찾은 것</h2><p class="lead">핀1 NO SIGNAL 시안 60장(data/drafts/drafts.json의 pin01-no-signal)은 기록만 있고, 그림 파일이 클라우드 작업 공간과 학교 PC workspace 어디에도 없습니다(확인 필요).</p></section></main></body></html>'''
os.makedirs('workspace/inventory', exist_ok=True); open('workspace/inventory/index.html', 'w').write(page)
print('ok', len(page) // 1024, 'KB', dict(grades), dict(ratios), {k: len(v) for k, v in groups.items()})
