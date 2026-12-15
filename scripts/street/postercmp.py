"""원본 포스터와 내 것을 통째로 비교: 색 계열별 면적 비율(코드로 계산) + 칸별 나란히 보기 그림.
예: python3 scripts/street/postercmp.py ORIG.jpg MINE.png --out workspace/street/study/cmp --grid 3x4
"""
import argparse, os, json
import cv2, numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('orig'); ap.add_argument('mine'); ap.add_argument('--out', required=True); ap.add_argument('--grid', default='3x4'); ap.add_argument('--box', action='append', default=[], help='x0,y0,x1,y1 (원본 크기 기준) 부분 색 비율 — 운영자가 짚은 칸을 같은 자리로 재기')
a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
o = cv2.imread(a.orig); m = cv2.imread(a.mine)
m = cv2.resize(m, (o.shape[1], o.shape[0]), interpolation=cv2.INTER_AREA)
def families(img):
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(int); h, s, v = hsv[..., 0] * 2, hsv[..., 1], hsv[..., 2]
    fam = {
        '검정': v < 60,
        '빨강': (s > 110) & (v >= 60) & ((h < 18) | (h > 340)),
        '주황/피부': (s > 60) & (v >= 60) & (h >= 18) & (h < 42) & ~((s > 110) & (h < 18)),
        '노랑': (s > 110) & (v >= 100) & (h >= 42) & (h < 70),
        '파랑': (s > 90) & (v >= 60) & (h >= 190) & (h < 250),
        '크림/흰색': (s <= 60) & (v >= 170),
        '회색': (s <= 60) & (v >= 60) & (v < 170),
    }
    used = np.zeros(h.shape, bool); out = {}
    for k, msk in fam.items():
        msk = msk & ~used; used |= msk; out[k] = round(float(msk.mean()) * 100, 1)
    out['기타'] = round(float((~used).mean()) * 100, 1)
    return out
# 빨강이 몇 군데에 흩어져 있나(빈도): 빨강 덩어리 개수
def red_spots(img):
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(int); h, s, v = hsv[..., 0] * 2, hsv[..., 1], hsv[..., 2]
    r = (((h < 18) | (h > 340)) & (s > 110) & (v >= 60)).astype(np.uint8)
    n, _, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(r, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)))
    return int(sum(1 for i in range(1, n) if st[i][4] > img.shape[0] * img.shape[1] * .0003))
res = {'원본': families(o), '내것': families(m), '빨강 덩어리 수': {'원본': red_spots(o), '내것': red_spots(m)}}
gx, gy = map(int, a.grid.split('x')); H, W = o.shape[:2]; cells = []
for j in range(gy):
    row = []
    for i in range(gx):
        x0, x1, y0, y1 = W * i // gx, W * (i + 1) // gx, H * j // gy, H * (j + 1) // gy
        oc, mc = o[y0:y1, x0:x1], m[y0:y1, x0:x1]
        res.setdefault('칸', {})[f'{j + 1}-{i + 1}'] = {'원본': families(oc), '내것': families(mc)}
        pair = np.hstack([oc, np.full((y1 - y0, 6, 3), 255, np.uint8), mc]); cv2.putText(pair, f'{j + 1}-{i + 1}', (6, 26), 0, .8, (0, 255, 255), 2)
        row.append(pair)
    for k, p in enumerate(row):
        cv2.imwrite(os.path.join(a.out, f'cell-{j + 1}-{k + 1}.jpg'), p, [cv2.IMWRITE_JPEG_QUALITY, 88])
for bx in a.box:
    x0, y0, x1, y1 = map(int, bx.split(','))
    fo, fm = families(o[y0:y1, x0:x1]), families(m[y0:y1, x0:x1])
    res.setdefault('부분', {})[bx] = {'원본': fo, '내것': fm}
    print(f'[부분 {bx}]', ' / '.join(f"{k} {fo[k]}:{fm[k]}" for k in fo), f"| 파랑:아님 원본 {fo['파랑']}:{round(100 - fo['파랑'], 1)} 내것 {fm['파랑']}:{round(100 - fm['파랑'], 1)}")
json.dump(res, open(os.path.join(a.out, 'poster-compare.json'), 'w'), ensure_ascii=False, indent=1)
print('전체 색 비율(%)'); [print(' ', k, res['원본'][k], 'vs', res['내것'][k]) for k in res['원본']]
print('빨강 덩어리 수', res['빨강 덩어리 수'])
