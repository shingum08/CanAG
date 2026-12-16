"""꽉 찬 안내 그림(12/16): 원본에서 잰 글자 상자(data/comfy/letters.json "fill")에 글꼴 글자를 맞춰 넣어,
제목이 화면을 꽉 채우게 그린다. 앞 글자일수록 밝게(깊이), 윤곽(canny)은 글자마다 따로.
예: python3 tools/comfy/fillguide.py workspace/comfy/letters  → ground-fill-depth.png, ground-fill-canny.png"""
import json, os, sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
C = json.load(open(os.path.join(ROOT, 'data/comfy/letters.json'))); F = C['fill']; W, H = F['size']
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'workspace/comfy/letters'); os.makedirs(OUT, exist_ok=True)

def glyph(ch, font, px):
    f = ImageFont.truetype(os.path.join(ROOT, 'assets/fonts', font), px); bb = f.getbbox(ch); pad = px // 3
    c = Image.new('L', (bb[2] - bb[0] + 2 * pad, bb[3] - bb[1] + 2 * pad), 0); ImageDraw.Draw(c).text((pad - bb[0], pad - bb[1]), ch, font=f, fill=255)
    g = np.array(c); ys, xs = np.nonzero(g > 127); return g[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

for wid, L in F.items():
    if not isinstance(L, dict): continue
    x0, y0, x1, y1 = L['src_bbox']; s = min(W * .96 / (x1 - x0), H * .96 / (y1 - y0)); ox = (W - (x1 - x0) * s) / 2; oy = (H - (y1 - y0) * s) / 2
    order = L['front_to_back']; n = len(order)
    depth = np.zeros((H, W), np.uint8); canny = np.zeros((H, W), np.uint8); taken = np.zeros((H, W), bool)
    for i, ch in enumerate(order):  # 앞 글자부터: 뒤 글자는 앞 글자에 가려진 곳을 칠하지 않는다
        a, b, c, d = L['boxes'][ch]; bx0, bx1 = int(ox + (a - x0) * s), int(ox + (b - x0) * s); by0, by1 = int(oy + (c - y0) * s), int(oy + (d - y0) * s)
        g = cv2.resize(glyph(ch, L['font'], 400), (bx1 - bx0, by1 - by0), interpolation=cv2.INTER_AREA) > 127
        m = np.zeros((H, W), bool); m[by0:by1, bx0:bx1] = g; vis = m & ~taken
        depth[vis] = int(255 - 110 * i / max(1, n - 1)); taken |= m
        e = cv2.Canny(m.astype(np.uint8) * 255, 50, 150) > 0; canny[e & ~(taken & ~m)] = 255
    cv2.imwrite(os.path.join(OUT, f'{wid}-fill-depth.png'), cv2.GaussianBlur(depth, (0, 0), 3))
    cv2.imwrite(os.path.join(OUT, f'{wid}-fill-canny.png'), canny)
    print(wid, '글자가 화면을 차지하는 비율', round((depth > 0).mean(), 2))
