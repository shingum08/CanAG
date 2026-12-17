"""12/17 오후 핀 20장(2차) 중 GPU 없이 되는 8가지(T115~T122). 입체 4가지 + 도형 4가지, 한·영.
 T115 꼬인 띠 글자     T116 글자 벽 터널     T117 반짝이는 검은 액체 흘림   T118 최면 소용돌이
 T119 옵아트 동심원 + 카드 무늬     T120 4분원 격자     T121 화살 반복     T122 별 폭발 도형
python3 scripts/lettering/b115.py [t115en t115ko ...]"""
from kit import *
from fonts17b import glow
from b112 import extrude

def band_img(text, font, h, color=255):
    f = ImageFont.truetype(ff(font), int(h * .82)); w = int(f.getlength(text)) + 40
    im = Image.new('L', (w, h), 0); ImageDraw.Draw(im).text((20, h // 2), text, font=f, fill=color, anchor='lm'); return np.asarray(im).astype(np.float32) / 255

# ---------- T115 꼬인 띠 ----------
def twist_band(cv, text, font, path, h, turns, ink, back, seed=0):
    """글자 띠를 path(t→x,y)를 따라 놓고 turns만큼 비틀어 앞·뒷면이 번갈아 보이게."""
    b = band_img(text, font, h); L = b.shape[1]; n = 260
    P = [path(t) for t in np.linspace(0, 1, n + 1)]
    for i in range(n):
        t = i / n; th = 2 * math.pi * turns * t + seed; c = math.cos(th)
        u0, u1 = int(L * t), int(L * (i + 1) / n) + 2; sl = b[:, u0:u1]
        if sl.shape[1] < 2: continue
        if c < 0: sl = sl[::-1]
        sh = max(2, int(h * abs(c))); piece = cv2.resize(sl, (sl.shape[1], sh))
        (x0, y0), (x1, y1) = P[i], P[i + 1]; ang = math.atan2(y1 - y0, x1 - x0); seg = math.hypot(x1 - x0, y1 - y0)
        piece = cv2.resize(piece, (max(2, int(seg + 2)), sh))
        bg = np.ones_like(piece)
        M = cv2.getRotationMatrix2D((0, sh / 2), -math.degrees(ang), 1); M[0, 2] += x0; M[1, 2] += y0 - sh / 2
        pm = cv2.warpAffine(piece, M, (W, H)); bm = cv2.warpAffine(bg, M, (W, H))
        shade = .55 + .45 * abs(c)
        paint(cv, bm, back if c >= 0 else '#cfcbc2'); paint(cv, pm * shade, ink)
        e = np.zeros((H, W), np.float32); ep = np.zeros_like(piece); ep[:3] = 1; ep[-3:] = 1; paint(cv, cv2.warpAffine(ep, M, (W, H)), ink)

def t115(lang):
    cv = canvas('#ecebe6'); ink = '#111111'
    word = ('night market ' * 3) if lang == 'en' else ('야시장 열려요 ' * 3)
    font = 'Archivo_wdth_wght_' if False else ('Anton-Regular' if lang == 'en' else 'BlackHanSans-Regular')
    paint(cv, rect(0, 0, W, H), '#ecebe6')
    twist_band(cv, word, font, lambda t: (-120 + 1440 * t, 1250 - 900 * t + 80 * math.sin(t * 5)), 330, 1.0, ink, '#ffffff', .3)
    twist_band(cv, word, font, lambda t: (-120 + 1440 * t, 420 + 700 * t + 60 * math.sin(t * 4 + 1)), 260, 1.0, ink, '#ffffff', 2.0)
    big = ('18:00—24:00', 'FRI—SUN') if lang == 'en' else ('저녁 6시—자정', '금·토·일')
    T(cv, big[0], 40, 40, 110, ink, 'Anton-Regular' if lang == 'en' else 'BlackHanSans-Regular', 'la'); T(cv, big[1], 1160, 1560, 110, ink, 'Anton-Regular' if lang == 'en' else 'BlackHanSans-Regular', 'rs')
    T(cv, 'riverside lot · food · records · lamps' if lang == 'en' else '강변 주차장 · 먹거리 · 음반 · 등불', 1160, 60, 22, ink, 'Montserrat-W600' if lang == 'en' else 'GothicA1-Bold', 'ra')
    grain(cv, 8); save(cv, f't115-twist-{lang}')

# ---------- T116 글자 벽 터널 ----------
def arc_word(text, font, cx, cy, r_in, r_out, a0, a1, flip=False):
    b = band_img(text, font, 400); h, w = b.shape
    ys, xs = np.nonzero(b > .3); b = b[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; h, w = b.shape
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); r = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2); ph = np.arctan2(yy - cy, xx - cx)
    u = (ph - a0) / (a1 - a0) * w; v = (r_out - r) / (r_out - r_in) * h
    if flip: v = (r - r_in) / (r_out - r_in) * h; u = (a1 - ph) / (a1 - a0) * w
    m = cv2.remap(b, u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR, borderValue=0)
    ok = (u >= 0) & (u < w) & (v >= 0) & (v < h); return m * ok

def t116(lang):
    cv = canvas('#0b0a09'); cx, cy = 600, 860
    words = ('HUMAN', 'AFTER', 'ALL') if lang == 'en' else ('사람', '다운', '곳')
    font = 'Anton-Regular' if lang == 'en' else 'BlackHanSans-Regular'
    m = arc_word(words[0], font, cx, cy, 400, 640, -math.pi * .97, -math.pi * .03)
    m = np.maximum(m, arc_word(words[1], font, cx, cy, 210, 380, -math.pi * .92, -math.pi * .08))
    m = np.maximum(m, arc_word(words[2], font, cx, cy, 220, 560, math.pi * .15, math.pi * .85, True))
    extrude(cv, m, cx, cy, 110, '#d9cdb6', '#0b0a09', .93, 0)
    yy = np.linspace(0, 1, H, dtype=np.float32)[:, None]; face = (.72 + .28 * np.cos((yy - .4) * 3)) * np.ones((1, W), np.float32)
    a = m[..., None]; cv[:] = cv * (1 - a) + (hexc('#e9dfca') * face[..., None]) * a
    paint(cv, disc(cx, cy, 60) * .5, '#5a5040'); paint(cv, rect(cx - 5, cy - 20, cx + 5, cy + 10), '#111111'); paint(cv, disc(cx, cy - 28, 6), '#111111'); paint(cv, rect(cx + 18, cy - 5, cx + 32, cy + 10), '#2f6bff')
    T(cv, 'ROOM FOR IMPERFECTION' if lang == 'en' else '서툴러도 괜찮은 자리', 600, 1520, 28, '#e9dfca', 'Montserrat-W800' if lang == 'en' else 'GothicA1-Black', 'mm', .12)
    T(cv, 'A TALK ON CRAFT · NOV 3' if lang == 'en' else '손으로 만드는 사람들의 이야기 · 11월 3일', 600, 1565, 18, '#a99f8c', 'Montserrat-W600' if lang == 'en' else 'GothicA1-Bold', 'mm')
    grain(cv, 10); save(cv, f't116-wall-tunnel-{lang}')

# ---------- T117 반짝이는 검은 액체 ----------
def gloss(cv, m, base, rim, hl='#ffffff', seed=0):
    b = (m > .5).astype(np.uint8); d = cv2.distanceTransform(b, cv2.DIST_L2, 5)
    h = np.sqrt(np.clip(d / 60, 0, 1)); h = cv2.GaussianBlur(h, (0, 0), 4)
    gx = cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=5); gy = cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=5); n = np.sqrt(gx * gx + gy * gy) + 1e-6
    paint(cv, m, base)
    lit = (-(gx * .5 + gy * .85) / n); spec = np.clip((lit - .6) * 4, 0, 1) * np.clip((h - .25) * 3, 0, 1) * np.clip((.85 - h) * 4, 0, 1) * b
    paint(cv, cv2.GaussianBlur(spec, (0, 0), 2) * .85, hl)
    rl = np.clip(((gx * .8 + gy * .3) / n - .4) * 2, 0, 1) * np.clip(1 - h * 1.6, 0, 1) * b; paint(cv, cv2.GaussianBlur(rl, (0, 0), 1.5) * .9, rim)

def t117(lang):
    cv = canvas('#e8e2d6'); ink = '#0b0b0c'
    title = ('SLOW', 'MELT') if lang == 'en' else ('녹아', '내려')
    font = 'Anton-Regular' if lang == 'en' else 'BlackHanSans-Regular'
    m = np.maximum(tm(title[0], font, (40, 50, 760, 330), 2.2), tm(title[1], font, (40, 400, 560, 330), 2.2))
    flow = np.zeros((H, W), np.float32); r = np.random.default_rng(3)
    pts = [(420 + 40 * math.sin(t * 5) + 600 * t ** 1.5, 640 + 940 * t) for t in np.linspace(0, 1, 80)]
    for i, (x, y) in enumerate(pts): cv2.circle(flow, (int(x), int(y)), int(70 + 160 * (i / 80) ** .7 + 8 * math.sin(i * .2)), 1, -1, cv2.LINE_AA)
    for x0 in (120, 260, 560, 700):
        L = r.uniform(120, 420); cv2.line(flow, (x0, 700), (x0, int(700 + L)), 1, 26, cv2.LINE_AA); cv2.circle(flow, (x0, int(700 + L)), 22, 1, -1, cv2.LINE_AA)
    for _ in range(5): cv2.circle(flow, (int(r.uniform(150, 1100)), int(r.uniform(1150, 1500))), int(r.uniform(10, 30)), 1, -1, cv2.LINE_AA)
    flow = cv2.GaussianBlur(flow, (0, 0), 14); flow = np.clip((flow - .45) * 6, 0, 1) * (np.arange(H)[:, None] > 600)
    whole = np.maximum(m, flow)
    shadow = cv2.GaussianBlur(cv2.warpAffine(whole, np.float32([[1, 0, 10], [0, 1, 14]]), (W, H)), (0, 0), 12); paint(cv, shadow * .25, '#000000')
    gloss(cv, whole, ink, '#ff3b2f')
    hl = np.zeros((H, W), np.float32)
    for i in range(1, len(pts)):
        w_ = 70 + 160 * (i / 80) ** .7; (x0, y0), (x1, y1) = pts[i - 1], pts[i]
        cv2.line(hl, (int(x0 - w_ * .45), int(y0)), (int(x1 - w_ * .45), int(y1)), 1, 9, cv2.LINE_AA)
    paint(cv, cv2.GaussianBlur(hl, (0, 0), 4) * flow * .75, '#ffffff')
    rim = np.clip(flow - cv2.warpAffine(flow, np.float32([[1, 0, -10], [0, 1, -4]]), (W, H)), 0, 1); paint(cv, cv2.GaussianBlur(rim, (0, 0), 2) * .9, '#ff3b2f')
    face = np.zeros((H, W), np.float32); cv2.circle(face, (110, 1460), 70, 1, 6, cv2.LINE_AA)
    for dx in (-25, 25): cv2.line(face, (110 + dx - 12, 1435), (110 + dx + 12, 1459), 1, 6); cv2.line(face, (110 + dx + 12, 1435), (110 + dx - 12, 1459), 1, 6)
    cv2.ellipse(face, (110, 1490), (28, 12), 0, 200, 340, 1, 6); paint(cv, face, ink)
    T(cv, 'let it go · group therapy for perfectionists' if lang == 'en' else '완벽주의자를 위한 내려놓기 모임', 1160, 1560, 22, ink, 'Montserrat-W600' if lang == 'en' else 'GothicA1-Bold', 'rs')
    grain(cv, 9); save(cv, f't117-liquid-{lang}')

# ---------- T118 최면 소용돌이 ----------
def swirl(m, cx, cy, strength, radius):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); dx, dy = xx - cx, yy - cy; r = np.sqrt(dx * dx + dy * dy) + 1e-3
    a = strength * np.exp(-r / radius); c, s_ = np.cos(a), np.sin(a)
    return cv2.remap(m, cx + dx * c - dy * s_, cy + dx * s_ + dy * c, cv2.INTER_LINEAR)

def t118(lang):
    if lang == 'en': bg, c1, c2, acc, cx, cy = '#efe6d6', '#121212', '#efe6d6', '#d3281e', 700, 1150
    else: bg, c1, c2, acc, cx, cy = '#d9e6c4', '#1f5a2c', '#d9e6c4', '#1f5a2c', 600, 1000
    cv = canvas(bg); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); r = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) + 1; ph = np.arctan2(yy - cy, xx - cx)
    k = 12 if lang == 'en' else 16; s = np.sin(k * ph + 9 * np.log(r)); band = cv2.GaussianBlur((s > 0).astype(np.float32), (0, 0), .8)
    fade = np.clip((r - 30) / 60, 0, 1) * np.clip((1700 - r) / 400, 0, 1)
    paint(cv, band * fade, c1)
    if lang == 'en':
        red = ((np.sin(k * ph + 9 * np.log(r) + 1.3) > .92) & (ph > -.2) & (ph < 2.2)).astype(np.float32); paint(cv, cv2.GaussianBlur(red, (0, 0), 1) * fade, acc)
        t1 = swirl(tm('THINK', 'Anton-Regular', (200, 150, 860, 280), 2.4), cx, cy, .8, 700); t2 = swirl(tm('AGAIN', 'Anton-Regular', (200, 450, 940, 280), 2.4), cx, cy, .8, 700)
        both = np.maximum(t1, t2); paint(cv, cv2.dilate(both, np.ones((31, 31), np.uint8)), bg); paint(cv, t1, c1); paint(cv, t2, acc)
        T(cv, 'STILL.', 60, 60, 30, c1, 'Montserrat-W900', 'la'); paint(cv, rect(150, 72, 190, 80), acc)
        paint(cv, rect(0, 1525, W, H), bg); T(cv, 'A LECTURE SERIES ON CHANGING YOUR MIND', 60, 1560, 22, c1, 'Montserrat-W800', 'la')
    else:
        tt = [('밖으로', 80, 250), ('나가자', 560, 1200)]
        for t_, x_, y, w_ in [('밖으로', 380, 250, 780), ('나가자', 40, 1100, 820)]:
            m = swirl(tm(t_, 'BlackHanSans-Regular', (x_, y, w_, 300), 2.6), cx, cy, 1.45, 750); paint(cv, cv2.dilate(m, np.ones((25, 25), np.uint8)), bg); paint(cv, m, c1)
        paint(cv, disc(cx, cy, 150), bg); paint(cv, ring(0, cx, cy, 150, 8), c1)
        T(cv, '전파 없는 주말', cx, cy - 20, 38, c1, 'BlackHanSans-Regular', 'mm'); T(cv, '캠핑 · 라디오 · 별', cx, cy + 30, 24, c1, 'GothicA1-Bold', 'mm')
    grain(cv, 9); save(cv, f't118-spiral-{lang}')

# ---------- T119 옵아트 동심원 + 카드 ----------
def t119(lang):
    G = '#1d5a3a' if lang == 'en' else '#9b1d2a'; cv = canvas('#f1ece0')
    for (cx, cy, rr) in [(0, 1600, 900), (1200, 700, 700), (300, 700, 380)]:
        for k in range(1, 30, 2): paint(cv, ring(0, cx, cy, rr * k / 30, rr / 30 * .9), G)
    paint(cv, rect(0, 0, W, 120), '#f1ece0')
    big = ('ACE', 'HIGH') if lang == 'en' else ('에이스', '카드')
    for i, w in enumerate(big):
        m = tm(w, 'PlayfairDisplay-W900' if lang == 'en' else 'NotoSerifKR-W900', (560, 170 + i * 330, 540, 290), 2.0)
        paint(cv, cv2.dilate(m, np.ones((41, 41), np.uint8)), '#f1ece0'); paint(cv, m, G)
    suit = '♠' if lang == 'en' else '♥'
    T(cv, 'A', 60, 40, 80, G, 'PlayfairDisplay-W900', 'la'); T(cv, suit, 70, 150, 60, G, 'NotoSansKR-W900', 'la')
    T(cv, 'PLAY YOUR\nBEST HAND' if lang == 'en' else '가장 좋은\n패를 내요', 200, 50, 26, G, 'Montserrat-W900' if lang == 'en' else 'GothicA1-Black', 'la')
    T(cv, 'BOARD GAME NIGHT · EVERY THURSDAY' if lang == 'en' else '보드게임의 밤 · 매주 목요일', 600, 1560, 22, G, 'Montserrat-W800' if lang == 'en' else 'GothicA1-Bold', 'mm')
    grain(cv, 8); save(cv, f't119-opart-card-{lang}')

# ---------- T120 4분원 격자 ----------
def t120(lang):
    K, C, L = '#111111', '#efe8d8', '#c6f432'; cv = canvas(C); cs = 300; r = np.random.default_rng(4 if lang == 'en' else 8)
    for gy in range(6):
        for gx in range(4):
            x0, y0 = gx * cs, gy * cs - 100; col_bg, col_fg = r.choice([(K, C), (C, K), (L, K), (K, L), (C, L)])
            paint(cv, rect(x0, max(0, y0), x0 + cs, y0 + cs), col_bg); kind = r.integers(0, 4); m = np.zeros((H, W), np.float32)
            corner = [(x0, y0), (x0 + cs, y0), (x0, y0 + cs), (x0 + cs, y0 + cs)][r.integers(0, 4)]
            if kind < 3: cv2.circle(m, corner, cs, 1, -1, cv2.LINE_AA)
            else: cv2.circle(m, (x0 + cs // 2, y0 + cs), cs // 2, 1, -1, cv2.LINE_AA)
            m[:, :x0] = 0; m[:, x0 + cs:] = 0; m[:max(0, y0)] = 0; m[y0 + cs:] = 0; paint(cv, m, col_fg)
    for x in range(0, W, cs): cv[:, x:x + 2] = hexc('#555555')
    paint(cv, rect(0, 300, W, 960), K)
    words = ('TYPE', 'FAIR') if lang == 'en' else ('디자인', '장터')
    for i, w in enumerate(words):
        m = tm(w, 'Anton-Regular' if lang == 'en' else 'BlackHanSans-Regular', (60, 330 + i * 320, 1080, 290), 2.6)
        left = m.copy(); left[:, 600:] = 0; right = m - left
        paint(cv, cv2.dilate(m, np.ones((9, 9), np.uint8)) * 0, K); paint(cv, left, C if i == 0 else L); paint(cv, right, L if i == 0 else C)
    T(cv, 'MAY 20—24 · HALL 2' if lang == 'en' else '5월 20~24일 · 2관', 60, 1500, 40, K, 'Anton-Regular' if lang == 'en' else 'BlackHanSans-Regular', 'la')
    save(cv, f't120-quarter-grid-{lang}')

# ---------- T121 화살 반복 ----------
def t121(lang):
    cv = canvas('#0a0a0a'); G, B = '#3dff8a', '#1fb5c9'
    for x in range(0, W, 60): cv[:, x:x + 1] = hexc('#1d3a2a')
    for y in range(0, H, 60): cv[y:y + 1] = hexc('#1d3a2a')
    m = tm('WINTER' if lang == 'en' else '겨울', 'Anton-Regular' if lang == 'en' else 'BlackHanSans-Regular', (30, 30, 1140, 260), 2.6); paint(cv, m, G)
    for y in range(40, 290, 22): cv[y:y + 6] = cv[y:y + 6] * (1 - m[y:y + 6, :, None] * .7)
    m2 = tm('TOUR 2027' if lang == 'en' else '투어 2027', 'Anton-Regular' if lang == 'en' else 'BlackHanSans-Regular', (30, 310, 1140, 200), 3.0); paint(cv, m2, B)
    for row in range(2):
        for i in range(5):
            x = 70 + i * 212; y = 600 + row * 260; t = i / 4
            col = (hexc(G) * (1 - t) + hexc(B) * t); w_, cyy = 210, y + 110
            top = [(x + u * w_, cyy - 110 * (1 - u) ** 2.2) for u in np.linspace(0, 1, 40)]; bot = [(x + u * w_, cyy + 110 * (1 - u) ** 2.2) for u in np.linspace(1, 0, 40)]
            tri = poly(top + bot); cv[:] = cv * (1 - tri[..., None]) + col * tri[..., None]
    T(cv, 'NORTHLIGHTS' if lang == 'en' else '북쪽빛 밴드', 60, 1180, 70, G, 'Anton-Regular' if lang == 'en' else 'BlackHanSans-Regular', 'la')
    T(cv, 'LIVE IN CONCERT · JAN — FEB' if lang == 'en' else '단독 공연 · 1월 — 2월', 60, 1260, 40, G, 'Anton-Regular' if lang == 'en' else 'BlackHanSans-Regular', 'la')
    for i, c in enumerate(['SEOUL', 'BUSAN', 'DAEGU'] if lang == 'en' else ['서울', '부산', '대구']):
        x0 = 40 + i * 380; paint(cv, rect(x0, 1400, x0 + 360, 1540), G); T(cv, c, x0 + 180, 1470, 64, '#0a0a0a', 'Anton-Regular' if lang == 'en' else 'BlackHanSans-Regular', 'mm')
    save(cv, f't121-arrows-{lang}')

# ---------- T122 별 폭발 도형 ----------
def burst(cx, cy, r0, r1, n, seed):
    rr = np.random.default_rng(seed); pts = []
    for i in range(n * 2):
        a = i / (n * 2) * 2 * math.pi; r = (r1 * rr.uniform(.85, 1.1)) if i % 2 == 0 else (r0 * rr.uniform(.8, 1.1)); pts.append((cx + r * math.cos(a), cy + r * math.sin(a) * 1.25))
    return poly(pts)

def t122(lang):
    cv = canvas('#0c0c0e'); P = '#6b5cff'
    b = burst(600, 760, 330, 640, 7, 3 if lang == 'en' else 6)
    paint(cv, cv2.warpAffine(b, np.float32([[1, 0, -24], [0, 1, 20]]), (W, H)), P); paint(cv, b, '#f2f2f2')
    t1, t2 = ('NIGHT', 'SHIFT') if lang == 'en' else ('심야', '상영')
    for i, t_ in enumerate((t1, t2)): paint(cv, tm(t_, 'Michroma-Regular' if lang == 'en' else 'Gugi-Regular', (330, 520 + i * 150, 540, 120), 2.2), '#111111')
    T(cv, 'INDEPENDENT FILM WEEK' if lang == 'en' else '독립 영화 주간', 600, 860, 28, '#111111', 'SpaceGrotesk-W700' if lang == 'en' else 'GothicA1-Bold', 'mm')
    T(cv, '11 — 15 NOVEMBER' if lang == 'en' else '11월 11일 — 15일', 600, 930, 52, '#111111', 'SpaceGrotesk-W700' if lang == 'en' else 'GothicA1-Black', 'mm')
    for x, y in [(430, 330), (770, 330)]:
        m = np.zeros((H, W), np.float32)
        for a in range(4): cv2.ellipse(m, (x, y), (26, 8), a * 45, 0, 360, 1, -1, cv2.LINE_AA)
        paint(cv, m, '#111111')
    for i, s in enumerate(['SHORT FILMS', 'MIDNIGHT TALKS', 'REWATCH CLUB'] if lang == 'en' else ['단편 영화', '자정 대화', '다시 보기']):
        T(cv, s, [60, 600, 1140][i], 1540, 22, '#f2f2f2', 'SpaceGrotesk-W700' if lang == 'en' else 'GothicA1-Bold', ['la', 'ma', 'ra'][i])
    save(cv, f't122-burst-{lang}')

JOBS = {f'{k}{l}': (lambda k=k, l=l: globals()[k](l)) for k in ['t115', 't116', 't117', 't118', 't119', 't120', 't121', 't122'] for l in ['en', 'ko']}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
