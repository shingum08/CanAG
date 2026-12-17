"""12/17 저녁 핀 9차 + 브랜드 핀을 가상 브랜드로(T175~T184), 한·영. 브랜드 이름은 모두 지어낸 것.
 T175 글꼴 소개 카드(아르데코 호텔: 야자수 노을 + 정보 카드)   T176 결산 카드(모서리 빛 물결)   T177 떠 있는 앱 화면 카드 + 큰 기울인 글자
 T178 소용돌이 색종이 + 굵은 숫자 + 띠 손글씨   T179 글자·아이콘 타일 격자   T180 형광 바탕 + 검은 모눈 카드 + 스티커
 T181 거대 빛 원 + 계단 + 작은 사람   T182 크롬 로고 + 궤도 고리 + 별빛   T183 선불카드 광고(흑백 덩어리 + 카드 + 특징 3개)
 T184 글꼴 앱 홍보(모눈 보라 + 형광 강조 상자 + 책상 소품)
python3 scripts/lettering/b175.py [t175en ...]"""
from kit import *
from b145 import TM, field, crisp, bezier, taper, YY, XX
from b137 import lit
from b157 import shear_m, dil
from fonts17b import glow, chrome_fill

KO = lambda lang, en, ko: en if lang == 'en' else ko
SANS = lambda lang, w='W800': KO(lang, f'Montserrat-{w}', 'GothicA1-Bold')

def palm(x, y, h, lean, seed):
    r = np.random.default_rng(seed); m = taper(bezier([(x, y), (x + lean * .3, y - h * .4), (x + lean * .8, y - h * .8), (x + lean, y - h)], 60), 26, 12)
    tx, ty = x + lean, y - h
    for k in range(9):
        a = -math.pi / 2 + (k - 4) * .42 + r.uniform(-.1, .1); L = r.uniform(170, 260)
        tip = (tx + L * math.cos(a) * 1.3, ty + L * .45); mid = (tx + L * .7 * math.cos(a), ty - L * .35)
        fr = bezier([(tx, ty), mid, mid, tip], 40); m = np.maximum(m, taper(fr, 16, 3))
        for q in range(6, 38, 3):
            px, py = fr[q]; dx_, dy_ = fr[q + 1] - fr[q - 1]; n_ = math.hypot(dx_, dy_) + 1e-6; ux, uy = dx_ / n_, dy_ / n_; Lf = 70 * (1 - q / 44) + 18
            for sd in (-1, 1):
                ex, ey = px + (ux * .5 - uy * sd) * Lf, py + (uy * .5 + ux * sd) * Lf + Lf * .5
                m = np.maximum(m, taper(np.array([[px, py], [(px + ex) / 2, (py + ey) / 2 - 4], [ex, ey]], np.float32), 9, 2))
    return m

def gradient(c0, c1, y0=0, y1=H):
    t = np.clip((YY - y0) / (y1 - y0), 0, 1)[..., None]; return hexc(c0) * (1 - t) + hexc(c1) * t

# ---------- T175 글꼴 소개 카드 ----------
def t175(lang):
    cv = canvas('#000000'); cv[:] = gradient('#3b2a6e', '#f08a5d', 0, 1250)
    paint(cv, disc(600, 760, 230) * .35, '#ffd6a0')
    for i, x in enumerate(range(60, 1200, 130)): h = 240 + (i * 97) % 260; paint(cv, rect(x, 1000 - h, x + 100, 1000) * .25, '#2a1d52')
    for (x, y, h, l, s) in [(130, 1250, 820, 80, 1), (1080, 1250, 900, -90, 2), (930, 1250, 600, 60, 3)]: paint(cv, palm(x, y, h, l, s), '#1c1238')
    paint(cv, rect(0, 1000, W, H), '#1c1238')
    T(cv, KO(lang, 'Coral Bay', '산호 해변'), 600, 520, 150, '#fff4e6', KO(lang, 'PoiretOne-Regular', 'GowunBatang-Regular'), 'mm')
    T(cv, KO(lang, 'ART DECO HOTEL', '아르데코 호텔'), 600, 640, 56, '#fff4e6', KO(lang, 'Italiana-Regular', 'GowunBatang-Regular'), 'mm', .08)
    card = rrect(120, 1040, 1080, 1360, 30); paint(cv, card * .55, '#2a1d52'); paint(cv, stroke(card, 3) * .6, '#fff4e6')
    paint(cv, rrect(470, 1010, 730, 1070, 30), '#e0503a'); T(cv, KO(lang, 'LUMEN DECO', '루멘 데코체'), 600, 1040, 26, '#fff4e6', SANS(lang, 'W900'), 'mm', .12)
    for x, (a, b) in zip((360, 840), KO(lang, [('BEST FOR', 'Hotel branding and\nluxury invites'), ('ERA & VIBE', 'Seaside deco\nbeachfront')], [('어울리는 곳', '호텔 브랜드와\n고급 초대장'), ('시대 · 분위기', '바닷가\n아르데코')])):
        T(cv, a, x, 1130, 22, '#f7c6a3', SANS(lang), 'mm', .15); paint(cv, TM(b, x, 1190, 32, SANS(lang, 'W600'), 'ma', lead=1.3), '#fff4e6')
    paint(cv, rrect(60, 60, 460, 120, 30) * .8, '#1c1238'); T(cv, KO(lang, 'Free for commercial use', '상업용 무료'), 260, 90, 24, '#fff4e6', SANS(lang, 'W600'), 'mm')
    T(cv, '06 / 08', 1140, 90, 26, '#fff4e6', 'Montserrat-W600', 'rm')
    paint(cv, disc(120, 1480, 40), '#f08a5d'); T(cv, '@type_by_mira', 180, 1465, 28, '#fff4e6', 'Montserrat-W800'); T(cv, KO(lang, 'fonts I keep using', '자주 쓰는 글꼴'), 180, 1500, 22, '#c9b8e8', SANS(lang, 'W600'))
    paint(cv, rrect(820, 1450, 1140, 1510, 30), '#fff4e6'); T(cv, KO(lang, 'Save for later', '나중에 보기'), 980, 1480, 26, '#1c1238', SANS(lang), 'mm')
    grain(cv, 6); save(cv, f't175-deco-card-{lang}')

# ---------- T176 결산 카드 ----------
def ribbons(cv, cy, amp, cols, flip=1, seed=0):
    for k, c in enumerate(cols):
        m = np.exp(-((YY - (cy + flip * (amp * np.sin(XX / 260 + k * .7 + seed) + k * 40))) / (18 + k * 8)) ** 2)
        glow(cv, m.astype(np.float32), c, 30, .6); paint(cv, np.clip(m * 1.2, 0, 1).astype(np.float32) * .9, c)

def t176(lang):
    cv = canvas('#050608'); dots = ((XX.astype(int) % 24 < 2) & (YY.astype(int) % 24 < 2)).astype(np.float32); paint(cv, dots * .25, '#2a2f3a')
    ribbons(cv, 120, 90, ['#3ff2a0', '#7a5cff', '#ff5cc8'], 1, 0); ribbons(cv, 1430, 90, ['#3ff2a0', '#7a5cff', '#2fd2ff'], -1, 2)
    f = KO(lang, 'Montserrat-W900', 'BlackHanSans-Regular')
    T(cv, KO(lang, 'Craftly', '손공방'), 600, 620, 150, '#f4f4f4', f, 'mm'); T(cv, KO(lang, 'Wrapped', '한 해 결산'), 600, 790, 150, '#f4f4f4', f, 'mm')
    T(cv, '2027', 600, 990, 200, '#3ff2a0', f, 'mm'); grain(cv, 5); save(cv, f't176-wrapped-ribbons-{lang}')

# ---------- T177 떠 있는 앱 화면 카드 ----------
def ui_card(cv, x, y, w, h, title, lang, alpha=.85):
    c = rrect(x, y, x + w, y + h, 18); paint(cv, cv2.GaussianBlur(c, (0, 0), 20) * .5, '#000000'); paint(cv, c * alpha, '#221640'); paint(cv, stroke(c, 2) * .6, '#7c5cff')
    T(cv, title, x + 24, y + 26, 24, '#f2ecff', KO(lang, 'Oswald-W700', 'GothicA1-Bold')); paint(cv, rrect(x + w - 70, y + 24, x + w - 24, y + 48, 12), '#7c5cff'); paint(cv, disc(x + w - 36, y + 36, 9), '#f2ecff')
    for k in range(2): paint(cv, rrect(x + 24, y + 70 + k * 26, x + 24 + w * (.6 - k * .2), y + 82 + k * 26, 6) * .5, '#8f7fc0')

def t177(lang):
    cv = canvas('#0d0820'); cv[:] = gradient('#1a0f3d', '#0d0820', 0, H)
    for x in range(100, 1200, 210): paint(cv, rect(x, 0, x + 70, H) * .12, '#7c5cff')
    for (x, y, w, h, t_) in [(70, 260, 360, 140, KO(lang, 'CONNECTION...', '연결 중...')), (760, 330, 360, 140, KO(lang, 'SERVERS', '서버')), (120, 1100, 380, 140, KO(lang, 'SERVERS', '서버')), (700, 1180, 420, 140, KO(lang, 'CONNECTION...', '연결 중...'))]: ui_card(cv, x, y, w, h, t_, lang)
    m = shear_m(tm(KO(lang, 'NOVA', '노바'), KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'), (220, 520, 760, 480), 2.5), .2, 760)
    paint(cv, cv2.GaussianBlur(m, (0, 0), 20) * .5, '#7c5cff'); grad_fill(cv, m, '#ffffff', '#cbbcff', 520, 1000)
    paint(cv, rrect(760, 930, 960, 1010, 40), '#7c5cff'); T(cv, 'VPN', 860, 970, 44, '#ffffff', 'Anton-Regular', 'mm')
    for (x, y, s) in [(160, 640, 30), (1060, 800, 24), (300, 980, 18), (1000, 560, 16)]: paint(cv, star4(x, y, s), '#c9b8ff')
    paint(cv, disc(430, 1490, 22), '#7c5cff'); T(cv, KO(lang, 'Studio Halden', '할덴 스튜디오'), 470, 1490, 26, '#f2ecff', SANS(lang), 'lm')
    paint(cv, rrect(700, 1468, 860, 1512, 22) * .4, '#7c5cff'); T(cv, KO(lang, 'App design', '앱 디자인'), 780, 1490, 20, '#f2ecff', SANS(lang, 'W600'), 'mm')
    grain(cv, 6); save(cv, f't177-ui-cards-{lang}')

# ---------- T178 소용돌이 색종이 ----------
def t178(lang):
    cv = canvas('#f2711c'); r = np.random.default_rng(78)
    for k in range(14):
        cx, cy = r.uniform(-100, 1300), r.uniform(-100, 1700); th = np.linspace(0, r.uniform(3, 6) * math.pi, 300); a0 = r.uniform(0, 7)
        rr = 20 + th * r.uniform(18, 30); pts = np.stack([cx + rr * np.cos(th + a0), cy + rr * np.sin(th + a0)], 1)
        paint(cv, taper(pts, r.uniform(30, 70), 6), ['#f7a1c4', '#7a2b8f', '#fbe3c4', '#e8478b'][k % 4])
    for _ in range(90):
        x, y = r.uniform(0, W), r.uniform(0, H); s = r.uniform(10, 26); a = r.uniform(0, math.pi)
        paint(cv, poly([(x + s * math.cos(a + q * math.pi / 2), y + s * .5 * math.sin(a + q * math.pi / 2)) for q in range(4)]), ['#fbe3c4', '#7a2b8f', '#f7a1c4'][int(r.integers(0, 3))])
    f = KO(lang, 'Shrikhand-Regular', 'BlackHanSans-Regular')
    n = tm('2027', f, (150, 260, 900, 380), 2.0); paint(cv, cv2.warpAffine(dil(n, 14), np.float32([[1, 0, 12], [0, 1, 14]]), (W, H)), '#5a1a6e'); paint(cv, dil(n, 10), '#7a2b8f'); paint(cv, n, '#fbe3c4')
    band = poly([(80, 760), (1120, 690), (1140, 960), (100, 1030)]); paint(cv, cv2.warpAffine(band, np.float32([[1, 0, 10], [0, 1, 12]]), (W, H)), '#5a1a6e'); paint(cv, band, '#f7a1c4')
    sc = TM(KO(lang, "Let's Celebrate!", '축하해요!'), 610, 860, KO(lang, 150, 200), KO(lang, 'Lobster-Regular', 'Jua-Regular'), 'mm', 4); paint(cv, dil(sc, 6), '#fbe3c4'); paint(cv, sc, '#7a2b8f')
    w2 = tm(KO(lang, 'NEW YEAR', '새해 첫날'), f, (180, 1080, 840, 260), 2.0); paint(cv, dil(w2, 10), '#7a2b8f'); paint(cv, w2, '#fbe3c4')
    grain(cv, 10); save(cv, f't178-confetti-swirl-{lang}')

# ---------- T179 글자·아이콘 타일 격자 ----------
def eye(cv, x0, y0, s, c, bg):
    cx, cy = x0 + s / 2, y0 + s / 2; m = np.zeros((H, W), np.float32); cv2.ellipse(m, (int(cx), int(cy)), (int(s * .42), int(s * .24)), 0, 0, 360, 1, -1, cv2.LINE_AA); paint(cv, m, c)
    paint(cv, disc(cx, cy, s * .17), bg); paint(cv, disc(cx, cy, s * .09), c)

def t179(lang):
    P, K, Cc = '#ff3d8b', '#141414', '#f3e9d8'; cv = canvas(Cc); f = KO(lang, 'Anton-Regular', 'BlackHanSans-Regular')
    ck = (((XX // 50) + (YY // 50)) % 2 == 0).astype(np.float32)
    def box(x0, y0, x1, y1, col): paint(cv, rect(x0, y0, x1, y1), col)
    def word(w, x0, y0, x1, y1, col): paint(cv, tm(w, f, (x0 + 20, y0 + 20, x1 - x0 - 40, y1 - y0 - 40), 3.0), col)
    W1, W2, W3, W4 = KO(lang, ('LOOK', 'AT', 'THIS', 'NOW'), ('여기', '좀', '봐요', '지금'))
    box(0, 100, 800, 400, P); word(W1, 0, 100, 800, 400, K)
    box(800, 100, 1200, 400, Cc); pts = [(1000 + (130 if k % 2 == 0 else 70) * math.cos(k / 24 * 2 * math.pi), 250 + (130 if k % 2 == 0 else 70) * math.sin(k / 24 * 2 * math.pi)) for k in range(24)]; paint(cv, poly(pts), P)
    box(0, 400, 400, 700, P); eye(cv, 50, 400, 300, K, P)
    box(400, 400, 800, 700, Cc); word(W2, 400, 400, 800, 700, K)
    box(800, 400, 1200, 700, Cc); paint(cv, ck * rect(800, 400, 1200, 700), K)
    box(0, 700, 800, 1000, K); word(W3, 0, 700, 800, 1000, Cc)
    box(800, 700, 1200, 1000, P); sg = np.zeros((H, W), np.float32); cv2.ellipse(sg, (920, 860), (75, 55), 0, 0, 180, 1, -1, cv2.LINE_AA); cv2.ellipse(sg, (1080, 860), (75, 55), 0, 0, 180, 1, -1, cv2.LINE_AA); paint(cv, sg + rect(845, 840, 1155, 862), K)
    box(0, 1000, 400, 1300, P); paint(cv, ck * rect(0, 1000, 400, 1300), K)
    box(400, 1000, 600, 1300, K); paint(cv, star4(500, 1150, 80), Cc)
    box(600, 1000, 1200, 1300, Cc); word(W4, 600, 1000, 1200, 1300, P)
    box(0, 1300, 1200, 1500, K); paint(cv, disc(1080, 1400, 70), P)
    T(cv, KO(lang, 'ALL EYES ON THE NEW SHOP · OPEN LATE', '새 가게 오픈 · 늦게까지 열어요'), 70, 1400, 34, Cc, KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'), 'lm')
    T(cv, KO(lang, 'Awesome Shop · open late', '멋진가게 · 늦게까지'), 600, 50, 26, K, SANS(lang), 'mm', .1)
    T(cv, KO(lang, 'Awesome Shop', '멋진가게'), 1180, 1570, 20, K, SANS(lang), 'rs')
    grain(cv, 5); save(cv, f't179-icon-tiles-{lang}')

# ---------- T180 형광 바탕 + 검은 모눈 카드 + 스티커 ----------
def t180(lang):
    L, K = '#c9f52b', '#111111'; cv = canvas(L)
    for i in range(14): T(cv, KO(lang, 'B2B content that sells · ', '팔리는 콘텐츠 · ') * 4, -40, i * 120, 40, '#b4dd22', SANS(lang, 'W600'))
    card = cv2.warpAffine(rrect(150, 330, 1060, 1220, 40), cv2.getRotationMatrix2D((600, 780), 4, 1), (W, H))
    paint(cv, cv2.GaussianBlur(cv2.warpAffine(card, np.float32([[1, 0, 16], [0, 1, 20]]), (W, H)), (0, 0), 16) * .5, '#000000'); paint(cv, card, K)
    g = (((XX.astype(int) % 80) < 2) | ((YY.astype(int) % 80) < 2)).astype(np.float32) * card; paint(cv, g * .5, '#555555')
    f = KO(lang, 'ArchivoBlack-Regular', 'BlackHanSans-Regular'); rot = cv2.getRotationMatrix2D((600, 780), 4, 1)
    tm_ = np.zeros((H, W), np.float32)
    for i, w in enumerate(KO(lang, ['DESIGN', 'HABITS'], ['디자인', '습관'])): tm_ = np.maximum(tm_, tm(w, f, (230, 470 + i * 200, 760, 180), 2.6))
    paint(cv, cv2.warpAffine(tm_, rot, (W, H)), L)
    s2 = np.zeros((H, W), np.float32)
    for i, w in enumerate(KO(lang, ['STILL WORKING', 'IN 2027'], ['2027년에도', '통하는 것'])): s2 = np.maximum(s2, TM(w, 240, 900 + i * 80, 70, f))
    paint(cv, cv2.warpAffine(s2, rot, (W, H)), L)
    paint(cv, disc(190, 330, 120), K); paint(cv, TM('9', 190, 330, 150, f, 'mm'), L)
    fuse = taper(bezier([(260, 230), (300, 150), (360, 140), (380, 90)], 30), 8, 4); paint(cv, fuse, K); paint(cv, star4(390, 80, 36), '#ff8a1f')
    hrt = np.zeros((H, W), np.float32); t = np.linspace(0, 2 * math.pi, 200); hx = 16 * np.sin(t) ** 3; hy = -(13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t))
    cv2.polylines(hrt, [np.int32(np.stack([980 + hx * 9, 1360 + hy * 9], 1))], True, 1, 9, cv2.LINE_AA); paint(cv, hrt, K)
    paint(cv, rrect(1050, 1500, 1150, 1570, 16), K); T(cv, 'P', 1100, 1535, 44, L, 'ArchivoBlack-Regular', 'mm')
    T(cv, KO(lang, 'by Postly', '포스틀리'), 1030, 1535, 24, K, SANS(lang), 'rm')
    grain(cv, 6); save(cv, f't180-sticker-card-{lang}')

# ---------- T181 거대 빛 원 + 계단 + 작은 사람 ----------
def person(x, y, h):
    m = disc(x, y - h * .9, h * .08)
    m = np.maximum(m, poly([(x - h * .13, y - h * .78), (x + h * .13, y - h * .78), (x + h * .11, y - h * .42), (x + h * .07, y), (x + h * .01, y), (x, y - h * .38), (x - h * .01, y), (x - h * .07, y), (x - h * .11, y - h * .42)]))
    return m

def t181(lang):
    cv = canvas('#0a0614'); cv[:] = gradient('#1e1038', '#0a0614', 0, H)
    rr = np.hypot(XX - 600, YY - 560); paint(cv, np.clip(np.exp(-((rr - 430) / 90) ** 2), 0, 1) * .8, '#8a5cff'); paint(cv, (rr < 430).astype(np.float32), '#e9dcff')
    paint(cv, np.clip(1 - rr / 430, 0, 1) ** .7 * (rr < 430), '#ffffff')
    for (pts, c) in [([(0, 1100), (460, 980), (460, 1600), (0, 1600)], '#24163f'), ([(740, 960), (1200, 1060), (1200, 1600), (740, 1600)], '#1a0f30'), ([(380, 1160), (820, 1160), (820, 1600), (380, 1600)], '#2e1d52')]: paint(cv, poly(pts), c)
    paint(cv, rect(380, 1160, 820, 1168), '#8a5cff'); paint(cv, person(600, 1162, 260), '#0a0614')
    ink = '#2a1850'; f = KO(lang, 'PlayfairDisplay-W700', 'NanumMyeongjo-ExtraBold')
    for i, l in enumerate(KO(lang, ['EVERY NIGHT', 'IS A NEW', 'CHAPTER'], ['모든 밤은', '새로운', '한 장'])): T(cv, l, 600, 470 + i * 90, 72, ink, f, 'mm')
    T(cv, KO(lang, 'Late reading club · Fridays', '늦은 독서 모임 · 금요일'), 600, 1480, 28, '#c9b8ff', SANS(lang, 'W600'), 'mm', .1)
    grain(cv, 7); save(cv, f't181-moon-figure-{lang}')

# ---------- T182 크롬 로고 + 궤도 고리 ----------
def t182(lang):
    cv = canvas('#07070c'); r = np.random.default_rng(82); paint(cv, cv2.GaussianBlur(noise(200, 3, 4), (0, 0), 20) * .25, '#5a5a80')
    st = np.zeros((H, W), np.float32)
    for _ in range(500): cv2.circle(st, (int(r.uniform(0, W)), int(r.uniform(0, H))), int(r.choice([0, 1, 1, 2])), float(r.uniform(.3, 1)), -1, cv2.LINE_AA)
    paint(cv, st, '#ffffff')
    m = tm(KO(lang, 'CLUB', '클럽'), KO(lang, 'Orbitron-W900', 'BlackHanSans-Regular'), (170, 620, 860, 260), 2.6)
    o = np.zeros((H, W), np.float32); cv2.ellipse(o, (600, 760), (520, 140), -12, 0, 360, 1, 16, cv2.LINE_AA)
    front = o * (YY > 760 - (XX - 600) * .21); back = o * (1 - (YY > 760 - (XX - 600) * .21))
    chrome_fill(cv, back, ['#2a2a35', '#e9ecf5', '#6c7088', '#ffffff', '#30323f'], 2)
    paint(cv, dil(m, 6), '#14151c'); grad_fill(cv, m, '#ffffff', '#7d8299', 620, 880); paint(cv, m * (np.abs(YY - 760) < 6), '#2a2c38'); paint(cv, stroke(m, 3) * .8, '#ffffff')
    chrome_fill(cv, front, ['#2a2a35', '#e9ecf5', '#6c7088', '#ffffff', '#30323f'], 4)
    flare = np.zeros((H, W), np.float32); cv2.line(flare, (600, 380), (600, 640), 1, 3, cv2.LINE_AA); cv2.line(flare, (470, 500), (730, 500), 1, 2, cv2.LINE_AA)
    glow(cv, flare, '#cfe0ff', 10, .7); paint(cv, star4(600, 500, 70), '#ffffff'); glow(cv, star4(600, 500, 40), '#ffffff', 30, .7)
    s = TM(KO(lang, "class of '27", '27학번'), 600, 960, 90, KO(lang, 'Audiowide-Regular', 'BlackHanSans-Regular'), 'mm'); grad_fill(cv, s, '#ffffff', '#9aa0b8', 910, 1010)
    T(cv, KO(lang, 'REUNION NIGHT · 2037', '10주년 모임 · 2037'), 600, 1300, 30, '#c9cee0', SANS(lang), 'mm', .2)
    save(cv, f't182-chrome-orbit-{lang}')

# ---------- T183 선불카드 광고(가상 브랜드 Payro) ----------
def blobs(cv, seed):
    r = np.random.default_rng(seed)
    for _ in range(9):
        x, y, rad = r.uniform(0, W), r.uniform(150, 1300), r.uniform(60, 220); d = disc(x, y, rad); hm = np.sqrt(np.clip(1 - ((XX - x) ** 2 + (YY - y) ** 2) / rad ** 2, 0, 1)) * 40
        L = lit(hm.astype(np.float32)); ht = ((np.sin(XX / 4) * np.sin(YY / 4) * .5 + .5) < L).astype(np.float32)
        a = d[..., None]; col = np.where(ht[..., None] > 0, hexc('#efe8da'), hexc('#1b1b1b')); cv[:] = cv * (1 - a) + col * a
def t183(lang):
    cv = canvas('#ebe3d3'); blobs(cv, 83)
    card = cv2.warpAffine(rrect(220, 250, 980, 700, 36), cv2.getRotationMatrix2D((600, 475), -8, 1), (W, H)); paint(cv, cv2.GaussianBlur(cv2.warpAffine(card, np.float32([[1, 0, 16], [0, 1, 22]]), (W, H)), (0, 0), 14) * .6, '#000000')
    paint(cv, card, '#d9d4cb'); paint(cv, stroke(card, 5), '#1b1b1b')
    tx = np.zeros((H, W), np.float32)
    tx = np.maximum(tx, TM('payro', 450, 380, 80, 'Nunito-W900', 'la')); tx = np.maximum(tx, TM('1234  5678  9012  3456', 290, 560, 46, 'SpaceMono-Bold', 'la'))
    lk = rrect(300, 380, 400, 470, 12) + ring(None, 350, 375, 34, 12) * (YY < 385); tx = np.maximum(tx, np.clip(lk, 0, 1))
    paint(cv, cv2.warpAffine(tx, cv2.getRotationMatrix2D((600, 475), -8, 1), (W, H)), '#1b1b1b')
    t1 = TM(KO(lang, 'Payro prepaid', '페이로 선불'), 600, 860, KO(lang, 120, 120), KO(lang, 'Lobster-Regular', 'BlackHanSans-Regular'), 'mm', 4)
    t2 = TM(KO(lang, 'shopping', '안전한 쇼핑'), 600, 1000, 120, KO(lang, 'Lobster-Regular', 'BlackHanSans-Regular'), 'mm', 4)
    t = np.maximum(t1, t2); paint(cv, dil(t, 14), '#ebe3d3'); paint(cv, cv2.warpAffine(t, np.float32([[1, 0, 6], [0, 1, 8]]), (W, H)), '#7a7a7a'); paint(cv, t, '#1b1b1b')
    feats = KO(lang, ['Safe top-ups', 'No bank details', 'Set a budget'], ['안전한 충전', '은행 정보 없이', '예산 정하기'])
    for i, ft in enumerate(feats):
        x = 240 + i * 360; y = 1190
        if i == 0: paint(cv, poly([(x - 40, y - 50), (x + 40, y - 50), (x + 40, y), (x, y + 40), (x - 40, y)]), '#1b1b1b')
        elif i == 1: e = np.zeros((H, W), np.float32); cv2.ellipse(e, (x, y), (50, 28), 0, 0, 360, 1, 7, cv2.LINE_AA); cv2.line(e, (x - 50, y + 34), (x + 50, y - 34), 1, 7, cv2.LINE_AA); paint(cv, e, '#1b1b1b')
        else:
            for k in range(3): paint(cv, rrect(x - 40, y + 20 - k * 22, x + 40, y + 36 - k * 22, 8), '#1b1b1b')
        T(cv, ft, x, y + 90, 30, '#1b1b1b', SANS(lang), 'mm')
    paint(cv, rrect(300, 1390, 900, 1500, 55), '#1b1b1b'); T(cv, KO(lang, 'Read the guide  →', '사용법 보기  →'), 600, 1445, 40, '#ebe3d3', SANS(lang), 'mm')
    T(cv, KO(lang, 'Payro', '페이로'), 70, 70, 40, '#1b1b1b', 'Nunito-W900' if lang == 'en' else 'BlackHanSans-Regular')
    grain(cv, 14); save(cv, f't183-prepaid-card-{lang}')

# ---------- T184 글꼴 앱 홍보(가상 브랜드 Typemint) ----------
def t184(lang):
    cv = canvas('#4b2bd6'); g = (((XX.astype(int) % 60) < 2) | ((YY.astype(int) % 60) < 2)).astype(np.float32); paint(cv, g * .35, '#7a5cff')
    C = '#3ff0e0'; f = KO(lang, 'ArchivoBlack-Regular', 'BlackHanSans-Regular')
    paint(cv, rect(130, 640, 1010, 880), C)
    T(cv, KO(lang, 'fun & playful', '재미있고 귀여운'), 170, 560, 64, '#ffffff', KO(lang, 'Lobster-Regular', 'Jua-Regular'))
    paint(cv, tm(KO(lang, 'Typemint', '타입민트'), f, (160, 660, 820, 200), 2.2), '#111111'); paint(cv, tm(KO(lang, 'Fonts', '글꼴'), f, (160, 900, 820, 220), 2.2), '#111111')
    T(cv, KO(lang, 'you need to try!', '꼭 써 보세요!'), 600, 1210, 64, '#ffffff', KO(lang, 'Lobster-Regular', 'Jua-Regular'), 'mm')
    paint(cv, disc(950, 540, 110), '#18c3d8'); T(cv, KO(lang, 'Typemint', '타입민트'), 950, 540, 40, '#ffffff', KO(lang, 'Lobster-Regular', 'Jua-Regular'), 'mm')
    cube = [(80, 80), (240, 40), (300, 180), (140, 230)]
    for i in range(3):
        for j in range(3):
            x, y = 70 + i * 60, 70 + j * 60; paint(cv, rrect(x, y, x + 54, y + 54, 8), ['#f2f2f2', '#2a2a2a', '#f2f2f2'][(i + j) % 3])
    paint(cv, cv2.warpAffine(rrect(860, 1370, 1150, 1470, 14), cv2.getRotationMatrix2D((1000, 1420), -20, 1), (W, H)), '#d8d2c4'); T(cv, '25', 1000, 1420, 44, '#4b2bd6', 'Montserrat-W900', 'mm')
    pen = cv2.warpAffine(poly([(80, 1420), (520, 1420), (560, 1440), (520, 1460), (80, 1460)]), cv2.getRotationMatrix2D((300, 1440), 25, 1), (W, H)); paint(cv, pen, '#f5c842')
    paint(cv, cv2.warpAffine(rrect(980, 60, 1140, 160, 12), cv2.getRotationMatrix2D((1060, 110), 15, 1), (W, H)), '#cfcfcf')
    T(cv, '1/9', 70, 1540, 24, '#ffffff', 'Montserrat-W800'); T(cv, KO(lang, 'Typemint Designs', '타입민트 디자인'), 600, 60, 22, '#d9d0ff', SANS(lang, 'W600'), 'mm')
    grain(cv, 6); save(cv, f't184-font-promo-{lang}')

JOBS = {f'{k}{l}': (lambda k=k, l=l: globals()[k](l)) for k in [f't{i}' for i in range(175, 185)] for l in ['en', 'ko']}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
