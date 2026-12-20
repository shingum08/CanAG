"""공개 데이터의 요소 상자(종류 · 위치)만으로 구조 숫자 재기(12/20, AI 0).
  python3 scripts/rules/open_boxes.py   → workspace/open-data/measure/boxes-<set>.json (장마다) + 화면에 요약
대상: SciPostLayout(CC BY, 학술 포스터) · PubLayNet(CDLA-Permissive-1.0, 문서 1개 묶음 1,687장)
재는 것(장마다, 모두 판 크기에 대한 비율):
  margin     바깥 여백 = 상자들이 판 가장자리에서 떨어진 최소 거리 / 짧은 변
  cols       단 수 = 본문 · 그림 상자의 왼쪽 x가 모이는 무리 수(폭 3% 안은 같은 단)
  gutter     단 사이 간격 / 판 폭(중앙값)
  fill       채움 = 상자 합집합 넓이 / 판 넓이 (1-fill = 빈 곳)
  figShare   그림 · 표 넓이 / 상자 합집합 넓이
  titleH     제목 상자 높이 / 판 높이,  titleW 제목 폭 / 판 폭,  titleTop 제목 위쪽 y / 판 높이
  nElems     요소 수
  alignLines 상자 왼쪽 x가 모이는 선 수(±0.5%)
"""
import os, json, statistics as st, collections
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
OD = os.path.join(ROOT, 'workspace/open-data'); MO = os.path.join(OD, 'measure'); os.makedirs(MO, exist_ok=True)

def cluster(vals, tol):
    vals = sorted(vals); groups = []
    for v in vals:
        if groups and v - groups[-1][-1] <= tol: groups[-1].append(v)
        else: groups.append([v])
    return groups

def measure(W, H, els):
    """els = [(kind, x, y, w, h)]  kind ∈ title, text, fig, other"""
    if len(els) < 3: return None
    S = min(W, H)
    m = min(min(x, y, W - (x + w), H - (y + h)) for _, x, y, w, h in els)
    body = [(x, w) for k, x, y, w, h in els if k in ('text', 'fig') and w < W * 0.9]
    lefts = [x for x, w in body]
    cg = [g for g in cluster(lefts, W * 0.03) if len(g) >= 2] if lefts else []
    cols = max(1, len(cg))
    gut = []
    if cols >= 2:
        starts = [st.median(g) for g in cg]
        # 단 폭: 그 단에 속한 상자 폭의 중앙값
        widths = []
        for g in cg:
            ws = [w for x, w in body if min(g) - 1 <= x <= max(g) + 1]; widths.append(st.median(ws))
        for (s0, w0), s1 in zip(zip(starts, widths), starts[1:]):
            gp = s1 - (s0 + w0)
            if gp > 0: gut.append(gp / W)
    # 합집합 넓이(64분의 1 격자)
    gs = 256; grid = np.zeros((gs, gs), bool); fg = np.zeros((gs, gs), bool)
    for k, x, y, w, h in els:
        a, b, c, d = int(x / W * gs), int(y / H * gs), int(np.ceil((x + w) / W * gs)), int(np.ceil((y + h) / H * gs))
        grid[max(b, 0):d, max(a, 0):c] = True
        if k == 'fig': fg[max(b, 0):d, max(a, 0):c] = True
    fill = grid.mean(); figShare = fg.sum() / max(grid.sum(), 1)
    titles = [(x, y, w, h) for k, x, y, w, h in els if k == 'title']
    t = max(titles, key=lambda r: r[2] * r[3]) if titles else None
    al = len([g for g in cluster([x for _, x, *_ in els], W * 0.005) if len(g) >= 2])
    return dict(margin=m / S, cols=cols, gutter=st.median(gut) if gut else None, fill=float(fill), figShare=float(figShare),
                titleH=t[3] / H if t else None, titleW=t[2] / W if t else None, titleTop=t[1] / H if t else None,
                nElems=len(els), alignLines=al, landscape=W > H)

def summary(rows, keys):
    out = {'count': len(rows)}
    for k in keys:
        v = [r[k] for r in rows if r.get(k) is not None]
        if not v: continue
        if k == 'cols':
            c = collections.Counter(v); out[k] = {str(a): round(b / len(v), 3) for a, b in sorted(c.items())}; continue
        q = np.percentile(v, [10, 25, 50, 75, 90])
        out[k] = {'p10': round(float(q[0]), 4), 'p25': round(float(q[1]), 4), 'median': round(float(q[2]), 4), 'p75': round(float(q[3]), 4), 'p90': round(float(q[4]), 4), 'n': len(v)}
    return out

KEYS = ['margin', 'cols', 'gutter', 'fill', 'figShare', 'titleH', 'titleW', 'titleTop', 'nElems', 'alignLines']
res = {}
# SciPost
SP = {'Title': 'title', 'Text': 'text', 'List': 'text', 'Section': 'other', 'Caption': 'other', 'Author Info': 'other', 'Figure': 'fig', 'Table': 'fig', 'Unknown': 'other'}
rows = []
for split in ('train', 'dev', 'test'):
    d = json.load(open(os.path.join(OD, 'scipost', f'{split}.json')))
    cats = {c['id']: SP.get(c['name'], 'other') for c in d['categories']}
    by = collections.defaultdict(list)
    for a in d['annotations']: by[a['image_id']].append((cats[a['category_id']], *a['bbox']))
    for im in d['images']:
        r = measure(im['width'], im['height'], by.get(im['id'], []))
        if r: rows.append(r)
json.dump(rows, open(os.path.join(MO, 'boxes-scipost.json'), 'w'))
res['scipost'] = {'all': summary(rows, KEYS), 'portrait': summary([r for r in rows if not r['landscape']], KEYS), 'landscape': summary([r for r in rows if r['landscape']], KEYS)}
# PubLayNet (범주 1 text, 2 title, 3 list, 4 table, 5 figure)
import pyarrow.parquet as pq
t = pq.read_table(os.path.join(OD, 'publaynet/data/train-00000-of-00199.parquet'), columns=['width', 'height', 'annotations']).to_pylist()
PM = {1: 'text', 2: 'title', 3: 'text', 4: 'fig', 5: 'fig'}
rows = []
for r in t:
    a = r['annotations']; els = [(PM.get(c, 'other'), *bb) for c, bb in zip(a['category_id'], a['bbox'])]
    # 문서의 '제목'은 절 제목이 많아서, 가장 큰 제목 하나만 제목으로 본다(measure가 최대 넓이를 고름)
    m = measure(r['width'], r['height'], els)
    if m: rows.append(m)
json.dump(rows, open(os.path.join(MO, 'boxes-publaynet.json'), 'w'))
res['publaynet'] = {'all': summary(rows, KEYS)}
json.dump(res, open(os.path.join(MO, 'boxes-summary.json'), 'w'), ensure_ascii=False, indent=1)
for k, v in res.items():
    for sub, s in v.items():
        print(f'== {k}/{sub} n={s["count"]}')
        for kk in KEYS:
            if kk in s: print('  ', kk, s[kk] if kk == 'cols' else {x: s[kk][x] for x in ('p25', 'median', 'p75')})
