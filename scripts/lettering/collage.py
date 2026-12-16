"""T6 거친 인쇄 콜라주 타이포 (12/16 밤, 운영자 참고 시안 '10 GRAPHIC DESIGN TRENDS'의 구성 원리만).
 - 아주 좁고 굵은 글자를 줄마다 꽉 맞춰 쌓는다(T5와 같은 줄 맞추기, 장식 대신 크기 대비).
 - 맨 위 거대 숫자, 가운데 한 낱말만 기울인 이탤릭 + 그 뒤를 비스듬한 형광 띠가 가로지름.
 - 배경은 도형 콜라주: 검정·형광 사각형, 사분원·반원, 망점, 모눈, 가로줄 묶음, 네 갈래 별, 형광 낙서.
 - 거친 인쇄: 검정 면에 긁힘·얼룩 구멍, 글자 가장자리 거칠게(잡음으로 깎기), 종이 결.
python3 scripts/lettering/collage.py [en|ko]  → workspace/lettering/t6-<이름>.png
"""
import os, sys, math
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
from vessel import hexc, FD, OUT

W, H = 1200, 1600
RISE = 2.5  # 줄마다 왼쪽→오른쪽으로 살짝 올라감(도)
DARK = '#1d2600'
rng = np.random.default_rng(11)


def text_mask(text, font, box, stretch=4.0, skew=0.0, rot=0.0, brush=None, sel=None):
    """글자 잉크를 box(x,y,w,h)에 꽉 맞춘 마스크(0~1).
    skew>0 오른쪽으로 기울임(이탤릭), rot>0 줄 전체가 왼쪽에서 오른쪽으로 올라감(도),
    brush=(글자 번호, 붓 글꼴): 그 한 글자만 붓으로 갈겨쓴 글자로 바꿈(운영자 12/16: 단단한 글꼴 속 S 하나만 낙서)."""
    x, y, w, h = box
    f = ImageFont.truetype(os.path.join(FD, font), 400)
    tmp = Image.new('L', (420 * (len(text) + 2), 700), 0); d = ImageDraw.Draw(tmp); d.text((20, 40), text, font=f, fill=255)
    tmp2 = None
    if brush is not None or sel:  # 한 글자씩 잉크 상자로 놓는다(글자 하나만 다른 글꼴 / 고른 글자만 따로 마스크)
        i, bf, thick = (brush if len(brush) == 3 else (*brush, 0.0)) if brush else (-1, font, 0.0)
        gl = []
        for j, ch in enumerate(text):
            if ch == ' ': gl.append(None); continue
            ff = ImageFont.truetype(os.path.join(FD, bf), 520) if j == i else f
            g = Image.new('L', (900, 900), 0); ImageDraw.Draw(g).text((60, 60), ch, font=ff, fill=255); g = g.crop(g.getbbox()); gl.append(g)
        capH = max(g.size[1] for j, g in enumerate(gl) if g is not None and j != i)
        parts = []
        for j, g in enumerate(gl):
            if g is None: parts.append(None); continue
            hh = int(capH * (1.12 if j == i else 1.0)); ww = int(g.size[0] * hh / g.size[1] * (0.85 if j == i else 1.0))
            g = g.resize((max(1, ww), hh), Image.LANCZOS)
            if j == i and thick: k = max(3, int(ww * thick)); g = Image.fromarray(cv2.dilate(np.asarray(g), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))))
            parts.append(g)
        gap = int(capH * 0.05); totw = sum((p.size[0] if p else capH // 3) for p in parts) + gap * (len(parts) - 1)
        tmp = Image.new('L', (totw + 40, int(capH * 1.4) + 40), 0); tmp2 = Image.new('L', tmp.size, 0); xx = 20
        for j, g in enumerate(parts):
            if g is None: xx += capH // 3 + gap; continue
            yy = 20 + int(capH * 0.2) + (capH - g.size[1]) // 2; tmp.paste(255, (xx, yy), g)
            if sel and j in sel: tmp2.paste(255, (xx, yy), g)
            xx += g.size[0] + gap
    bb = tmp.getbbox()
    def place(im):
        t = im.crop(bb); tw, th = t.size
        sx, sy = w / tw, h / th
        if sx / sy > stretch: sx = sy * stretch
        if sy / sx > stretch: sy = sx * stretch
        t = np.asarray(t.resize((max(1, int(tw * sx)), max(1, int(th * sy))), Image.LANCZOS)).astype(np.float32) / 255
        if skew:
            hh, ww = t.shape; M = np.float32([[1, -skew, skew * hh], [0, 1, 0]]); t = cv2.warpAffine(t, M, (int(ww + skew * hh), hh))
        m = np.zeros((H, W), np.float32); hh, ww = t.shape
        ox, oy = int(x + (w - ww) / 2), int(y + (h - hh) / 2)
        x0, y0 = max(0, ox), max(0, oy); x1, y1 = min(W, ox + ww), min(H, oy + hh)
        m[y0:y1, x0:x1] = t[y0 - oy:y1 - oy, x0 - ox:x1 - ox]
        if rot:
            M = cv2.getRotationMatrix2D((x + w / 2, y + h / 2), rot, 1.0); m = cv2.warpAffine(m, M, (W, H))
        return m
    m = place(tmp)
    if sel: return m, place(tmp2)
    return m


def noise(scale, octaves=3, seed=0):
    r = np.random.default_rng(seed); out = np.zeros((H, W), np.float32); amp = 1
    for o in range(octaves):
        s = max(2, int(scale / 2 ** o)); n = r.random((H // s + 2, W // s + 2)).astype(np.float32)
        out += cv2.resize(n, (W + 2 * s, H + 2 * s), interpolation=cv2.INTER_CUBIC)[:H, :W] * amp; amp *= 0.5
    return (out - out.min()) / (out.max() - out.min() + 1e-6)


def distress(m, seed, holes=0.06, edge=0.35, scratches=40, streaks=0.5):
    """거친 인쇄: 가장자리를 잡음으로 흔들기 + 마른 붓 결(가로로 긴 얼룩) + 점 구멍 + 긁힘. 큰 얼룩 지도로 거친 곳과 덜 거친 곳을 나눈다."""
    r = np.random.default_rng(seed)
    dx = (noise(10, 2, seed) - 0.5) * 7; dy = (noise(10, 2, seed + 9) - 0.5) * 7
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    m = cv2.remap(m, xs + dx, ys + dy, cv2.INTER_LINEAR)
    big = noise(90, 3, seed + 1)                     # 거친 곳 지도
    fine = noise(3, 2, seed + 3)
    streak = cv2.blur(r.random((H, W)).astype(np.float32), (35, 3)); streak = (streak - streak.min()) / (streak.max() - streak.min())
    blob = noise(14, 2, seed + 5)
    rough = np.clip((big - 0.35) * 2.2, 0, 1)
    sp = np.maximum((fine > 1 - holes * (0.3 + 1.7 * rough)), (blob > 0.9 - 0.08 * rough) * (fine > 0.45)).astype(np.float32)
    st = (streak > 0.74 - 0.06 * rough).astype(np.float32) * (rough > 0.55) * streaks
    sc = np.zeros((H, W), np.float32)
    for _ in range(scratches):
        x, y = r.uniform(0, W), r.uniform(0, H); a = r.uniform(-0.6, 0.6) + (0 if r.random() < 0.7 else math.pi / 2); L = r.uniform(30, 220)
        cv2.line(sc, (int(x), int(y)), (int(x + L * math.cos(a)), int(y + L * math.sin(a))), 1, 1, cv2.LINE_AA)
    return np.clip(m * (1 - sp) * (1 - st * 0.95) * (1 - sc * 0.9), 0, 1)


def paint(cv, m, color):
    cv[:] = cv * (1 - m[..., None]) + hexc(color) * m[..., None]


def poly(pts):
    m = np.zeros((H, W), np.float32); cv2.fillPoly(m, [np.array(pts, np.int32)], 1, cv2.LINE_AA); return m


def ellipse_part(cx, cy, r, a0, a1):
    m = np.zeros((H, W), np.float32); cv2.ellipse(m, (cx, cy), (r, r), 0, a0, a1, 1, -1, cv2.LINE_AA); return m


def star4(cx, cy, r):
    pts = []
    for k in range(64):
        t = k / 64 * 2 * math.pi; rr = r * (abs(math.cos(t)) ** 8 + abs(math.sin(t)) ** 8) ** 0.5  # 오목한 네 갈래
        pts.append((cx + rr * math.cos(t) ** 3 * 1.0, cy + rr * math.sin(t) ** 3 * 1.0))
    return poly(pts)


def halftone(x0, y0, x1, y1, step=12, seed=0):
    m = np.zeros((H, W), np.float32); g = noise(120, 2, seed)
    for y in range(y0, y1, step):
        for x in range(x0, x1, step):
            r = (0.15 + 0.85 * g[min(y, H - 1), min(x, W - 1)]) * step * 0.55; cv2.circle(m, (x, y), max(1, int(r)), 1, -1, cv2.LINE_AA)
    return m


def grid(x0, y0, x1, y1, step=22):
    m = np.zeros((H, W), np.float32)
    for x in range(x0, x1, step): cv2.line(m, (x, y0), (x, y1), 1, 1)
    for y in range(y0, y1, step): cv2.line(m, (x0, y), (x1, y), 1, 1)
    return m * 0.55


def lines(x0, y0, x1, y1, step=14):
    m = np.zeros((H, W), np.float32)
    for y in range(y0, y1, step): cv2.line(m, (x0, y), (x1, y), 1, 3)
    return m


def scribble(x0, y0, x1, y1, seed, n=7):
    m = np.zeros((H, W), np.float32); r = np.random.default_rng(seed)
    for _ in range(n):
        pts = []; t0 = r.uniform(0, 6)
        for t in np.linspace(0, 1, 80):
            pts.append((x0 + (x1 - x0) * t + 30 * math.sin(t * 9 + t0), y0 + (y1 - y0) * t + 40 * math.sin(t * 5 + t0 * 2)))
        cv2.polylines(m, [np.array(pts, np.int32)], False, 1, 3, cv2.LINE_AA)
    return m


def poster(name, ink, accent, paper, lines_spec, foot=None, numfont='Anton-Regular.ttf', dark='#1d2600'):
    global DARK; DARK = dark
    cv = np.zeros((H, W, 3), np.float32) + hexc(paper)
    # 1) 도형 콜라주(뒤)
    shapes = [
        (poly([(0, 380), (300, 380), (300, 700), (0, 700)]), ink, True),
        (poly([(760, 0), (1200, 0), (1200, 260), (760, 260)]), accent, False),
        (ellipse_part(0, 900, 230, -90, 90), accent, False),
        (poly([(0, 560), (180, 760), (0, 960)]), ink, True),
        (ellipse_part(1200, 1330, 300, 90, 270), accent, False),
        (poly([(1000, 1450), (1200, 1450), (1200, 1600), (1000, 1600)]), ink, True),
        (poly([(980, 330), (1200, 330), (1200, 600), (980, 600)]), ink, True),
    ]
    for k, (m, c, rough) in enumerate(shapes):
        paint(cv, distress(m, 100 + k, holes=0.05, edge=0.25, scratches=60) if rough else m, c)
    paint(cv, halftone(0, 980, 260, 1250, 13, 5), ink)
    paint(cv, grid(40, 1220, 300, 1480), ink); paint(cv, grid(820, 640, 1180, 900), ink)
    paint(cv, lines(1060, 980, 1200, 1300), ink)
    # 2) 글자 줄(앞): 줄마다 꽉 맞춤, 기울인 낱말 뒤에 비스듬한 형광 띠
    for i, L in enumerate(lines_spec):
        x, y, w, h = L['box']
        if L.get('band') and not L.get('accentword'):
            bx0, by0, bx1, by1 = x - 120, y + h * 0.02, W + 20, y + h * 1.0; sk = 95
            rise = (bx1 - bx0) * math.tan(math.radians(RISE + 3))  # 띠는 글자 줄보다 조금 더 기울게
            paint(cv, distress(poly([(bx0 + sk, by0), (bx1, by0 - rise), (bx1, by1 - rise), (bx0, by1)]), 300 + i, holes=0.03, edge=0.2, scratches=30), accent)
        r_ = text_mask(L['text'], L.get('font', 'Anton-Regular.ttf'), L['box'], L.get('stretch', 4.0), L.get('skew', 0), L.get('rot', RISE), L.get('brush'), L.get('sel'))
        m, selm = r_ if isinstance(r_, tuple) else (r_, None)
        ko = cv2.dilate((m > 0.4).astype(np.float32), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17)))
        paint(cv, cv2.GaussianBlur(ko, (3, 3), 0), paper if (not L.get('band') or L.get('accentword')) else accent)
        mm = m if L.get('clean') else distress(m, 200 + i, holes=L.get('holes', 0.035), edge=0.3, scratches=L.get('scr', 12), streaks=L.get('streaks', 0.25))
        if L.get('band'):  # 운영자 12/16: 고른 글자(E·S·N처럼)만 옆면이 보이게 = '명암이 생길 만큼 두꺼운 입체 글자'
            sm = selm
            smb = (sm > 0.5).astype(np.float32); ext = np.zeros((H, W), np.float32); shade = np.zeros((H, W), np.float32)
            for k in range(24, 0, -1):  # 옆면: 단단한 회색 면(뒤로 갈수록 조금 밝게)
                off = cv2.warpAffine(smb, np.float32([[1, 0, -0.55 * k], [0, 1, 0.75 * k]]), (W, H), flags=cv2.INTER_NEAREST)
                new_ = off * (1 - ext); shade += new_ * (k / 24); ext = np.maximum(ext, off)
            if L.get('accentword'):  # 운영자 12/16: DESIGN은 형광 글씨 — 앞면은 강조색, 옆면·외곽선은 검정
                face = hexc('#000000')[None, None, :] * (1 - shade[..., None]) + hexc('#3a3a3a')[None, None, :] * shade[..., None]
            else:
                face = hexc('#4a4a4a')[None, None, :] * (1 - shade[..., None]) + hexc('#8c8c8c')[None, None, :] * shade[..., None]
            ext = cv2.GaussianBlur(ext, (3, 3), 0) * (1 - 0.6 * (noise(4, 1, 41) > 0.93))  # 옆면에도 살짝 거친 인쇄
            cv[:] = cv * (1 - ext[..., None]) + face * ext[..., None]
            edge = np.clip(cv2.dilate(ext, np.ones((3, 3), np.uint8)) - ext, 0, 1); paint(cv, edge, '#000000')
            yy = np.linspace(0, 1, H, dtype=np.float32)[:, None]; ys = np.nonzero(mm.max(1) > 0.3)[0]
            t = np.clip((yy - ys.min()) / max(1, ys.max() - ys.min()), 0, 1)
            if L.get('accentword'):
                ol = np.clip(cv2.dilate((mm > 0.4).astype(np.float32), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))) - (mm > 0.4), 0, 1)
                paint(cv, cv2.GaussianBlur(ol, (3, 3), 0), '#000000')
                a_ = hexc(accent); col = (np.minimum(a_ * 1.08 + 10, 255) * (1 - t[..., None]) + a_ * 0.82 * t[..., None])
            else:
                col = (hexc('#1c1c1c') * (1 - t[..., None]) + hexc('#000000') * t[..., None])
            cv[:] = cv * (1 - mm[..., None]) + col * mm[..., None]
        else:
            paint(cv, mm, L.get('color', ink))
    # 3) 별·낙서
    for (x, y, r) in [(940, 560, 90), (430, 1500, 50)]: paint(cv, star4(x, y, r), ink)
    paint(cv, scribble(-40, 1330, 300, 1150, 9), accent)
    # 4) 종이 결
    g = noise(3, 1, 77); cv += ((g - 0.5) * 22)[..., None]
    im = Image.fromarray(np.clip(cv, 0, 255).astype(np.uint8))
    if foot:
        d = ImageDraw.Draw(im); f = ImageFont.truetype(os.path.join(FD, 'IBMPlexSansKR-SemiBold.ttf'), 24)
        d.text((40, H - 40), foot, font=f, fill=tuple(int(c) for c in hexc(ink)))
    os.makedirs(OUT, exist_ok=True); im.save(os.path.join(OUT, f't6-{name}.png')); print('그림', name)


def en():
    poster('records', '#111111', '#c5ff1f', '#ece5d3', [
        dict(text='08', box=(170, 10, 620, 600), stretch=1.6, holes=0.06, scr=40, streaks=0.6),
        dict(text='RECORD', box=(130, 640, 960, 250)),
        dict(text='STORES', box=(110, 900, 1000, 240), skew=0.22, band=True, holes=0.015, streaks=0.1, brush=(5, 'PermanentMarker-Regular.ttf', 0.05), sel={1, 3, 4}, accentword=True),
        dict(text='TO DIG', box=(250, 1150, 700, 170)),
        dict(text='THROUGH THIS WINTER', box=(250, 1330, 700, 60), clean=True),
        dict(text='2027', box=(140, 1395, 860, 160), stretch=1.6),
    ], foot='VINYL WEEKEND · 망원 · 연남 · 합정')


def ko():
    poster('market', '#121212', '#ff5a1f', '#ede4d2', [
        dict(text='5', box=(330, 10, 420, 600), stretch=1.4, holes=0.06, scr=40, streaks=0.6),
        dict(text='서울', box=(150, 640, 900, 240), font='BlackHanSans-Regular.ttf'),
        dict(text='야시장', box=(110, 900, 1000, 240), font='BlackHanSans-Regular.ttf', skew=0.22, band=True, holes=0.015, streaks=0.1, brush=(1, 'NanumBrushScript-Regular.ttf', 0.13), sel={0, 2}, accentword=True),
        dict(text='산책 코스', box=(230, 1150, 760, 170), font='BlackHanSans-Regular.ttf'),
        dict(text='이번 주말엔 여기로 가요', box=(250, 1330, 700, 60), font='DoHyeon-Regular.ttf', clean=True),
        dict(text='2027', box=(140, 1395, 860, 160), stretch=1.6),
    ], dark='#3a1200', foot='NIGHT MARKET WALK · 광장 · 망원 · 여의도 · 청계 · 동대문')


if __name__ == '__main__':
    for w in (sys.argv[1:] or ['en', 'ko']): {'en': en, 'ko': ko}[w]()
