"""손글씨 제목용 ControlNet 안내 그림: data/comfy/letters.json의 단어마다 검은 바탕 흰 글자 마스크(철자·배치만 잡는다).
글자 높이는 고르게(운영자 12/16: 글자 간 크기 차이가 크면 어설프다), 서로 살짝 겹치게, 글자마다 ±3° 기울기.
depth용(흐림)과 canny용(윤곽) 두 장. 두 단어면 두 줄.
예: python3 tools/comfy/lettermasks.py workspace/comfy/letters   →  <id>-depth.png, <id>-canny.png"""
import json, os, sys, random
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
C = json.load(open(os.path.join(ROOT, 'data/comfy/letters.json'))); W, H = C['size']
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'workspace/comfy/letters'); os.makedirs(OUT, exist_ok=True)

def glyph(ch, font, px):
    f = ImageFont.truetype(os.path.join(ROOT, 'assets/fonts', font), px); bb = f.getbbox(ch); pad = px // 3
    c = Image.new('L', (bb[2] - bb[0] + 2 * pad, bb[3] - bb[1] + 2 * pad), 0)
    ImageDraw.Draw(c).text((pad - bb[0], pad - bb[1]), ch, font=f, fill=255); g = np.array(c)
    ys, xs = np.nonzero(g > 127); return g[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

def word(text, font, h, rnd):
    gs = []
    for ch in text:
        g = glyph(ch, font, int(h * 1.4)); g = cv2.resize(g, (max(4, int(g.shape[1] * h / g.shape[0])), h))
        a = rnd.uniform(-3, 3); p = h // 3; g = np.pad(g, p); M = cv2.getRotationMatrix2D((g.shape[1] / 2, g.shape[0] / 2), a, 1)
        g = cv2.warpAffine(g, M, (g.shape[1], g.shape[0])); ys, xs = np.nonzero(g > 127); gs.append(g[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    ov = .03 if any('가' <= c <= '힣' for c in text) else .1; wsum = sum(g.shape[1] for g in gs) - sum(g.shape[1] * ov for g in gs[1:])
    out = np.zeros((max(g.shape[0] for g in gs) + 10, int(wsum) + 10), np.uint8); x = 0
    for i, g in enumerate(gs):
        if i: x -= g.shape[1] * ov
        y = (out.shape[0] - g.shape[0]) // 2 + rnd.randint(-h // 25, h // 25); y = max(0, min(out.shape[0] - g.shape[0], y))
        sub = out[y:y + g.shape[0], int(x):int(x) + g.shape[1]]; np.maximum(sub, g[:, :sub.shape[1]], out=sub); x += g.shape[1]
    return out

for w in C['words']:
    rnd = random.Random(7); lines = w['word'].split(' ')
    rows = [word(t, w['font'], 300 if len(lines) == 1 else 230, rnd) for t in lines]
    canvas = np.zeros((H, W), np.uint8)
    s = min(W * .86 / max(r.shape[1] for r in rows), H * .8 / (sum(r.shape[0] for r in rows) - 8 * (len(rows) - 1)), 1.6)
    rows = [cv2.resize(r, (int(r.shape[1] * s), int(r.shape[0] * s))) for r in rows]
    th = sum(r.shape[0] for r in rows) - int(8 * s) * (len(rows) - 1); y = (H - th) // 2
    for i, r in enumerate(rows):  # 둘째 줄은 오른쪽으로 조금 밀어 엇갈리게(핀2 GROUND//ZERO처럼 꽉 차게)
        x = (W - r.shape[1]) // 2 + (int(W * .04) if i else -int(W * .04) if len(rows) > 1 else 0)
        x = max(0, min(W - r.shape[1], x)); sub = canvas[y:y + r.shape[0], x:x + r.shape[1]]; np.maximum(sub, r, out=sub); y += r.shape[0] - int(8 * s)
    m = (canvas > 127).astype(np.uint8) * 255
    if w.get('bold'): m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * w['bold'] + 1,) * 2))  # 굵게(12/16 1차: 가늘고 속 빈 글씨)
    cv2.imwrite(os.path.join(OUT, w['id'] + '-depth.png'), cv2.GaussianBlur(cv2.dilate(m, np.ones((5, 5))), (0, 0), 9))
    cv2.imwrite(os.path.join(OUT, w['id'] + '-canny.png'), cv2.Canny(m, 50, 150))
    print(w['id'], w['word'])
