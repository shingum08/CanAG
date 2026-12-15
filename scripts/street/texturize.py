"""코드로 만든 포스터에 '진짜' 재료를 겹쳐 손으로 칠한 인쇄물 질감을 입힌다 (블라인드 테스트 1번, 12/15).

재료(CC0, sources.json tools):
- 붓 자국·물감 튄 자국 스캔: workspace/assets/grunge_brushes/normal_opacity/*.png (흰색 + 투명도)
- 종이: workspace/assets/paper/Paper005_2K-JPG_Color.jpg

하는 일
1. 종이: 바랜 누런 종이 색을 곱하고(밝은 곳일수록), 종이 결(고주파)을 더한다
2. 어두운 곳(검정 벽·옷)에는 흰 붓 자국·긁힘 스캔을 옅게 → 낡은 인쇄물
3. 밝고 색 있는 곳(크림·파랑·빨강·노랑)에는 검은 붓 결·얼룩 스캔을 옅게 → 물감 결
4. 아주 고운 인쇄 잡티
5. 지킬 곳 지도(--protect, 흰=지킴)에서는 효과를 줄인다(얼굴·손·작은 글씨)

예: python3 scripts/street/texturize.py in.png out.png --protect mask.png --seed 3
"""
import argparse, glob, os
import cv2, numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('inp'); ap.add_argument('out')
ap.add_argument('--protect', default='')
ap.add_argument('--assets', default='workspace/assets')
ap.add_argument('--seed', type=int, default=3)
ap.add_argument('--paper', type=float, default=.55, help='종이 색 세기')
ap.add_argument('--stamps', type=int, default=70, help='붓 자국 스캔 개수')
a = ap.parse_args()
r = np.random.default_rng(a.seed)

img = cv2.imread(a.inp).astype(np.float32) / 255
H, W = img.shape[:2]
lum = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
hsv = cv2.cvtColor((img * 255).astype(np.uint8), cv2.COLOR_BGR2HSV)
prot = np.zeros((H, W), np.float32)
if a.protect:
    pm = cv2.imread(a.protect, 0).astype(np.float32) / 255
    prot = cv2.GaussianBlur(cv2.resize(pm, (W, H)), (0, 0), 3)
keep = 1 - prot * .8  # 지킬 곳은 효과 20%만

# 1) 종이
paper = cv2.imread(os.path.join(a.assets, 'paper/Paper005_2K-JPG_Color.jpg')).astype(np.float32) / 255
paper = cv2.resize(paper, (W, int(W * paper.shape[0] / paper.shape[1])))[:H] if paper.shape[0] * W / paper.shape[1] >= H else cv2.resize(paper, (W, H))
tint = paper / paper.reshape(-1, 3).mean(0) * np.array([0.86, 0.95, 1.04])[None, None, ::-1][..., ::-1] if False else paper / paper.reshape(-1, 3).mean(0)
warm = np.array([0.80, 0.93, 1.02], np.float32)  # BGR: 파랑을 줄이고 빨강 쪽으로 → 바랜 누런 종이
light = np.clip((lum - .35) / .5, 0, 1)[..., None]  # 밝은 곳일수록 종이색이 잘 보임
w1 = (a.paper * light * keep[..., None])
img = img * (1 - w1) + img * warm * tint * w1
pl = cv2.cvtColor(paper, cv2.COLOR_BGR2GRAY); hp = pl - cv2.GaussianBlur(pl, (0, 0), 6)
img += (hp * 3.0 * keep)[..., None]

# 2)·3) 붓 자국·긁힘 스캔
brushes = sorted(glob.glob(os.path.join(a.assets, 'grunge_brushes/normal_opacity/*.png')))
def fillr(f):
    al = cv2.imread(f, cv2.IMREAD_UNCHANGED)[..., 3]; return (al > 128).mean()
FR = {f: fillr(f) for f in brushes}
streaks = [f for f in brushes if FR[f] < .3] or brushes   # 가는 붓결(흰 긁힘용) — 둥근 얼룩은 검정을 뿌옇게 만듦
blobs = brushes
dark = np.clip((.30 - lum) / .2, 0, 1)            # 어두운 곳
bright = np.clip((lum - .30) / .25, 0, 1)         # 밝은/색 있는 곳
white_layer = np.zeros((H, W), np.float32); black_layer = np.zeros((H, W), np.float32)
for i in range(a.stamps):
    pool = streaks if i % 2 == 0 else blobs
    b = cv2.imread(pool[int(r.integers(len(pool)))], cv2.IMREAD_UNCHANGED)
    al = b[..., 3].astype(np.float32) / 255
    s = r.uniform(.25, .9) * W / max(al.shape)
    al = cv2.resize(al, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    ang = r.uniform(0, 360); M = cv2.getRotationMatrix2D((al.shape[1] / 2, al.shape[0] / 2), ang, 1)
    al = cv2.warpAffine(al, M, (al.shape[1], al.shape[0]))
    x, y = int(r.uniform(-al.shape[1] * .3, W - al.shape[1] * .7)), int(r.uniform(-al.shape[0] * .3, H - al.shape[0] * .7))
    x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + al.shape[1]), min(H, y + al.shape[0])
    if x1 <= x0 or y1 <= y0: continue
    patch = al[y0 - y:y1 - y, x0 - x:x1 - x]
    tgt = white_layer if i % 2 == 0 else black_layer
    tgt[y0:y1, x0:x1] = np.maximum(tgt[y0:y1, x0:x1], patch * r.uniform(.5, 1))
ow = white_layer * dark * .2 * keep          # 검정 위 흰 긁힘
ob = black_layer * bright * .22 * keep        # 밝은 곳 검은 결
paperc = np.array([0.78, 0.88, 0.93], np.float32)  # 흰 긁힘 색: 바랜 종이(BGR)
img = img * (1 - ow[..., None]) + paperc * ow[..., None]
img = img * (1 - ob[..., None]) + np.array([.07, .07, .08], np.float32) * ob[..., None]

# 4) 고운 인쇄 잡티
n = r.normal(0, 1, (H, W)).astype(np.float32)
img += (cv2.GaussianBlur(n, (0, 0), .7) * .025 * keep)[..., None]
sp = (r.random((H, W)) < .0025).astype(np.float32); sp = cv2.dilate(sp, np.ones((2, 2), np.uint8))
img = img * (1 - (sp * .6 * keep)[..., None]) + .08 * (sp * .6 * keep)[..., None]

img = (img - .035) / .965  # 검정을 다시 깊게
cv2.imwrite(a.out, (np.clip(img, 0, 1) * 255).astype(np.uint8))
print(a.out)
