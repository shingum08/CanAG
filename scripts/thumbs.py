"""고르기 화면용 작은 캡처 만들기 (Pillow 필요: pip install pillow).
PC 전체 캡처의 위쪽 2.5화면(1440x2250)을 잘라 폭 480px로 줄인다. 결과: workspace/gallery/thumbs/<id>.jpg
사용: python scripts/thumbs.py
"""
import json, os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAP = os.path.join(ROOT, 'workspace', 'captures')
OUT = os.path.join(ROOT, 'workspace', 'gallery', 'thumbs')
os.makedirs(OUT, exist_ok=True)
MDIR = os.path.join(ROOT, 'data', 'measurements')
made = skipped = 0
for f in sorted(os.listdir(MDIR)):
    if not f.endswith('.json'):
        continue
    i = f[:-5]
    src = os.path.join(CAP, f'{i}.pc.full.jpg')
    dst = os.path.join(OUT, f'{i}.jpg')
    if not os.path.exists(src):
        skipped += 1
        continue
    if os.path.exists(dst) and os.path.getmtime(dst) > os.path.getmtime(src):
        continue
    im = Image.open(src).convert('RGB')
    w, h = im.size
    im = im.crop((0, 0, w, min(h, int(w * 2250 / 1440))))
    nw = 480
    im = im.resize((nw, int(im.size[1] * nw / w)), Image.LANCZOS)
    im.save(dst, 'JPEG', quality=62, optimize=True, progressive=True)
    made += 1
print(f'작은 캡처 {made}개 새로 만듦, 캡처 없음 {skipped}개')
