"""크레파스 인물(투명 PNG)에서 다른 그림 처리 3가지를 만든다 (AI 0).
  stencil : 2~3단 실루엣(스텐실 스프레이)  · halftone : 망점  · xerox : 복사기 흑백(거친 대비)
  python3 scripts/street/figfx.py workspace/street/rapper.png "#e53a2f"
"""
import sys, numpy as np, cv2
from PIL import Image
src, acc = sys.argv[1], sys.argv[2]
hx = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
im = np.array(Image.open(src).convert('RGBA')).astype(np.float32); rgb, a = im[..., :3], im[..., 3]
g = cv2.cvtColor(rgb.astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32)
m = a > 128; lo, hi = np.percentile(g[m], 5), np.percentile(g[m], 95); g = np.clip((g - lo) / (hi - lo + 1e-6), 0, 1)
g = cv2.GaussianBlur(g, (0, 0), 1.5)
base = src[:-4]
# stencil: 검정(어두운 곳) · 포인트 색(중간) · 비움(밝은 곳)
st = np.zeros((*g.shape, 4), np.float32)
dark, mid = g < .33, (g >= .33) & (g < .62)
st[dark] = [20, 20, 22, 255]; st[mid] = [*hx(acc), 255]
st[..., 3] *= (a / 255)
over = cv2.GaussianBlur(st[..., 3], (0, 0), 4) * .35  # 스프레이 번짐
st[..., 3] = np.maximum(st[..., 3], over * (a > 10))
st[(st[..., 3] > 0) & ~(dark | mid), :3] = [20, 20, 22]
Image.fromarray(st.astype(np.uint8)).save(base + '-stencil.png')
# halftone: 검정 망점 + 아래에 포인트 색 바탕
H, W = g.shape; ht = np.zeros((H, W, 4), np.uint8); ht[..., :3] = hx(acc).astype(np.uint8); ht[..., 3] = a.astype(np.uint8)
cell = 12; dots = np.zeros((H, W), np.uint8)
for y in range(0, H, cell):
    for x in range(0, W, cell):
        v = g[min(y + 6, H - 1), min(x + 6, W - 1)]; r = (1 - v) * cell * .72
        if r > .8: cv2.circle(dots, (x + 6, y + 6), int(r), 255, -1, cv2.LINE_AA)
ht[dots > 0, :3] = [18, 18, 20]
Image.fromarray(ht).save(base + '-halftone.png')
# xerox: 거친 흑백 + 잡티
n = np.random.default_rng(3).random(g.shape).astype(np.float32)
x = (g + (n - .5) * .25 > .5).astype(np.float32)
xr = np.zeros((H, W, 4), np.uint8); xr[..., :3] = np.where(x[..., None] > 0, [238, 234, 225], [16, 16, 16]).astype(np.uint8); xr[..., 3] = a.astype(np.uint8)
Image.fromarray(xr).save(base + '-xerox.png')
print('OK')
# cyber: 크레파스 인물에 사이버펑크 색(그림자 보라 → 중간 자홍 → 밝은 곳 하늘색) + 양쪽 네온 테두리 빛
sh_c, mid_c, hi_c = np.array([40, 16, 80], np.float32), np.array([255, 43, 214], np.float32), np.array([25, 240, 255], np.float32)
gg = g[..., None]
grad = np.where(gg < .5, sh_c + (mid_c - sh_c) * (gg / .5), mid_c + (hi_c - mid_c) * ((gg - .5) / .5))
cy = rgb * .38 + grad * .62
inside = (a > 128).astype(np.uint8); dist = cv2.distanceTransform(inside, cv2.DIST_L2, 5); rim = np.clip(1 - dist / 16, 0, 1) * inside
gx = cv2.Sobel(cv2.GaussianBlur(a, (0, 0), 9), cv2.CV_32F, 1, 0); left = (gx > 0).astype(np.float32)
cy = cy * (1 - rim[..., None] * .8) + (hi_c * left[..., None] + mid_c * (1 - left[..., None])) * rim[..., None] * .8
out = np.dstack([np.clip(cy, 0, 255), a]).astype(np.uint8)
Image.fromarray(out).save(base + '-cyber.png')
print('cyber OK')
