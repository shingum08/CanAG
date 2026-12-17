"""고른 레퍼런스(젠스파크 VOL.2 A·B)를 원본 창고와 섞어 '같은 구조인가'를 잰다(12/17).
배치 구조(DOM 상자: 큰 글·작은 글·사진 칸·색 면·그림을 12×15 칸에 칠함) + 그림 윤곽(밝기·가장자리) 두 가지.
  python3 scripts/refs/dupcheck.py → workspace/refs/dupcheck/result.json, 짝 비교 그림"""
import json, os, glob
import numpy as np, cv2
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); D = os.path.join(ROOT, 'workspace/refs/dupcheck')
GW, GH = 12, 15
CH = {'tbig': 1.6, 'tsmall': .6, 'slot': 1.3, 'fill': .8, 'svg': .9}

def dom_sig(boxes):
    g = {k: np.zeros((GH * 4, GW * 4), np.float32) for k in CH}
    for b in boxes:
        k = b['k']
        if k == 'text': k = 'tbig' if b.get('fs', 0) > .035 else 'tsmall'
        if k == 'fill' and b['w'] * b['h'] > .8: continue
        x0, y0 = int(max(0, b['x']) * GW * 4), int(max(0, b['y']) * GH * 4); x1, y1 = int(min(1, b['x'] + b['w']) * GW * 4 + .999), int(min(1, b['y'] + b['h']) * GH * 4 + .999)
        if x1 > x0 and y1 > y0: g[k][y0:y1, x0:x1] = 1
    v = []
    for k, wgt in CH.items():
        m = cv2.resize(cv2.GaussianBlur(g[k], (0, 0), 2), (GW, GH), interpolation=cv2.INTER_AREA); v.append(m.ravel() * wgt)
    v = np.concatenate(v); return v / (np.linalg.norm(v) + 1e-6)

def img_sig(path):
    im = cv2.imread(path, cv2.IMREAD_GRAYSCALE); im = cv2.resize(im, (96, 120), interpolation=cv2.INTER_AREA).astype(np.float32)
    e = cv2.magnitude(cv2.Sobel(im, cv2.CV_32F, 1, 0), cv2.Sobel(im, cv2.CV_32F, 0, 1)); e = cv2.resize(e, (24, 30), interpolation=cv2.INTER_AREA)
    l = cv2.resize(im, (24, 30), interpolation=cv2.INTER_AREA)
    z = lambda a: (a - a.mean()) / (a.std() + 1e-6)
    v = np.concatenate([z(e).ravel(), .7 * z(l).ravel()]); return v / (np.linalg.norm(v) + 1e-6)

items = []
for s in ['v1a', 'v1b', 'v1c', 'v2']:
    for m in json.load(open(os.path.join(D, s + '.json'))):
        items.append(dict(key=f"{s}:{m['id']}", set=s, id=m['id'], name=m.get('name', ''), file=m['file'], dom=dom_sig(m['boxes'])))
# 우리 창고 그림(배치 구조 정보 없음 → 그림 윤곽만)
lt = json.load(open(os.path.join(ROOT, 'data/templates/lettering.json')))['templates']
for t in lt:
    for ex in t.get('examples', [])[:1]:
        f = os.path.join(ROOT, 'workspace/lettering', ex + '.png')
        if os.path.exists(f): items.append(dict(key='tpl:' + t['id'], set='tpl', id=t['id'], name=t.get('name', ''), file=f, dom=None))
for f in sorted(glob.glob(os.path.join(ROOT, 'workspace/prev/*/*.png'))):
    items.append(dict(key='prev:' + os.path.basename(f)[:-4], set='prev', id=os.path.basename(f)[:-4], name='', file=f, dom=None))
for it in items: it['img'] = img_sig(it['file'])

picks = json.load(open(os.path.join(ROOT, 'data/references/genspark-vol2-1217-picks.json')))
P = set(picks['A']) | set(picks['B'])
pk = [it for it in items if it['set'] == 'v2' and it['id'] in P]
wh = [it for it in items if it['set'] != 'v2']

def sim(a, b):
    i = float(a['img'] @ b['img'])
    if a['dom'] is not None and b['dom'] is not None: d = float(a['dom'] @ b['dom']); return .6 * d + .4 * i, d, i
    return i, None, i

res = []
for a in pk:
    near_p = sorted(((sim(a, b), b['key']) for b in pk if b is not a), key=lambda x: -x[0][0])[:3]
    near_w = sorted(((sim(a, b), b['key']) for b in wh), key=lambda x: -x[0][0])[:3]
    res.append(dict(key=a['key'], tier='A' if a['id'] in picks['A'] else 'B', near_pick=[(k, round(s[0], 3), s[1] and round(s[1], 3), round(s[2], 3)) for s, k in near_p],
                    near_wh=[(k, round(s[0], 3), s[1] and round(s[1], 3), round(s[2], 3)) for s, k in near_w]))
json.dump(res, open(os.path.join(D, 'result.json'), 'w'), ensure_ascii=False, indent=0)
files = {it['key']: it['file'] for it in items}; json.dump(files, open(os.path.join(D, 'files.json'), 'w'))
# 기준선: 서로 다른 것끼리 점수 분포
allp = [sim(a, b)[0] for i, a in enumerate(pk) for b in pk[i + 1:]]
allw = [sim(a, b)[0] for a in pk for b in wh if b['set'].startswith('v1')]
print('고른 것끼리 점수 중앙값', round(float(np.median(allp)), 3), '상위 5%', round(float(np.percentile(allp, 95)), 3), '상위 1%', round(float(np.percentile(allp, 99)), 3))
print('고른 것 vs 1차 중앙값', round(float(np.median(allw)), 3), '상위 1%', round(float(np.percentile(allw, 99)), 3))
print('창고 항목', len(wh), '(1차', sum(1 for w in wh if w['set'].startswith('v1')), '템플릿', sum(1 for w in wh if w['set'] == 'tpl'), '이전 시안', sum(1 for w in wh if w['set'] == 'prev'), ') 고른 것', len(pk))
