"""사진 속 인물을 '실사에 가까운 그림체 + 크레파스 질감'으로 바꾼다 (AI 0, OpenCV).
운영자 12/15 (NO SIGNAL 핀): 인물은 실사에 가까운 그림체, 색 조화, 크레파스로 칠한 듯한 질감.

  python3 scripts/street/crayon.py 사진.jpg 결과.png --shadow "#2b3a8f" --light "#ffe7b8" --accent "#e6392f"

단계: 사람 오려내기(rembg u2net_human_seg, MIT) → 면 단순화(양방향 필터 + 색 줄이기)
     → 그림자·밝은 곳 색 맞추기(포스터 팔레트) → 크레파스 결(사선 획 무늬) → 손으로 그린 외곽선 → 거친 가장자리
"""
import sys, argparse
import numpy as np, cv2
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--shadow', default='#2b3a8f'); ap.add_argument('--light', default='#ffe7b8'); ap.add_argument('--accent', default='#e6392f')
ap.add_argument('--height', type=int, default=1500); ap.add_argument('--seed', type=int, default=7)
ap.add_argument('--real', type=float, default=0.0)  # 0~1: 사진 느낌을 얼마나 남길지(옷·반지·목걸이 같은 디테일은 더 남긴다)
a = ap.parse_args()
rng = np.random.default_rng(a.seed)
hx = lambda h: np.array([int(h[i:i + 2], 16) for i in (5, 3, 1)], np.float32)  # BGR

# 1) 오려내기
from rembg import remove, new_session
src = Image.open(a.src).convert('RGB')
mask = np.array(remove(src, session=new_session('u2net_human_seg'), only_mask=True))
if (mask > 128).mean() < 0.03:  # 사람을 못 찾으면 일반 모델
    mask = np.array(remove(src, session=new_session('u2net'), only_mask=True))
img = cv2.cvtColor(np.array(src), cv2.COLOR_RGB2BGR)
ys, xs = np.where(mask > 128); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); pad = 12
y0, x0 = max(0, y0 - pad), max(0, x0 - pad); y1, x1 = min(img.shape[0], y1 + pad), min(img.shape[1], x1 + pad)
img, mask = img[y0:y1, x0:x1], mask[y0:y1, x0:x1]
k = a.height / img.shape[0]; img = cv2.resize(img, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC); mask = cv2.resize(mask, (img.shape[1], img.shape[0]))
H, W = mask.shape

# 2) 면 단순화: 양방향 필터 여러 번 + 색 줄이기(k-means 14색)
sm = img.copy()
for _ in range(4): sm = cv2.bilateralFilter(sm, 9, 40, 9)
Z = sm.reshape(-1, 3).astype(np.float32); m = mask.reshape(-1) > 100
crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1.0)
_, lab, cen = cv2.kmeans(Z[m], 9, None, crit, 2, cv2.KMEANS_PP_CENTERS)
q = Z.copy(); q[m] = cen[lab.ravel()]; q = q.reshape(H, W, 3)
base = cv2.addWeighted(q, 0.75, sm.astype(np.float32), 0.25, 0)  # 너무 평평하지 않게 원래 결을 조금 남김

# 2-1) 흑백 사진이면 세 색 그라데이션으로 칠한다(그림자 → 포인트 색 → 밝은 색)
if cv2.cvtColor(img, cv2.COLOR_BGR2HSV)[..., 1][mask > 128].mean() < 30:
    g0 = cv2.cvtColor(np.clip(base, 0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    g0 = np.clip((g0 - np.percentile(g0[mask > 128], 3)) / (np.percentile(g0[mask > 128], 97) - np.percentile(g0[mask > 128], 3) + 1e-6), 0, 1)[..., None]
    c0, c1, c2 = hx(a.shadow) * .6, hx(a.accent), hx(a.light)
    base = np.where(g0 < .5, c0 + (c1 - c0) * (g0 / .5), c1 + (c2 - c1) * ((g0 - .5) / .5))

# 3) 색 맞추기: 채도 조금 올리고, 그림자는 팔레트의 짙은 색, 밝은 곳은 따뜻한 색으로
hsv = cv2.cvtColor(np.clip(base, 0, 255).astype(np.uint8), cv2.COLOR_BGR2HSV).astype(np.float32)
hsv[..., 1] = np.clip(hsv[..., 1] * 1.3 + 8, 0, 255); base = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR).astype(np.float32)
L = cv2.cvtColor(base.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
L = cv2.GaussianBlur(L, (0, 0), 3)
sh = np.clip((0.45 - L) / 0.45, 0, 1)[..., None]; hi = np.clip((L - 0.62) / 0.38, 0, 1)[..., None]
base = base * (1 - 0.55 * sh) + hx(a.shadow) * 0.55 * sh
base = base * (1 - 0.35 * hi) + hx(a.light) * 0.35 * hi

# 4) 크레파스 결: 사선으로 끌린 획 무늬(잡음을 비스듬히 번지게) + 종이 알갱이
def strokes(angle, length):
    n = rng.random((H, W)).astype(np.float32)
    kern = np.zeros((length, length), np.float32); kern[length // 2, :] = 1; kern /= length
    rot = cv2.getRotationMatrix2D((length / 2 - .5, length / 2 - .5), angle, 1); kern = cv2.warpAffine(kern, rot, (length, length))
    s = cv2.filter2D(n, -1, kern); s = (s - s.mean()) / (s.std() + 1e-6); return s
tex = 0.6 * strokes(38, 23) + 0.4 * strokes(-52, 15)
grain = cv2.GaussianBlur(rng.random((H, W)).astype(np.float32), (0, 0), 0.8); grain = (grain - grain.mean()) / (grain.std() + 1e-6)
mod = 1 + 0.14 * tex + 0.04 * grain
base = base * mod[..., None]
# 크레파스가 닿지 않은 듯 살짝 비는 곳(밝은 결)
gaps = (tex > 1.9).astype(np.float32)[..., None] * 0.35
base = base * (1 - gaps) + hx(a.light) * gaps

# 4-1) 테두리 빛(림 라이트): 한쪽은 포인트 색, 반대쪽은 밝은 색 — 일러스트 포스터의 색 조화
inside = (mask > 128).astype(np.uint8); dist = cv2.distanceTransform(inside, cv2.DIST_L2, 5)
rim = np.clip(1 - dist / 22, 0, 1) * inside
gx = cv2.Sobel(cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 9), cv2.CV_32F, 1, 0)
left = (gx > 0).astype(np.float32); right = 1 - left
base = base * (1 - (rim * left * .6)[..., None]) + hx(a.accent) * (rim * left * .6)[..., None]
base = base * (1 - (rim * right * .45)[..., None]) + hx(a.light) * (rim * right * .45)[..., None]

# 5) 손으로 그린 외곽선: 굵은 윤곽 + 안쪽 가는 선, 획이 군데군데 끊기게
g = cv2.GaussianBlur(cv2.cvtColor(sm, cv2.COLOR_BGR2GRAY), (0, 0), 1.6)
ed = cv2.Canny(g, 40, 110); ed = cv2.dilate(ed, np.ones((2, 2), np.uint8))
sil = cv2.morphologyEx((mask > 128).astype(np.uint8) * 255, cv2.MORPH_GRADIENT, np.ones((11, 11), np.uint8))
line = np.maximum(ed.astype(np.float32) / 255 * 0.75, sil.astype(np.float32) / 255)
brk = cv2.GaussianBlur(rng.random((H, W)).astype(np.float32), (0, 0), 4); brk = (brk > 0.47).astype(np.float32)
line = line * (0.55 + 0.45 * brk) * np.clip(1 + 0.25 * tex, 0.5, 1.3)
ink = np.array([40, 22, 26], np.float32)  # BGR 짙은 남색-검정
base = base * (1 - np.clip(line, 0, 1)[..., None] * 0.9) + ink * np.clip(line, 0, 1)[..., None] * 0.9

# 5-1) 사진 디테일 살리기(운영자 12/15: 의상·반지·목걸이는 사진에 가깝게) — 디테일이 많은 곳일수록 원본(색 맞춘)을 더 섞는다
if a.real > 0:
    orig = img.astype(np.float32)
    hsv2 = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(np.float32); hsv2[..., 1] = np.clip(hsv2[..., 1] * 1.15, 0, 255); orig = cv2.cvtColor(hsv2.astype(np.uint8), cv2.COLOR_HSV2BGR).astype(np.float32)
    blur = cv2.GaussianBlur(orig, (0, 0), 1.2); orig = cv2.addWeighted(orig, 1.6, blur, -0.6, 0)  # 선명하게
    gry = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32); det = cv2.GaussianBlur(np.abs(cv2.Laplacian(gry, cv2.CV_32F)), (0, 0), 6); det = np.clip(det / (np.percentile(det[mask > 128], 90) + 1e-6), 0, 1)
    k = np.clip(a.real + det * 0.45, 0, 0.92)[..., None]
    base = base * (1 - k) + orig * k
    base = base * (1 + 0.05 * tex[..., None])  # 크레파스 결은 얇게 남김

# 6) 가장자리: 조금 거칠게(크레파스로 칠하다 삐져나간 듯)
alpha = mask.astype(np.float32) / 255
rough = cv2.GaussianBlur(rng.random((H, W)).astype(np.float32), (0, 0), 1.2)
alpha = np.clip(alpha * 1.15 - (rough - .5) * 0.5 * ((alpha > 0.05) & (alpha < 0.95)), 0, 1)
out = np.dstack([np.clip(base, 0, 255).astype(np.uint8), (alpha * 255).astype(np.uint8)])
cv2.imwrite(a.out, out)
print('OK', W, H)
