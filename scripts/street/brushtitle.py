"""글꼴 → 붓으로 날려 쓴 제목 PNG (투명 배경).

원본 핀(NO SIGNAL)을 보고 정한 것:
- 둥근 곡선을 각지게 깎는다(붓을 빠르게 꺾은 느낌)
- 획 끝(볼록한 곳)은 마른 붓처럼 여러 갈래 가시로 갈라진다 + 가시 사이 빈틈
- 검정 외곽선도 따로 가시가 난다, 아래로 검은 그림자
- 속은 크림/색 + 거친 점·금 간 자국 (스탬프처럼 매끈하지 않게)

예: python3 scripts/street/brushtitle.py --text SiGNAL --font Knewave-Regular.ttf --width 1040 --fill '#efe6d3' --out t.png
"""
import argparse, math
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont

ap = argparse.ArgumentParser()
ap.add_argument('--text', required=True)
ap.add_argument('--font', default='Knewave-Regular.ttf')
ap.add_argument('--width', type=int, default=1000, help='결과 글자 폭(px)')
ap.add_argument('--fill', default='#efe6d3')
ap.add_argument('--ink', default='#111111')
ap.add_argument('--seed', type=int, default=3)
ap.add_argument('--track', type=float, default=.9)
ap.add_argument('--jitter', type=float, default=7, help='글자마다 기울기(도)')
ap.add_argument('--facet', type=float, default=.014, help='각지게 깎는 정도')
ap.add_argument('--splinter', type=float, default=1.0, help='붓끝 가시 세기')
ap.add_argument('--sy', type=float, default=1.0, help='세로 비율(1보다 작으면 납작하게)')
ap.add_argument('--sx', type=float, default=1.0, help='가로 비율(1보다 크면 넓게)')
ap.add_argument('--mode', default='hand', choices=['hand', 'stroke', 'spike'], help='hand=글자마다 정해 둔 붓 획으로 긋기(원본 방식), stroke=글꼴 뼈대 자동(실험, 지저분함), spike=글꼴 테두리에 가시')
ap.add_argument('--weight', type=float, default=.26, help='붓 굵기(글자 높이 대비)')
ap.add_argument('--shapes', default='', help='윤곽선으로 정한 글자(JSON: {글자: {adv, poly}}) — 학습용으로 잰 모양은 workspace에 둠')
ap.add_argument('--gap', type=float, default=.5, help='글자 사이(붓 굵기 배수). 원본처럼 붙이려면 0 근처')
ap.add_argument('--ring', default='', help='바깥 테두리 색(두 겹 테두리: 안쪽 검정 + 바깥 색 띠, 핀2)')
ap.add_argument('--ringw', type=float, default=.06, help='바깥 테두리 두께(글자 높이 대비)')
ap.add_argument('--shcolor', default='', help='입체 그림자 색(비우면 검정)')
ap.add_argument('--shdx', type=float, default=-.03); ap.add_argument('--shdy', type=float, default=.08)
ap.add_argument('--depth', type=int, default=8, help='입체 옆면 단계 수(많을수록 매끈한 두께)')
ap.add_argument('--outer', default='', help='맨 바깥 검정 외곽선 색(입체 옆면까지 감쌈, 핀2)')
ap.add_argument('--outerw', type=float, default=.035)
ap.add_argument('--hilite', default='', help='글자 왼쪽 위 가장자리 안쪽 밝은 선(빛 받는 면)')
ap.add_argument('--shade', type=float, default=0, help='글자 오른쪽 아래 안쪽 그늘 세기 0~1(입체감)')
ap.add_argument('--sideline', default='', help='입체 옆면에 그을 모서리 선 색(옆면이 면으로 보이게)')
ap.add_argument('--flat', action='store_true', help='위 끝을 뾰족하지 않고 평평하게(블록형 그래피티, 핀2)')
ap.add_argument('--glyph', default='', help='HAND 글자 키를 직접(쉼표로). 예: G_gz — 핀2처럼 글자마다 따로 그릴 때')
ap.add_argument('--innerline', default='', help='채움 안쪽 가장자리를 따라가는 가는 선 색(끊어지게, 원본 핀2의 안쪽 검은 선)')
ap.add_argument('--labels', default='', help='글자별 번호 그림(PNG, 1부터 글자 순서) — 원본과 글자별 비교용(lettercmp.py)')
ap.add_argument('--out', required=True)
a = ap.parse_args()
rng = np.random.default_rng(a.seed)
SS = 2  # 2배로 그린 뒤 줄여서 매끈하게

def hexrgb(h):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

# 1) 글자 하나씩 그려 기울여 붙이기
fsz = 400
font = ImageFont.truetype(f'assets/fonts/{a.font}', fsz)
glyphs, x = [], 0
for c in a.text:
    if c == ' ':
        x += font.getlength(' ') * .5; continue
    bb = font.getbbox(c)
    g = Image.new('L', (bb[2] + 80, bb[3] + 80), 0)
    ImageDraw.Draw(g).text((40, 40), c, font=font, fill=255)
    g = g.rotate(float(rng.uniform(-1, 1) * a.jitter), resample=Image.BICUBIC, expand=False)
    glyphs.append((g, x, float(rng.uniform(-1, 1) * fsz * .04)))
    x += font.getlength(c) * a.track
pad = int(fsz * .5)
Wt = int(x + pad * 2 + 120); Ht = int(fsz * 1.6 + pad * 2)
base = Image.new('L', (Wt, Ht), 0)
for g, gx, gy in glyphs:
    base.paste(255, (int(pad + gx - 40), int(pad + gy - 40)), g)
m0 = np.array(base)
ys, xs = np.nonzero(m0 > 127)
if ys.size == 0:  # 글꼴에 없는 글자(예: hand 모드 한글) — hand 모드에선 이 그림을 쓰지 않음
    ys, xs = np.array([0, 10]), np.array([0, 10]); m0[:10, :10] = 255
m0 = m0[max(ys.min() - pad, 0):ys.max() + pad, max(xs.min() - pad, 0):xs.max() + pad]
m0 = (m0 > 127).astype(np.uint8) * 255
# 결과 폭에 맞춰 크기 조정(×SS)
inner_w = xs.max() - xs.min()
k = a.width * SS / (inner_w * a.sx)
m0 = cv2.resize(m0, None, fx=k * a.sx, fy=k * a.sy, interpolation=cv2.INTER_LINEAR)
m0 = (m0 > 127).astype(np.uint8) * 255
H, W = m0.shape
size = (ys.max() - ys.min()) * k * a.sy  # 글자 높이(px, ×SS)

# 2) 각지게 깎기
def contours(m):
    cs, hi = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    return cs, (hi[0] if hi is not None else [])

def facet(m, eps):
    cs, hi = contours(m)
    out = np.zeros_like(m)
    for i, c in enumerate(cs):
        p = cv2.approxPolyDP(c, eps, True)
        cv2.fillPoly(out, [p], 0 if hi[i][3] >= 0 else 255, cv2.LINE_8)
    # 바깥 먼저 다 채우고 구멍은 나중에
    out[:] = 0
    for i, c in enumerate(cs):
        if hi[i][3] < 0: cv2.fillPoly(out, [cv2.approxPolyDP(c, eps, True)], 255)
    for i, c in enumerate(cs):
        if hi[i][3] >= 0: cv2.fillPoly(out, [cv2.approxPolyDP(c, eps, True)], 0)
    return out

m = facet(m0, size * a.facet)

# 3) 붓끝 갈래: 글자 뼈대(가운데 선)의 끝점 = 획이 끝나는 곳. 거기서만 획 방향으로 3~6갈래 + 갈래 사이 빈틈
from skimage.morphology import skeletonize
def stroke_ends(m):
    sk = skeletonize(m > 0).astype(np.uint8)
    nb = cv2.filter2D(sk, -1, np.ones((3, 3), np.float32), borderType=cv2.BORDER_CONSTANT) - sk
    dt = cv2.distanceTransform(m, cv2.DIST_L2, 5)
    ends = []
    for y, x in zip(*np.nonzero((sk == 1) & (nb == 1))):
        # 뼈대를 따라 뒤로 걸어가 방향을 잰다
        path = [(y, x)]; seen = {(y, x)}; cy, cx = y, x
        hw = dt[y, x]; steps = int(max(6, dt.max() * 1.2))
        for _ in range(steps):
            nxt = [(cy + dy, cx + dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dy or dx)
                   and 0 <= cy + dy < m.shape[0] and 0 <= cx + dx < m.shape[1] and sk[cy + dy, cx + dx] and (cy + dy, cx + dx) not in seen]
            if len(nxt) != 1: break
            cy, cx = nxt[0]; seen.add((cy, cx)); path.append((cy, cx))
        if len(path) < steps * .5: continue  # 짧은 곁가지는 버림
        by, bx = path[-1]; hw = max(dt[by, bx], dt[path[len(path) // 2]])
        d = np.array([x - bx, y - by], np.float32); d /= (np.linalg.norm(d) or 1)
        ends.append((np.array([x, y], np.float32), d, float(hw)))
    return ends

def splinter(m, strength, seed):
    r = np.random.default_rng(seed)
    ends = stroke_ends(m)
    # 몸통 옆면만 살짝 거칠게(갈래는 곧고 날카롭게 따로)
    nx = cv2.resize(r.random((H // 12 + 2, W // 12 + 2)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) - .5
    ny = cv2.resize(r.random((H // 12 + 2, W // 12 + 2)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) - .5
    gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
    amp = size * .008
    body = cv2.remap(m, (gx + nx * amp).astype(np.float32), (gy + ny * amp).astype(np.float32), cv2.INTER_LINEAR)
    pr = np.zeros_like(m); prk = np.zeros_like(m); cut = np.zeros_like(m)
    for e, d, hw in ends:
        side = np.array([-d[1], d[0]])
        cap = e + d * hw * .55
        n = int(r.integers(3, 7))
        for j in range(n):
            s = (-1 + 2 * (j + .5) / n) * hw * .95
            bw = hw * 2 / n * r.uniform(.55, 1.0)
            L = size * strength * (.05 + .20 * r.random() ** 1.3)
            # 다른 획(글자 안 빈 곳 너머)에 닿으면 그 앞에서 멈춤 → 글자가 읽히게
            st = e + d * hw * 1.2
            for t in np.arange(0, L + hw * 1.5, 2.0):
                q = st + d * t
                if not (0 <= int(q[1]) < m.shape[0] and 0 <= int(q[0]) < m.shape[1]): break
                if m[int(q[1]), int(q[0])]: L = min(L, max(0, t - hw * 1.4)); break
            fan = s / hw * r.uniform(.05, .22)  # 바깥 갈래는 살짝 벌어짐
            dd = d * math.cos(fan) + side * math.sin(fan)
            base = cap + side * s
            tip = base + dd * L + side * r.normal(0, hw * .08)
            tri = np.array([base - side * bw / 2 - d * hw * .5, tip, base + side * bw / 2 - d * hw * .5], np.int32)
            cv2.fillPoly(pr, [tri], 255, cv2.LINE_AA)
            # 검은 테두리 갈래: 조금 더 길고 굵게(크림 갈래를 감싸도록)
            tipk = base + (tip - base) * 1.13 + dd * size * .012
            trk = np.array([base - side * bw * .95 - d * hw * .5, tipk, base + side * bw * .95 - d * hw * .5], np.int32)
            cv2.fillPoly(prk, [trk], 255, cv2.LINE_AA)
            if j and r.random() < .8:  # 갈래 사이 빈틈: 획 안쪽으로 파고드는 가는 쐐기
                g0 = cap + side * (-1 + 2 * j / n) * hw * .95 + d * size * .02
                gl = hw * r.uniform(.6, 1.8); gw = hw * r.uniform(.05, .12)
                cv2.fillPoly(cut, [np.array([g0 + side * gw, g0 - d * gl, g0 - side * gw], np.int32)], 255, cv2.LINE_AA)
    fill = cv2.subtract(cv2.max(body, pr), cut)
    return body, fill, prk


# 3-b) 붓으로 다시 긋기: 글꼴의 가운데 선(뼈대)을 획 단위로 나눠, 획마다 붓 리본을 그림
#  - 끝은 칼끝처럼 길게 가늘어짐(한쪽으로 치우친 뾰족 끝), 갈래는 1~2개만 비대칭으로
#  - 옆면은 붓이 나간 방향으로 쓸린 톱니, 속에는 획 방향 붓털 자국(빈틈)
def skeleton_strokes(m):
    from skimage.morphology import skeletonize
    sk = skeletonize(m > 0).astype(np.uint8)
    nb = cv2.filter2D(sk, -1, np.ones((3, 3), np.float32), borderType=cv2.BORDER_CONSTANT) - sk
    junc = ((sk == 1) & (nb >= 3)).astype(np.uint8)
    juncD = cv2.dilate(junc, np.ones((5, 5), np.uint8))
    seg = sk.copy(); seg[juncD > 0] = 0
    n, lab = cv2.connectedComponents(seg, connectivity=8)
    out = []
    for i in range(1, n):
        ys, xs = np.nonzero(lab == i)
        pts = set(zip(ys.tolist(), xs.tolist()))
        if len(pts) < 6: continue
        def nbrs(p):
            return [(p[0] + dy, p[1] + dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dy or dx) and (p[0] + dy, p[1] + dx) in pts]
        ends = [p for p in pts if len(nbrs(p)) <= 1]
        closed = not ends
        start = ends[0] if ends else next(iter(pts))
        path = [start]; seen = {start}
        while True:
            nx = [q for q in nbrs(path[-1]) if q not in seen]
            if not nx: break
            path.append(nx[0]); seen.add(nx[0])
        P = np.array([[x, y] for y, x in path], np.float32)
        def touches(pt):  # 이 끝이 다른 획과 이어지는 곳인가
            y, x = int(pt[1]), int(pt[0]); y0, x0 = max(0, y - 4), max(0, x - 4)
            return juncD[y0:y + 5, x0:x + 5].any()
        out.append((P, closed, (not closed) and not touches(P[0]), (not closed) and not touches(P[-1])))
    return out

def ribbon(P, wid, free0, free1, r, body, cut, closed):
    # 꺾이는 곳은 각지게 남기고(approxPolyDP) 일정 간격으로 다시 찍기
    poly = cv2.approxPolyDP(P.reshape(-1, 1, 2), max(2.0, wid * .08), closed).reshape(-1, 2).astype(np.float32)
    if closed:  # 고리(O)는 한 곳을 열어 양끝이 겹치며 가늘어지게
        k0 = int(r.integers(0, len(poly))); poly = np.vstack([poly[k0:], poly[:k0 + 1]]); free0 = free1 = True
    if len(poly) < 2: return
    # 이어지는 끝은 조금 늘려 다른 획과 맞물리게, 자유로운 끝은 붓이 날아가듯 길게 빼기
    def ext(a, b, L): d = a - b; d /= (np.linalg.norm(d) or 1); return a + d * L
    poly[0] = ext(poly[0], poly[1], wid * (r.uniform(.5, 1.0) if free0 else .35))
    poly[-1] = ext(poly[-1], poly[-2], wid * (r.uniform(.7, 1.4) if free1 else .35))
    seglen = np.linalg.norm(np.diff(poly, axis=0), axis=1); tot = seglen.sum()
    if tot < 4: return
    ts = np.linspace(0, tot, max(8, int(tot / 2)))
    cum = np.concatenate([[0], np.cumsum(seglen)])
    Q = np.array([np.interp(ts, cum, poly[:, 0]), np.interp(ts, cum, poly[:, 1])]).T
    D = np.gradient(Q, axis=0); D /= (np.linalg.norm(D, axis=1, keepdims=True) + 1e-6)
    Nn = np.stack([-D[:, 1], D[:, 0]], 1)
    t = ts / tot
    # 굵기: 시작은 살짝 뾰족, 끝은 길게 칼끝처럼(자유로운 끝만)
    tap0 = min(.45, wid * r.uniform(.9, 1.6) / tot) if free0 else .02
    tap1 = min(.55, wid * r.uniform(1.6, 2.8) / tot) if free1 else .02
    w = np.ones_like(t)
    w = np.minimum(w, np.clip(t / tap0, 0, 1) ** .7)
    w = np.minimum(w, np.clip((1 - t) / tap1, 0, 1) ** .85)
    w *= 1 + .12 * np.sin(t * math.pi * r.uniform(1, 2.5) + r.random() * 6)  # 붓 누르기 강약
    # 뾰족 끝은 가운데가 아니라 한쪽으로 치우치게(붓을 비스듬히 뗌)
    bias0, bias1 = r.uniform(-.6, .6), r.uniform(-.7, .7)
    off = bias0 * (1 - np.clip(t / max(tap0, 1e-3), 0, 1)) + bias1 * (1 - np.clip((1 - t) / max(tap1, 1e-3), 0, 1))
    # 옆면 톱니: 천천히 커졌다 뚝 끊기는 톱날(붓 진행 방향으로 쓸림)
    def saw(seed_):
        rr = np.random.default_rng(seed_); per = rr.uniform(.04, .09) * tot / max(tot / wid, 1) * 3
        ph = (ts / max(per, 3) + rr.random()) % 1
        amp = rr.random(len(ts)) ** 2 * .22
        return 1 + ph ** 3 * amp - .05
    hw = wid / 2 * w
    L = Q + Nn * (hw * saw(r.integers(1e9)) + off * wid / 2)[:, None]
    R_ = Q - Nn * (hw * saw(r.integers(1e9)) - off * wid / 2)[:, None]
    cv2.fillPoly(body, [np.vstack([L, R_[::-1]]).astype(np.int32)], 255, cv2.LINE_AA)
    # 끝에서 갈라져 나가는 가는 붓털 1~2개(비대칭, 길이 제각각)
    for end, free in ((0, free0), (1, free1)):
        if not free or r.random() < .35: continue
        for _ in range(int(r.integers(1, 3))):
            i0 = int(len(Q) * (r.uniform(.05, .2) if end == 0 else r.uniform(.78, .93)))
            sgn = r.choice([-1, 1]); dd = D[i0] * (1 if end else -1)
            base = Q[i0] + Nn[i0] * sgn * hw[i0] * r.uniform(.4, .9)
            ang = sgn * r.uniform(.08, .3); dv = np.array([dd[0] * math.cos(ang) - dd[1] * math.sin(ang), dd[0] * math.sin(ang) + dd[1] * math.cos(ang)])
            ln = wid * r.uniform(.6, 1.6); bw = wid * r.uniform(.04, .09)
            sd = np.array([-dv[1], dv[0]])
            cv2.fillPoly(body, [np.array([base - sd * bw - dv * wid * .3, base + dv * ln, base + sd * bw - dv * wid * .3], np.int32)], 255, cv2.LINE_AA)
    # 속의 붓털 자국: 획 방향으로 가는 빈틈 몇 줄(주로 끝 쪽에서 시작)
    for _ in range(int(r.integers(2, 5))):
        s_ = r.uniform(-.7, .7); a0 = r.uniform(.0, .5); a1 = min(1, a0 + r.uniform(.15, .5))
        if r.random() < .5: a0, a1 = 1 - a1, 1 - a0
        idx = (t >= a0) & (t <= a1)
        if idx.sum() < 3: continue
        line = (Q[idx] + Nn[idx] * (s_ * hw[idx] + off[idx] * wid / 2)[:, None]).astype(np.int32)
        cv2.polylines(cut, [line], False, 255, max(1, int(wid * r.uniform(.02, .045))), cv2.LINE_AA)

def brush_letters(m, seed):
    r = np.random.default_rng(seed)
    body = np.zeros_like(m); cut = np.zeros_like(m)
    wid = size * a.weight
    for P, closed, f0, f1 in skeleton_strokes(m):
        if not closed and len(P) < wid * .35: continue  # 아주 짧은 곁가지 버림
        if r.random() < .5 and not closed: P = P[::-1]; f0, f1 = f1, f0  # 긋는 방향 섞기
        ribbon(P, wid, f0, f1, r, body, cut, closed)
    fill = cv2.subtract(body, cut)
    return body, fill, np.zeros_like(m)

# 3-c) 손으로 정한 붓 획 글자: (높이 1 기준 좌표, 긋는 순서·방향대로). 끝 표시 f=자유롭게 날림(길게 뾰족), j=다른 획에 붙음(짧게)
#  원본 핀: N은 폭이 넓고(높이의 1.2배쯤) 획 끝이 칼끝처럼 뾰족, 꺾임은 각지게
# 글자 성격 규칙(핀1에서 배움, docs/디자인-원칙.md "글자 성격"):
#  1) 획 끝을 글자 중심 쪽으로 꺾어 돌아오게 → 응축된 힘·카리스마 (밖으로 흘리면 느슨·순함)
#  2) 다리 기울기를 비대칭으로(하나는 서고 하나는 눕기) → 긴장 (둘 다 같으면 밋밋)
#  3) 위는 뾰족·솟게, 바닥은 평평하고 묵직하게(b) → 서 있는 힘
#  4) 대각선은 가파르게(35° 이상) → 속도
#  5) 끝처리는 글자마다 다르게, 같은 처리 반복 금지(왕관처럼 됨)
# 좌표는 원본을 따라 그린 것이 아니라 위 규칙으로 직접 정한 것
HAND = {
  # 좌표는 글자 높이=1 기준(x도 높이 단위). 비율·끝 방향은 핀1 원본 SIGNAL을 점검표로 본 결과(docs/디자인-원칙.md 7절)
  # N: 왼다리 위는 가시, 대각선 가파르게, 오른다리 위 가시가 더 높게, 바닥은 묵직(b) — NO의 N(두 갈래 뿔)과 다름
  'N': (0.74, [([(0.1, 1.0), (0.09, -0.02)], 'bf'), ([(0.09, 0.06), (0.64, 0.98)], 'jb'), ([(0.64, 1.0), (0.66, -0.08)], 'bf')]),
  # O: 매끈한 타원을 한 바퀴 조금 넘게 → 시작과 끝이 겹치며 뾰족
  'O': (1.0, [([(0.77, 0.09), (0.637, 0.022), (0.492, 0.0), (0.347, 0.027), (0.217, 0.101), (0.115, 0.213), (0.051, 0.354), (0.03, 0.509), (0.056, 0.663), (0.125, 0.801), (0.23, 0.91), (0.363, 0.978), (0.508, 1.0), (0.653, 0.973), (0.783, 0.899), (0.885, 0.787), (0.949, 0.646), (0.97, 0.491), (0.944, 0.337), (0.875, 0.199), (0.77, 0.09), (0.637, 0.022), (0.492, 0.0)], 'ff')]),
  # S: 위 칼날(오른쪽 위 모서리에서 6시 반)과 아래 꼬리(왼쪽 아래 모서리에서 1시 40분)가 엇갈려 마주 봄, 빈 곳은 둘 다 쐐기
  'S': (0.84, [([(0.8, 0.02), (0.38, 0.0), (0.08, 0.1), (0.02, 0.28), (0.28, 0.4), (0.74, 0.6), (0.84, 0.8), (0.64, 0.97), (0.25, 1.0), (0.04, 0.98)], 'jj'),
              ([(0.8, 0.02), (0.733, 0.271)], 'jf', .85), ([(0.04, 0.98), (0.346, 0.723)], 'jf', .85)]),  # 칼끝과 가운데 획 사이에 틈을 남김(닿으면 8처럼 읽힘)
  # --- 12/15 새 글자(점검표·성격 규칙으로 직접 정함): 위는 가시, 바닥은 묵직(b), 끝은 안쪽으로, 다리 비대칭, 같은 끝 반복 금지
  'T': (0.72, [([(0.0, 0.08), (0.36, 0.02), (0.74, -0.04)], 'ff'), ([(0.38, 0.03), (0.34, 1.0)], 'jb')]),
  'R': (0.68, [([(0.1, -0.05), (0.08, 1.0)], 'fb'), ([(0.08, 0.04), (0.45, 0.0), (0.64, 0.18), (0.55, 0.42), (0.14, 0.5)], 'jj'), ([(0.32, 0.48), (0.68, 1.0)], 'jb')]),
  'E': (0.62, [([(0.1, 0.0), (0.08, 0.98)], 'jj'), ([(0.06, 0.04), (0.64, -0.06)], 'jf'), ([(0.08, 0.5), (0.44, 0.47)], 'jf'), ([(0.06, 0.96), (0.62, 0.92), (0.7, 0.8)], 'jf')]),
  'B': (0.68, [([(0.1, -0.05), (0.08, 1.0)], 'fb'), ([(0.08, 0.03), (0.45, 0.0), (0.6, 0.2), (0.42, 0.44), (0.12, 0.47)], 'jj'), ([(0.12, 0.47), (0.56, 0.5), (0.7, 0.75), (0.5, 0.97), (0.08, 0.98)], 'jj')]),
  'H': (0.7, [([(0.1, -0.06), (0.08, 1.0)], 'fb'), ([(0.68, -0.1), (0.6, 1.0)], 'fb'), ([(0.06, 0.52), (0.66, 0.46)], 'jj')]),
  'U': (0.7, [([(0.08, -0.06), (0.06, 0.7), (0.2, 0.97), (0.48, 0.98), (0.62, 0.74), (0.66, 0.02)], 'ff')]),
  'W': (0.96, [([(0.0, -0.06), (0.2, 1.0), (0.46, 0.3), (0.68, 1.0), (0.98, -0.1)], 'ff')]),
  'J': (0.66, [([(0.64, -0.08), (0.62, 0.72), (0.46, 0.98), (0.14, 0.94), (0.04, 0.68)], 'ff')]),
  'M': (0.92, [([(0.06, 1.0), (0.12, -0.06)], 'bf'), ([(0.12, 0.0), (0.46, 0.72)], 'jj'), ([(0.46, 0.72), (0.82, -0.08)], 'jf'), ([(0.8, 0.0), (0.86, 1.0)], 'jb')]),
  # 한글: 한 글자 칸(폭 1) 안에 초성·중성·종성 위치를 정함
  '난': (1.0, [([(0.08, 0.0), (0.06, 0.42), (0.5, 0.38)], 'ff'), ([(0.68, -0.08), (0.66, 0.6)], 'fb'), ([(0.66, 0.27), (0.92, 0.24)], 'jf'), ([(0.12, 0.6), (0.1, 0.97), (0.9, 0.92)], 'ff')]),
  '장': (1.0, [([(0.02, 0.07), (0.56, 0.0)], 'ff'), ([(0.32, 0.06), (0.04, 0.5)], 'jf'), ([(0.3, 0.22), (0.56, 0.5)], 'jf'), ([(0.7, -0.08), (0.68, 0.6)], 'fb'), ([(0.68, 0.27), (0.94, 0.24)], 'jf'), ([(0.575, 0.697), (0.518, 0.677), (0.457, 0.67), (0.395, 0.678), (0.34, 0.7), (0.296, 0.734), (0.269, 0.776), (0.26, 0.823), (0.271, 0.869), (0.3, 0.91), (0.345, 0.943), (0.402, 0.963), (0.463, 0.97), (0.525, 0.962), (0.58, 0.94), (0.624, 0.906), (0.651, 0.864), (0.66, 0.817), (0.649, 0.771), (0.62, 0.73), (0.575, 0.697), (0.518, 0.677), (0.457, 0.67)], 'ff', .85)]),
  # 블록형 G(핀2): 오른쪽 아래가 세로로 올라온 뒤 안으로 꺾이는 턱 — 턱이 없으면 C로 읽힘
  'Gb': (0.8, [([(0.72, 0.06), (0.5, 0.0), (0.18, 0.06), (0.02, 0.42), (0.06, 0.8), (0.3, 0.99), (0.66, 0.96)], 'qj'), ([(0.68, 0.98), (0.78, 0.6)], 'jj'), ([(0.8, 0.6), (0.5, 0.62)], 'jq')]),  # 굵게 쓰면 턱이 묻히므로 넓게·턱을 낮게
  'D': (0.72, [([(0.1, -0.04), (0.08, 1.0)], 'fb'), ([(0.08, 0.03), (0.42, 0.0), (0.68, 0.22), (0.7, 0.62), (0.5, 0.94), (0.08, 0.98)], 'jj')]),
  'Z': (0.84, [([(0.02, 0.06), (0.74, 0.0)], 'fj'), ([(0.74, 0.02), (0.06, 0.96)], 'jj'), ([(0.04, 0.96), (0.8, 0.9)], 'jf')]),  # 아래 가로획이 다음 글자에 묻히면 7로 읽힘 → 폭 넓게
  # --- 핀2 GROUND//ZERO 전용 글자(원본 확대로 정함, 12/15). 글자마다 따로 그려 겹쳐 쌓는다
  'G_gz': (1.15, [([(1.0, 0.16), (0.72, 0.0), (0.3, 0.05), (0.05, 0.42), (0.12, 0.84), (0.48, 1.0), (0.94, 0.9), (1.0, 0.6)], 'qj'), ([(1.02, 0.6), (0.66, 0.62)], 'jq'), ([(0.14, 0.86), (-0.14, 1.14)], 'jf', .9)]),  # 왼쪽 아래로 무겁게 내려온 발
  'R_gz': (0.78, [([(0.12, -0.02), (0.1, 1.0)], 'qb'), ([(0.1, 0.04), (0.5, 0.0), (0.74, 0.2), (0.58, 0.46), (0.14, 0.5)], 'jj'), ([(0.36, 0.5), (0.8, 1.0)], 'jf')]),
  'O_gz': (0.82, [([(0.347, 0.027), (0.453, 0.023), (0.554, 0.06), (0.643, 0.134), (0.713, 0.24), (0.756, 0.368), (0.77, 0.507), (0.753, 0.645), (0.707, 0.771), (0.636, 0.874), (0.545, 0.945), (0.443, 0.978), (0.338, 0.97), (0.239, 0.922), (0.155, 0.838), (0.092, 0.725), (0.057, 0.593), (0.052, 0.453), (0.077, 0.317), (0.131, 0.197), (0.209, 0.102), (0.304, 0.041), (0.407, 0.02), (0.512, 0.04), (0.607, 0.098)], 'jj')]),
  'U_gz': (0.76, [([(0.1, -0.02), (0.08, 0.72), (0.26, 0.98), (0.56, 0.98), (0.72, 0.72), (0.74, -0.04)], 'qq')]),
  'N_gz': (0.8, [([(0.1, 1.0), (0.1, -0.02)], 'bq'), ([(0.1, 0.04), (0.7, 0.98)], 'jj'), ([(0.7, 1.0), (0.72, -0.06)], 'jq')]),
  'D_gz': (0.8, [([(0.1, -0.02), (0.08, 1.0)], 'qb'), ([(0.08, 0.03), (0.46, 0.0), (0.76, 0.24), (0.78, 0.64), (0.54, 0.96), (0.08, 0.98)], 'jj')]),
  'Z_gz': (1.0, [([(-0.04, -0.04), (0.08, 0.06), (0.86, 0.0)], 'fj'), ([(0.86, 0.02), (0.1, 0.92)], 'jj'), ([(0.06, 0.94), (0.96, 0.88)], 'jf'), ([(0.12, 0.9), (-0.16, 1.14)], 'jf', .8)]),  # 위 왼쪽 가시 + 아래 왼쪽으로 빠지는 꼬리
  'E_gz': (0.72, [([(0.12, 0.0), (0.1, 0.98)], 'jj'), ([(0.08, 0.04), (0.74, -0.04)], 'jf'), ([(0.1, 0.5), (0.56, 0.46)], 'jf'), ([(0.08, 0.96), (0.72, 0.9)], 'jf')]),
  'R2_gz': (0.8, [([(0.12, -0.02), (0.1, 1.0)], 'qb'), ([(0.1, 0.04), (0.5, 0.0), (0.74, 0.2), (0.58, 0.46), (0.14, 0.5)], 'jj'), ([(0.36, 0.5), (1.3, 1.12)], 'jf')]),  # 다리가 길게 휘둘러 나감
  'O2_gz': (0.9, [([(0.381, 0.027), (0.497, 0.023), (0.61, 0.06), (0.709, 0.134), (0.786, 0.24), (0.835, 0.368), (0.85, 0.507), (0.831, 0.645), (0.78, 0.771), (0.701, 0.874), (0.6, 0.945), (0.486, 0.978), (0.37, 0.97), (0.26, 0.922), (0.166, 0.838), (0.097, 0.725), (0.058, 0.593), (0.052, 0.453), (0.08, 0.317), (0.14, 0.197), (0.226, 0.102), (0.332, 0.041), (0.447, 0.02), (0.563, 0.04), (0.669, 0.098)], 'jj')]),
  # 12/16 GZ 스타일 새 글자(원본에 없음): 같은 붓 규칙(위 끝 평평 q, 바닥 묵직 b, 꺾이는 곳 j)으로 우리가 정함
  'V_gz': (0.86, [([(0.02, -0.04), (0.42, 0.98)], 'qj'), ([(0.42, 0.98), (0.84, -0.06)], 'jq')]),
  'Y_gz': (0.8, [([(0.02, -0.04), (0.4, 0.5)], 'qj'), ([(0.8, -0.06), (0.38, 0.52), (0.36, 1.0)], 'qb')]),
  'K_gz': (0.8, [([(0.12, -0.02), (0.1, 1.0)], 'qb'), ([(0.76, -0.04), (0.14, 0.56)], 'qj'), ([(0.3, 0.42), (0.82, 1.0)], 'jf')]),
  'C_gz': (0.78, [([(0.76, 0.14), (0.52, 0.0), (0.22, 0.06), (0.05, 0.42), (0.1, 0.82), (0.4, 1.0), (0.78, 0.9)], 'qf')]),
  'I': (0.26, [([(0.14, -0.04), (0.12, 1.0)], 'fb')]),
  # i: 세로 획은 높게(0.3부터), 점은 위에 확실히 떨어뜨림
  'i': (0.26, [([(0.15, 0.32), (0.12, 1.0)], 'fb'), ([(0.06, 0.12), (0.2, 0.02)], 'ff', 1.0)]),
  # G: 위 끝은 오른쪽 아래로 잘린 칼날, 가로 획 끝은 9시 방향으로 안쪽을 찌름
  'G': (0.66, [([(0.66, 0.2), (0.5, 0.02), (0.2, 0.06), (0.04, 0.36), (0.06, 0.72), (0.28, 0.98), (0.56, 0.96), (0.66, 0.76), (0.66, 0.56)], 'fj'), ([(0.68, 0.55), (0.3, 0.57)], 'jf')]),
  # A: 꼭짓점이 위로 삐져나와 뾰족, 가로 획은 밖으로 안 나감(빈 곳은 좁은 쐐기)
  'A': (0.6, [([(0.02, 1.0), (0.33, -0.06)], 'bf'), ([(0.3, 0.02), (0.6, 1.0)], 'jb'), ([(0.17, 0.64), (0.45, 0.62)], 'jj')]),
  # L: 세로 위는 가시, 밑 획은 길게 뻗어 오른쪽 살짝 위(2시 반)로 칼끝
  'L': (0.5, [([(0.1, -0.04), (0.08, 0.96)], 'fj'), ([(0.06, 0.94), (0.52, 0.86)], 'jf')]),
  # --- 12/18 새 글자(핀 포스터를 새 시안에 쓰다가 빠진 것): 같은 성격 규칙 — 위는 가시, 바닥은 묵직, 다리 비대칭
  'C': (0.72, [([(0.7, 0.1), (0.5, 0.0), (0.24, 0.06), (0.06, 0.3), (0.04, 0.62), (0.2, 0.92), (0.48, 1.0), (0.72, 0.9)], 'jf')]),
  'F': (0.6, [([(0.1, -0.04), (0.08, 1.0)], 'fb'), ([(0.06, 0.04), (0.62, -0.06)], 'jf'), ([(0.08, 0.5), (0.46, 0.46)], 'jf')]),
  'K': (0.7, [([(0.1, -0.06), (0.08, 1.0)], 'fb'), ([(0.66, -0.08), (0.1, 0.56)], 'fj'), ([(0.3, 0.42), (0.7, 1.0)], 'jb')]),
  'P': (0.66, [([(0.1, -0.05), (0.08, 1.0)], 'fb'), ([(0.08, 0.04), (0.45, 0.0), (0.64, 0.2), (0.52, 0.46), (0.12, 0.5)], 'jj')]),
  'V': (0.76, [([(0.0, -0.08), (0.38, 1.0), (0.78, -0.06)], 'ff')]),
  'X': (0.74, [([(0.02, -0.06), (0.72, 1.0)], 'fb'), ([(0.7, -0.08), (0.04, 1.0)], 'fb')]),
  'Y': (0.72, [([(0.0, -0.06), (0.36, 0.5)], 'fj'), ([(0.74, -0.08), (0.36, 0.52), (0.34, 1.0)], 'fb')]),
  'Q': (1.0, [([(0.77, 0.09), (0.49, 0.0), (0.22, 0.1), (0.05, 0.35), (0.06, 0.66), (0.23, 0.91), (0.51, 1.0), (0.78, 0.9), (0.95, 0.64), (0.94, 0.34), (0.8, 0.1)], 'jj'), ([(0.55, 0.7), (0.98, 1.06)], 'jb')]),
}
SHAPES = {}
if a.shapes:
    import json as _j
    SHAPES = {k: v for k, v in _j.load(open(a.shapes, encoding='utf-8')).items() if not k.startswith('_')}
def hand_letters(text, width_px, seed):
    r = np.random.default_rng(seed)
    hpx = 600.0
    wid = hpx * a.weight
    text = a.glyph.split(',') if a.glyph else [ (c + 'b' if a.flat and c + 'b' in HAND else c) for c in text ]  # 블록형 전용 모양(폭도 그것으로), --glyph면 키 그대로
    adv = [SHAPES[c]['adv'] * SHAPES[c].get('scale', 1.0) if c in SHAPES else HAND[c][0] if c in HAND else .5 for c in text]
    tot = sum(adv) * hpx * a.sx * a.track + wid * (2 + a.gap * len(text))
    k = width_px / tot; hpx *= k; wid *= k
    pad = int(hpx * .6)
    Wc = int(width_px + pad * 2); Hc = int(hpx * a.sy + pad * 2)
    body = np.zeros((Hc, Wc), np.uint8); cut = np.zeros_like(body); inkm = np.zeros_like(body)
    x = pad + wid * .5
    global LAB; LAB = np.zeros_like(body); li = 0
    for c, ad in zip(text, adv):
        if c not in HAND and c not in SHAPES: x += ad * hpx * a.sx; continue
        li += 1; before = body.copy()
        rot = math.radians(r.uniform(-1, 1) * a.jitter); dy = r.uniform(-1, 1) * hpx * .04
        cx0, cy0 = ad * hpx * a.sx / 2, hpx * a.sy / 2
        if c in SHAPES:  # 잰 윤곽선 그대로(기울기 없이), 검정 테두리는 윤곽을 부풀려서
            sc = SHAPES[c].get('scale', 1.0); oy = SHAPES[c].get('dy', 0.0)
            P = np.array([[x + u * sc * hpx * a.sx, pad + (v * sc + oy) * hpx * a.sy] for u, v in SHAPES[c]['poly']], np.int32)
            cv2.fillPoly(body, [P], 255, cv2.LINE_AA)
            tmp = np.zeros_like(body); cv2.fillPoly(tmp, [P], 255, cv2.LINE_AA)
            ow_ = int(wid * .17) | 1
            inkm[:] = cv2.max(inkm, cv2.dilate(tmp, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (ow_ * 2 + 1,) * 2)))
            LAB[(body > 127) & (before <= 127) & (LAB == 0)] = li
            x += SHAPES[c]['adv'] * SHAPES[c].get('scale', 1.0) * hpx * a.sx * a.track + wid * SHAPES[c].get('gap', .5)
            continue
        bl = np.zeros_like(body); il = np.zeros_like(body)
        for st_ in HAND[c][1]:
            pts, ends = st_[0], st_[1]; wm = st_[2] if len(st_) > 2 else 1.0  # 세 번째 값 = 붓 굵기 배수
            if a.flat and c[0] not in 'Oo':  # 블록형: 위쪽에 있는 뾰족 끝(f)을 평평한 끝(q)으로(O는 고리라 제외)
                ends = ''.join('q' if (e == 'f' and pts[0 if k == 0 else -1][1] < .3) else e for k, e in enumerate(ends))
            P = []
            for u, v in pts:
                px, py = u * hpx * a.sx - cx0, v * hpx * a.sy - cy0
                P.append([x + cx0 + px * math.cos(rot) - py * math.sin(rot), pad + dy + cy0 + px * math.sin(rot) + py * math.cos(rot)])
            ribbon_hand(np.array(P, np.float32), wid * wm, ends[0] == 'f', ends[1] == 'f', r, bl, cut, il, ends)
        # 글자를 하나씩 겹쳐 그림: 뒤 글자의 검정 테두리가 앞 글자 위를 덮어 글자마다 경계가 생김(원본 규칙 8)
        body[il > 127] = 0; LAB[il > 127] = 0
        body[:] = cv2.max(body, bl); inkm[:] = cv2.max(inkm, il)
        LAB[bl > 127] = li
        x += ad * hpx * a.sx * a.track + wid * a.gap
    return body, cut, inkm, hpx

def ribbon_hand(poly, wid, free0, free1, r, body, cut, inkm, ends='ff'):
    def ext(p_, q_, L): d = p_ - q_; d /= (np.linalg.norm(d) or 1); return p_ + d * L
    poly = poly.copy()
    # b = 바닥에 닿는 묵직한 끝(늘리지 않고 평평하게 자름)
    poly[0] = ext(poly[0], poly[1], wid * (r.uniform(.3, .6) if free0 else 0 if ends[0] in 'bq' else .15))
    poly[-1] = ext(poly[-1], poly[-2], wid * (r.uniform(.8, 1.3) if free1 else 0 if ends[1] in 'bq' else .15))
    seglen = np.linalg.norm(np.diff(poly, axis=0), axis=1); tot = seglen.sum()
    ts = np.linspace(0, tot, max(8, int(tot / 1.5)))
    cum = np.concatenate([[0], np.cumsum(seglen)])
    Q = np.array([np.interp(ts, cum, poly[:, 0]), np.interp(ts, cum, poly[:, 1])]).T
    # 꺾이는 곳에서 방향이 바뀌므로 구간별 방향(각진 모서리 유지)
    seg = np.clip(np.searchsorted(cum, ts, side='right') - 1, 0, len(seglen) - 1)
    Dseg = np.diff(poly, axis=0) / (seglen[:, None] + 1e-6)
    D = Dseg[seg]
    Nn = np.stack([-D[:, 1], D[:, 0]], 1)
    t = ts / tot
    tap0 = min(.35, wid * r.uniform(.5, .9) / tot) if free0 else .004 if ends[0] in 'bq' else min(.2, wid * .35 / tot)
    tap1 = min(.5, wid * r.uniform(1.6, 2.6) / tot) if free1 else .004 if ends[1] in 'bq' else min(.2, wid * .35 / tot)
    w = np.minimum(np.clip(t / tap0, 0, 1) ** .6, np.clip((1 - t) / tap1, 0, 1) ** .8)
    w *= 1 + .1 * np.sin(t * math.pi * r.uniform(1, 2) + r.random() * 6)
    w = np.maximum(w, .0)
    b0, b1 = r.uniform(-.5, .5), r.uniform(-.6, .6)  # 뾰족 끝을 한쪽으로 치우치게
    off = b0 * (1 - np.clip(t / tap0, 0, 1)) + b1 * (1 - np.clip((1 - t) / tap1, 0, 1))
    hw = wid / 2 * w
    # 옆면은 곧게, 대신 드문드문 붓 진행 방향으로 쓸린 날카로운 조각(뒤로 누운 가시)
    Lp = Q + Nn * (hw + off * wid / 2)[:, None]
    Rp = Q - Nn * (hw - off * wid / 2)[:, None]
    cv2.fillPoly(body, [np.vstack([Lp, Rp[::-1]]).astype(np.int32)], 255, cv2.LINE_AA)
    ow = wid * .17; hk = hw + ow * np.clip(w * 1.6, .25, 1)  # 검정 테두리도 끝까지 뾰족하게
    Lk = Q + Nn * (hk + off * wid / 2)[:, None]; Rk = Q - Nn * (hk - off * wid / 2)[:, None]
    cv2.fillPoly(inkm, [np.vstack([Lk, Rk[::-1]]).astype(np.int32)], 255, cv2.LINE_AA)
    # 꺾이는 모서리 메우기(구간마다 방향이 달라 생기는 검은 삼각형 홈 방지)
    for vx in poly[1:-1]:
        j = int(np.argmin(np.linalg.norm(Q - vx, axis=1)))
        c_ = Q[j] + Nn[j] * off[j] * wid / 2
        cv2.circle(body, (int(c_[0]), int(c_[1])), max(1, int(hw[j] * .98)), 255, -1, cv2.LINE_AA)
        cv2.circle(inkm, (int(c_[0]), int(c_[1])), max(1, int(hk[j])), 255, -1, cv2.LINE_AA)
    for _ in range(int(r.integers(1, 4))):
        i0 = int(r.uniform(.15, .85) * (len(Q) - 1)); sgn = r.choice([-1, 1])
        if w[i0] < .5: continue
        base = Q[i0] + Nn[i0] * sgn * (hw[i0] * .8) + Nn[i0] * off[i0] * wid / 2
        dv = D[i0] * r.choice([-1, 1]) + Nn[i0] * sgn * r.uniform(.15, .35); dv /= np.linalg.norm(dv)
        ln = wid * r.uniform(.25, .55); bw = wid * r.uniform(.04, .08); sd = np.array([-dv[1], dv[0]])
        tri = np.array([base - sd * bw, base + dv * ln, base + sd * bw], np.int32)
        cv2.fillPoly(body, [tri], 255, cv2.LINE_AA)
        tk = np.array([base - sd * bw * 2.2 - dv * ow, base + dv * (ln + ow * .8), base + sd * bw * 2.2 - dv * ow], np.int32)
        cv2.fillPoly(inkm, [tk], 255, cv2.LINE_AA)
    # 바닥에 닿는 끝(b): 마른 붓이 떨어지며 생긴 짧은 잔털이 촘촘히(원본 규칙 4). 위 끝에는 달지 않음(왕관 금지)
    for k_, typ in ((0, ends[0]), (1, ends[1])):
        if typ != 'b': continue
        j = 0 if k_ == 0 else len(Q) - 1
        dd = -D[j] if k_ == 0 else D[j]; nn = np.array([-dd[1], dd[0]])
        c0 = Q[j] + Nn[j] * off[j] * wid / 2; hwe = max(hw[j], wid * .4)
        for _ in range(int(r.integers(7, 12))):
            sft = r.uniform(-1, 1) * hwe * .95
            ln = wid * r.uniform(.06, .4) ** 1.0 * (1.6 if r.random() < .2 else 1)
            bw = wid * r.uniform(.03, .07)
            ang = r.normal(0, .12); dv = dd * math.cos(ang) + nn * math.sin(ang)
            base = c0 + nn * sft - dd * wid * .05
            cv2.fillPoly(body, [np.array([base - nn * bw, base + dv * ln, base + nn * bw], np.int32)], 255, cv2.LINE_AA)
            cv2.fillPoly(inkm, [np.array([base - nn * (bw + wid * .08) - dd * wid * .1, base + dv * (ln + wid * .1), base + nn * (bw + wid * .08) - dd * wid * .1], np.int32)], 255, cv2.LINE_AA)
    # 끝에서 갈라지는 가는 붓털: 자유로운 끝 중 절반쯤만, 1개, 한쪽으로
    if free1 and r.random() < .55:
        i0 = int(len(Q) * r.uniform(.72, .88)); sgn = r.choice([-1, 1])
        base = Q[i0] + Nn[i0] * sgn * hw[i0] * r.uniform(.5, .9)
        ang = sgn * r.uniform(.05, .18); dd = D[i0]
        dv = np.array([dd[0] * math.cos(ang) - dd[1] * math.sin(ang), dd[0] * math.sin(ang) + dd[1] * math.cos(ang)])
        ln = wid * r.uniform(.7, 1.3); bw = wid * r.uniform(.05, .09); sd = np.array([-dv[1], dv[0]])
        cv2.fillPoly(body, [np.array([base - sd * bw - dv * wid * .4, base + dv * ln, base + sd * bw - dv * wid * .4], np.int32)], 255, cv2.LINE_AA)
        cv2.fillPoly(inkm, [np.array([base - sd * (bw + ow * .6) - dv * wid * .4, base + dv * (ln + ow), base + sd * (bw + ow * .6) - dv * wid * .4], np.int32)], 255, cv2.LINE_AA)
    # (붓털 자국 선은 뺌: 뾰족한 끝 가운데에 선이 생기면 뱀처럼 보임 — 운영자 12/15)

if a.mode == 'hand':
    body, cut, inkm, size = hand_letters(a.text, a.width * SS, a.seed)
    H, W = body.shape
    fill = cv2.subtract(body, cut); prk = inkm
else:
    body, fill, prk = brush_letters(m0, a.seed) if a.mode == 'stroke' else splinter(m, a.splinter, a.seed)
# 검정 외곽선: 몸통은 두껍게, 갈래는 검은 가시가 따라붙게
ow = int(size * .05)
ink = prk.copy() if a.mode == 'hand' else cv2.dilate(body, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (ow * 2 + 1, ow * 2 + 1)))
ink = facet(ink, size * a.facet * .8) if a.mode == 'spike' else ink
ink = cv2.max(ink, cv2.max(prk, cv2.dilate(fill, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))))
if a.mode == 'hand':  # 글자 속 빈 공간(바깥과 안 이어진 곳)은 검정으로(원본처럼)
    ff = (ink > 127).astype(np.uint8) * 255; fl = ff.copy(); msk = np.zeros((H + 2, W + 2), np.uint8)
    cv2.floodFill(fl, msk, (0, 0), 255); ink = cv2.max(ink, 255 - fl)
if a.mode == 'hand':  # 글자 사이를 검정으로 메워 제목 전체를 한 덩어리로(원본처럼)
    kk = int(size * .2) | 1
    ink = cv2.max(ink, cv2.morphologyEx(cv2.dilate(body, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(size * .06) | 1,) * 2)), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (kk, kk))))
# 바깥 색 테두리(두 겹 테두리) + 그림자: 외곽선을 아래·왼쪽으로 밀어 겹치기(색을 따로 둘 수 있게 층으로)
ring = cv2.dilate(ink, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(size * a.ringw) * 2 + 1,) * 2)) if a.ring else np.zeros_like(ink)
base = cv2.max(ink, ring)
sh = np.zeros_like(ink); dx, dy = size * a.shdx, size * a.shdy
for s in np.linspace(0, 1, a.depth * 2):
    sh = cv2.max(sh, cv2.warpAffine(base, np.float32([[1, 0, dx * s], [0, 1, dy * s]]), (W, H)))
if not a.shcolor and not a.ring: ink = cv2.max(ink, sh); sh = np.zeros_like(ink)

# 4) 속 질감: 바탕색 + 거친 점 + 금 간 선 + 마른 붓 빈틈
fc = np.array(hexrgb(a.fill), np.float32)
tex = np.ones((H, W, 3), np.float32) * fc
def noise(sc, sd):
    r = np.random.default_rng(sd)
    s = r.random((max(2, H // sc), max(2, W // sc))).astype(np.float32)
    return cv2.resize(s, (W, H), interpolation=cv2.INTER_CUBIC)
n1 = noise(3, a.seed + 1); n2 = noise(18, a.seed + 2); n3 = noise(60, a.seed + 3)
shade = .86 + .14 * n3 + .05 * (n2 - .5)
tex *= shade[..., None]
dots = ((n1 > .9) & (n2 > .5)).astype(np.uint8) * 255
dots = cv2.dilate(dots, np.ones((2, 2), np.uint8))
cracks = np.zeros((H, W), np.uint8)
r = np.random.default_rng(a.seed + 5)
for _ in range(int(W * H / (size * size) * 2.2)):
    x, y = r.random() * W, r.random() * H; ang = r.random() * math.pi * 2
    pts = []
    for _ in range(r.integers(6, 18)):
        pts.append((int(x), int(y))); ang += r.normal(0, .5); st = size * .02 * (.5 + r.random())
        x += math.cos(ang) * st; y += math.sin(ang) * st
    cv2.polylines(cracks, [np.array(pts, np.int32)], False, 255, max(1, SS), cv2.LINE_AA)
dark = np.array(hexrgb(a.ink), np.float32)
for msk, op in ((dots, .85), (cracks, .7)):
    al = (msk.astype(np.float32) / 255 * op)[..., None]
    tex = tex * (1 - al) + dark * al
# 획 끝 쪽 마른 붓 결: 가늘고 긴 바탕색 빠짐(크림이 덜 묻은 자리)
streak = noise(1, a.seed + 7)
streak = cv2.resize(cv2.resize(streak, (W, max(2, H // 40))), (W, H), interpolation=cv2.INTER_LINEAR)
dry = np.clip((streak - .78) * 6, 0, 1) * (n2 > .5)
tex = tex * (1 - dry[..., None] * .55) + dark * dry[..., None] * .55

# 5) 합치기
inkc = dark
shc = np.array(hexrgb(a.shcolor), np.float32) if a.shcolor else dark
ringc = np.array(hexrgb(a.ring), np.float32) if a.ring else dark
lay = lambda m: m.astype(np.float32)[..., None] / 255
rgb = shc * lay(sh)
rgb = rgb * (1 - lay(ring)) + ringc * lay(ring)
rgb = rgb * (1 - lay(ink)) + inkc * lay(ink)
fa = lay(fill)
rgb = rgb * (1 - fa) + tex * fa
# 입체 옆면 모서리 선: 옆면 안쪽에 글자 윤곽을 한 번 더(옆면이 두께로 보임)
if a.sideline:
    sl = cv2.warpAffine(base, np.float32([[1, 0, dx * .55], [0, 1, dy * .55]]), (W, H))
    edge = cv2.morphologyEx(sl, cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)); edge = cv2.bitwise_and(edge, cv2.bitwise_and(sh, 255 - base))
    rgb = rgb * (1 - lay(edge) * .8) + np.array(hexrgb(a.sideline), np.float32) * lay(edge) * .8
# 빛 받는 면(왼쪽 위 안쪽)과 그늘(오른쪽 아래 안쪽)
t = max(2, int(size * .035))
fb = (fill > 127).astype(np.uint8) * 255
if a.hilite:
    sft = cv2.warpAffine(fb, np.float32([[1, 0, t], [0, 1, t]]), (W, H))
    hl = cv2.bitwise_and(fb, 255 - sft); hl = cv2.erode(hl, np.ones((2, 2), np.uint8))
    hl = cv2.GaussianBlur(hl, (0, 0), .8)
    rgb = rgb * (1 - lay(hl) * .85) + np.array(hexrgb(a.hilite), np.float32) * lay(hl) * .85
if a.shade:
    sft = cv2.warpAffine(fb, np.float32([[1, 0, -t * 2.2], [0, 1, -t * 2.2]]), (W, H))
    sd = cv2.GaussianBlur(cv2.bitwise_and(fb, 255 - sft), (0, 0), t * .8)
    sd = cv2.bitwise_and(sd, fb)
    rgb = rgb * (1 - lay(sd) * a.shade)
if a.innerline:
    ti = max(2, int(size * .05)); er = cv2.erode(fb, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (ti * 2 + 1,) * 2))
    il = cv2.morphologyEx(er, cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8))
    rr = np.random.default_rng(a.seed + 99); brk = cv2.resize(rr.random((max(2, H // 40), max(2, W // 40))).astype(np.float32), (W, H), interpolation=cv2.INTER_NEAREST)
    il = (il * (brk > .3)).astype(np.uint8)
    rgb = rgb * (1 - lay(il) * .9) + np.array(hexrgb(a.innerline), np.float32) * lay(il) * .9
alpha = np.maximum.reduce([sh, ring, ink, fill])
if a.outer:  # 맨 바깥 외곽선
    ow2 = max(2, int(size * a.outerw))
    oa = cv2.dilate(alpha, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (ow2 * 2 + 1,) * 2))
    oc = np.array(hexrgb(a.outer), np.float32)
    keep = lay(alpha)
    rgb = rgb * keep + oc * (1 - keep)
    alpha = oa
out = np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), alpha])
out = cv2.resize(out, (W // SS, H // SS), interpolation=cv2.INTER_AREA)
ys, xs = np.nonzero(out[..., 3] > 8)
out = out[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
Image.fromarray(out, 'RGBA').save(a.out)
if a.labels and a.mode == 'hand':
    lab = cv2.resize(np.where(fill > 127, LAB, 0).astype(np.uint8), (W // SS, H // SS), interpolation=cv2.INTER_NEAREST)
    Image.fromarray(lab[ys.min():ys.max() + 1, xs.min():xs.max() + 1]).save(a.labels)
print(a.out, out.shape[1], out.shape[0])
