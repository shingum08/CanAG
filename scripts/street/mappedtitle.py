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
def smooth_contour(c, sig=5.5, corner=115):
    """윤곽을 따라 잔물결만 평균내 지우고(곡선은 매끈하게), 날카롭게 꺾인 모서리(안쪽 각 corner° 이하)는 그 자리에 고정 — 삐뚤빼뚤한 라인 정리(운영자 12/15)"""
    P = c[:, 0, :].astype(np.float32); n = len(P)
    if n < 12: return c
    seg = np.linalg.norm(np.roll(P, -1, 0) - P, axis=1); cum = np.concatenate([[0], np.cumsum(seg)]); tot = cum[-1]
    step = 1.0 * SS; m = max(12, int(tot / step)); ts = np.linspace(0, tot, m, endpoint=False)
    idx = np.clip(np.searchsorted(cum, ts, side='right') - 1, 0, n - 1); fr = ((ts - cum[idx]) / np.maximum(seg[idx], 1e-6))[:, None]
    Q = P[idx] + (np.roll(P, -1, 0)[idx] - P[idx]) * fr
    # 모서리 찾기: 앞뒤 L만큼 떨어진 점으로 각도
    L = int(10 * SS / step); u = np.roll(Q, L, 0) - Q; v = np.roll(Q, -L, 0) - Q
    ang = np.degrees(np.arccos(np.clip((u * v).sum(1) / (np.linalg.norm(u, axis=1) * np.linalg.norm(v, axis=1) + 1e-6), -1, 1)))
    k = int(sig * 3 * SS / step) | 1; g = np.exp(-0.5 * (np.arange(-k, k + 1) * step / (sig * SS)) ** 2); g /= g.sum()
    Qs = np.stack([np.convolve(np.concatenate([Q[-k:, d], Q[:, d], Q[:k, d]]), g, 'valid') for d in (0, 1)], 1)
    # 모서리 근처는 원래 점 쪽으로(가까울수록 더)
    isc = (ang < corner).astype(np.float32)
    near = np.convolve(np.concatenate([isc[-k:], isc, isc[:k]]), np.ones(2 * int(3 * SS / step) + 1), 'same')[k:-k] > 0
    w = np.where(near, 1.0, 0.0)[:, None]
    # 모서리 사이 구간은 직선이 곧게 보이도록 한 번 더 평활
    out = Qs * (1 - w) + Q * w
    return out.reshape(-1, 1, 2).astype(np.int32)

def chaikin(p, it=2, keep=75):
    P = p[:, 0, :].astype(np.float32)
    for _ in range(it):
        n = len(P); Q = []
        for i in range(n):
            a_, b_, c_ = P[i - 1], P[i], P[(i + 1) % n]; u, v = a_ - b_, c_ - b_
            ang = math.degrees(math.acos(np.clip(np.dot(u, v) / (np.linalg.norm(u) * np.linalg.norm(v) + 1e-6), -1, 1)))
            if ang < keep: Q.append(b_)
            else: Q += [b_ * .75 + a_ * .25, b_ * .75 + c_ * .25]
        P = np.array(Q, np.float32)
    return P.round().astype(np.int32)[:, None, :]
def smooth(m):
    """얼룩진 마스크 → 매끈한 곡선·곧은 직선·날카로운 모서리: 크게 키워 흐림→문턱, 윤곽을 다각형으로 근사해 다시 채움"""
    m = cv2.resize(m, (W, H), interpolation=cv2.INTER_LINEAR)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, disk(SS)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, disk(2 * SS))  # 좁은 틈(U 위)은 닫지 않게 작게  # 질감 때문에 생긴 이빨 자국 메우기
    m = (cv2.GaussianBlur(m, (0, 0), 1.2 * SS) > 127).astype(np.uint8) * 255
    cs, hi = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    out = np.zeros_like(m); polys = []
    for i, c in enumerate(cs):
        if cv2.contourArea(c) < 30 * SS * SS: continue
        p = smooth_contour(c); polys.append((p, hi[0][i][3] >= 0))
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

# 1) 입체 두께(5차): 주황 띠 대신 원본처럼 짙은 옻칠 면 — 글자 쪽 짙은 적갈색 → 멀수록 검정, 매끈하게(계단 없음), 위 모서리와 중간에 윤나는 주황 반사
fullall = np.zeros((H, W), np.uint8)
for k in S['order']:
    if k in shapes: fullall = np.maximum(fullall, cv2.dilate(shapes[k], disk(inkw + ringw + outw)))
side = np.zeros((H, W), np.uint8); tmap = np.zeros((H, W), np.float32)
for t in np.linspace(1, 0, 40):
    sh_ = cv2.warpAffine(fullall, np.float32([[1, 0, dx * t], [0, 1, dy * t]]), (W, H)); tmap[sh_ > 0] = t; side = np.maximum(side, sh_)
side = cv2.bitwise_and(side, 255 - fullall)
sc = S.get('side', {}); near, far, glint = hx(sc.get('near', '#6a1806')), hx(sc.get('far', '#100705')), hx(sc.get('glint', '#ff6a2a'))
tm = cv2.GaussianBlur(tmap, (0, 0), 1.5 * SS)[..., None]
col = near * (1 - tm) ** 1.2 + far * (1 - (1 - tm) ** 1.2)
put(cv2.bitwise_and(cv2.dilate(side, disk(outw)), 255 - fullall), hx('#0d0a09'))
sm = lay(side); canvas = canvas * (1 - sm) + col * sm; alpha[:] = np.maximum(alpha, sm[..., 0])
rim = cv2.bitwise_and(cv2.dilate(fullall, disk(int(2 * SS))), side)
put(cv2.GaussianBlur(rim, (0, 0), 1.2 * SS), glint, .75)
streak = cv2.bitwise_and(((tm[..., 0] > .3) & (tm[..., 0] < .4)).astype(np.uint8) * 255, side)
brk0 = cv2.resize(rng.random((max(2, H // 24), max(2, W // 24))).astype(np.float32), (W, H), interpolation=cv2.INTER_NEAREST)
put(cv2.GaussianBlur((streak * (brk0 > .4)).astype(np.uint8), (0, 0), 1.0 * SS), glint, .5)
# 2) 글자마다 뒤→앞 순서로: 바깥 검정 → 색 띠 → 검정 선 → 채움(질감·빛·그늘·안쪽 선)
for k in S['order']:
    if k not in shapes: continue
    s = st[S['style'][k]]; f = shapes[k]
    put(cv2.dilate(f, disk(inkw + ringw + outw)), hx('#141414'))
    if s.get('ring'): put(cv2.dilate(f, disk(inkw + ringw)), hx(s['ring']))
    put(cv2.dilate(f, disk(inkw)), hx(s.get('ink', '#141414')))
    base = hx(s['fill'])
    # 5차: 금속처럼 반짝이는 명암 — 가장자리 어둡고 가운데 밝은 볼록함 + 왼쪽 위에서 오는 빛 + 끊어지는 반짝임 선(흙바위 같은 점 무늬 없앰)
    dt = cv2.distanceTransform(f, cv2.DIST_L2, 5); dn = np.clip(dt / (9 * SS), 0, 1)
    db = cv2.GaussianBlur(dt, (0, 0), 3 * SS)
    gx = cv2.Sobel(db, cv2.CV_32F, 1, 0, ksize=5); gy = cv2.Sobel(db, cv2.CV_32F, 0, 1, ksize=5)
    litf = np.clip((gx * .55 + gy * .85) / (np.sqrt(gx * gx + gy * gy) + 1e-6), -1, 1)
    shade = .86 + .14 * dn ** .5 + .12 * litf * (1 - dn)  # 가장자리를 회색으로 죽이지 않게 약하게
    tex = base * (shade * (.97 + .06 * (n2 - .5) + .03 * (n3 - .5)))[..., None]
    if s.get('shadow'):  # 그늘 쪽·가장자리를 짙은 적갈색으로(원본 주황의 깊은 대비) + 얼룩진 농담
        amt = np.clip((1 - dn) * np.clip(-litf + .2, 0, 1) * .85 + (n3 - .5) * .35 + (1 - dn) ** 3 * .25, 0, .85)[..., None]
        tex = tex * (1 - amt) + hx(s['shadow']) * amt
    put(f, 0); fm = lay(f); canvas = canvas * (1 - fm) + tex * fm
    g = s.get('gloss', .5)
    # 6차: 반짝임 — 빛 받는 쪽 가장자리 안쪽으로 이어진 밝은 띠(끊김 적게) + 그 위 흰 광택 + 부드러운 번짐(젖은 옻칠)
    band = ((dn > .1) & (dn < .26) & (litf > .15)).astype(np.uint8) * 255
    bk = cv2.resize(rng.random((max(2, H // (40 * SS)), max(2, W // (40 * SS)))).astype(np.float32), (W, H), interpolation=cv2.INTER_NEAREST)  # 끊는 칸 40px
    band = cv2.bitwise_and((band * (bk > .2)).astype(np.uint8), f)
    put(cv2.GaussianBlur(cv2.dilate(band, disk(SS)), (0, 0), 3 * SS), hx(s['hilite']), .35 * g)  # 번짐
    put(cv2.GaussianBlur(band, (0, 0), .8 * SS), hx(s['hilite']), 1.0)
    core = cv2.bitwise_and(band, (litf > .3).astype(np.uint8) * 255)
    put(cv2.GaussianBlur(cv2.erode(core, disk(max(1, SS // 2))), (0, 0), .5 * SS), hx('#fffaf4'), min(1, 1.1 * g))
    gl = ((dn > .4) & (litf > .4) & (n3 > .55)).astype(np.uint8) * 255  # 넓은 면 위 큰 광택
    put(cv2.GaussianBlur(cv2.bitwise_and(gl, f), (0, 0), 5 * SS), hx(s['hilite']), .45 * g)
    scr = np.zeros((H, W), np.uint8); r3 = np.random.default_rng(int(f.sum()) % 99991)
    ys2, xs2 = np.nonzero(f > 0)
    for j in r3.choice(len(xs2), size=min(len(xs2), int(len(xs2) / (500 * SS * SS)) + 2), replace=False):
        x0, y0 = xs2[j], ys2[j]; an = r3.uniform(0, math.pi); L = r3.uniform(5, 18) * SS
        cv2.line(scr, (int(x0), int(y0)), (int(x0 + math.cos(an) * L), int(y0 + math.sin(an) * L)), 255, 1, cv2.LINE_AA)
    put(cv2.bitwise_and(scr, f), hx(s['hilite']), .35 * g)  # 가는 흰 긁힘(원본)
    # 6차: 결 선 — 점선 대신 굵고 길게 이어진 붓 선(가장자리 안쪽) + 그늘 쪽에 짧은 먹 빗금
    il = cv2.morphologyEx(cv2.erode(f, disk(5 * SS)), cv2.MORPH_GRADIENT, disk(SS))
    brk = cv2.resize(rng.random((max(2, H // (35 * SS)), max(2, W // (35 * SS)))).astype(np.float32), (W, H), interpolation=cv2.INTER_NEAREST)  # 끊는 칸 35px → 길게 이어짐
    il = (il * ((brk > .3) & (litf < .4))).astype(np.uint8)
    put(cv2.GaussianBlur(il, (0, 0), .5 * SS), hx(s['inner']), .9)
    ys, xs = np.nonzero((dn > .08) & (dn < .4) & (litf < -.15) & (f > 0))
    if len(xs):
        hatch = np.zeros((H, W), np.uint8); r2 = np.random.default_rng(len(xs))
        for j in r2.choice(len(xs), size=min(len(xs), int(len(xs) / (900 * SS * SS)) + 3), replace=False):
            x0, y0 = xs[j], ys[j]; tx, ty = -gy[y0, x0], gx[y0, x0]; nn = math.hypot(tx, ty) or 1; tx, ty = tx / nn, ty / nn
            L = r2.uniform(6, 16) * SS; wv = max(1, int(r2.uniform(1, 2.2) * SS))
            pts = np.array([[x0 - tx * L / 2, y0 - ty * L / 2], [x0 + tx * L / 2, y0 + ty * L / 2]], np.int32)
            cv2.polylines(hatch, [pts], False, 255, wv, cv2.LINE_AA)
        put(cv2.bitwise_and(hatch, f), hx(s['inner']), .8)

out = np.dstack([np.clip(canvas, 0, 255), alpha * 255]).astype(np.uint8)
out = cv2.resize(out, (W0, H0), interpolation=cv2.INTER_AREA)
cv2.imwrite(a.out, out)
if a.report: json.dump(report, open(a.report, 'w'), ensure_ascii=False, indent=1)
print(a.out, {k: len(v) for k, v in report.items()})
