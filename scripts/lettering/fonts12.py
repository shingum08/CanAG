"""12/17 오전 운영자 핀 12장 중 GPU 없이 되는 5가지 기법 × 새 주제 2장 (원본 글·그림 없이 구성 원리만)
 T11 그루비: 겹겹 외곽선 글자(그림자 → 굵은 테 → 얇은 테 → 면), 모서리 무지개 띠, 꽃, 글꼴이 제각각인 라벨 상자 격자
 T12 굵기 사다리: 같은 낱말을 가는 굵기부터 굵은 굵기까지 층층이 + 굵기 이름 목록 + 정보 격자, 사진 자리에 사선 건물 도형
 T13 어반: 분홍 종이 위 위아래 넓고 굵은 고딕 + 가운데 기울어진 낙서 손글씨 + 빨간 별 터짐 + 접힌 종이 주름
 T14 아르데코 금빛 격자: 검정 바탕, 두 줄 테두리와 모서리 부채, 칸마다 다른 글꼴의 금빛 낱말과 번호
 T15 테크노 조각 글자: 5×7 칸으로 글자 모양을 직접 짜고(빈 모서리는 자동으로 비스듬히 깎음), 가로 칼집·강조색 칸, UI 장식
python3 scripts/lettering/fonts12.py [t11en t11ko t12en t12ko t13en t13ko t14en t14ko t15a t15b]
"""
import os, sys, math
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
from collage import text_mask, paint, poly, noise, distress, hexc, FD, OUT, W, H

K = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
def tm(text, font, box, stretch=3.0, rot=0.0):
    return text_mask(text, font if font.endswith('.ttf') else font + '.ttf', box, stretch, 0, rot)
def rrect(x0, y0, x1, y1, r, width=0):
    im = Image.new('L', (W, H), 0); ImageDraw.Draw(im).rounded_rectangle([x0, y0, x1, y1], r, fill=None if width else 255, outline=255 if width else None, width=width)
    return np.asarray(im).astype(np.float32) / 255
def grad_fill(cv, m, c0, c1, y0, y1):
    t = np.clip((np.arange(H, dtype=np.float32)[:, None] - y0) / max(1, y1 - y0), 0, 1)[..., None]
    col = hexc(c0) * (1 - t) + hexc(c1) * t; cv[:] = cv * (1 - m[..., None]) + col * m[..., None]
def bbox(m):
    ys, xs = np.nonzero(m > 0.3); return xs.min(), ys.min(), xs.max(), ys.max()
def small(cv, text, x, y, size, color, font='IBMPlexSansKR-SemiBold.ttf', anchor='la', spacing=0):
    im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im); f = ImageFont.truetype(os.path.join(FD, font), size)
    d.multiline_text((x, y), text, font=f, fill=255, anchor=anchor, spacing=spacing or size // 3)
    paint(cv, np.asarray(im).astype(np.float32) / 255, color)
def save(cv, name):
    g = noise(3, 1, 9); cv += ((g - 0.5) * 12)[..., None]
    os.makedirs(OUT, exist_ok=True); Image.fromarray(np.clip(cv, 0, 255).astype(np.uint8)).save(os.path.join(OUT, name + '.png')); print('그림', name)


# ---------- T11 그루비 ----------
def groovy_word(cv, m, face, ring1, ring2, shadow, r1=16, r2=8, off=(14, 14), y0=None, y1=None, face2=None):
    mb = (m > 0.4).astype(np.float32)
    o1 = cv2.dilate(mb, K(r1)); o2 = cv2.dilate(mb, K(r2))
    sh = cv2.warpAffine(o1, np.float32([[1, 0, off[0]], [0, 1, off[1]]]), (W, H))
    for k in range(1, 6): paint(cv, cv2.warpAffine(o1, np.float32([[1, 0, off[0] * k / 5], [0, 1, off[1] * k / 5]]), (W, H)), shadow)
    paint(cv, o1, ring1); paint(cv, o2, ring2)
    if face2: x0, a, x1, b = bbox(m); grad_fill(cv, m, face, face2, a, b)
    else: paint(cv, m, face)

def rainbow(cv, cx, cy, radii, cols, width):
    for r, c in zip(radii, cols):
        mm = np.zeros((H, W), np.float32); cv2.circle(mm, (cx, cy), r, 1, width, cv2.LINE_AA); paint(cv, mm, c)

def flower(cv, cx, cy, r, petal, center, n=8):
    for k in range(n):
        a = k / n * 2 * math.pi; mm = np.zeros((H, W), np.float32)
        cv2.ellipse(mm, (int(cx + r * 0.55 * math.cos(a)), int(cy + r * 0.55 * math.sin(a))), (int(r * 0.42), int(r * 0.26)), math.degrees(a), 0, 360, 1, -1, cv2.LINE_AA); paint(cv, mm, petal)
    mm = np.zeros((H, W), np.float32); cv2.circle(mm, (cx, cy), int(r * 0.3), 1, -1, cv2.LINE_AA); paint(cv, mm, center)

def sparkle(cv, cx, cy, r, c):
    pts = []
    for k in range(64):
        t = k / 64 * 2 * math.pi; pts.append((cx + r * math.cos(t) ** 3, cy + r * math.sin(t) ** 3))
    paint(cv, poly(pts), c)

def t11(name, title, sub, cells, fonts, foot, pal):
    BR, OR, MU, PK, CR = pal['brown'], pal['orange'], pal['mustard'], pal['pink'], pal['cream']
    cv = np.zeros((H, W, 3), np.float32); grad_fill(cv, np.ones((H, W), np.float32), '#f8ead2', '#f0d3a8', 0, H)
    rainbow(cv, -40, -40, [260, 220, 180, 140], [BR, OR, MU, PK], 34); rainbow(cv, W + 40, H + 40, [300, 260, 220, 180], [BR, OR, MU, PK], 34)
    rainbow(cv, W + 30, 330, [150, 115], [OR, MU], 28); rainbow(cv, -30, 1250, [150, 115], [PK, OR], 28)
    groovy_word(cv, tm(title, fonts['title'], (110, 60, 980, 250), 1.6), OR, BR, CR, BR, 18, 9, (12, 12), face2='#c8411b')
    m = tm(sub[0], fonts['sub'], (230, 345, 740, 80), 2.0); paint(cv, cv2.dilate(m, K(5)), CR); paint(cv, m, BR)
    m = tm(sub[1], fonts['sub'], (290, 440, 620, 70), 2.0); paint(cv, cv2.dilate(m, K(5)), CR); paint(cv, m, BR)
    bx, by, bw, bh, gx, gy = 120, 560, 470, 200, 20, 24
    for i, (txt, f) in enumerate(cells):
        c, r = i % 2, i // 2; x0, y0 = bx + c * (bw + gx), by + r * (bh + gy)
        dark = i == 3
        paint(cv, rrect(x0 + 8, y0 + 8, x0 + bw + 8, y0 + bh + 8, 34), BR)
        paint(cv, rrect(x0, y0, x0 + bw, y0 + bh, 34), BR if dark else CR); paint(cv, rrect(x0, y0, x0 + bw, y0 + bh, 34, 5), BR)
        m = tm(txt, f, (x0 + 40, y0 + 34, bw - 80, bh - 68), 1.8, -4 if i % 3 == 0 else 0)
        cols = [(OR, BR, CR, BR), (PK, BR, CR, OR), (MU, BR, CR, BR), (CR, OR, BR, '#2a140a')][i % 4] if not dark else (PK, CR, BR, '#2a140a')
        groovy_word(cv, m, cols[0], cols[1], cols[2], cols[3], 7, 3, (5, 5))
    for (x, y, r, p) in [(80, 470, 40, MU), (1120, 520, 46, OR), (600, 1450, 36, PK), (90, 1050, 34, OR), (1130, 990, 40, MU)]: flower(cv, x, y, r, p, BR)
    for (x, y, r) in [(1000, 360, 26), (190, 370, 20), (1110, 1250, 22), (70, 760, 18)]: sparkle(cv, x, y, r, BR)
    paint(cv, rrect(200, 1490, 1000, 1570, 40), BR); small(cv, foot, 600, 1530, 30, CR, anchor='mm')
    save(cv, name)


# ---------- T12 굵기 사다리 ----------
WEIGHTS = ['Thin', 'ExtraLight', 'Light', 'Regular', 'Medium', 'SemiBold', 'Bold']
def t12(name, word, sub, blurb, side, wnames, foot, bg='#103a30', ink='#e6efe9', acc='#8fd3b6', wbox=640, tbox=680):
    cv = np.zeros((H, W, 3), np.float32) + hexc(bg)
    # 사진 자리: 사선으로 겹친 건물 면(밝은 초록 줄무늬)
    for k in range(9):
        x = 760 + k * 52; pts = [(x, 40 + k * 8), (x + 40, 40 + k * 8 - 30), (x + 40, 470), (x, 470)]
        paint(cv, poly(pts), ['#2c6a58', '#3f8571', '#1f5546'][k % 3])
        for y in range(60 + k * 8, 470, 22): cv2.line(cv, (x + 3, y), (x + 37, y - 6), tuple(float(c) for c in hexc('#0f3329')), 2, cv2.LINE_AA)
    m = tm(word, 'IBMPlexSansKR-SemiBold', (50, 70, tbox, 210), 1.15); x0_, _, _, _ = bbox(m); paint(cv, cv2.warpAffine(m, np.float32([[1, 0, 50 - x0_], [0, 1, 0]]), (W, H)), ink)
    small(cv, sub, 56, 310, 22, ink, 'IBMPlexSansKR-Medium.ttf')
    small(cv, blurb, 56, 360, 15, acc, 'IBMPlexSansKR-Regular.ttf', spacing=6)
    cv2.line(cv, (40, 520), (W - 40, 520), tuple(float(c) for c in hexc(acc)), 1)
    small(cv, '굵기 WEIGHTS', 56, 545, 14, acc, 'IBMPlexSansKR-Medium.ttf')
    for i, w in enumerate(WEIGHTS):
        small(cv, 'Aa 가', 56, 580 + i * 34, 22, ink, f'IBMPlexSansKR-{w}.ttf'); small(cv, w, 150, 584 + i * 34, 18, ink, f'IBMPlexSansKR-{w}.ttf')
    tex = ('가나다라마바사 ABCDEFG abcdefg 0123456789 ' * 6)
    for i in range(12): small(cv, tex[i * 7:i * 7 + 46], 360, 580 + i * 19, 12, acc, 'IBMPlexSansKR-Light.ttf')
    small(cv, side, 820, 590, 40, ink, 'IBMPlexSansKR-SemiBold.ttf', spacing=6)
    cv2.line(cv, (40, 860), (W - 40, 860), tuple(float(c) for c in hexc(acc)), 1)
    small(cv, '굵기 대비 WEIGHT CONTRAST', 56, 885, 14, acc, 'IBMPlexSansKR-Medium.ttf')
    y = 925
    for i, w in enumerate(WEIGHTS):  # 굵기 사다리: 비율 유지, 왼쪽 맞춤
        hh = 74; m = tm(word, f'IBMPlexSansKR-{w}', (50, y, wbox, hh), 1.15); x0_, _, _, _ = bbox(m)
        paint(cv, cv2.warpAffine(m, np.float32([[1, 0, 50 - x0_], [0, 1, 0]]), (W, H)), ink)
        small(cv, wnames[i], 760, y + 16, 32, ink, f'IBMPlexSansKR-{w}.ttf'); y += hh + 13
    small(cv, foot, 56, H - 50, 15, acc, 'IBMPlexSansKR-Medium.ttf')
    save(cv, name)


# ---------- T13 어반 ----------
def burst(cx, cy, r, n=14, seed=0):
    g = np.random.default_rng(seed); pts = []
    for k in range(2 * n):
        a = k / (2 * n) * 2 * math.pi + g.uniform(-0.05, 0.05); rr = r * (1 if k % 2 == 0 else g.uniform(0.32, 0.45)) * (g.uniform(0.75, 1.25) if k % 2 == 0 else 1)
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    return poly(pts)

def t13(name, top, toplab, script, sfont, bottom, botlab, foot, bigfont, bg='#f4a9d6', ink='#141414', red='#ff2b1c'):
    cv = np.zeros((H, W, 3), np.float32) + hexc(bg)
    for (x, y, r, s) in [(1020, 380, 330, 1), (220, 700, 260, 2), (1080, 1020, 300, 3), (160, 1300, 230, 4)]: paint(cv, burst(x, y, r, 13, s), red)
    # 접힌 종이 주름
    for x in (W // 3, 2 * W // 3):
        mm = np.zeros((H, W), np.float32); cv2.line(mm, (x, 0), (x, H), 1, 3); paint(cv, cv2.GaussianBlur(mm, (0, 0), 3) * 0.5, '#ffffff')
    mm = np.zeros((H, W), np.float32); cv2.line(mm, (0, H // 2), (W, H // 2), 1, 3); paint(cv, cv2.GaussianBlur(mm, (0, 0), 3) * 0.45, '#ffffff')
    paint(cv, tm(top, bigfont, (40, 40, W - 80, 250), 2.2), ink); small(cv, toplab, 46, 310, 22, ink, 'IBMPlexSansKR-Bold.ttf')
    m = tm(script, sfont, (90, 560, W - 180, 330), 3.0, 6); paint(cv, cv2.dilate(m, K(2)), ink)
    paint(cv, tm(bottom, bigfont, (40, 1180, W - 80, 250), 2.2), ink); small(cv, botlab, 46, 1450, 22, ink, 'IBMPlexSansKR-Bold.ttf')
    small(cv, foot, W - 46, 1450, 18, ink, 'IBMPlexSansKR-Medium.ttf', anchor='ra')
    save(cv, name)


# ---------- T14 아르데코 금빛 격자 ----------
GOLD = ('#fbeab0', '#b8863b')
def deco_frame(cv, x0, y0, x1, y1, c):
    for d, w in ((0, 2), (12, 1)): paint(cv, rrect(x0 + d, y0 + d, x1 - d, y1 - d, 4, w), c)
    for (cx, cy, a0) in ((x0, y0, 0), (x1, y0, 90), (x1, y1, 180), (x0, y1, 270)):
        for r in (40, 58, 76):
            mm = np.zeros((H, W), np.float32); cv2.ellipse(mm, (cx, cy), (r, r), 0, a0, a0 + 90, 1, 1, cv2.LINE_AA); paint(cv, mm, c)

def t14(name, title, sub, cells, button, foot, tfont='Limelight-Regular', sfont='Marcellus-Regular.ttf'):
    cv = np.zeros((H, W, 3), np.float32) + hexc('#0c0c0f')
    g = np.zeros((H, W), np.float32); cv2.circle(g, (600, 220), 380, 1, -1); paint(cv, cv2.GaussianBlur(g, (0, 0), 120) * 0.35, '#3a2c12')
    deco_frame(cv, 30, 30, W - 30, H - 30, '#8a6a30')
    small(cv, sub[0], 600, 95, 24, '#d9b96a', sfont, 'mm')
    m = tm(title[0], tfont, (140, 125, 920, 140), 2.0); grad_fill(cv, m, *GOLD, *bbox(m)[1::2])
    m = tm(title[1], tfont, (220, 275, 760, 140), 2.0); grad_fill(cv, m, *GOLD, *bbox(m)[1::2])
    for (x, y, r) in [(120, 200, 14), (1080, 180, 18), (1040, 330, 10), (170, 360, 10)]: sparkle(cv, x, y, r, '#e8cf8a')
    cw, ch, x0, y0 = 500, 170, 90, 460
    for i, (txt, f) in enumerate(cells):
        c, r = i % 2, i // 2; x, y = x0 + c * (cw + 20), y0 + r * (ch + 14)
        paint(cv, rrect(x, y, x + cw, y + ch, 6, 1), '#6e5426')
        small(cv, f'{i + 1:02d}', x + 14, y + 10, 15, '#8a6a30', 'Marcellus-Regular.ttf')
        m = tm(txt, f, (x + 50, y + 34, cw - 100, ch - 68), 2.0); grad_fill(cv, m, *GOLD, *bbox(m)[1::2])
    paint(cv, rrect(330, 1420, 870, 1490, 35), '#c9a15a'); small(cv, button, 600, 1455, 26, '#1a1408', sfont, 'mm')
    small(cv, foot, 600, 1530, 16, '#8a6a30', 'IBMPlexSansKR-Regular.ttf', 'mm')
    save(cv, name)


# ---------- T15 테크노 조각 글자(직접 짠 글자) ----------
GL = {
 'S': [".####", "#....", "#....", ".###.", "....#", "....#", "####."], 'I': ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
 'G': [".####", "#....", "#....", "#..##", "#...#", "#...#", ".####"], 'N': ["#...#", "##..#", "#.#.#", "#.#.#", "#.#.#", "#..##", "#...#"],
 'A': [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"], 'L': ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
 'O': [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."], 'T': ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
 'D': ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."], 'R': ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
 'U': ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."], 'H': ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
 'E': ["#####", "#....", "#....", "####.", "#....", "#....", "#####"], 'C': [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
 'Y': ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."], 'B': ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
}
def glyph(ch, x, y, cw, chh, accent_cells=(), cuts=()):
    """칸으로 짠 글자. 빈 칸의 두 이웃(가로·세로)과 대각선이 차 있으면 그 쪽으로 삼각형을 채워 모서리를 비스듬히 깎는다."""
    g = GL[ch]; R, C = len(g), len(g[0]); full = lambda r, c: 0 <= r < R and 0 <= c < C and g[r][c] == '#'
    m = np.zeros((H, W), np.float32); acc = np.zeros((H, W), np.float32)
    for r in range(R):
        for c in range(C):
            X, Y = x + c * cw, y + r * chh
            if full(r, c): (acc if (r, c) in accent_cells else m)[int(Y):int(Y + chh), int(X):int(X + cw)] = 1; continue
            for dr, dc in ((1, 1), (1, -1), (-1, 1), (-1, -1)):
                if full(r + dr, c) and full(r, c + dc) and not full(r - dr, c) and not full(r, c - dc):
                    cx = X + (cw if dc > 0 else 0); cy = Y + (chh if dr > 0 else 0)
                    m = np.maximum(m, poly([(cx, cy), (X + (0 if dc > 0 else cw), cy), (cx, Y + (0 if dr > 0 else chh))]))
    for rr in cuts: m[int(y + rr * chh) - 3:int(y + rr * chh) + 3, :] = 0  # 가로 칼집
    return m, acc

def word15(cv, word, x, y, cw, chh, gap, ink, acc, seed):
    g = np.random.default_rng(seed)
    for i, ch in enumerate(word):
        R = len(GL[ch]); C = len(GL[ch][0]); fulls = [(r, c) for r in range(R) for c in range(C) if GL[ch][r][c] == '#']
        accs = {fulls[g.integers(len(fulls))]} if g.random() < 0.6 else set()
        m, a = glyph(ch, x, y, cw, chh, accs, (g.integers(2, 6),) if g.random() < 0.5 else ())
        paint(cv, m, ink); paint(cv, a, acc); x += C * cw + gap

def t15(name, w1, w2, labels, foot, ink='#f2f2f2', acc='#ff2d55', bg='#0b0b0d'):
    cv = np.zeros((H, W, 3), np.float32) + hexc(bg)
    n1 = max(len(w1), len(w2) + 2); cw = (W - 120 - (n1 - 1) * 26) / (n1 * 5); chh = cw * 1.25
    word15(cv, w1, 60, 110, cw, chh, 26, ink, acc, 1)
    n2 = len(w2); cw2 = cw * 1.0
    word15(cv, w2, 60, 110 + 7 * chh + 40, cw2, chh, 26, ink, acc, 2)
    x2 = 60 + n2 * (5 * cw2 + 26)  # 둘째 줄 옆: 빨간 사선 덩어리
    for k in range(4): paint(cv, poly([(x2 + k * 70, 110 + 7 * chh + 40 + 7 * chh), (x2 + k * 70 + 40, 110 + 7 * chh + 40 + 7 * chh), (x2 + k * 70 + 140, 110 + 7 * chh + 40), (x2 + k * 70 + 100, 110 + 7 * chh + 40)]), acc)
    yb = int(110 + 14 * chh + 110)
    paint(cv, poly([(40, yb), (W - 40, yb), (W - 40, yb + 110), (40, yb + 110)]), acc)
    for i, (a, b) in enumerate(labels): small(cv, a + '\n' + b, 70 + i * 280, yb + 22, 18, bg, 'IBMPlexSansKR-Bold.ttf')
    # 아래: 같은 글자를 작게 여러 번 어긋나게(되풀이 무늬) + UI 장식
    cwk = cw * 0.32; rows_ = int((H - 90 - (yb + 170)) // (7 * cwk * 1.25 + 14))
    for k in range(max(1, rows_)):
        cwk = cw * 0.32; word15(cv, w1, 60 + (k % 2) * 40, yb + 170 + k * int(7 * cwk * 1.25 + 14), cwk, cwk * 1.25, 8, acc if k % 2 else '#5a5a60', ink, 10 + k)
    for i in range(3):
        cv2.rectangle(cv, (900, yb + 190 + i * 60), (900 + 220 - i * 50, yb + 220 + i * 60), tuple(float(c) for c in hexc(ink)), -1)
    small(cv, '[ ' + foot + ' ]', W - 60, H - 60, 16, ink, 'IBMPlexSansKR-Medium.ttf', 'ra')
    for (x, y) in [(60, 60), (W - 60, 60)]: cv2.drawMarker(cv, (x, y), tuple(float(c) for c in hexc(acc)), cv2.MARKER_CROSS, 30, 2)
    save(cv, name)


PAL_EN = dict(brown='#5a2b16', orange='#e8742c', mustard='#f0b23a', pink='#e98a8f', cream='#fbefd9')
PAL_KO = dict(brown='#4a2a63', orange='#ef6f5e', mustard='#f6c04d', pink='#7cc6c0', cream='#fdf2e2')
JOBS = {
 't11en': lambda: t11('t11-flea', 'SUNNY', ['VINTAGE FLEA', 'MARKET DAYS'], [('Good Finds', 'Pacifico-Regular'), ('Vinyl', 'Shrikhand-Regular'), ('RETRO CLUB', 'Righteous-Regular'), ('LOVE', 'Shrikhand-Regular'), ('Golden Hour', 'Lobster-Regular'), ('THRIFT', 'AlfaSlabOne-Regular'), ('Stay Cool', 'Pacifico-Regular'), ('Free Spirit', 'Lobster-Regular')],
                      {'title': 'Shrikhand-Regular', 'sub': 'AlfaSlabOne-Regular'}, 'SAT & SUN · 10AM–6PM · 망원 한강공원', PAL_EN),
 't11ko': lambda: t11('t11-summer', '여름밤', ['레트로 야시장', '그때 그 여름'], [('수박', 'Jua-Regular'), ('평상', 'BlackHanSans-Regular'), ('선풍기', 'YeonSung-Regular'), ('사랑', 'BlackHanSans-Regular'), ('별보기', 'Gaegu-Bold'), ('팥빙수', 'DoHyeon-Regular'), ('라디오', 'NanumPenScript-Regular'), ('모기향', 'GowunBatang-Bold')],
                      {'title': 'BlackHanSans-Regular', 'sub': 'DoHyeon-Regular'}, '7월 매주 금·토 저녁 7시 · 성수 연무장길', PAL_KO),
 't12en': lambda: t12('t12-solace', 'SOLACE', 'BRAND IDENTITY GUIDE · TEA HOUSE · 2027', 'Solace is a quiet tea house brand.\nOne typeface, seven weights, from a whisper\nto a clear voice. Calm, honest, modern.', 'Quiet\nTea\nHouse.', [w.upper() for w in ['Thin', 'Extra Light', 'Light', 'Regular', 'Medium', 'Semi Bold', 'Bold']], 'SOLACE TEA HOUSE · BRAND GUIDE V1.0 · 2027'),
 't12ko': lambda: t12('t12-goyo', '고요', '고요 서점 · 브랜드 가이드 · 2027', '고요는 동네 작은 서점의 이름입니다.\n한 글꼴, 일곱 굵기로 속삭임부터\n또렷한 목소리까지 담습니다.', '조용한\n책방의\n목소리.', ['아주 가늘게', '가늘게', '얇게', '보통', '중간', '조금 굵게', '굵게'], '고요 서점 · 브랜드 가이드 1.0 · 2027', bg='#2b2140', ink='#f0eaf7', acc='#c3a8ef', wbox=260, tbox=420),
 't13en': lambda: t13('t13-riders', 'NIGHT', 'CITY RIDE CLUB / FIXED GEAR', 'fixed gear', 'SedgwickAveDisplay-Regular.ttf', 'RIDERS', 'EVERY FRIDAY 10PM / HAN RIVER', 'ride the night', 'DelaGothicOne-Regular.ttf'),
 't13ko': lambda: t13('t13-walk', '서울', '도시 밤 산책 모임 / 매주 토요일', '밤산책', 'NanumBrushScript-Regular.ttf', '야행', '을지로 · 종로 · 청계천 / 밤 9시', '천천히 걷기', 'BlackHanSans-Regular.ttf', bg='#b9e3ff', red='#ff5a1f'),
 't14en': lambda: t14('t14-greetings', ['SEASON\'S', 'GREETINGS'], ['BEST WISHES FOR 2027'], [('Merry', 'GreatVibes-Regular'), ('WARM WISHES', 'Marcellus-Regular'), ('Joy', 'Italiana-Regular'), ('PEACE', 'CinzelDecorative-Bold'), ('Starlight', 'PinyonScript-Regular'), ('HOME', 'Limelight-Regular'), ('Glow', 'DMSerifDisplay-Italic'), ('TOGETHER', 'PoiretOne-Regular'), ('Snowfall', 'GreatVibes-Regular'), ('BELIEVE', 'Marcellus-Regular')], 'SEND A CARD', 'HOLIDAY CARD COLLECTION · 10 DESIGNS'),
 't14ko': lambda: t14('t14-newyear', ['새해', '인사말'], ['2027 정미년 새해 카드'], [('복 많이 받으세요', 'GowunBatang-Bold'), ('건강하세요', 'NanumMyeongjo-ExtraBold'), ('늘 행복하게', 'NanumBrushScript-Regular'), ('새해 첫날', 'SongMyung-Regular'), ('함께해요', 'Gaegu-Bold'), ('소원 성취', 'YeonSung-Regular'), ('웃음 가득', 'Jua-Regular'), ('새 출발', 'BlackHanSans-Regular'), ('고마웠어요', 'NanumPenScript-Regular'), ('반짝반짝', 'DoHyeon-Regular')], '카드 보내기', '새해 인사 카드 10종 · 무료 글꼴', tfont='SongMyung-Regular', sfont='GowunBatang-Bold.ttf'),
 't15a': lambda: t15('t15-signal', 'SIGNAL', 'LOST', [('DATE', '2027.03.12'), ('VENUE', 'SEOUL ARTS'), ('TYPE', 'MEDIA ART'), ('ENTRY', 'FREE')], 'SIGNAL LOST · MEDIA ART FESTIVAL · SEOUL'),
 't15b': lambda: t15('t15-datarush', 'DATA', 'RUSH', [('DATE', '2027.06.04'), ('PLACE', 'COEX HALL C'), ('TRACK', 'AI / DATA'), ('TICKET', '29,000 KRW')], 'DATA RUSH · TECH CONFERENCE 2027', acc='#28e07a'),
}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
