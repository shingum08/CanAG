"""12/17 오전(3차) 운영자 핀 20장 중 GPU 없이 되는 6가지 기법 × 새 주제 2장 (원본 글·그림 없이 구성 원리만)
 T21 꿈꾸는 손글씨 카드: 별 뜬 밤 바탕, 빛나는 테두리 카드 6장, 손글씨 낱말 + 하트·반짝이·밑줄 꼬리
 T22 공구판 글자: 경고 줄무늬 띠, 긁힌 금속판·노란 판에 낡은 페인트 글자, 모서리 나사못
 T23 액체 크롬 긴 글자: 세로로 길게 늘린 세리프 글자 속을 흐르는 금속빛(물결 무늬 + 가장자리 빛)으로 채움
 T24 글자 터널: 같은 낱말을 겹겹이 줄이며 가운데로 모으고(줌 번짐), 가운데 또렷한 작은 글 묶음
 T25 글자 색종이: 굵은 세리프 낱자를 크고 작게·기울여 흩뿌리고 일부는 판 밖으로 잘림, 아래 작은 설명 상자
 T26 틀을 깨는 글자: 거대한 낱자마다 다른 무늬(물결 줄무늬·동심원·망점·민색), 비틀어 겹치고 그림자
python3 scripts/lettering/fonts17b.py [t21en t21ko t22en t22ko t23en t23ko t24en t24ko t25en t25ko t26en t26ko]
"""
import os, sys, math
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
from collage import text_mask, paint, poly, hexc, W, H, star4, distress, noise, halftone
from fonts12 import tm, rrect, save, sparkle, bbox
from fonts17 import T, fit, stripes, shadow, ff

def glow(cv, m, color, s=14, a=0.8): paint(cv, np.clip(cv2.GaussianBlur(m, (0, 0), s) * a * 2, 0, 1) * a, color)
def stars(cv, n, seed, y1=H, c='#ffffff'):
    r = np.random.default_rng(seed)
    for _ in range(n):
        x, y, s = r.integers(0, W), r.integers(0, y1), r.random()
        cv[y:y + 1 + (s > .9), x:x + 1 + (s > .9)] = cv[y:y + 1 + (s > .9), x:x + 1 + (s > .9)] * (1 - s) + hexc(c) * s
def vgrad(cv, c0, c1, y0=0, y1=H):
    t = np.clip((np.arange(H, dtype=np.float32) - y0) / (y1 - y0), 0, 1)[:, None, None]; cv[:] = hexc(c0) * (1 - t) + hexc(c1) * t
def heart(cx, cy, s):
    pts = [(cx + s * 16 * math.sin(t) ** 3 / 17, cy - s * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 17) for t in np.linspace(0, 2 * math.pi, 80)]
    return poly(pts)


# ---------- T21 꿈꾸는 손글씨 카드 ----------
def t21(name, head, sub, words, button, foot, P, tagfont='Montserrat-W800'):
    cv = np.zeros((H, W, 3), np.float32); vgrad(cv, P['top'], P['bot']); stars(cv, 260, 3)
    for x, y, r in [(90, 230, 10), (1110, 180, 14), (1060, 1380, 12), (150, 1330, 9), (620, 60, 8)]: sparkle(cv, x, y, r, '#ffffff')
    g = np.zeros((H, W), np.float32); cv2.ellipse(g, (600, 800), (520, 700), 0, 0, 360, 1, -1); paint(cv, cv2.GaussianBlur(g, (0, 0), 160) * .35, P['haze'])
    T(cv, head, 600, 118, fit(head, tagfont, 1040, 70), '#ffffff', tagfont, 'mm', 0.02)
    T(cv, sub, 600, 200, fit(sub, tagfont, 900, 54), P['acc'], tagfont, 'mm', 0.02)
    cw, ch, x0, y0, gx, gy = 500, 300, 70, 290, 60, 34
    for i, (word, font, tiny) in enumerate(words):
        x, y = x0 + (i % 2) * (cw + gx), y0 + (i // 2) * (ch + gy)
        frame = rrect(x, y, x + cw, y + ch, 22, 3); glow(cv, frame, P['acc'], 8, .5); paint(cv, rrect(x, y, x + cw, y + ch, 22) * .25, P['card']); paint(cv, frame, P['line'])
        T(cv, f'{i + 1:02d}', x + 24, y + 20, 22, '#ffffff', tagfont, 'la')
        m = tm(word, font, (x + 50, y + 70, cw - 100, 150), 2.0); glow(cv, m, P['acc'], 10, .55); paint(cv, m, '#ffffff')
        x0w, y0w, x1w, y1w = bbox(m); r = np.random.default_rng(i)
        sw = np.zeros((H, W), np.float32); pts = [(x0w - 30 + t * (x1w - x0w + 60), y1w + 14 - 10 * math.sin(t * math.pi) + 6 * math.sin(t * 9)) for t in np.linspace(0, 1, 60)]
        cv2.polylines(sw, [np.array(pts, np.int32)], False, 1, 3, cv2.LINE_AA); paint(cv, sw, '#ffffff')
        for k in range(3):
            hx, hy = int(r.uniform(x + 40, x + cw - 40)), int(r.uniform(y + 60, y + 110) if k else r.uniform(y + 200, y + 250))
            paint(cv, heart(hx, hy, r.uniform(9, 16)), '#ffffff') if k != 1 else sparkle(cv, hx, hy, int(r.uniform(9, 14)), '#ffffff')
        if tiny: T(cv, tiny, x + cw // 2, y + ch - 34, 18, P['acc'], 'IBMPlexSansKR-Medium', 'mm', 0.05)
    b = rrect(330, 1335, 870, 1415, 40); glow(cv, b, P['btn'], 16, .6); paint(cv, b, P['btn'])
    T(cv, button, 600, 1375, 32, '#ffffff', tagfont, 'mm', 0.02)
    T(cv, foot, 600, 1460, 18, '#e9e1f5', 'IBMPlexSansKR-Medium', 'mm', 0.04)
    save(cv, name)


# ---------- T22 공구판 글자 ----------
def plate(cv, x0, y0, x1, y1, kind, seed):
    r = np.random.default_rng(seed); w, h = x1 - x0, y1 - y0
    shadow(cv, rrect(x0, y0, x1, y1, 8), (6, 10), 8, .55)
    if kind == 'metal':
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); br = cv2.blur(r.random((h, w)).astype(np.float32), (61, 1))
        base = 0.55 + 0.25 * (1 - yy / h) + 0.12 * (br - .5) + 0.08 * np.sin(xx / w * 3 + r.random() * 3)
        col = np.stack([base * 178, base * 182, base * 186], -1)
    else:
        n = cv2.resize(r.random((h // 20 + 2, w // 20 + 2)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
        col = hexc(kind) * (0.88 + 0.18 * n)[..., None]
    pm = rrect(x0, y0, x1, y1, 8)[y0:y1, x0:x1][..., None]; cv[y0:y1, x0:x1] = cv[y0:y1, x0:x1] * (1 - pm) + col * pm
    sc = np.zeros((H, W), np.float32)
    for _ in range(26):
        x, y = r.uniform(x0, x1), r.uniform(y0, y1); a = r.uniform(-.5, .5); L = r.uniform(20, 120)
        cv2.line(sc, (int(x), int(y)), (int(np.clip(x + L * math.cos(a), x0, x1)), int(np.clip(y + L * math.sin(a), y0, y1))), 1, 1, cv2.LINE_AA)
    paint(cv, sc * .35, '#ffffff'); paint(cv, cv2.GaussianBlur((noise(40, 2, seed) > .72).astype(np.float32) * rrect(x0, y0, x1, y1, 8), (0, 0), 3) * .35, '#5a3a1c')
    for bx, by in [(x0 + 18, y0 + 18), (x1 - 18, y0 + 18), (x0 + 18, y1 - 18), (x1 - 18, y1 - 18)]:
        c = np.zeros((H, W), np.float32); cv2.circle(c, (bx, by), 8, 1, -1, cv2.LINE_AA); paint(cv, c, '#3b3b3b')
        c = np.zeros((H, W), np.float32); cv2.circle(c, (bx - 1, by - 1), 6, 1, -1, cv2.LINE_AA); paint(cv, c, '#c9c9c9')
        c = np.zeros((H, W), np.float32); cv2.line(c, (bx - 5, by + 3), (bx + 5, by - 3), 1, 2, cv2.LINE_AA); paint(cv, c, '#555555')

def t22(name, title, tfonts, plates, button, foot, P):
    cv = np.zeros((H, W, 3), np.float32) + hexc('#151515')
    n = noise(6, 3, 4); cv += ((n - .5) * 26)[..., None]
    stripes(cv, 0, 0, W, 36, '#f2c200', '#151515', 34); stripes(cv, 0, H - 36, W, H, '#f2c200', '#151515', 34)
    for (txt, col, box), f in zip(title, tfonts):
        m = distress(tm(txt, f, box, 2.6), 7, holes=.02, streaks=.15, scratches=10); paint(cv, m, col)
    cw, ch, x0, y0, gx, gy = 500, 190, 80, 470, 40, 26
    for i, (word, font, kind, ink, slant) in enumerate(plates):
        x, y = x0 + (i % 2) * (cw + gx), y0 + (i // 2) * (ch + gy)
        plate(cv, x, y, x + cw, y + ch, kind, 20 + i)
        m = text_mask(word, font if font.endswith('.ttf') else font + '.ttf', (x + 50, y + 36, cw - 100, ch - 72), P.get('pst', 2.4), slant)
        m = distress(m, 30 + i, holes=.05, streaks=.1 if kind == '#1a1a1a' else .35, scratches=14); shadow(cv, m, (3, 4), 2, .45); paint(cv, m, ink)
    b = rrect(80, 1340, 1120, 1430, 10); plate(cv, 80, 1340, 1120, 1430, '#f2c200', 99)
    T(cv, button, 600, 1386, 34, '#111111', P['bfont'], 'mm', 0.03)
    T(cv, foot, 600, 1495, 18, '#e8e8e8', 'IBMPlexSansKR-SemiBold', 'mm', 0.03)
    save(cv, name)


# ---------- T23 액체 크롬 긴 글자 ----------
def chrome_fill(cv, m, cols, seed, k=7.0, warp=1.0):
    """흐르는 금속빛: 세로로 굽이치는 굵은 띠(느린 잡음으로 휘게) + 위는 밝고 가운데는 깊게 + 가장자리 얇은 빛 테. 부드럽게 번지게 흐림."""
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); n1 = noise(260, 2, seed)
    u = xx / 150 + 0.9 * np.sin(yy / 240 + n1 * 5) + n1 * 1.6
    t = (np.sin(u * math.pi) + 1) / 2
    C = np.array([hexc(c) for c in cols]); ti = np.clip(t * (len(C) - 1), 0, len(C) - 1 - 1e-4); i = ti.astype(int); f = (ti - i)[..., None]
    col = C[i] * (1 - f) + C[i + 1] * f
    ys, ye = np.nonzero(m.max(1) > .3)[0][[0, -1]]; v = np.clip((yy - ys) / max(1, ye - ys), 0, 1)
    depth = np.exp(-((v - .55) / .18) ** 2)[..., None]; col = col * (1 - depth * .55) + hexc(cols[0]) * depth * .55
    top = np.clip(1 - v / .25, 0, 1)[..., None]; col = col * (1 - top * .35) + 255 * top * .35
    col = cv2.GaussianBlur(col, (0, 0), 3)
    d = cv2.distanceTransform((m > .5).astype(np.uint8), cv2.DIST_L2, 5)
    rim = np.clip(1 - np.abs(d - 3) / 2.5, 0, 1)[..., None]; col = col * (1 - rim * .6) + 255 * rim * .6
    edge = np.clip(1 - d / 2, 0, 1)[..., None]; col = col * (1 - edge * .7) + hexc(cols[0]) * edge * .7
    cv[:] = cv * (1 - m[..., None]) + col * m[..., None]

def t23(name, words, font, cols, bg, smear, small_lines, P):
    cv = np.zeros((H, W, 3), np.float32) + hexc(bg)
    g = noise(220, 2, 11); paint(cv, cv2.GaussianBlur((g > .55).astype(np.float32), (0, 0), 60) * .35, smear)
    ms = [tm(w, font, (40, 40 + i * 770, 1120, 740), 9.0) for i, w in enumerate(words)]
    allm = np.maximum(*ms); glow(cv, allm, smear, 22, .35)
    for i, m in enumerate(ms): chrome_fill(cv, m, cols, 40 + i)
    for (txt, x, y, a) in small_lines: T(cv, txt, x, y, 15, P['ink'], 'SpaceGrotesk-W700' if txt.isascii() else 'IBMPlexSansKR-SemiBold', a, 0.25)
    save(cv, name)


# ---------- T24 글자 터널 ----------
def t24(name, word, font, center, cfont, cols, bg, corners):
    cv = np.zeros((H, W, 3), np.float32) + hexc(bg)
    base = tm(word, font, (30, 20, 1140, 520), 3.0)
    lay = np.zeros((H, W, 3), np.float32) + hexc(bg)
    for flip in (False, True):
        m = base if not flip else cv2.flip(base, -1)
        for k in range(9):  # 바깥에서 안쪽으로: 점점 작아지고 밝아짐
            s = 1 - k * .1; M = cv2.getRotationMatrix2D((600, 800), 0, s); mk = cv2.warpAffine(m, M, (W, H))
            c = np.array([hexc(cols[min(len(cols) - 1, k * len(cols) // 9)])]); t = k / 8
            shadow(lay, mk, (0, 0), 10, .6, bg); lay[:] = lay * (1 - mk[..., None]) + (c * (1 - t * .3) + 255 * t * .15) * mk[..., None]
    acc = np.zeros_like(lay)
    for j in range(14):  # 가운데로 빨려 드는 줌 번짐
        s = 1 + j * 0.018; M = cv2.getRotationMatrix2D((600, 800), 0, s); acc += cv2.warpAffine(lay, M, (W, H), borderMode=cv2.BORDER_REFLECT)
    cv[:] = acc / 14 * .75 + lay * .25
    g = np.zeros((H, W), np.float32); cv2.circle(g, (600, 800), 260, 1, -1); paint(cv, cv2.GaussianBlur(g, (0, 0), 120) * .8, bg)
    yy = 800 - (len(center) - 1) * 52
    for l in center:
        m = tm(l, cfont, (370, yy - 46, 460, 92), 2.2); glow(cv, m, cols[-1], 12, .5); paint(cv, m, '#f4eefc'); yy += 104
    for (txt, x, y, a) in corners: T(cv, txt, x, y, 15, '#e9e2fb', 'SpaceGrotesk-W700' if txt.isascii() else 'IBMPlexSansKR-SemiBold', a, 0.25)
    save(cv, name)


# ---------- T25 글자 색종이 ----------
def glyph_mask(ch, font, cx, cy, size, rot):
    f = ImageFont.truetype(ff(font), int(size)); im = Image.new('L', (int(size * 2.2), int(size * 2.2)), 0)
    ImageDraw.Draw(im).text((im.width // 2, im.height // 2), ch, font=f, fill=255, anchor='mm'); im = im.rotate(rot, Image.BICUBIC)
    m = np.zeros((H, W), np.float32); g = np.asarray(im).astype(np.float32) / 255; ox, oy = int(cx - im.width / 2), int(cy - im.height / 2)
    x0, y0, x1, y1 = max(0, ox), max(0, oy), min(W, ox + im.width), min(H, oy + im.height)
    if x0 < x1 and y0 < y1: m[y0:y1, x0:x1] = g[y0 - oy:y1 - oy, x0 - ox:x1 - ox]
    return m

def t25(name, chars, fonts, cols, bg, caption, cfont, seed, big):
    cv = np.zeros((H, W, 3), np.float32) + hexc(bg); r = np.random.default_rng(seed)
    for ch, x, y, s, rot, c in big: paint(cv, glyph_mask(ch, fonts[0], x, y, s, rot), c)
    pts = []
    for i in range(150):
        for _ in range(30):
            x, y = r.uniform(-40, W + 40), r.uniform(-40, H + 40); s = float(np.clip(r.lognormal(4.4, .55), 40, 300))
            if all((x - a) ** 2 + (y - b) ** 2 > ((s + t) * .42) ** 2 for a, b, t in pts): break
        pts.append((x, y, s))
        paint(cv, glyph_mask(chars[r.integers(len(chars))], fonts[r.integers(len(fonts))], x, y, s, r.uniform(-28, 28)), cols[r.integers(len(cols))])
    ys = 1430; im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im); f = ImageFont.truetype(ff(cfont), 26)
    tw = max(d.textlength(l, font=f) for l in caption.split('\n')); nl = caption.count('\n') + 1
    paint(cv, rrect(44, ys - 20, int(64 + tw + 30), ys + nl * 38 + 6, 6), bg)
    d.multiline_text((70, ys), caption, font=f, fill=255, spacing=10); paint(cv, np.asarray(im).astype(np.float32) / 255, cols[0])
    save(cv, name)


# ---------- T26 틀을 깨는 글자 ----------
def pattern(kind, c1, c2, seed):
    r = np.random.default_rng(seed); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); A, B = hexc(c1), hexc(c2)
    if kind == 'wave': t = ((yy + 28 * np.sin(xx / (50 + r.random() * 40) + r.random() * 6)) // 18 % 2)
    elif kind == 'vwave': t = ((xx + 30 * np.sin(yy / 60 + r.random() * 6)) // 20 % 2)
    elif kind == 'rings': cx, cy = r.uniform(0, W), r.uniform(0, H); t = (np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) // 22 % 2)
    elif kind == 'dots': t = halftone(0, 0, W, H, 16, seed)
    else: t = (noise(8, 2, seed) > 2).astype(np.float32)
    return A * (1 - t[..., None]) + B * t[..., None]

def t26(name, glyphs, font, side, button, P, seed=0):
    cv = np.zeros((H, W, 3), np.float32) + hexc(P['bg']); cv += ((noise(4, 2, 1) - .5) * 30)[..., None]
    r = np.random.default_rng(seed)
    for i, (ch, box, rot, kind, c1, c2) in enumerate(glyphs):
        m = tm(ch, font, box, 1.6, rot)
        edge = (noise(7, 2, seed + i) - .5) * 6; ys, xs = np.mgrid[0:H, 0:W].astype(np.float32); m = cv2.remap(m, xs + edge, ys + edge, cv2.INTER_LINEAR)
        shadow(cv, m, (10, 14), 6, .55)
        pat = pattern(kind, c1, c2, seed + i * 3); cv[:] = cv * (1 - m[..., None]) + pat * m[..., None]
        cv[:] = cv * (1 - m[..., None] * .12) + (noise(3, 2, i)[..., None] * 255) * m[..., None] * .12
    for (txt, x, y, rot) in side:
        im = Image.new('L', (420, 90), 0); d = ImageDraw.Draw(im); d.multiline_text((4, 4), txt, font=ImageFont.truetype(ff(P['sfont']), 17), fill=255, spacing=4)
        im = im.rotate(rot, expand=True); mm = np.zeros((H, W), np.float32); a = np.asarray(im).astype(np.float32) / 255
        h_, w_ = a.shape; mm[y:y + h_, x:x + w_] = a[:min(h_, H - y), :min(w_, W - x)]; paint(cv, mm, P['ink'])
    b = rrect(260, 1470, 940, 1540, 6); paint(cv, b, '#111111'); T(cv, button, 600, 1505, 26, '#ffffff', P['sfont'], 'mm', 0.06)
    save(cv, name)


JOBS = {
 't21en': lambda: t21('t21-lovenotes', '6 SWEET SCRIPT FONTS', 'FOR VALENTINE CARDS', [('Sweetheart', 'GreatVibes-Regular', 'great vibes'), ('forever', 'Pacifico-Regular', 'pacifico'), ('adore', 'PinyonScript-Regular', 'pinyon script'),
                      ('kisses', 'DancingScript-W700', 'dancing script'), ('honey', 'Lobster-Regular', 'lobster'), ('cherish', 'Italianno-Regular', 'italianno')], 'Pick Your Script', 'Free for commercial use · SIL Open Font License 1.1',
                      dict(top='#2a0a24', bot='#5a1040', haze='#c2266e', acc='#ff8cc6', card='#3a0e30', line='#ffd1ea', btn='#ff4f8f')),
 't21ko': lambda: t21('t21-goodnight', '감성 손글씨 6종', '밤 인사 카드용', [('잘자요', 'NanumPenScript-Regular', '나눔손글씨 펜'), ('보고싶어', 'NanumBrushScript-Regular', '나눔손글씨 붓'), ('토닥토닥', 'Gaegu-Bold', '개구'),
                      ('고마워', 'YeonSung-Regular', '연성'), ('좋은꿈', 'EastSeaDokdo-Regular', '동해 독도'), ('내일 봐', 'Dokdo-Regular', '독도')], '카드 만들기', '상업용 무료 · SIL 오픈 폰트 라이선스 1.1',
                      dict(top='#0b1033', bot='#2a1f5e', haze='#5b4fd1', acc='#b9b2ff', card='#1a1848', line='#e2dcff', btn='#7a6cff'), tagfont='GothicA1-Black'),
 't22en': lambda: t22('t22-toolsale', [('TOOL', '#f2c200', (60, 80, 520, 190)), ('CLEARANCE', '#f4f4f4', (60, 270, 1080, 170))], ['Anton-Regular', 'Anton-Regular'],
                      [('DRILL', 'Anton-Regular', '#f2c200', '#c8241c', 0), ('WRENCH', 'ArchivoBlack-Regular', 'metal', '#1a1a1a', 0), ('HAMMER', 'Anton-Regular', 'metal', '#c8241c', 0), ('SAW', 'BebasNeue-Regular', '#1a1a1a', '#f2c200', 0.2),
                       ('TORQUE', 'Oswald-W700', '#f2c200', '#1a1a1a', 0), ('CLAMP', 'RubikMonoOne-Regular', 'metal', '#1a1a1a', 0), ('GRIND', 'ArchivoBlack-Regular', '#c8241c', '#f4f4f4', 0), ('BOLT', 'Anton-Regular', '#1a1a1a', '#f2c200', 0.22)],
                      'GRAB THE WORKSHOP DEALS', 'GARAGE WAREHOUSE · NOV 27–29 · UP TO 60% OFF', dict(bfont='ArchivoBlack-Regular')),
 't22ko': lambda: t22('t22-gongu', [('공구창고', '#f2c200', (60, 70, 760, 200)), ('대방출', '#f4f4f4', (60, 280, 700, 170))], ['BlackHanSans-Regular', 'DoHyeon-Regular'],
                      [('드릴', 'BlackHanSans-Regular', '#f2c200', '#c8241c', 0), ('렌치', 'DoHyeon-Regular', 'metal', '#1a1a1a', 0), ('망치', 'GothicA1-Black', 'metal', '#c8241c', 0), ('톱', 'GothicA1-Black', '#1a1a1a', '#f2c200', 0),
                       ('공구함', 'DoHyeon-Regular', '#f2c200', '#1a1a1a', 0), ('클램프', 'GothicA1-Black', 'metal', '#1a1a1a', 0), ('그라인더', 'BlackHanSans-Regular', '#c8241c', '#f4f4f4', 0), ('볼트', 'DoHyeon-Regular', '#1a1a1a', '#f2c200', 0)],
                      '공구 특가 보러 가기', '동네 공구상 창고 정리 · 11월 27–29일 · 최대 60% 할인', dict(bfont='GothicA1-Black', pst=1.35)),
 't23en': lambda: t23('t23-liquidsilver', ['LIQUID', 'SILVER'], 'PlayfairDisplay-W900', ['#1b1d22', '#f4f6f8', '#7d848f', '#ffffff', '#2d3038', '#c9ced6'], '#e6e7ea', '#9aa3b2',
                      [('SILVER JEWELRY · 2027 COLLECTION', 40, 30, 'la'), ('HANDMADE IN SEOUL', 1160, 30, 'ra'), ('MOLTEN · POLISHED · WORN', 40, 1580, 'ld'), ('NO. 925', 1160, 1580, 'rd')], dict(ink='#30343c')),
 't23ko': lambda: t23('t23-mulbit', ['물빛', '바다'], 'NotoSerifKR-W900', ['#06215c', '#e8f4ff', '#1f6fd1', '#ffffff', '#0a2f7a', '#8fc8ff'], '#e5ecf4', '#5d8fd6',
                      [('여름 바다 사진전 · 2027', 40, 30, 'la'), ('부산 수영구', 1160, 30, 'ra'), ('파도 · 윤슬 · 깊이', 40, 1580, 'ld'), ('7.1 — 8.31', 1160, 1580, 'rd')], dict(ink='#14305e')),
 't24en': lambda: t24('t24-sound', 'SOUND', 'PlayfairDisplay-W900', ['LOST', 'IN THE', 'SOUND', '2027'], 'PlayfairDisplay-W700', ['#1a0b4a', '#3b1aa0', '#5d34e0', '#8a5cff', '#c58cff'], '#0c0620',
                      [('AMBIENT MUSIC FESTIVAL', 40, 34, 'la'), ('MAY 14–16', 1160, 34, 'ra'), ('3 NIGHTS · 12 ARTISTS', 40, 1570, 'ld'), ('SEOUL FOREST STAGE', 1160, 1570, 'rd')]),
 't24ko': lambda: t24('t24-night', '밤하늘', 'NotoSerifKR-W900', ['끝없는', '밤으로', '걸어', '들어가기'], 'NotoSerifKR-W900', ['#06103a', '#13308a', '#2457d6', '#4a8cff', '#9cc6ff'], '#040a1e',
                      [('별 보기 야간 산책', 40, 34, 'la'), ('8월 12일 밤', 1160, 34, 'ra'), ('페르세우스자리 유성우', 40, 1570, 'ld'), ('천문대 앞 잔디밭', 1160, 1570, 'rd')]),
 't25en': lambda: t25('t25-letterpress', 'LETTERPRESSclub&?!8', ['AbrilFatface-Regular', 'DMSerifDisplay-Regular', 'Gloock-Regular', 'PlayfairDisplay-W900'], ['#5a0f2a', '#d8232f', '#f0605c', '#fbd3dd', '#ffffff', '#a3163a'], '#f6b8c8',
                      'Letterpress Club — open studio,\nevery Saturday, ink on your hands.', 'DMSerifDisplay-Regular', 5,
                      [('&', 640, 420, 760, -8, '#5a0f2a'), ('R', 1120, 520, 560, 12, '#d8232f'), ('g', 560, 1050, 640, 6, '#d8232f'), ('B', 120, 920, 620, -10, '#fbd3dd')]),
 't25ko': lambda: t25('t25-hangeul', '가나다라마바사아자차카타파하ㄱㄴㄷㅎㅏㅗ한글!?', ['NotoSerifKR-W900', 'NanumMyeongjo-ExtraBold', 'Hahmlet-W800'], ['#0c2a5a', '#1f5fd1', '#3fb8a8', '#ffd84a', '#ffffff', '#ff6a3d'], '#bfe4ff',
                      '한글 놀이터 — 자음과 모음으로\n내 이름 찍어 보기, 10월 9일.', 'NanumMyeongjo-ExtraBold', 8,
                      [('한', 620, 430, 700, -6, '#0c2a5a'), ('글', 1100, 980, 600, 10, '#1f5fd1'), ('ㅎ', 140, 1000, 560, -12, '#ffd84a')]),
 't26en': lambda: t26('t26-noise', [('M', (40, 40, 380, 460), -6, 'wave', '#ff3d7f', '#ffd21e'), ('A', (330, 20, 360, 470), 5, 'solid', '#f2efe6', '#f2efe6'), ('K', (620, 70, 330, 440), -3, 'vwave', '#2a5cff', '#111111'), ('E', (880, 40, 300, 470), 7, 'dots', '#ff6a1a', '#111111'),
                       ('SOME', (60, 520, 1080, 280), -2, 'wave', '#2fd38a', '#111111'),
                       ('N', (30, 850, 300, 460), 4, 'rings', '#8a4dff', '#ffd21e'), ('O', (270, 880, 340, 440), -7, 'solid', '#ff3d7f', '#ff3d7f'), ('I', (570, 860, 180, 460), 3, 'vwave', '#ffd21e', '#ff6a1a'), ('S', (700, 840, 260, 470), -5, 'dots', '#2a5cff', '#f2efe6'), ('E', (920, 880, 260, 440), 8, 'wave', '#f2efe6', '#111111')],
                      'Anton-Regular', [('MAKE\nSOME\nNOISE', 1060, 330, 90), ('SOUND / FORM / SPACE', 40, 800, 0), ('NO FIXED\nSTRUCTURE', 1030, 1360, 0)], 'JOIN THE SOUND LAB  →', dict(bg='#1a1a1a', ink='#f2efe6', sfont='SpaceGrotesk-W700')),
 't26ko': lambda: t26('t26-teul', [('틀', (30, 60, 600, 640), -6, 'solid', '#f2efe6', '#f2efe6'), ('을', (560, 40, 600, 660), 6, 'rings', '#2a5cff', '#f2efe6'),
                       ('깨', (40, 760, 600, 660), 4, 'dots', '#2fd38a', '#111111'), ('라', (590, 780, 580, 640), -7, 'vwave', '#ff6a1a', '#8a4dff')],
                      'BlackHanSans-Regular', [('틀을\n깨라', 1080, 640, 90), ('형태 / 소리 / 공간', 40, 1430, 0)], '내 포스터 만들기  →', dict(bg='#1a1a1a', ink='#f2efe6', sfont='GothicA1-Black'), seed=4),
}

# ---------- T21 네온판(운영자 12/17 11:26): 같은 구성, 글자·테두리·하트를 네온관으로 ----------
def neon(cv, m, c, core='#fffafc', s=10):
    """네온관: 넓은 빛 → 가까운 빛 → 관 색 → 가운데 흰 심."""
    glow(cv, m, c, s * 3, .45); glow(cv, m, c, s, .75); paint(cv, m, c)
    k = max(1, int(s * .22)); cm = cv2.GaussianBlur(cv2.erode((m > .5).astype(np.float32), np.ones((2 * k + 1, 2 * k + 1), np.uint8)), (0, 0), 1.2); paint(cv, cm * .85, core)

def brick(cv, base, mortar, seed=0):
    cv[:] = hexc(base); r = np.random.default_rng(seed)
    for row, y in enumerate(range(0, H, 54)):
        off = 0 if row % 2 else 70
        for x in range(-off, W, 140):
            cv[y + 2:y + 52, max(0, x + 2):max(0, x + 138)] *= r.uniform(.85, 1.15)
        cv[y:y + 2, :] = hexc(mortar)
        for x in range(-off, W, 140): cv[y:y + 54, max(0, x):max(0, x + 2)] = hexc(mortar)
    cv += ((noise(3, 2, seed) - .5) * 18)[..., None]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); v = np.clip(1 - (((xx - 600) / 900) ** 2 + ((yy - 800) / 1100) ** 2), .35, 1)[..., None]; cv *= v

def t21n(name, head, sub, words, button, foot, P, hfont='Raleway-W600', sfont='Pacifico-Regular'):
    cv = np.zeros((H, W, 3), np.float32); brick(cv, P['wall'], P['mortar'], 2)
    neon(cv, tm(head, hfont, (120, 70, 960, 90), 3.0), P['title'], s=9)
    neon(cv, tm(sub, sfont, (220, 168, 760, 80), 3.0), P['sub'], s=9)
    cw, ch, x0, y0, gx, gy = 500, 300, 70, 290, 60, 34
    for i, (word, font, tiny) in enumerate(words):
        x, y = x0 + (i % 2) * (cw + gx), y0 + (i // 2) * (ch + gy); c = P['tubes'][i % len(P['tubes'])]
        neon(cv, rrect(x, y, x + cw, y + ch, 22, 4), c, s=7)
        T(cv, f'{i + 1:02d}', x + 24, y + 20, 22, c, 'Montserrat-W800', 'la')
        m = tm(word, font, (x + 50, y + 70, cw - 100, 150), 2.0); neon(cv, m, c, s=11)
        x0w, y0w, x1w, y1w = bbox(m); r = np.random.default_rng(i)
        sw = np.zeros((H, W), np.float32); pts = [(x0w - 30 + t * (x1w - x0w + 60), y1w + 14 - 10 * math.sin(t * math.pi) + 6 * math.sin(t * 9)) for t in np.linspace(0, 1, 60)]
        cv2.polylines(sw, [np.array(pts, np.int32)], False, 1, 4, cv2.LINE_AA); neon(cv, sw, c, s=6)
        hx, hy, hs = int(r.uniform(x + 60, x + cw - 60)), int(r.uniform(y + 205, y + 245)), r.uniform(10, 15)
        hp = [(hx + hs * 16 * math.sin(t) ** 3 / 17, hy - hs * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 17) for t in np.linspace(0, 2 * math.pi, 60)]
        hm = np.zeros((H, W), np.float32); cv2.polylines(hm, [np.array(hp, np.int32)], True, 1, 3, cv2.LINE_AA); neon(cv, hm, P['title'], s=5)
        if tiny: T(cv, tiny, x + cw // 2, y + ch - 34, 18, c, 'IBMPlexSansKR-Medium', 'mm', 0.05)
    neon(cv, rrect(330, 1335, 870, 1415, 40, 4), P['title'], s=8)
    m = tm(button, sfont if button.isascii() else 'Jua-Regular', (380, 1350, 440, 50), 3.0); neon(cv, m, P['title'], s=7)
    T(cv, foot, 600, 1470, 18, '#d9d2e6', 'IBMPlexSansKR-Medium', 'mm', 0.04)
    save(cv, name)

NEON_EN = dict(wall='#2a1b20', mortar='#1a1014', title='#ff3fa4', sub='#33e6ff', tubes=['#ff3fa4', '#33e6ff', '#ffd23f', '#7dff6a', '#b56bff', '#ff7a3d'])
NEON_KO = dict(wall='#1b1d2a', mortar='#101119', title='#7af0ff', sub='#ff5ec8', tubes=['#7af0ff', '#ff5ec8', '#ffe066', '#9dff7a', '#c58cff', '#ff8a5c'])
JOBS.update({
 't21nen': lambda: t21n('t21-lovenotes-neon', '6 SWEET SCRIPT FONTS', 'for valentine cards', [('Sweetheart', 'GreatVibes-Regular', 'great vibes'), ('forever', 'Pacifico-Regular', 'pacifico'), ('adore', 'PinyonScript-Regular', 'pinyon script'),
                        ('kisses', 'DancingScript-W700', 'dancing script'), ('honey', 'Lobster-Regular', 'lobster'), ('cherish', 'Italianno-Regular', 'italianno')], 'Pick Your Script', 'Free for commercial use · SIL Open Font License 1.1', NEON_EN),
 't21nko': lambda: t21n('t21-goodnight-neon', '감성 손글씨 6종', '밤 인사 카드용', [('잘자요', 'NanumPenScript-Regular', '나눔손글씨 펜'), ('보고싶어', 'NanumBrushScript-Regular', '나눔손글씨 붓'), ('토닥토닥', 'Gaegu-Bold', '개구'),
                        ('고마워', 'YeonSung-Regular', '연성'), ('좋은꿈', 'EastSeaDokdo-Regular', '동해 독도'), ('내일 봐', 'Dokdo-Regular', '독도')], '카드 만들기', '상업용 무료 · SIL 오픈 폰트 라이선스 1.1', NEON_KO, hfont='GothicA1-Bold', sfont='NanumPenScript-Regular'),
})

if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
