"""글자 맵핑(학습용): 원본 제목에서 글자마다 떼어 낸 모양(마스크)을 매끈한 곡선·직선으로 다듬고, 꺾인 각도를 재고,
우리 방식(채움 질감·검정 선·색 띠·바깥 검정·입체 두께·빛)으로 다시 그려 겹침 순서대로 쌓는다.

마스크·씨앗점은 workspace(git 제외)에만 둔다 — 남의 글자 모양이라 저장소에 올리지 않는다.
예: python3 scripts/street/mappedtitle.py --masks workspace/street/study/pin2/masks.npz --spec spec.json --out title.png --report angles.json
spec.json: {"W":1024,"H":390,"order":["N",...,"Z"], "style":{"G":"cream",...}, "styles":{"cream":{fill,ring,ink,side,sideline,hilite,inner}}, "depth":[dx,dy]}
"""
import argparse, json, math
import cv2, numpy as np

ap = argparse.ArgumentParser(); ap.add_argument('--masks', required=True); ap.add_argument('--spec', required=True)
ap.add_argument('--out', required=True); ap.add_argument('--report', default='')
a = ap.parse_args()
SS = 2
M = dict(np.load(a.masks)); S = json.load(open(a.spec))
H0, W0 = next(iter(M.values())).shape; H, W = H0 * SS, W0 * SS
hx = lambda h: np.array([int(h.lstrip('#')[i:i + 2], 16) for i in (4, 2, 0)], np.float32)  # BGR

disk = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
def smooth(m):
    """얼룩진 마스크 → 매끈한 곡선·곧은 직선·날카로운 모서리: 크게 키워 흐림→문턱, 윤곽을 다각형으로 근사해 다시 채움"""
    m = cv2.resize(m, (W, H), interpolation=cv2.INTER_LINEAR)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, disk(SS)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, disk(2 * SS))  # 좁은 틈(U 위)은 닫지 않게 작게  # 질감 때문에 생긴 이빨 자국 메우기
    m = (cv2.GaussianBlur(m, (0, 0), 3.0 * SS / 2) > 127).astype(np.uint8) * 255
    cs, hi = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    out = np.zeros_like(m); polys = []
    for i, c in enumerate(cs):
        if cv2.contourArea(c) < 30 * SS * SS: continue
        p = cv2.approxPolyDP(c, 1.8 * SS, True); polys.append((p, hi[0][i][3] >= 0))  # 곧은 선은 곧게
    for p, hole in polys:
        if not hole: cv2.fillPoly(out, [p], 255, cv2.LINE_AA)
    for p, hole in polys:
        if hole: cv2.fillPoly(out, [p], 0, cv2.LINE_AA)
    return out, polys

def angles(polys):
    """꺾인 곳(안쪽 각이 60° 이하)만: 꼭짓점 앞뒤 일정 길이 떨어진 점으로 각을 재서 잔물결을 무시"""
    res = []
    for p, hole in polys:
        P = p[:, 0, :].astype(np.float32); n = len(P)
        if n < 3: continue
        seg = np.linalg.norm(np.roll(P, -1, 0) - P, axis=1); cum = np.concatenate([[0], np.cumsum(seg)]); tot = cum[-1]
        def at(d):
            d %= tot; k = np.searchsorted(cum, d, side='right') - 1; t = (d - cum[k]) / max(seg[k], 1e-6); return P[k] + (P[(k + 1) % n] - P[k]) * t
        for i in range(n):
            q = P[i]; d0 = cum[i]; L = 14 * SS
            u, v = at(d0 - L) - q, at(d0 + L) - q
            ang = math.degrees(math.acos(np.clip(np.dot(u, v) / (np.linalg.norm(u) * np.linalg.norm(v) + 1e-6), -1, 1)))
            # 볼록(바깥으로 튀어나온 뾰족 끝)인지 오목(안쪽으로 파고든 꺾임)인지
            cross = u[0] * v[1] - u[1] * v[0]
            if ang <= 60: res.append({'x': round(float(q[0] / SS), 1), 'y': round(float(q[1] / SS), 1), '각도': round(ang), '종류': '구멍' if hole else ('뾰족 끝' if cross < 0 else '안쪽 꺾임')})
    # 가까운 것끼리 하나로
    keep = []
    for r in sorted(res, key=lambda r: r['각도']):
        if all((r['x'] - k['x']) ** 2 + (r['y'] - k['y']) ** 2 > 64 for k in keep): keep.append(r)
    return keep

rng = np.random.default_rng(7)
def noise(sc, sd):
    r = np.random.default_rng(sd); s = r.random((max(2, H // sc), max(2, W // sc))).astype(np.float32)
    return cv2.resize(s, (W, H), interpolation=cv2.INTER_CUBIC)
n1, n2, n3 = noise(3, 1), noise(16, 2), noise(70, 3)
disk = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
lay = lambda m: (m.astype(np.float32) / 255)[..., None]

canvas = np.zeros((H, W, 3), np.float32); alpha = np.zeros((H, W), np.float32)
def put(mask, color, op=1.0):
    global canvas, alpha
    m = lay(mask) * op; canvas = canvas * (1 - m) + color * m; alpha[:] = np.maximum(alpha, m[..., 0])

report = {}; shapes = {}
for k in S['order']:
    if k not in M: continue
    shapes[k], polys = smooth(M[k])
    raw = cv2.resize(M[k], (W, H)); raw = (cv2.GaussianBlur(raw, (0, 0), 1.5 * SS) > 127).astype(np.uint8) * 255
    cs, hi = cv2.findContours(raw, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    report[k] = angles([(cv2.approxPolyDP(c, 2.5 * SS, True), hi[0][i][3] >= 0) for i, c in enumerate(cs) if cv2.contourArea(c) > 60 * SS * SS])
st = S['styles']; dep = S.get('depth', [-6, 14]); dx, dy = dep[0] * SS, dep[1] * SS
inkw, ringw, outw = [int(v * SS) for v in S.get('widths', [2, 5, 3])]

# 1) 입체 두께: 모든 글자(바깥 검정까지 부풀린 것)를 아래로 밀어 겹치고 단어별 옆면 색
for k in S['order']:
    if k not in shapes: continue
    s = st[S['style'][k]]; full = cv2.dilate(shapes[k], disk(inkw + ringw + outw))
    side = np.zeros((H, W), np.uint8)
    for t in np.linspace(0, 1, 14): side = np.maximum(side, cv2.warpAffine(full, np.float32([[1, 0, dx * t], [0, 1, dy * t]]), (W, H)))
    put(cv2.dilate(side, disk(outw)), hx('#141414'))
    put(side, hx(s['side']))
    sl = cv2.morphologyEx(cv2.warpAffine(full, np.float32([[1, 0, dx * .55], [0, 1, dy * .55]]), (W, H)), cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8))
    put(cv2.bitwise_and(sl, cv2.bitwise_and(side, 255 - full)), hx(s['sideline']), .8)
# 2) 글자마다 뒤→앞 순서로: 바깥 검정 → 색 띠 → 검정 선 → 채움(질감·빛·그늘·안쪽 선)
for k in S['order']:
    if k not in shapes: continue
    s = st[S['style'][k]]; f = shapes[k]
    put(cv2.dilate(f, disk(inkw + ringw + outw)), hx('#141414'))
    if s.get('ring'): put(cv2.dilate(f, disk(inkw + ringw)), hx(s['ring']))
    put(cv2.dilate(f, disk(inkw)), hx(s.get('ink', '#141414')))
    base = hx(s['fill']); tex = np.ones((H, W, 3), np.float32) * base * (.88 + .16 * n3[..., None] + .06 * (n2[..., None] - .5))
    dots = ((n1 > .9) & (n2 > .45)).astype(np.float32)[..., None] * .7; tex = tex * (1 - dots) + hx('#1a120e') * dots
    put(f, 0); fm = lay(f); canvas = canvas * (1 - fm) + tex * fm
    t = 3 * SS  # 빛 받는 왼쪽 위 가장자리
    hl = cv2.bitwise_and(f, 255 - cv2.warpAffine(f, np.float32([[1, 0, t], [0, 1, t]]), (W, H)))
    put(cv2.GaussianBlur(hl, (0, 0), .8), hx(s['hilite']), .85)
    sd = cv2.GaussianBlur(cv2.bitwise_and(f, 255 - cv2.warpAffine(f, np.float32([[1, 0, -t * 2], [0, 1, -t * 2]]), (W, H))), (0, 0), t * .8)
    m = lay(cv2.bitwise_and(sd, f)) * .3; canvas = canvas * (1 - m)
    il = cv2.morphologyEx(cv2.erode(f, disk(5 * SS)), cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8))
    brk = cv2.resize(rng.random((H // 30, W // 30)).astype(np.float32), (W, H), interpolation=cv2.INTER_NEAREST)
    put((il * (brk > .35)).astype(np.uint8), hx(s['inner']), .85)

out = np.dstack([np.clip(canvas, 0, 255), alpha * 255]).astype(np.uint8)
out = cv2.resize(out, (W0, H0), interpolation=cv2.INTER_AREA)
cv2.imwrite(a.out, out)
if a.report: json.dump(report, open(a.report, 'w'), ensure_ascii=False, indent=1)
print(a.out, {k: len(v) for k, v in report.items()})
