"""새 단어를 핀2 방식 제목으로: 글꼴로 글자마다 마스크를 따로 만들고(크기·높이·기울기 제각각, 앞 글자에 걸치게),
mappedtitle.py가 읽는 masks.npz + spec.json을 쓴다. 렌더(두께·광택·글자 그림자·반듯한 윤곽·끝마감)는 mappedtitle이 한다.

핀2에서 배운 것(12/15): 그래피티 단어 = 글자마다 따로 그린 스티커를 겹쳐 쌓은 것. 크기·높이가 제각각이고
앞 글자에 폭의 15~40%씩 걸친다. 겹침 순서가 성격이다. 글자 자체는 반듯하게, 거친 건 끝마감만.

예: python3 scripts/street/fontmasks.py title.json workspace/.../t   →  t.npz, t.spec.json
title.json:
{"W":1024,"H":420,"seed":3,
 "lines":[{"text":"KNOCK","font":"Knewave-Regular.ttf","size":210,"x":30,"y":30,"track":-0.18,"style":"a",
           "jit":{"s":0.14,"y":0.10,"rot":7,"shear":0.12},"bold":4}],
 "order":"alt",            # alt: 앞뒤 번갈아(핀2처럼 끼고 올라탐) / ltr: 오른쪽이 앞 / rtl: 왼쪽이 앞
 "styles":{...}, "depth":[-7,21], "widths":[2,0,3], "geo":{...}, "finish":{...}, "side":{...}}
"""
import json, sys, os, random
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
P = json.load(open(sys.argv[1])); out = sys.argv[2]
W, H = P['W'], P['H']; rnd = random.Random(P.get('seed', 1))
masks = {}; keys = []; style = {}; boxes = []

for li, L in enumerate(P['lines']):
    font = ImageFont.truetype(os.path.join(ROOT, 'assets/fonts', L['font']), L['size'])
    j = L.get('jit', {}); x = L['x']; base_y = L['y']
    for ci, ch in enumerate(L['text']):
        if ch == ' ':
            x += L['size'] * L.get('space', .28); continue
        s = 1 + rnd.uniform(-1, 1) * j.get('s', 0)
        f2 = ImageFont.truetype(os.path.join(ROOT, 'assets/fonts', L['font']), max(8, int(L['size'] * s)))
        bb = f2.getbbox(ch); gw, gh = bb[2] - bb[0], bb[3] - bb[1]
        pad = int(L['size'] * .5)
        cvs = Image.new('L', (gw + 2 * pad, gh + 2 * pad), 0)
        ImageDraw.Draw(cvs).text((pad - bb[0], pad - bb[1]), ch, font=f2, fill=255)
        g = np.array(cvs)
        if L.get('bold'): g = cv2.dilate(g, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * L['bold'] + 1,) * 2))
        # 기울기·비스듬히 밀기(글자마다 다르게)
        rot = rnd.uniform(-1, 1) * j.get('rot', 0) + L.get('rot', 0); sh = rnd.uniform(-1, 1) * j.get('shear', 0) + L.get('shear', 0)
        hh, ww = g.shape; c = (ww / 2, hh / 2)
        Mx = cv2.getRotationMatrix2D(c, rot, 1.0); Mx[0, 1] += -sh; Mx[0, 2] += sh * c[1]
        g = cv2.warpAffine(g, Mx, (ww, hh))
        dy = rnd.uniform(-1, 1) * j.get('y', 0) * L['size'] + (L.get('arc', 0) * ((ci - (len(L['text']) - 1) / 2) ** 2))
        m = np.zeros((H, W), np.uint8)
        X0, Y0 = int(x - pad), int(base_y + dy - pad + (L['size'] - gh * s) * .0)
        xa, ya = max(0, X0), max(0, Y0); xb, yb = min(W, X0 + ww), min(H, Y0 + hh)
        if xb > xa and yb > ya: m[ya:yb, xa:xb] = g[ya - Y0:yb - Y0, xa - X0:xb - X0]
        k = f'L{li}_{ci}'
        if m.any():
            masks[k] = (m > 127).astype(np.uint8) * 255; keys.append(k); style[k] = L.get('styles', {}).get(str(ci), L.get('style', 'a'))
            ys, xs = np.nonzero(masks[k]); boxes.append((xs.min(), ys.min(), xs.max(), ys.max()))
        x += gw * (1 + L.get('track', -.15))

o = P.get('order', 'alt')
if o == 'ltr': order = keys
elif o == 'rtl': order = keys[::-1]
else:  # 앞뒤 번갈아: 짝수 글자를 먼저(뒤), 홀수 글자를 나중(앞) — 핀2처럼 끼고 올라탄다
    order = [k for i, k in enumerate(keys) if i % 2 == 0] + [k for i, k in enumerate(keys) if i % 2 == 1]
    if P.get('swap'): order = order[::-1]
for extra in P.get('extra', []):  # 밑줄 휘두름 같은 덤 모양: {"key":"sw","poly":[[x,y],...],"style":"b","where":"end"}
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array(extra['poly'], np.int32)], 255)
    masks[extra['key']] = m; style[extra['key']] = extra.get('style', 'b')
    order = ([extra['key']] + order) if extra.get('where') == 'start' else (order + [extra['key']])
np.savez_compressed(out + '.npz', **masks)
spec = {k: P[k] for k in ['styles', 'depth', 'widths', 'geo', 'finish', 'side', 'give', 'carve'] if k in P}
spec.update({'order': order, 'style': style})
json.dump(spec, open(out + '.spec.json', 'w'), ensure_ascii=False)
print(out, len(keys), 'letters')
