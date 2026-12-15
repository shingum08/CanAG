"""원본 제목과 내 제목을 글자마다 같은 항목으로 재서 비교한다 (운영자 12/15: "피드백 하나를 전체에 적용할 방법을 찾아라").

재는 것(글자 높이 h 기준 비율):
- 폭/높이, 획 굵기, 조각 수(i의 점처럼 떨어진 조각)
- 획 끝(뼈대 끝점)마다: 방향(시계 몇 시), 위치(글자 안 어느 쪽), 뾰족해지는 길이, 시작 굵기
- 빈 공간(글자 볼록 껍질 - 글자): 큰 것마다 넓이·가늘고 긴 정도(쐐기/틈/둥근)·닫힘 여부

원본 쪽: 크림색(또는 빨강)을 골라 글자별 씨앗점으로 나눈다(씨앗·영역은 workspace의 학습용 JSON).
내 쪽: brushtitle.py --labels 로 받은 글자별 번호 그림.

예: python3 scripts/street/lettercmp.py --orig workspace/street/study/pin1-signal.json --mine-png t.png --mine-labels lab.png --text SiGNAL --out workspace/street/study/cmp
"""
import argparse, json, math
import cv2, numpy as np
from skimage.morphology import skeletonize

ap = argparse.ArgumentParser()
ap.add_argument('--orig', required=True)
ap.add_argument('--mine-png', required=True)
ap.add_argument('--mine-labels', required=True)
ap.add_argument('--text', required=True)
ap.add_argument('--out', required=True)
a = ap.parse_args()

def clock(dx, dy):  # 화면 방향 → 시계 시각(12시 위, 시계방향)
    ang = (math.degrees(math.atan2(dx, -dy)) + 360) % 360
    h = ang / 30; hh = int(h) or 12; mm = int(round((h - int(h)) * 60))
    if mm == 60: hh, mm = (hh % 12) + 1, 0
    return f'{hh}:{mm:02d}', ang

def where(x, y, bx, by, bw, bh):
    v = '위' if y < by + bh / 3 else '아래' if y > by + bh * 2 / 3 else '가운데'
    u = '왼' if x < bx + bw / 3 else '오른' if x > bx + bw * 2 / 3 else '가운데'
    return v + '-' + u

def features(m, h_ref=None):
    m = (m > 0).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, l, st, _ = cv2.connectedComponentsWithStats(m)
    parts = [i for i in range(1, n) if st[i][4] > m.sum() / 255 * .015]
    keep = np.isin(l, parts).astype(np.uint8) * 255
    x, y, w, h = cv2.boundingRect(keep)
    H = h_ref or h
    dt = cv2.distanceTransform(keep, cv2.DIST_L2, 5)
    sk = skeletonize(cv2.GaussianBlur(keep, (9, 9), 0) > 127).astype(np.uint8)
    hw_med = float(np.median(dt[sk > 0])) if sk.any() else 0
    nb = cv2.filter2D(sk, -1, np.ones((3, 3), np.float32), borderType=cv2.BORDER_CONSTANT) - sk
    ends = []
    for ey, ex in zip(*np.nonzero((sk == 1) & (nb == 1))):
        path = [(ey, ex)]; seen = {(ey, ex)}; cy, cx = ey, ex
        while len(path) < H * .6:
            nx = [(cy + dy, cx + dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dy or dx) and 0 <= cy + dy < sk.shape[0] and 0 <= cx + dx < sk.shape[1] and sk[cy + dy, cx + dx] and (cy + dy, cx + dx) not in seen]
            if len(nx) != 1: break
            cy, cx = nx[0]; seen.add(nx[0]); path.append(nx[0])
        if len(path) < H * .15: continue  # 아주 짧은 곁가지는 끝이 아님
        # 뾰족해지는 길이: 끝에서 뼈대를 따라 굵기가 보통의 75%가 될 때까지
        tl = next((i for i, (py, px) in enumerate(path) if dt[py, px] >= hw_med * .75), len(path))
        k = min(len(path) - 1, max(tl, int(H * .12)))
        by_, bx_ = path[k]
        lbl, ang = clock(ex - bx_, ey - by_)
        ends.append({'시계': lbl, '각도': round(ang), '위치': where(ex, ey, x, y, w, h), '뾰족길이': round(tl / H, 2), '시작굵기': round(2 * float(dt[path[min(len(path) - 1, tl)]]) / H, 2), 'xy': [int(ex), int(ey)], 'back': [int(bx_), int(by_)]})
    # 빈 공간: 볼록 껍질에서 글자를 뺀 곳 중 큰 것
    cs, _ = cv2.findContours(keep, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    hull = np.zeros_like(keep); cv2.fillPoly(hull, [cv2.convexHull(np.vstack(cs))], 255)
    holes_m = cv2.subtract(hull, keep)
    holes_m = cv2.morphologyEx(holes_m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    n2, l2, st2, _ = cv2.connectedComponentsWithStats(holes_m)
    area = keep.sum() / 255; hs = []
    inner, _ = cv2.findContours(keep, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
    for i in range(1, n2):
        if st2[i][4] < area * .04: continue
        pts = np.column_stack(np.nonzero(l2 == i))[:, ::-1].astype(np.float32)
        (cx_, cy_), (rw, rh), _ = cv2.minAreaRect(pts)
        el = max(rw, rh) / max(1, min(rw, rh))
        fill_ratio = st2[i][4] / max(1, rw * rh)
        shape = '쐐기' if fill_ratio < .62 and el > 1.8 else '가는 틈' if el > 3 else '둥근/넓은'
        # 닫힘: 바깥(껍질 경계)에 닿는 길이 비율
        hb = cv2.morphologyEx(hull, cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8))
        touch = ((l2 == i) & (cv2.dilate(hb, np.ones((5, 5), np.uint8)) > 0)).sum() / max(1, st2[i][4]) * 10
        hs.append({'넓이': round(st2[i][4] / area, 2), '모양': shape, '길쭉함': round(el, 1), '위치': where(cx_, cy_, x, y, w, h), '바깥열림': round(min(1, touch), 2)})
    hs.sort(key=lambda d: -d['넓이'])
    return {'폭/높이': round(w / h, 2), '획굵기': round(2 * hw_med / H, 2), '조각': len(parts), '끝': ends, '빈곳': hs[:3], 'bbox': [x, y, w, h]}

# 원본
O = json.load(open(a.orig, encoding='utf-8'))
img = cv2.imread(O['image']); x0, y0, x1, y1 = O['crop']; c = img[y0:y1, x0:x1]
hsv = cv2.cvtColor(c, cv2.COLOR_BGR2HSV)
lo, hi = O['hsv_lo'], O['hsv_hi']
fg = cv2.inRange(hsv, np.array(lo), np.array(hi))
# 글자 속 검은 점·금을 메우고 가장자리를 다듬어 '글자 모양'만 남김
fg = cv2.medianBlur(fg, 5)
fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
inv = 255 - fg; n_, l_, st_, _ = cv2.connectedComponentsWithStats(inv)
for i in range(1, n_):
    if st_[i][4] < 250: fg[l_ == i] = 255
fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
from skimage.segmentation import watershed
mk = np.zeros(fg.shape, np.int32)
for i, seeds in enumerate(O['seeds'], 1):
    for sx, sy in seeds: cv2.circle(mk, (sx, sy), 5, i, -1)
mk[fg == 0] = 0
dt0 = cv2.distanceTransform(fg, cv2.DIST_L2, 5)
o_lab = watershed(-dt0, mk, mask=fg > 0).astype(np.uint8)
# 내 것
mine = cv2.imread(a.mine_png, cv2.IMREAD_UNCHANGED); m_lab = cv2.imread(a.mine_labels, 0)

letters = [ch for ch in a.text if ch != ' ']
oh = np.median([cv2.boundingRect(((o_lab == i + 1) * 255).astype(np.uint8))[3] for i in range(len(letters)) if letters[i] != 'i'] or [1])
mh = np.median([cv2.boundingRect(((m_lab == i + 1) * 255).astype(np.uint8))[3] for i in range(len(letters)) if letters[i] != 'i'] or [1])
res = []
for i, ch in enumerate(letters):
    fo = features(o_lab == i + 1, float(oh)); fm = features(m_lab == i + 1, float(mh))
    res.append({'글자': ch, '원본': fo, '내것': fm})

import os; os.makedirs(a.out, exist_ok=True)
json.dump(res, open(os.path.join(a.out, 'compare.json'), 'w'), ensure_ascii=False, indent=1)

# 그림: 글자별로 원본 | 내 것, 끝마다 화살표+시계
def draw(base, lab_img, f, col):
    v = base.copy()
    v[lab_img > 0] = (v[lab_img > 0] * .5 + np.array(col) * .5).astype(np.uint8)
    for e in f['끝']:
        cv2.arrowedLine(v, tuple(e['back']), tuple(e['xy']), (0, 0, 255), 2, tipLength=.3)
        cv2.putText(v, e['시계'], (e['xy'][0] + 4, e['xy'][1] - 4), 0, .45, (0, 0, 255), 1, cv2.LINE_AA)
    return v
ov = draw(c, o_lab, {'끝': [e for r in res for e in r['원본']['끝']]}, (0, 200, 0))
mb = np.full((mine.shape[0], mine.shape[1], 3), 60, np.uint8)
al = mine[..., 3:4] / 255.0; mb = (mb * (1 - al) + mine[..., :3] * al).astype(np.uint8)
mv = draw(mb, m_lab, {'끝': [e for r in res for e in r['내것']['끝']]}, (0, 200, 0))
s = ov.shape[1] / mv.shape[1]; mv = cv2.resize(mv, (ov.shape[1], int(mv.shape[0] * s)))
cv2.imwrite(os.path.join(a.out, 'ends.png'), np.vstack([ov, np.full((10, ov.shape[1], 3), 255, np.uint8), mv]))

# 표
for r in res:
    o, m = r['원본'], r['내것']
    print(f"\n[{r['글자']}] 폭/높이 {o['폭/높이']} vs {m['폭/높이']} | 획굵기 {o['획굵기']} vs {m['획굵기']} | 조각 {o['조각']} vs {m['조각']}")
    print('  원본 끝:', '; '.join(f"{e['위치']} {e['시계']} 길이{e['뾰족길이']} 굵기{e['시작굵기']}" for e in o['끝']))
    print('  내것 끝:', '; '.join(f"{e['위치']} {e['시계']} 길이{e['뾰족길이']} 굵기{e['시작굵기']}" for e in m['끝']))
    print('  원본 빈곳:', '; '.join(f"{h['위치']} {h['모양']} 넓이{h['넓이']} 길쭉{h['길쭉함']}" for h in o['빈곳']))
    print('  내것 빈곳:', '; '.join(f"{h['위치']} {h['모양']} 넓이{h['넓이']} 길쭉{h['길쭉함']}" for h in m['빈곳']))
