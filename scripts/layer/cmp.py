"""원본 PNG와 레이어 문서로 다시 그린 PNG 비교: 평균 차이(0~255)와 SSIM(구조, 1이 같음).
  python3 scripts/layer/cmp.py a.png b.png [--sheet out.png]"""
import sys, json, numpy as np
from PIL import Image
from skimage.metrics import structural_similarity as ssim
def cmp(a, b):
    A = Image.open(a).convert('RGB'); B = Image.open(b).convert('RGB').resize(A.size)
    x = np.asarray(A); y = np.asarray(B)
    g = lambda z: np.asarray(Image.fromarray(z).convert('L').resize((A.size[0] // 2, A.size[1] // 2)))
    return float(np.abs(x.astype(int) - y.astype(int)).mean()), float(ssim(g(x), g(y), data_range=255))
if __name__ == '__main__':
    d, s = cmp(sys.argv[1], sys.argv[2]); print(json.dumps({'diff': round(d, 2), 'ssim': round(s, 4)}))
