"""덧그린 그림(ComfyUI 결과, 보통 896x1344)을 원래 크기로 키우고, 지킬 곳(제목·정보 글씨·손·얼굴)은 원래 그림으로 되살린다.
지킬 곳 지도: replica.mjs가 만드는 replica3-mask.png (흰=100% 원래 그림, 회색=그만큼 원래 그림)
예: python3 scripts/street/protect_blend.py base.png refined.png mask.png out.png
"""
import sys
import cv2, numpy as np

base_p, ref_p, mask_p, out_p = sys.argv[1:5]
base = cv2.imread(base_p).astype(np.float32)
H, W = base.shape[:2]
ref = cv2.resize(cv2.imread(ref_p), (W, H), interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
# 키우며 흐려진 것 살짝 또렷하게
ref = np.clip(ref * 1.35 - cv2.GaussianBlur(ref, (0, 0), 1.6) * .35, 0, 255)
m = cv2.resize(cv2.imread(mask_p, 0), (W, H)).astype(np.float32) / 255
m = cv2.GaussianBlur(cv2.dilate(m, np.ones((7, 7), np.uint8)), (0, 0), 3)[..., None]  # 가장자리를 조금 넓히고 부드럽게
out = ref * (1 - m) + base * m
cv2.imwrite(out_p, np.clip(out, 0, 255).astype(np.uint8))
print(out_p)
