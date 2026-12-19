"""12/17 점심 GPU 재료(FLUX schnell 사진·그림, workspace/comfy/gen)로 만드는 사진 템플릿. 원본 핀의 글·사진은 쓰지 않고 구성 원리만.
 T9  레트로 망점 콜라주: 하늘 사진 띠 + 흑백 인물(망점) 오려 붙이기 + 지구 원 + 도시 띠 + 거대 숫자·스티커
 T10 스포츠 원근 글자: 선수 사진(두 색) + 바닥 원근면에 누운 거대 기울임 글자 + 속도선
 T27 인물 앞 거대 글자: 인물을 오려(GrabCut) 거대 글자 앞에 세우고 두 색 처리, 아래 건물 띠·이름 목록
 T28 팝아트: 그림 + 굵은 기울임 제목(검은 테 + 그림자) + 망점 띠
 T29 흑백 사진 + 형광 거대 글자 + 찢은 사진 띠
 T30 계단 위 글자: 계단 사진 위 아래로 갈수록 커지는 고급 글꼴 낱말들(금빛·그림자)
 T31 금빛 글래머: 디스코볼 사진 + 금속 그라데이션 세리프 + 손글씨
 T32 크롬 에디토리얼: 크롬 입체 사진 + 산세리프 줄 사이 손글씨 낱말 섞기
 T33 미래 글꼴 사진 띠: 사진 띠 세 칸 + 미래형 글꼴 제목·견본
 T34 웨딩 모노그램: 웨딩 소품 사진 + 거대 손글씨 이름 + 머리글자 모노그램
 T35 구겨진 종이 + 좁고 긴 손맛 글자 + 원색 도형
python3 scripts/lettering/photo1217.py [t9 t10 t27 ... t35 t20p t16p]
"""
import os, sys, math, glob
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
from collage import text_mask, paint, poly, hexc, W, H, star4, distress, noise, halftone
from fonts12 import tm, rrect, save, sparkle, bbox, grad_fill
from fonts17 import T, fit, stripes, shadow, ff, slot
import fonts17 as F17

GEN = os.path.join(os.path.dirname(__file__), '../../workspace/comfy/gen')
# 엔진(12/19): 주제 사진으로 바꿔 끼우기. SWAP['pool']에 파일을 넣으면 틀이 부르는 사진을 차례로 그 파일로 바꾼다(틀의 자르기 · 처리는 그대로).
SWAP = {'pool': None, 'i': 0}
def photo(tag, seed=1):
    if SWAP.get('pool'):
        f = SWAP['pool'][SWAP['i'] % len(SWAP['pool'])]; SWAP['i'] += 1
        return np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
    f = sorted(glob.glob(os.path.join(GEN, f'{tag}-s{seed}_*.png')))
    return np.asarray(Image.open(f[-1]).convert('RGB')).astype(np.float32)
def cover(img, w, h, fx=.5, fy=.5):
    s = max(w / img.shape[1], h / img.shape[0]); im = cv2.resize(img, (int(img.shape[1] * s) + 1, int(img.shape[0] * s) + 1), interpolation=cv2.INTER_AREA)
    ox, oy = int((im.shape[1] - w) * fx), int((im.shape[0] - h) * fy); return im[oy:oy + h, ox:ox + w]
def place(cv, img, x, y, m=None):
    h, w = img.shape[:2]; x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
    if x0 >= x1 or y0 >= y1: return
    sub = img[y0 - y:y1 - y, x0 - x:x1 - x]
    if m is None: cv[y0:y1, x0:x1] = sub
    else: a = m[y0 - y:y1 - y, x0 - x:x1 - x, None]; cv[y0:y1, x0:x1] = cv[y0:y1, x0:x1] * (1 - a) + sub * a
def lum(img): return (img[..., 0] * .3 + img[..., 1] * .59 + img[..., 2] * .11) / 255
def duotone(img, dark, light, gamma=1.0, contrast=1.2):
    l = np.clip((lum(img) - .5) * contrast + .5, 0, 1) ** gamma; return hexc(dark) * (1 - l[..., None]) + hexc(light) * l[..., None]
def bw(img, contrast=1.3): l = np.clip((lum(img) - .5) * contrast + .5, 0, 1) * 255; return np.repeat(l[..., None], 3, -1)
def dots(img, step=9, ink='#111111', paper=None, ang=0.3):
    """망점: 밝기만큼 작아지는 점(사진 크기 그대로)."""
    h, w = img.shape[:2]; l = cv2.GaussianBlur(lum(img), (0, 0), step / 3); m = np.zeros((h, w), np.float32)
    ca, sa = math.cos(ang), math.sin(ang); R = int(max(h, w) * 1.5)
    for v in range(-R, R, step):
        for u in range(-R, R, step):
            x, y = int(w / 2 + u * ca - v * sa), int(h / 2 + u * sa + v * ca)
            if 0 <= x < w and 0 <= y < h:
                r = (1 - l[y, x]) ** .8 * step * .62
                if r > .6: cv2.circle(m, (x, y), int(round(r)), 1, -1, cv2.LINE_AA)
    out = np.zeros((h, w, 3), np.float32) + (hexc(paper) if paper else 255); return out * (1 - m[..., None]) + hexc(ink) * m[..., None]
def subject(img, rect_frac=(.12, .04, .76, .96), it=5):
    """GrabCut으로 가운데 인물을 오려 낸 0~1 마스크(가장자리 살짝 흐림)."""
    h, w = img.shape[:2]; s = 640 / max(h, w); small = cv2.resize(img.astype(np.uint8), (int(w * s), int(h * s)))
    m = np.zeros(small.shape[:2], np.uint8); x, y, ww, hh = [int(v) for v in (rect_frac[0] * small.shape[1], rect_frac[1] * small.shape[0], rect_frac[2] * small.shape[1], rect_frac[3] * small.shape[0])]
    bg, fg = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    cv2.grabCut(small, m, (x, y, ww, hh), bg, fg, it, cv2.GC_INIT_WITH_RECT)
    mm = np.where((m == 1) | (m == 3), 1, 0).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(mm); k = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]) if n > 1 else 0; mm = (lab == k).astype(np.float32)
    mm = cv2.morphologyEx(mm, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    return cv2.GaussianBlur(cv2.resize(mm, (w, h)), (0, 0), 1.5)
def torn_rect(x0, y0, x1, y1, seed, amp=7):
    r = np.random.default_rng(seed); pts = []
    for x in np.linspace(x0, x1, 40): pts.append((x, y0 + r.uniform(-amp, amp)))
    for y in np.linspace(y0, y1, 30): pts.append((x1 + r.uniform(-amp, amp), y))
    for x in np.linspace(x1, x0, 40): pts.append((x, y1 + r.uniform(-amp, amp)))
    for y in np.linspace(y1, y0, 30): pts.append((x0 + r.uniform(-amp, amp), y))
    return poly(pts)
def grain(cv, a=14, seed=3): cv += ((noise(2, 2, seed) - .5) * a)[..., None]
def outline(m, r): return cv2.dilate((m > .4).astype(np.float32), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)))


# ---------- T9 레트로 망점 콜라주 ----------
def t9(name, big, small_lines, tag, P):
    cv = np.zeros((H, W, 3), np.float32) + hexc(P['paper'])
    sky = cover(photo('m-sky', 1), W, 620, .5, .4); place(cv, sky, 0, 0)
    city = bw(cover(photo('m-city', 1), W, 360, .5, .6)); place(cv, city, 0, 1240)
    m = torn_rect(0, 590, W, 1260, 4, 9); paint(cv, m, P['paper'])
    e = cover(photo('m-earth', 1), 440, 440); c = np.zeros((440, 440), np.float32); cv2.circle(c, (220, 220), 205, 1, -1, cv2.LINE_AA); place(cv, e, 720, 330, c)
    por = photo('m-portrait', 1); pm = subject(por, (.1, .02, .8, .96)); ph = dots(por, 8, P['ink'], P['paper'])
    s = 1040 / por.shape[0]; ph = cv2.resize(ph, (int(por.shape[1] * s), 1040)); pm = cv2.resize(pm, (ph.shape[1], 1040))
    sh = cv2.dilate(pm, np.ones((25, 25), np.uint8)); place(cv, np.zeros_like(ph) + hexc('#ffffff'), 40, 300, sh); place(cv, ph, 40, 300, pm)
    for i, (txt, f) in enumerate(big):
        mm = tm(txt, f, (60 + i * 0, 610 + i * 260, 1080, 250), 2.5); paint(cv, outline(mm, 10), P['paper']); paint(cv, mm, P['acc'] if i == 0 else P['ink'])
    b = rrect(760, 90, 1150, 190, 50); paint(cv, b, P['acc']); T(cv, tag, 955, 140, 30, P['paper'], 'ArchivoBlack-Regular' if tag.isascii() else 'BlackHanSans-Regular', 'mm', .05)
    for i, l in enumerate(small_lines): T(cv, l, 60, 1180 + i * 30 - 60, 20, P['ink'], 'SpaceGrotesk-W700' if l.isascii() else 'IBMPlexSansKR-Bold', 'la', .1)
    for x, y, r in [(700, 560, 30), (1120, 300, 22), (90, 260, 24)]: paint(cv, star4(x, y, r), P['acc'])
    grain(cv, 20); save(cv, name)


# ---------- T10 스포츠 원근 글자 ----------
def persp_text(text, font, quad, src=(2400, 600)):
    m = text_mask(text, ff(font).split('/')[-1], (0, 0, W, 300), 3.0, 0.22)
    x0, y0, x1, y1 = bbox(m); crop = m[y0:y1 + 1, x0:x1 + 1]
    S = np.float32([[0, 0], [crop.shape[1], 0], [crop.shape[1], crop.shape[0]], [0, crop.shape[0]]]); M = cv2.getPerspectiveTransform(S, np.float32(quad))
    return cv2.warpPerspective(crop, M, (W, H))
def t10(name, tag, seed, word, sub, info, P, fx=.5):
    cv = np.zeros((H, W, 3), np.float32) + hexc(P['bg'])
    ph = duotone(cover(photo(tag, seed), W, 1100, fx, .3), P['dark'], P['light'], gamma=.6, contrast=2.2); place(cv, ph, 0, 0)
    g = np.zeros((H, W), np.float32); g[900:1100] = np.linspace(0, 1, 200)[:, None]; paint(cv, g, P['bg'])
    for k in range(18):  # 바닥 원근 격자선
        x = -600 + k * 140; mm = np.zeros((H, W), np.float32); cv2.line(mm, (600, 820), (x, H), 1, 2, cv2.LINE_AA); paint(cv, mm * .25, P['light'])
    m = persp_text(word, 'Anton-Regular', [(150, 1000), (1050, 1000), (1230, 1430), (-30, 1430)])
    shadow(cv, m, (0, 18), 8, .6, '#000000'); paint(cv, m, P['acc'])
    m2 = tm(sub, 'Anton-Regular', (60, 60, 1080, 150), 6.0, 0); m2 = cv2.warpAffine(m2, np.float32([[1, -0.22, 0.22 * 130], [0, 1, 0]]), (W, H)); paint(cv, m2, '#ffffff')
    r = np.random.default_rng(4)
    for _ in range(12):
        y = int(r.uniform(260, 900)); x = int(r.uniform(0, W)); L = int(r.uniform(80, 300)); mm = np.zeros((H, W), np.float32); cv2.line(mm, (x, y), (x + L, y), 1, int(r.uniform(2, 5)), cv2.LINE_AA); paint(cv, mm * .7, '#ffffff')
    for i, (k, v) in enumerate(info): T(cv, k, 60 + i * 370, 1470, 15, P['light'], 'SpaceGrotesk-W700', 'la', .2); T(cv, v, 60 + i * 370, 1496, 26, '#ffffff', 'Anton-Regular' if v.isascii() else 'BlackHanSans-Regular', 'la', .03)
    grain(cv, 14); save(cv, name)


# ---------- T27 인물 앞 거대 글자 ----------
def t27(name, tag, seed, words, font, side, names, foot, rect=(.12, .03, .76, .97), P=None):
    cv = np.zeros((H, W, 3), np.float32) + hexc(P['bg'])
    g = np.zeros((H, W), np.float32); cv2.circle(g, (900, 300), 600, 1, -1); paint(cv, cv2.GaussianBlur(g, (0, 0), 250) * .6, P['glow'])
    img = cover(photo(tag, seed), 1000, 1300, .5, .2); pm = subject(img, rect); du = duotone(img, P['dark'], P['light'], contrast=1.4)
    for i, w in enumerate(words):
        m = tm(w, font, (30, 60 + i * 520, 1140, 500), 1.25); paint(cv, m, P['text'])
    place(cv, du, 140, 280, pm)
    m = tm(words[-1], font, (30, 60 + (len(words) - 1) * 520, 1140, 500), 1.25); paint(cv, m * 0, P['text'])
    bld = duotone(cover(photo('p-building', 1), W, 330, .5, .5), P['dark'], P['light'], contrast=1.3); place(cv, bld, 0, H - 330)
    x, y, w_, h_ = side; T(cv, P['side'], x, 1222, 30, P['text'], 'ArchivoBlack-Regular', 'la', .05)
    for i, n in enumerate(names): T(cv, n, 60, 1330 + i * 62 - 50, 58, '#ffffff', 'Anton-Regular' if n.isascii() else 'BlackHanSans-Regular', 'la', .02)
    T(cv, foot, W - 50, H - 30, 16, '#ffffff', 'SpaceGrotesk-W700', 'rd', .2)
    grain(cv, 18); save(cv, name)


# ---------- T28 팝아트 ----------
def t28(name, tag, seed, title, font, sticker, foot, P):
    cv = np.zeros((H, W, 3), np.float32); place(cv, cover(photo(tag, seed), W, H, .5, .35), 0, 0)
    m = text_mask(title[0], font, (40, 50, 1120, 200), 4.0, .25, 4); m2 = text_mask(title[1], font, (60, 250, 1080, 200), 4.0, .25, 4)
    for mm in (m, m2):
        o = outline(mm, 12); sh = cv2.warpAffine(o, np.float32([[1, 0, 14], [0, 1, 14]]), (W, H)); paint(cv, sh, P['shadow']); paint(cv, o, '#111111'); paint(cv, mm, P['face'])
    paint(cv, halftone(0, 1380, W, H, 14, 2) * 1, P['dot'])
    b = poly([(760, 1440), (1180, 1410), (1170, 1540), (770, 1560)]); paint(cv, outline(b, 5), '#111111'); paint(cv, b, P['face'])
    T(cv, sticker, 970, 1490, 34, '#111111', 'ArchivoBlack-Regular' if sticker.isascii() else 'BlackHanSans-Regular', 'mm', .03)
    T(cv, foot, 40, H - 30, 18, '#111111', 'SpaceGrotesk-W700' if foot.isascii() else 'IBMPlexSansKR-Bold', 'ld', .1)
    save(cv, name)


# ---------- T29 흑백 사진 + 형광 거대 글자 + 찢은 띠 ----------
def t29(name, tag, seed, top, bottom, font, strip_tags, label, foot, P):
    cv = np.zeros((H, W, 3), np.float32) + hexc('#111111'); place(cv, bw(cover(photo(tag, seed), W, H, .5, .25), 1.4), 0, 0)
    g = np.zeros((H, W), np.float32); g[:] = np.linspace(.0, .5, H)[:, None]; paint(cv, g, '#000000')
    m = tm(top, font, (-20, 10, W + 40, 340), 3.0); paint(cv, m, P['neon'])
    y0 = 980; tr = torn_rect(-20, y0, W + 20, y0 + 300, 7, 10); shadow(cv, tr, (0, 10), 8, .6); paint(cv, tr, '#e9e6df')
    for i, (tg, sd) in enumerate(strip_tags):
        im = bw(cover(photo(tg, sd), 360, 250, .5, .3), 1.5); place(cv, im, 30 + i * 385, y0 + 25)
    T(cv, label, W - 40, y0 - 18, 20, '#ffffff', 'SpaceGrotesk-W700', 'rd', .2)
    m = tm(bottom, font, (-20, 1290, W + 40, 300), 3.0); paint(cv, m, P['neon'])
    T(cv, foot, 40, H - 24, 18, '#ffffff', 'SpaceGrotesk-W700', 'ld', .2)
    grain(cv, 22); save(cv, name)


# ---------- T30 계단 위 글자 ----------
def t30(name, head, sub, words, button, foot, P):
    cv = np.zeros((H, W, 3), np.float32); place(cv, cover(photo('p-stairs', P.get('seed', 1)), W, H, .5, .5), 0, 0)
    g = np.zeros((H, W), np.float32); g[:420] = np.linspace(.75, 0, 420)[:, None]; paint(cv, g, P['wash'])
    m = tm(head, P['hfont'], (90, 60, 1020, 200), 3.0); paint(cv, m, P['ink']); T(cv, sub, 600, 300, 34, P['ink'], P['hfont'], 'mm', .1)
    y = 470; n = len(words)
    for i, (w, f) in enumerate(words):  # 아래로 갈수록 크게(계단 원근)
        s = .55 + .45 * i / (n - 1); hh = int(56 + 62 * s); ww = int(420 + 520 * s)
        m = tm(w, f, (600 - ww // 2, y, ww, hh), 3.0); paint(cv, outline(m, 2), '#2a1c08'); shadow(cv, m, (0, 6), 5, .55, '#2a1c08'); grad_fill(cv, m, '#e8c46a', '#6b4512', *bbox(m)[1::2])
        y += hh + 22
    b = rrect(140, 1450, 1060, 1530, 4); paint(cv, b, '#2a241c'); T(cv, button, 600, 1490, 28, '#f3e7cf', 'Marcellus-Regular' if button.isascii() else 'GowunBatang-Bold', 'mm', .15)
    T(cv, foot, 600, 1570, 16, '#2a241c', 'IBMPlexSansKR-SemiBold', 'mm', .05)
    save(cv, name)


# ---------- T31 금빛 글래머 ----------
GOLD = ('#fff3c8', '#c99a3e', '#6b4a14')
def gold(cv, m):
    x0, y0, x1, y1 = bbox(m); yy = np.arange(H, dtype=np.float32)[:, None]; t = np.clip((yy - y0) / max(1, y1 - y0), 0, 1)
    band = np.abs(np.sin(t * math.pi * 2.2)); col = hexc(GOLD[2]) * (1 - band[..., None]) + hexc(GOLD[0]) * band[..., None]
    col = col * .7 + hexc(GOLD[1]) * .3; col = np.broadcast_to(col, (H, W, 3))
    shadow(cv, m, (0, 8), 6, .7, '#000000'); cv[:] = cv * (1 - m[..., None]) + col * m[..., None]
def t31(name, top, title, script, sfont, button, foot, P):
    cv = np.zeros((H, W, 3), np.float32); place(cv, cover(photo('p-discoball', P.get('seed', 1)), W, H, .5, .45), 0, 0)
    g = np.zeros((H, W), np.float32); g[:] = np.clip(np.abs(np.linspace(-1, 1, H)) * .9, 0, .8)[:, None]; paint(cv, g, '#0b0805')
    gold(cv, tm(top[0], P['tfont'], (120, 50, 960, 120), 3.0)); T(cv, top[1], 600, 210, 32, '#f3e2b5', 'Montserrat-W600' if top[1].isascii() else 'GothicA1-Bold', 'mm', .25)
    m = tm(title, P['tfont'], (60, 820, 1080, 230), 3.0); glow_m = cv2.GaussianBlur(m, (0, 0), 20); paint(cv, glow_m * .6, '#ffcf7a'); gold(cv, m)
    m = tm(script, sfont, (300, 1030, 600, 190), 3.0, -4); paint(cv, cv2.GaussianBlur(m, (0, 0), 8) * .8, '#ffe7b0'); paint(cv, m, '#fff7e2')
    b = rrect(330, 1400, 870, 1480, 40); gold(cv, b); T(cv, button, 600, 1440, 30, '#2a1a06', 'Montserrat-W800' if button.isascii() else 'GothicA1-Black', 'mm', .1)
    T(cv, foot, 600, 1530, 16, '#e8d6ad', 'IBMPlexSansKR-Medium', 'mm', .1)
    for x, y, r in [(180, 760, 16), (1040, 700, 20), (980, 1200, 12)]: sparkle(cv, x, y, r, '#fff1c8')
    save(cv, name)


# ---------- T32 크롬 에디토리얼 ----------
def t32(name, lines, corner, P):
    cv = np.zeros((H, W, 3), np.float32); place(cv, cover(photo('r-chrome', P.get('seed', 1)), W, H, .5, .5), 0, 0)
    for (txt, f, x, y, h, a) in lines:
        m = tm(txt, f, (40, y, W - 80, h), 3.0)
        x0, _, x1, _ = bbox(m); m = cv2.warpAffine(m, np.float32([[1, 0, x - x0], [0, 1, 0]]), (W, H)) if a == 'l' else cv2.warpAffine(m, np.float32([[1, 0, W - 40 - x1], [0, 1, 0]]), (W, H))
        paint(cv, m, P['ink'] if 'Script' not in f and 'Vibes' not in f else P['acc'])
    for (txt, x, y, an) in corner: T(cv, txt, x, y, 14, P['ink'], 'SpaceGrotesk-W700' if txt.isascii() else 'IBMPlexSansKR-Bold', an, .2)
    save(cv, name)


# ---------- T33 미래 글꼴 사진 띠 ----------
def t33(name, bands, title, tfont, sub, labels, P):
    cv = np.zeros((H, W, 3), np.float32) + hexc('#07080c'); hs = [560, 540, 500]; y = 0
    for i, ((tg, sd, fy), (big, small_)) in enumerate(zip(bands, title)):
        im = cover(photo(tg, sd), W, hs[i], .5, fy); im = im * .78; place(cv, im, 0, y)
        m = tm(big, tfont, (60, y + 60, 1080, hs[i] - 200), 2.6); shadow(cv, m, (0, 6), 8, .6); paint(cv, m, '#f4f6fa')
        T(cv, small_[0], 60, y + hs[i] - 70, 22, '#f4f6fa', 'Michroma-Regular', 'la', .1); T(cv, small_[1], W - 60, y + hs[i] - 70, 22, '#f4f6fa', 'Michroma-Regular', 'ra', .1)
        y += hs[i]
        if i < 2: cv[y - 4:y + 4] = hexc(P['acc'])
    save(cv, name)


# ---------- T34 웨딩 모노그램 ----------
def t34(name, title, sub, script, mono, button, foot, P):
    cv = np.zeros((H, W, 3), np.float32) + hexc(P['bg'])
    T(cv, title, 600, 110, fit(title, 'PlayfairDisplay-W700', 1000, 62), P['ink'], 'PlayfairDisplay-W700', 'mm'); T(cv, sub, 600, 185, 30, P['ink'], 'Lora-W400', 'mm')
    ph = cover(photo('p-wedding', P.get('seed', 1)), 1040, 1000, .5, .5); mm = rrect(80, 270, 1120, 1270, 26)[270:1270, 80:1120]; place(cv, ph, 80, 270, mm)
    w = np.zeros((H, W), np.float32); cv2.ellipse(w, (600, 760), (480, 260), 0, 0, 360, 1, -1); paint(cv, cv2.GaussianBlur(w, (0, 0), 90) * .55, '#fff8f4')
    m = tm(script, 'GreatVibes-Regular', (150, 600, 900, 260), 3.0); shadow(cv, m, (0, 4), 4, .25); paint(cv, m, P['ink'])
    T(cv, mono, 600, 890, 30, P['ink'], 'Marcellus-Regular', 'mm', .6)
    b = rrect(330, 1340, 870, 1420, 40); paint(cv, b, P['btn']); T(cv, button, 600, 1380, 30, '#ffffff', 'Lora-W700', 'mm')
    T(cv, foot, 600, 1470, 18, P['ink'], 'IBMPlexSansKR-Medium', 'mm', .05)
    save(cv, name)


# ---------- T35 구겨진 종이 + 좁고 긴 글자 ----------
def t35(name, words, font, info, foot, P):
    cv = np.zeros((H, W, 3), np.float32); place(cv, cover(photo('p-paper', P.get('seed', 1)), W, H), 0, 0)
    c = np.zeros((H, W), np.float32); cv2.circle(c, (1000, 980), 260, 1, -1, cv2.LINE_AA); paint(cv, c * .92, P['red'])
    paint(cv, poly([(1000, 980), (1260, 980), (1260, 720)]) * .95, P['yellow'])
    m_all = np.zeros((H, W), np.float32); y = 120
    for txt, h in words:
        m = tm(txt, font, (60, y, 1080, h), 0.9 * 6); m_all = np.maximum(m_all, m); y += h + 20
    m_all = distress(m_all, 5, holes=.01, streaks=.05, scratches=4); shadow(cv, m_all, (6, 8), 3, .4); paint(cv, m_all, P['ink'])
    for i, l in enumerate(info): T(cv, l, W - 60, 1340 + i * 34, 24, '#1a1a1a', 'PlayfairDisplay-W700' if l.isascii() else 'NanumMyeongjo-ExtraBold', 'ra')
    T(cv, foot, 60, H - 40, 18, '#1a1a1a', 'PlayfairDisplay-W700' if foot.isascii() else 'NanumMyeongjo-ExtraBold', 'ld', .05)
    save(cv, name)


JOBS = {
 't9': lambda: t9('t9-made2007', [('MADE IN', 'Anton-Regular'), ('2007', 'Anton-Regular')], ['GENERATION 07 · PHOTO ZINE', 'VOL.01 · SUMMER ISSUE'], 'BORN SUNNY', dict(paper='#efe9dc', ink='#1b1b1b', acc='#ff4d2e')),
 't10': lambda: t10('t10-fullcourt', 'm-hoops', 1, 'FULL COURT', 'NIGHT LEAGUE', [('SEASON', '2027 SPRING'), ('COURT', 'BANPO B1'), ('TIP-OFF', 'FRI 9PM')], dict(bg='#0a0f14', dark='#061a1c', light='#3fe0d0', acc='#ff5a1f')),
 't27': lambda: t27('t27-afterhours', 'p-portrait-street', 1, ['LATE', 'NIGHT'], 'Anton-Regular', (60, 1260, 0, 0), ['MIRA', 'JUNO', 'KAIS'], 'AFTER HOURS / 02 · CLUB B1', rect=(.2, .03, .6, .97), P=dict(bg='#0a1a3a', glow='#2a6bff', dark='#071233', light='#b9ff3a', text='#b9ff3a', side='LIVE SETS')),
 't28': lambda: t28('t28-loudvoice', 'i-popart', 1, ['LOUD', 'VOICES'], 'Anton-Regular', 'OPEN MIC!', 'COMIC NIGHT · VOL.03', dict(face='#ffe600', shadow='#e8232a', dot='#111111')),
 't29': lambda: t29('t29-onair', 'p-headphones-bw', 1, 'ON AIR', 'TONIGHT', 'Anton-Regular', [('p-headphones-bw', 2), ('p-portrait-bw2', 1), ('p-portrait-bw2', 2)], 'LATE RADIO SESSIONS', 'FM 89.1 · MIDNIGHT', dict(neon='#c8ff1a')),
 't30': lambda: t30('t30-hotelfonts', '고급 호텔 글꼴', '계단을 오르듯 고르는 8가지', [('Maison', 'CinzelDecorative-Bold'), ('Grace', 'PinyonScript-Regular'), ('ÉLAN', 'Marcellus-Regular'), ('Velvet', 'PlayfairDisplay-W700'),
                     ('STUDIO', 'Italiana-Regular'), ('Amore', 'GreatVibes-Regular'), ('Serenity', 'CormorantGaramond-W700'), ('Atelier', 'DMSerifDisplay-Italic')], '무료 고급 글꼴 모음 받기', 'Google Fonts · SIL 오픈 폰트 라이선스 1.1',
                     dict(hfont='NotoSerifKR-W900', ink='#3a2c1a', wash='#f6efe3')),
 't31': lambda: t31('t31-newyearparty', ('NEW YEAR', 'COUNTDOWN PARTY · 2027'), 'MIDNIGHT', 'shine on', 'GreatVibes-Regular', 'GET YOUR TICKET', '12.31 · 10PM–2AM · 청담 루프탑', dict(tfont='PlayfairDisplay-W900')),
 't32': lambda: t32('t32-ribbon', [('BEND THE', 'Montserrat-W800', 60, 90, 150, 'l'), ('light', 'GreatVibes-Regular', 0, 250, 170, 'r'), ('AROUND YOU', 'Montserrat-W800', 60, 1150, 150, 'l'), ('softly', 'GreatVibes-Regular', 0, 1310, 170, 'r')],
                     [('SILVER LINE · CERAMIC & METAL', 40, 30, 'la'), ('EXHIBITION 2027', 1160, 30, 'ra'), ('FORM / LIGHT / SPACE', 40, 1570, 'ld'), ('NO. 09', 1160, 1570, 'rd')], dict(ink='#f2f5fa', acc='#cfe0ff')),
 't33': lambda: t33('t33-fastlane', [('p-moto', 1, .5), ('p-rocket', 1, .4), ('m-runner', 1, .5)], [('FAST', ('Modern', 'Display')), ('LANE', ('Ligatures', 'Alternates')), ('2027', ('Speed', 'Series'))], 'Orbitron-W900', '', [], dict(acc='#ff2d55')),
 't34': lambda: t34('t34-wedding', 'Wedding Invitation', 'Two Names, One Story', 'Hana & Jun', 'H  ·  J', 'RSVP', '2027. 05. 22 SAT 12:00 · 서울 한옥 정원', dict(bg='#f6e9e6', ink='#5a3b35', btn='#b5655a')),
 't35': lambda: t35('t35-tidy', [('THE', 160), ('TIDY', 340), ('CHAOS', 420)], 'BebasNeue-Regular', ['DESIGN / OBJECTS / SOUND', 'FRIDAY 18:00—22:00', '03.12.27'], 'AN EXHIBITION AFTER DARK →', dict(ink='#f4efe4', red='#e2382b', yellow='#ffcc1a')),
 't20p': lambda: (F17.t20('t20-sundaybake-photo', ['SUNDAY', 'BAKE'], 'RammettoOne-Regular', 'ABCDEFG\nHIJKLMN\nOPQRSTU\nVWXYZ\n0123456789&', 'croissant', 'FRESH EVERY MORNING', ['Butter', 'Butter', 'Butter', 'Bread'], '&',
                     ['SMALL BATCH BAKERY', 'SUNDAY BAKE CO.', 'EST. 2027', 'OPEN 8AM', 'SUNDAYS ONLY', 'A ROUND DISPLAY SPECIMEN', 'NO.02', 'BUTTER BREAD', 'SUNDAY BAKE CO.'], F17.P20EN,
                     photos={k: glob.glob(os.path.join(GEN, f'{t}_*.png'))[0] for k, t in [('A', 'p-bakery-s1'), ('C', 'p-croissant-s1'), ('D', 'p-croissant-s2'), ('E', 'p-bakery-s2')]}),
                     F17.t20('t20-jelly-photo', ['말랑', '젤리샵'], 'BagelFatOne-Regular', '가나다라마\n바사아자차\n카타파하\n0123456789', '곰젤리', '하루 한 봉지 말랑하게', ['포도젤리', '포도젤리', '포도젤리', '복숭아젤리'], '말',
                     ['MALLANG JELLY', '말랑 젤리샵', 'SINCE 2027', '매일 11시', '연남동', '둥근 글꼴 견본', 'NO.03', '오늘의 맛', 'MALLANG'], F17.P20KO,
                     photos={k: glob.glob(os.path.join(GEN, f'{t}_*.png'))[0] for k, t in [('A', 'p-jelly-s1'), ('C', 'p-jelly-s2'), ('D', 'p-jelly-s1'), ('E', 'p-jelly-s2')]})),
}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
