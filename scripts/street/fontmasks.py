"""새 단어를 핀2 방식 제목으로: 글꼴로 글자마다 마스크를 따로 만들고 mappedtitle.py가 읽는 masks.npz + spec.json을 쓴다.
렌더(두께·광택·글자 그림자·반듯한 윤곽·끝마감)는 mappedtitle이 한다.

12/16 운영자: "폰트 디자인이 pin2 1차 수준도 안 된다 — 두께와 글자 간 높이의 조화가 중요". 원본을 재서 규칙으로(rhythm="pin2"):
  - 획 두께 ÷ 글자 높이 = 0.13~0.15 (원본 GROUND 0.153, ZERO 0.127). 뚱뚱하면(0.2~0.33) 둔하고 싸 보인다 → 글자마다 깎거나 불려서 맞춘다.
  - 라틴 글자는 길쭉하게: 폭 ÷ 높이 0.45~0.78 (원본). 한글은 0.8~0.9.
  - 높이 리듬(12/16 운영자 고침): "햄버거" — 양 끝 글자(G·D)가 빵, 가운데 글자는 그 안에 끼워진 속. 모든 글자는 같은 가운데 선에 맞춰 위아래로 고르게 늘어난다.
    첫 글자만 아래로 늘어뜨리거나 둘째를 솟게 하면 "눈 감고 쓴 글씨"가 된다(탈락).
  - 겹침: 다음 글자 폭의 0.15~0.22. 둥근 글자(O·0·ㅇ이 든 글자) 하나는 0.5로 깊이 끼우고 앞뒤 글자 뒤로.
예: python3 scripts/street/fontmasks.py title.json out  →  out.npz, out.spec.json
title.json: {"W":1024,"H":420,"lines":[{"text":"KNOCK","font":"Knewave-Regular.ttf","h":150,"x":30,"base":300,"style":"a",
             "rhythm":"pin2","stroke":.15,"condense":.7,"overlap":.18,"tuck":[2],"rot":3,"shear":.1}], "styles":{...}, ...}
  옛 방식(무작위 흔들기)은 "rhythm":"free" 와 size/jit/track.
"""
import json, sys, os, random
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
P = json.load(open(sys.argv[1])); out = sys.argv[2]
W, H = P['W'], P['H']; rnd = random.Random(P.get('seed', 1))
masks = {}; keys = []; style = {}; tucked = set()
disk = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(2 * r + 1), int(2 * r + 1)))
ROUND = set('OoQ0')  # 깊이 끼울 둥근 글자는 라틴 O만(원본 GROUND의 O, ZERO의 O)

def glyph(ch, font, px):
    f = ImageFont.truetype(os.path.join(ROOT, 'assets/fonts', font), px)
    bb = f.getbbox(ch); pad = px // 3
    c = Image.new('L', (bb[2] - bb[0] + 2 * pad, bb[3] - bb[1] + 2 * pad), 0)
    ImageDraw.Draw(c).text((pad - bb[0], pad - bb[1]), ch, font=f, fill=255)
    g = (np.array(c) > 127).astype(np.uint8) * 255
    ys, xs = np.nonzero(g); return g[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

def stroke_ratio(g):
    # 테두리를 0으로 감싸야 한다: OpenCV는 그림 밖을 글자로 보고 거리를 재서, 딱 맞게 자른 글자는 획이 2~3배 두껍게 잡힌다(12/16 글자가 깎여 사라진 원인)
    dt = cv2.distanceTransform(np.pad((g > 0).astype(np.uint8), 2), cv2.DIST_L2, 5)
    ridge = dt[(dt >= cv2.dilate(dt, np.ones((3, 3))) - 1e-3) & (dt > 1)]
    return 2 * float(np.median(ridge)) / g.shape[0] if len(ridge) else 0

def fit_stroke(g, lo, hi):
    """획 두께 ÷ 높이를 [lo, hi] 안으로(글자 높이는 그대로). 뚱뚱하면 1) 가로로 깎고(세로 줄기) 글자가 끊기면(덩어리 수 변화) 안 깎는다.
    사방으로 깎으면 가는 세로 줄기가 사라진다(B→3, 브→ㅡ, 12/16) — 가로획이 두꺼운 글꼴은 깎지 말고 글꼴을 바꾼다(fontmasks 머리말 표). 가늘면 lo까지 불린다."""
    h = g.shape[0]; cur = stroke_ratio(g); g = np.pad(g, h // 8 + 2)  # 딱 맞게 자른 그대로 깎으면 OpenCV가 테두리에 닿은 쪽은 안 깎는다(I·첫 줄기, 12/16)
    if cur < lo:
        return cv2.dilate(g, disk(min(h // 10, max(1, round((lo - cur) * h / 2)))))
    if cur <= hi: return g
    ncomp = lambda x: cv2.connectedComponents((x > 0).astype(np.uint8))[0]
    n0 = ncomp(g); d = min(h // 8, round((cur - hi) * h / 2))
    g2 = cv2.erode(g, np.ones((1, 2 * d + 1), np.uint8)) if d > 0 else g
    if ncomp(g2) != n0 or g2.sum() < g.sum() * .5: g2 = g
    return g2

def tf(g, rot, sh):
    hh, ww = g.shape; pad = int(max(hh, ww) * .3); g = np.pad(g, pad); hh, ww = g.shape; c = (ww / 2, hh / 2)
    M = cv2.getRotationMatrix2D(c, rot, 1.0); M[0, 1] += -sh; M[0, 2] += sh * c[1]
    g = cv2.warpAffine(g, M, (ww, hh)); ys, xs = np.nonzero(g > 127)
    return (g[ys.min():ys.max() + 1, xs.min():xs.max() + 1] > 127).astype(np.uint8) * 255

def stamp(m, g, x, y):
    hh, ww = g.shape; X0, Y0 = int(x), int(y); xa, ya = max(0, X0), max(0, Y0); xb, yb = min(W, X0 + ww), min(H, Y0 + hh)
    if xb > xa and yb > ya: m[ya:yb, xa:xb] = np.maximum(m[ya:yb, xa:xb], g[ya - Y0:yb - Y0, xa - X0:xb - X0])

for li, L in enumerate(P['lines']):
    chars = [c for c in L['text'] if c != ' ']
    if L.get('rhythm', 'pin2') == 'pin2':
        n = len(chars); hb = L['h']
        hangul = any('가' <= c <= '힣' for c in chars)
        big, sec = (1.25, 1.08) if hangul else (1.4, 1.15)  # 한글은 네모 칸이라 첫 글자를 덜 키운다
        tmpl = L.get('heights') or (([big, sec] + [1.0] * max(0, n - 3) + [1.05])[:n] if n > 2 else [big - .15, 1.0][:n])
        cond = L.get('condense', .85 if hangul else .7)
        tuck = set(L.get('tuck', [i for i, c in enumerate(chars) if c in ROUND and 0 < i < n - 1][:1]))
        x = L['x']; base = L['base']; prev_w = None
        for ci, ch in enumerate(chars):
            th = int(hb * tmpl[ci] * (.86 if ci in tuck else 1) * (1 + rnd.uniform(-.03, .03)))
            g = glyph(ch, L['font'], int(th * 1.4))
            g = cv2.resize(g, (max(4, int(g.shape[1] * th / g.shape[0] * cond)), th), interpolation=cv2.INTER_AREA)
            g = (g > 127).astype(np.uint8) * 255
            # 두께 조화: 단어 안 모든 글자의 획을 같은 굵기(px)로 — 기준 높이 hb × stroke. 큰 첫 글자도 획은 같다(원본 G가 그렇다)
            st_px = L.get('stroke', .15 if not hangul else .17) * hb; r_ = st_px / g.shape[0]; g = fit_stroke(g, r_ * .9, r_ * 1.12)
            g = tf(g, L.get('rot', 0) * rnd.uniform(-1, 1) + L.get('tilt', 0), L.get('shear', 0))
            gh, gw = g.shape
            if prev_w is not None:
                ov = L.get('deep', .32) if ci in tuck else L.get('overlap', .07 if hangul else .18) * (1 + rnd.uniform(-.2, .2))  # 한글은 가로획이 칸 끝까지 와서 조금만 겹친다
                x -= gw * ov
            drop = hb * L.get('arc', 0) * ((ci - (n - 1) / 2) / max(1, n / 2)) ** 2
            y = base - gh + drop + (gh - hb) / 2  # 가운데 선 맞춤: 큰 글자는 위아래로 같이 늘어남(햄버거)
            m = np.zeros((H, W), np.uint8); stamp(m, g, x, y)
            k = f'L{li}_{ci}'
            if m.any():
                masks[k] = m; keys.append(k); style[k] = L.get('styles', {}).get(str(ci), L.get('style', 'a'))
                if ci in tuck: tucked.add(k)
            x += gw; prev_w = gw
    else:  # 옛 방식: 글꼴 크기 + 무작위 흔들기
        font = L['font']; j = L.get('jit', {}); x = L['x']; base_y = L['y']
        for ci, ch in enumerate(L['text']):
            if ch == ' ': x += L['size'] * L.get('space', .28); continue
            s = 1 + rnd.uniform(-1, 1) * j.get('s', 0); g = glyph(ch, font, max(8, int(L['size'] * s)))
            if L.get('bold'): g = cv2.dilate(g, disk(L['bold']))
            g = tf(g, rnd.uniform(-1, 1) * j.get('rot', 0) + L.get('rot', 0), rnd.uniform(-1, 1) * j.get('shear', 0) + L.get('shear', 0))
            m = np.zeros((H, W), np.uint8); stamp(m, g, x, base_y + rnd.uniform(-1, 1) * j.get('y', 0) * L['size'])
            k = f'L{li}_{ci}'
            if m.any(): masks[k] = m; keys.append(k); style[k] = L.get('styles', {}).get(str(ci), L.get('style', 'a'))
            x += g.shape[1] * (1 + L.get('track', -.15))

o = P.get('order', 'rtl')  # 기본: 원본처럼 첫 글자가 맨 앞, 오른쪽으로 갈수록 한 장씩 뒤로(끼운 O만 앞으로)
if o == 'ltr': order = keys
elif o == 'rtl': order = keys[::-1]
else:  # 앞뒤 번갈아(핀2처럼 끼고 올라탐). 깊이 끼운 둥근 글자는 맨 뒤로
    order = [k for i, k in enumerate(keys) if i % 2 == 0] + [k for i, k in enumerate(keys) if i % 2 == 1]
    if P.get('swap'): order = order[::-1]
order = [k for k in order if k not in tucked] + [k for k in order if k in tucked]  # 끼운 글자는 맨 앞(R 위에 올라탄 O)
for extra in P.get('extra', []):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array(extra['poly'], np.int32)], 255)
    masks[extra['key']] = m; style[extra['key']] = extra.get('style', 'b')
    order = ([extra['key']] + order) if extra.get('where') == 'start' else (order + [extra['key']])
np.savez_compressed(out + '.npz', **masks)
spec = {k: P[k] for k in ['styles', 'depth', 'widths', 'geo', 'finish', 'side', 'give', 'carve'] if k in P}
spec.update({'order': order, 'style': style})
json.dump(spec, open(out + '.spec.json', 'w'), ensure_ascii=False)
print(out, len(keys), 'letters', 'tucked', sorted(tucked))
