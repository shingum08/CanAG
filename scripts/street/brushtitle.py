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
m0 = m0[max(ys.min() - pad, 0):ys.max() + pad, max(xs.min() - pad, 0):xs.max() + pad]
m0 = (m0 > 127).astype(np.uint8) * 255
# 결과 폭에 맞춰 크기 조정(×SS)
inner_w = xs.max() - xs.min()
k = a.width * SS / inner_w
m0 = cv2.resize(m0, None, fx=k, fy=k * a.sy, interpolation=cv2.INTER_LINEAR)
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

body, fill, prk = splinter(m, a.splinter, a.seed)
# 검정 외곽선: 몸통은 두껍게, 갈래는 검은 가시가 따라붙게
ow = int(size * .05)
ink = cv2.dilate(body, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (ow * 2 + 1, ow * 2 + 1)))
ink = facet(ink, size * a.facet * .8)
ink = cv2.max(ink, cv2.max(prk, cv2.dilate(fill, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))))
# 그림자: 외곽선을 아래·왼쪽으로 밀어 겹치기
sh = np.zeros_like(ink); dx, dy = -size * .03, size * .08
for s in np.linspace(0, 1, 6):
    sh = cv2.max(sh, cv2.warpAffine(ink, np.float32([[1, 0, dx * s], [0, 1, dy * s]]), (W, H)))
ink = cv2.max(ink, sh)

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
rgb = np.where((fill > 0)[..., None], 0, 1) * inkc + 0
fa = fill.astype(np.float32)[..., None] / 255
rgb = inkc * (1 - fa) + tex * fa
alpha = np.maximum(ink, fill)
out = np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), alpha])
out = cv2.resize(out, (W // SS, H // SS), interpolation=cv2.INTER_AREA)
ys, xs = np.nonzero(out[..., 3] > 8)
out = out[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
Image.fromarray(out, 'RGBA').save(a.out)
print(a.out, out.shape[1], out.shape[0])
