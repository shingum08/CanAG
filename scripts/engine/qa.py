"""엔진 검수(모델 0): 글마다 글자 색과 바로 뒤 바탕의 대비를 잰다(12/19).
  python3 scripts/engine/qa.py <doc.json> <full.png> <bg.png>   # bg.png = 글을 숨기고 그린 것
결과(JSON): {"min": 최저 대비, "fails": [[레이어 id, 글, 대비], …]}  — 3 미만이면 탈락 후보
"""
import sys, json, numpy as np
from PIL import Image
doc = json.load(open(sys.argv[1])); A = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int); B = np.asarray(Image.open(sys.argv[3]).convert('RGB')).astype(int)
def lum(c):
    c = np.asarray(c, float) / 255; c = np.where(c <= .03928, c / 12.92, ((c + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]
def cr(a, b): x, y = lum(a), lum(b); return (max(x, y) + .05) / (min(x, y) + .05)
H, W = A.shape[:2]; out = []
for l in doc['layers']:
    if l.get('type') != 'text' or l.get('rot') or 'cx' not in l or not str(l.get('text', '')).strip(): continue
    x0, y0 = int(max(0, l['cx'] - l['w'] / 2)), int(max(0, l['cy'] - l['h'] / 2)); x1, y1 = int(min(W, l['cx'] + l['w'] / 2)), int(min(H, l['cy'] + l['h'] / 2))
    if x1 - x0 < 4 or y1 - y0 < 4: continue
    a, b = A[y0:y1, x0:x1], B[y0:y1, x0:x1]; m = np.abs(a - b).max(2) > 60
    if m.sum() < 20: continue
    t = np.median(a[m], 0); g = np.median(b[m], 0)  # 글자 자리의 바탕(글을 숨긴 그림에서 같은 자리)
    out.append((l['id'], str(l['text'])[:20], round(cr(t, g), 2), [int(v) for v in g]))
fails = [o for o in out if o[2] < 3]
print(json.dumps({'min': min([o[2] for o in out], default=None), 'n': len(out), 'fails': fails}, ensure_ascii=False))  # fails: [id, 글, 대비, 바탕 rgb]
