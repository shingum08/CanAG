"""FLUX가 그린 글자 모양(크림 채움 + 검정 테두리, 흰 바탕)을 글자마다 떼어 핀2 규칙으로 제목 밑그림을 만든다(12/16).
- 글자 모양: FLUX(letters.mjs --flux --shapes). 손으로 그린 맛은 그림 AI가 맡는다.
- 떼기: 검정 테두리가 글자를 가르므로, 테두리 안쪽 크림 덩어리를 씨앗으로 나눈다(흰 구멍은 뺌).
- 배치·칠: 핀2에서 잰 숫자(data/street/gz-layout.json의 // 사선·밑줄 막대 비율) + mappedtitle.py(크림/주황, 얇은 검정 선, 글자끼리 그림자, 입체).
예: python3 scripts/street/shapetitle.py IMG "VERY GOOD" OUT [--map 0,1,2,3,4,5,6,7,7] [--styles cream,orange]
OUT.png(투명 제목), OUT-under.png(1344×640 밑그림, FLUX 덧그리기용), OUT-debug.png(나눈 결과)
"""
import argparse, json, os, subprocess
import cv2, numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
ap = argparse.ArgumentParser(); ap.add_argument('img'); ap.add_argument('words'); ap.add_argument('out')
ap.add_argument('--map', default='', help='크림 덩어리(왼쪽부터) → 글자 번호. 자동 배정이 틀릴 때')
ap.add_argument('--styles', default='cream,orange'); ap.add_argument('--style', default=os.path.join(ROOT, 'workspace/street/gz-style.json'))
ap.add_argument('--bg', default='#34506e'); ap.add_argument('--gap', type=float, default=.22, help='단어 사이 // 자리(글자 높이 대비)')
ap.add_argument('--shear', type=float, default=.18, help='오른쪽 기울기(0=그대로)'); ap.add_argument('--rise', type=float, default=4, help='줄 전체를 오른쪽 위로(도)')
ap.add_argument('--ring', type=float, default=.05, help='단어를 감싸는 색 띠 두께(글자 높이 대비, 0=없음)'); ap.add_argument('--drips', type=int, default=1)
ap.add_argument('--fill', type=float, default=.97, help='밑그림에서 제목이 차지하는 비율(덩어리 우선)'); ap.add_argument('--widen', type=float, default=1.0); ap.add_argument('--swoosh', type=float, default=.14, help='밑줄 굵기(글자 높이 대비)')
a = ap.parse_args()
words = a.words.split(); n = sum(len(w) for w in words)
wid = [i for i, w in enumerate(words) for _ in w]

im = cv2.imread(a.img); Hs, Ws = im.shape[:2]
lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
dark = (lab[..., 0] < 95).astype(np.uint8)  # 검정 테두리
dark = cv2.morphologyEx(dark, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
nl, cc, st, cen = cv2.connectedComponentsWithStats(1 - dark, connectivity=4)
border = set(np.unique(np.concatenate([cc[0], cc[-1], cc[:, 0], cc[:, -1]]))) - {0} if False else set(np.unique(np.concatenate([cc[0], cc[-1], cc[:, 0], cc[:, -1]])))
faces, holes = [], []
for i in range(1, nl):
    if i in border or dark[cc == i].size == 0: continue
    ar = st[i, cv2.CC_STAT_AREA]
    if ar < Hs * Ws * 0.0015: continue
    m = cc == i; bv = float(lab[..., 2][m].mean()) - 128  # 노랑기(크림>0, 흰 구멍≈0)
    (faces if bv > 3.5 else holes).append(i)
faces.sort(key=lambda i: cen[i][0])
print('크림 덩어리', len(faces), '구멍', len(holes), '글자 수', n)
if a.map: mp = [int(v) for v in a.map.split(',')]
elif len(faces) == n: mp = list(range(n))
else:  # 덩어리가 많으면: 가장 큰 n개를 글자로, 나머지는 가장 가까운 글자에 붙임
    big = sorted(sorted(faces, key=lambda i: -st[i, cv2.CC_STAT_AREA])[:n], key=lambda i: cen[i][0])
    mp = [min(range(len(big)), key=lambda j: abs(cen[f][0] - cen[big[j]][0]) + abs(cen[f][1] - cen[big[j]][1]) * .3) for f in faces]
    if len(big) < n: print('! 크림 덩어리가 글자보다 적음 — --map으로 지정 필요')

# 씨앗 나누기: 글자 영역(배경·구멍 뺀 곳)을 크림 덩어리에서 퍼뜨려 테두리 가운데서 가름
fg = np.ones((Hs, Ws), np.uint8)
for i in border: fg[cc == i] = 0
for i in holes: fg[cc == i] = 0
# 검은 구멍(속을 검정으로 칠한 O·D 등): 테두리 두께보다 크게 검은 곳은 구멍이다(12/16 shapes2 s2에서 구멍이 메워져 GOOD이 덩어리로)
ddt = cv2.distanceTransform(dark, cv2.DIST_L2, 5); ridge = (ddt >= cv2.dilate(ddt, np.ones((5, 5), np.uint8)) - 1e-3) & (ddt > 1)
hw = float(np.median(ddt[ridge])) if ridge.any() else 4.0  # 테두리 반 두께
facem = np.zeros((Hs, Ws), np.uint8)
for f in faces: facem[cc == f] = 1
fdist = cv2.distanceTransform(1 - facem, cv2.DIST_L2, 5)
fg[(dark > 0) & (fdist > 1.15 * hw)] = 0  # 글자 사이 테두리는 양쪽 글자에서 반 두께 안 → 그보다 멀면 구멍(또는 바깥)
print(f'테두리 반 두께 {hw:.1f}px')
fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
mk = np.zeros((Hs, Ws), np.int32)
for f, j in zip(faces, mp): mk[cc == f] = j + 1
from skimage.segmentation import watershed
lab_ = watershed(np.zeros((Hs, Ws), np.float32), mk, mask=fg > 0)
# 바깥 테두리 두께의 절반만 남김(테두리는 mappedtitle이 다시 그림)
dt = cv2.distanceTransform((lab_ > 0).astype(np.uint8), cv2.DIST_L2, 5)
inner = cv2.distanceTransform((mk > 0).astype(np.uint8) ^ 1, cv2.DIST_L2, 5)
lab_[(inner > 0) & (dt < inner)] = 0

dbg = im.copy(); pal = np.random.default_rng(3).integers(60, 255, (n + 1, 3))
for j in range(1, n + 1): dbg[lab_ == j] = (dbg[lab_ == j] * .4 + pal[j] * .6).astype(np.uint8)
for j in range(n):
    yy, xx = np.nonzero(lab_ == j + 1)
    if len(xx): cv2.putText(dbg, ''.join(words)[j], (int(xx.mean()) - 10, int(yy.mean()) + 10), cv2.FONT_HERSHEY_SIMPLEX, 1.2, (0, 0, 0), 3)
cv2.imwrite(a.out + '-debug.png', dbg)
# 작은 부스러기 지우기(글자마다 가장 큰 덩어리의 4% 아래) — i 점은 남음
for j in range(1, n + 1):
    m = (lab_ == j).astype(np.uint8); k_, cl, cst, _ = cv2.connectedComponentsWithStats(m)
    if k_ > 2:
        big_ = cst[1:, cv2.CC_STAT_AREA].max()
        for c in range(1, k_):
            if cst[c, cv2.CC_STAT_AREA] < big_ * .04: lab_[cl == c] = 0
# 단어 사이 // 자리 만들기: 둘째 단어부터 오른쪽으로 밀기(FLUX는 단어를 붙여 그리기 쉬움)
ys, xs = np.nonzero(lab_); hh0 = ys.max() - ys.min()
GAP = int(hh0 * a.gap); lab2 = np.zeros((Hs, Ws + GAP * (len(words) - 1)), lab_.dtype)
for j in range(1, n + 1):
    yy, xx = np.nonzero(lab_ == j); lab2[yy, xx + GAP * wid[j - 1]] = j
lab_ = lab2; Hs, Ws = lab_.shape
# 원본 분석 1번(달린다): 글자를 오른쪽으로 기울이고(sh) 줄 전체를 오른쪽 위로(rise°) — FLUX 주문만으로는 반쯤만 따라와서 코드로 확실히
if a.widen != 1:  # 넓은 덩어리: 가로로 늘리면 세로 줄기도 굵어짐
    lab_ = cv2.resize(lab_.astype(np.uint8), (int(Ws * a.widen), Hs), interpolation=cv2.INTER_NEAREST); Hs, Ws = lab_.shape
if a.shear or a.rise:
    pad = int(Hs * (abs(a.shear) + .3)); big_ = np.zeros((Hs + 2 * pad, Ws + 2 * pad), lab_.dtype); big_[pad:pad + Hs, pad:pad + Ws] = lab_
    Hb, Wb = big_.shape; cy_ = Hb / 2; cx_ = Wb / 2
    Msh = np.float32([[1, -a.shear, a.shear * cy_], [0, 1, 0]])
    R = cv2.getRotationMatrix2D((cx_, cy_), a.rise, 1.0)
    M3 = np.vstack([R, [0, 0, 1]]) @ np.vstack([Msh, [0, 0, 1]])
    lab_ = cv2.warpAffine(big_.astype(np.uint8), M3[:2].astype(np.float32), (Wb, Hb), flags=cv2.INTER_NEAREST); Hs, Ws = lab_.shape
ys, xs = np.nonzero(lab_); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()


# 제목 칸(핀2: 1024×390)에 맞춤 — 글자가 칸을 꽉 채우게(위아래 여백은 밑줄·입체 몫)
L = json.load(open(os.path.join(ROOT, 'data/street/gz-layout.json'))); W, H = L['W'], L['H']
k = min((W - 40) / (x1 - x0 + 1), (H * .80) / (y1 - y0 + 1)); bw, bh = int((x1 - x0 + 1) * k), int((y1 - y0 + 1) * k)
ox, oy = (W - bw) // 2, int(H * .06)
crop = cv2.resize(lab_[y0:y1 + 1, x0:x1 + 1].astype(np.uint8), (bw, bh), interpolation=cv2.INTER_NEAREST)
sty = a.styles.split(','); masks, style = {}, {}
for j in range(n):
    m = np.zeros((H, W), np.uint8); m[oy:oy + bh, ox:ox + bw] = (crop == j + 1) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    nm = f'w{wid[j]}_{j}'; masks[nm] = m; style[nm] = sty[min(wid[j], len(sty) - 1)]
# 글자 자리 재기: 단어 사이 틈(// 자리), 글자 바닥선(밑줄 자리)
box = []
for j in range(n):
    yy, xx = np.nonzero(masks[f'w{wid[j]}_{j}'])
    box.append((xx.min(), xx.max(), yy.min(), yy.max()) if len(xx) else (0, 0, 0, 0))
deco = []
sl = L['slashes']; sw_ = sl['w'] * (bh / 300)
for wi in range(len(words) - 1):
    last = max(j for j in range(n) if wid[j] == wi); first = last + 1
    gx = (box[last][1] + box[first][0]) / 2; top = min(box[last][2], box[first][2]) - bh * .02; bot = max(box[last][3], box[first][3]) - bh * .08
    lean = (bot - top) * (sl['lean'] / (sl['bottom'] - sl['top'])); gap = sw_ * 1.5
    for jj, xx in enumerate((gx - gap / 2 - sw_ / 2 - lean / 2, gx + gap / 2 - sw_ / 2 - lean / 2)):
        m = np.zeros((H, W), np.uint8); t2 = top + (bot - top) * (.12 if jj == 0 else 0)
        P = np.array([[xx + lean, t2], [xx + lean + sw_, t2], [xx + sw_, bot], [xx, bot]], np.int32); cv2.fillPoly(m, [P], 255, cv2.LINE_AA)
        masks[f's{wi}{jj}'] = m; style[f's{wi}{jj}'] = sl['style']; deco.append(f's{wi}{jj}')
# 원본 분석 4번: 밑줄은 첫 글자 바닥에서 뻗어 나와 오른쪽 위로, 붓을 털듯 끝이 가늘어진다(따로 그은 막대 아님)
sw = L['swoosh']; bx = np.array([(b[0] + b[1]) / 2 for b in box]); by = np.array([b[3] for b in box])
A = np.polyfit(bx, by, 1); xa_ = box[0][0] + (box[0][1] - box[0][0]) * .35; xs_ = np.linspace(xa_, ox + bw * 1.03, 80)
ys_ = np.polyval(A, xs_) + bh * .05 - np.linspace(0, bh * .10, 80)
tt = np.linspace(0, 1, 80); wp = bh * a.swoosh * np.clip(np.minimum(tt / .12, 1) * (1 - tt) ** .8 + .15 * (tt < .05), 0, 1)
m = np.zeros((H, W), np.uint8)
up = [(x, y - w / 2) for x, y, w in zip(xs_, ys_, wp)]; dn = [(x, y + w / 2) for x, y, w in zip(xs_, ys_, wp)]
cv2.fillPoly(m, [np.array(up + dn[::-1], np.int32)], 255, cv2.LINE_AA); masks['sw'] = m; style['sw'] = sw['style']; deco.insert(0, 'sw')
# 원본 분석 3번: 단어마다 글자 전체를 한 덩어리로 감싸는 색 띠(스티커 한 장) + 첫 단어 밑 흘러내림
rings = []
for wi in range(len(words)):
    if a.ring <= 0: break
    u = np.zeros((H, W), np.uint8)
    for j in range(n):
        if wid[j] == wi: u = np.maximum(u, masks[f'w{wi}_{j}'])
    r = max(2, int(bh * a.ring)); u = cv2.dilate(cv2.morphologyEx(u, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r * 3, r * 3))), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)))
    if wi == 0:
        rr = np.random.default_rng(4)
        for d in range(a.drips):
            xd = int(box[0][0] + (box[0][1] - box[0][0]) * (.25 + .4 * d) + rr.uniform(-5, 5)); yb = np.nonzero(u[:, xd])[0]
            if not len(yb): continue
            yd = yb.max(); ln = int(bh * rr.uniform(.10, .14)); wd = max(4, int(bh * .05))  # 원본: 굵은 눈물방울 하나(가는 줄 여러 개는 다리처럼 보임)
            P = np.array([[xd - wd // 2, yd - wd], [xd + wd // 2, yd - wd], [xd + int(wd * .35), yd + ln], [xd - int(wd * .35), yd + ln]], np.int32)
            cv2.fillPoly(u, [P], 255, cv2.LINE_AA); cv2.circle(u, (xd, yd + ln), int(wd * .75), 255, -1, cv2.LINE_AA)
    masks[f'r{wi}'] = u; style[f'r{wi}'] = 'band' if wi == 0 else 'bandd'; rings.append(f'r{wi}')
deco = deco[:1] + rings + deco[1:]  # 밑줄 → 띠 → // → 글자
order = deco[:]
for wi in range(len(words)): order += [f'w{wi}_{j}' for j in reversed(range(n)) if wid[j] == wi]
front = np.zeros((H, W), np.uint8)
for nm in reversed(order): masks[nm] = np.where(front > 0, 0, masks[nm]).astype(np.uint8); front = np.maximum(front, masks[nm])
np.savez_compressed(a.out + '.npz', **masks)
S = json.load(open(a.style))
spec = dict(S, W=W, H=H, order=order, style=style)
json.dump(spec, open(a.out + '.spec.json', 'w'))
subprocess.run(['python3', os.path.join(ROOT, 'scripts/street/mappedtitle.py'), '--masks', a.out + '.npz', '--spec', a.out + '.spec.json', '--out', a.out + '.png'], check=True)
# FLUX 덧그리기용 밑그림: 1344×640(letters.mjs fill 크기), 칙칙한 파랑 콘크리트 바탕 위
t = cv2.imread(a.out + '.png', cv2.IMREAD_UNCHANGED); UW, UH = 1344, 640
hx = lambda h: np.array([int(h.lstrip('#')[i:i + 2], 16) for i in (4, 2, 0)], np.float32)
r = np.random.default_rng(5); nz = cv2.resize(r.random((UH // 8, UW // 8)).astype(np.float32), (UW, UH), interpolation=cv2.INTER_CUBIC)
nz2 = cv2.resize(r.random((UH // 90, UW // 90)).astype(np.float32), (UW, UH), interpolation=cv2.INTER_CUBIC)
bg = hx(a.bg) * (.82 + .16 * nz + .2 * nz2)[..., None]
ya_, xa_ = np.nonzero(t[..., 3] > 20); t = t[ya_.min():ya_.max() + 1, xa_.min():xa_.max() + 1]  # 제목만 잘라
sc = min(UW * a.fill / t.shape[1], UH * a.fill / t.shape[0]); tw, th = int(t.shape[1] * sc), int(t.shape[0] * sc); t = cv2.resize(t, (tw, th), interpolation=cv2.INTER_AREA)  # 12/16 운영자: 덩어리가 먼저 — 화면을 꽉
X, Y = (UW - tw) // 2, (UH - th) // 2; al = t[..., 3:4].astype(np.float32) / 255
bg[Y:Y + th, X:X + tw] = bg[Y:Y + th, X:X + tw] * (1 - al) + t[..., :3] * al
cv2.imwrite(a.out + '-under.png', np.clip(bg, 0, 255).astype(np.uint8))
print('ok', a.out + '-under.png')
