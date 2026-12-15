"""사진을 '잡지 표지 그림'처럼: 명암 대비를 세게(구김 그림자는 검게, 빛 받는 곳은 밝게) + 살짝 그린 듯한 붓결 (핀2 운영자 피드백, 12/15).

원본 핀2에서 본 것
- 옷 구김마다 검은 그림자와 흰 반짝임이 있어 명도만으로 입체감이 산다 → 지역 대비(CLAHE) + 큰 반경 선명하게 + S자 곡선
- 사진처럼 사실적인데 그림을 그린 느낌 → 가장자리를 살린 채 면을 납작하게(edgePreservingFilter) + 어두운 윤곽선을 살짝
예: python3 scripts/street/editorial.py in.png out.png [--clarity 1] [--paint .5] [--ink .35] [--sat 1.15]
알파가 있으면 그대로 둔다.
"""
import argparse
import cv2, numpy as np

ap = argparse.ArgumentParser(); ap.add_argument('inp'); ap.add_argument('out')
ap.add_argument('--clarity', type=float, default=1.0); ap.add_argument('--paint', type=float, default=.5)
ap.add_argument('--ink', type=float, default=.35); ap.add_argument('--sat', type=float, default=1.15)
a = ap.parse_args()
src = cv2.imread(a.inp, cv2.IMREAD_UNCHANGED)
alpha = src[..., 3] if src.shape[2] == 4 else None
img = src[..., :3]

# 1) 그린 듯한 면: 가장자리는 살리고 면은 납작하게
paint = cv2.edgePreservingFilter(img, flags=cv2.RECURS_FILTER, sigma_s=40, sigma_r=.25)
img = cv2.addWeighted(img, 1 - a.paint, paint, a.paint, 0)

# 2) 명암: 지역 대비 + 큰 반경 선명하게 + S자 곡선
lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB); L = lab[..., 0]
L = cv2.createCLAHE(clipLimit=2.0 + 2.0 * a.clarity, tileGridSize=(8, 8)).apply(L)
Lf = L.astype(np.float32); blur = cv2.GaussianBlur(Lf, (0, 0), 18)
Lf = Lf + (Lf - blur) * .6 * a.clarity
x = np.clip(Lf / 255, 0, 1); x = x * x * (3 - 2 * x) * .55 + x * .45   # S자: 어두운 곳 더 어둡게, 밝은 곳 더 밝게
lab[..., 0] = np.clip(x * 255, 0, 255).astype(np.uint8)
img = cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)

# 3) 잔결 선명하게(구김·천 결)
bl = cv2.GaussianBlur(img, (0, 0), 1.2); img = cv2.addWeighted(img, 1.6, bl, -.6, 0)

# 4) 채도
hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(np.float32); hsv[..., 1] = np.clip(hsv[..., 1] * a.sat, 0, 255)
img = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)

# 5) 어두운 윤곽선(그림 느낌)
g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
e = cv2.Canny(cv2.GaussianBlur(g, (0, 0), 1.4), 40, 110).astype(np.float32) / 255
e = cv2.GaussianBlur(e, (0, 0), .7)[..., None] * a.ink
img = (img.astype(np.float32) * (1 - e) + np.array([18, 14, 12], np.float32) * e).astype(np.uint8)

out = np.dstack([img, alpha]) if alpha is not None else img
cv2.imwrite(a.out, out); print(a.out)
