"""12/17 오후 핀 20장(4차) 중 GPU 없이 되는 8가지(T137~T144), 한·영.
 T137 천으로 감싼 글자   T138 크롬 가시 장식 + 그라데이션   T139 거대 글자 + 종이 쪽지   T140 정육면체 면 글자
 T141 여러 겹 윤곽선 글자   T142 점토로 빚은 글자   T143 잘라 어긋낸 글자 + 작은 반복 글자 바탕   T144 굵은 글자 위 손그림 선
python3 scripts/lettering/b137.py [t137en t137ko ...]"""
from kit import *
from fonts17b import glow, chrome_fill
from b123 import shear, wave

KO = lambda lang, en, ko: en if lang == 'en' else ko

def lit(hmap, lx=-.6, ly=-.8):
    gx = cv2.Sobel(hmap, cv2.CV_32F, 1, 0, ksize=5); gy = cv2.Sobel(hmap, cv2.CV_32F, 0, 1, ksize=5)
    nx, ny, nz = -gx, -gy, np.ones_like(gx) * .25; n = np.sqrt(nx * nx + ny * ny + nz * nz)
    return np.clip((nx * lx + ny * ly + nz * .6) / n, 0, 1)

# ---------- T137 천으로 감싼 글자 ----------
def t137(lang):
    cv = canvas('#e8431f'); g = noise(1.3, 1, 3); cv *= (.9 + .12 * g)[..., None]
    lines = KO(lang, [('FRESH', 330), ('STOCK', 330), ('LANDING NOW', 200)], [('새 시즌', 380), ('입고', 380), ('완료', 260)])
    font = KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'); y = 240; m = np.zeros((H, W), np.float32)
    for w, h in lines: wl = 1000 if len(w) > 1 else 420; m = np.maximum(m, tm(w, font, ((W - wl) // 2, y, wl, h), 2.4)); y += h + 10
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); amp = 1 if lang == 'en' else .5; m = cv2.remap(m, xx + 40 * amp * np.sin(yy / 160), yy + 18 * amp * np.sin(xx / 140), cv2.INTER_LINEAR)
    ks = 41 if lang == 'en' else 21; blob = cv2.GaussianBlur(cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (ks, ks))), (0, 0), 6 if lang == 'en' else 3); mask = np.clip((blob - .3) * 3, 0, 1)
    d = cv2.distanceTransform((mask > .5).astype(np.uint8), cv2.DIST_L2, 5); h = np.sqrt(np.clip(d / 40, 0, 1))
    folds = np.sin(yy / 22 + 3 * noise(160, 2, 5) * 6 + xx / 300) * .5 + .5; hm = cv2.GaussianBlur(h * 1.0 + m * .6 + folds * .25, (0, 0), 2)
    L = lit(hm * 60); col = hexc('#a8dcef') * (.35 + .85 * L[..., None]); col = col * (1 - (1 - m[..., None]) * .55)
    paint(cv, cv2.GaussianBlur(cv2.warpAffine(mask, np.float32([[1, 0, 0], [0, 1, 26]]), (W, H)), (0, 0), 18) * .55, '#3a0d05')
    a = mask[..., None]; cv[:] = cv * (1 - a) + np.clip(col, 0, 255) * a
    paint(cv, disc(880, 1180, 55), '#e8431f'); T(cv, KO(lang, 'SALE', '세일'), 880, 1180, 30, '#ffffff', KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'), 'mm')
    for i, s in enumerate(KO(lang, ['EST. 2019', 'DEPARTMENT\nSTORE', 'WORLDWIDE'], ['2019년부터', '동네 옷가게', '전국 배송'])): T(cv, s, [60, 600, 1140][i], 1540, 16, '#ffe8dc', KO(lang, 'SpaceMono-Bold', 'IBMPlexSansKR-Bold'), ['la', 'ma', 'ra'][i])
    save(cv, f't137-cloth-{lang}')

# ---------- T138 크롬 가시 ----------
def thorns(seed, cx, cy, n=14, length=420):
    r = np.random.default_rng(seed); m = np.zeros((H, W), np.float32)
    for _ in range(n):
        a = r.uniform(0, 2 * math.pi); L = r.uniform(.4, 1) * length; w = r.uniform(14, 34); bend = r.uniform(-.6, .6)
        pts_l, pts_r = [], []
        for t in np.linspace(0, 1, 30):
            ang = a + bend * t * t; x = cx + L * t * math.cos(ang); y = cy + L * t * math.sin(ang); ww = w * (1 - t) ** 1.3
            pts_l.append((x - ww * math.sin(ang), y + ww * math.cos(ang))); pts_r.append((x + ww * math.sin(ang), y - ww * math.cos(ang)))
        m = np.maximum(m, poly(pts_l + pts_r[::-1]))
    return m

def t138(lang):
    yy = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]
    cv = canvas('#000000'); cv[:] = hexc('#120310') * (1 - yy) + hexc('#ff3fa4') * np.clip(yy * 1.4 - .2, 0, 1) * (1 - yy) * 2 + hexc('#b8ffe9') * np.clip(yy - .8, 0, 1) * 5
    m = np.zeros((H, W), np.float32)
    for (x, y, sd) in [(130, 170, 1), (1070, 170, 2), (150, 1300, 3), (1050, 1300, 4)]: m = np.maximum(m, thorns(sd, x, y, 16, 460))
    m = np.maximum(m, m[:, ::-1]); glow(cv, m, '#ff5ab8', 24, .5)
    chrome_fill(cv, m, ['#3a0828', '#ffd3ec', '#c2187a', '#ffffff', '#5a0a3a'], 7)
    ink = '#ffffff'
    paint(cv, tm(KO(lang, 'LATE SET', '새벽 세트'), KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'), (310, 380, 580, 200), 2.6), ink)
    T(cv, KO(lang, 'LIVE DJ EXPERIENCE', '라이브 디제이 공연'), 600, 630, 28, ink, KO(lang, 'Montserrat-W800', 'GothicA1-Bold'), 'mm', .1)
    for i, s in enumerate(KO(lang, ['GLASS ATLAS', 'MIDNIGHT ORCHARD', 'DJ WREN'], ['유리 지도', '한밤 과수원', '디제이 굴뚝새'])): T(cv, s, 600, 720 + i * 66, 54, ink, KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'), 'mm')
    T(cv, KO(lang, '01.24.2027', '2027. 1. 24'), 600, 960, 50, ink, KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'), 'mm'); T(cv, KO(lang, '10PM ONWARDS', '밤 10시부터'), 600, 1020, 30, ink, KO(lang, 'Montserrat-W800', 'GothicA1-Bold'), 'mm')
    paint(cv, rrect(470, 1070, 730, 1130, 30, 3), ink); T(cv, KO(lang, '19+ TO ENTER', '19세 이상'), 600, 1100, 26, ink, KO(lang, 'Montserrat-W800', 'GothicA1-Bold'), 'mm')
    save(cv, f't138-chrome-thorns-{lang}')

# ---------- T139 거대 글자 + 종이 쪽지 ----------
def t139(lang):
    cv = canvas('#141012'); R = '#c81e2b'
    words = KO(lang, ['WINTER', 'CLEAR', 'ANCE'], ['연말', '대방', '출'])
    font = KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'); y = 40
    for w in words: paint(cv, tm(w, font, (30, y, 1140, 470), 3.2), R); y += 500
    paint(cv, rect(0, 520, W, 640), '#141012'); T(cv, KO(lang, 'Year-end favorites, all in one place', '한 해 동안 사랑받은 물건을 한 번에'), 600, 580, 44, '#f2f2f2', KO(lang, 'PlayfairDisplay-W700', 'NotoSerifKR-W900'), 'mm')
    slip = poly([(160, 900), (1080, 840), (1100, 1060), (180, 1120)]); paint(cv, cv2.GaussianBlur(cv2.warpAffine(slip, np.float32([[1, 0, 14], [0, 1, 18]]), (W, H)), (0, 0), 10) * .6, '#000000')
    paint(cv, slip, '#f4f1ea'); paint(cv, poly([(1060, 762), (1100, 980), (1080, 760)]), '#d8d3c8')
    im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im)
    d.text((230, 850), 'UP TO', font=ImageFont.truetype(ff('Anton-Regular'), 40), fill=255); d.text((330, 830), '40%', font=ImageFont.truetype(ff('Anton-Regular'), 150), fill=255)
    d.text((640, 900), KO(lang, 'OFF', '할인'), font=ImageFont.truetype(ff(KO(lang, 'Anton-Regular', 'BlackHanSans-Regular')), 80), fill=255)
    d.text((820, 870), KO(lang, '12.20 — 12.31', '12.20 — 12.31'), font=ImageFont.truetype(ff('Anton-Regular'), 44), fill=255)
    t_ = np.asarray(im.rotate(3.5, center=(620, 900)).transform((W, H), Image.AFFINE, (1, 0, 0, 0, 1, -80))).astype(np.float32) / 255; paint(cv, t_, '#141012'); paint(cv, t_ * (np.arange(W)[None, :] < 620) * (np.arange(H)[:, None] > 860) * 0, R)
    st = star4(160, 1380, 110); paint(cv, stroke(st, 5), '#f2f2f2')
    T(cv, KO(lang, 'Autumn / Winter 2026', '가을 / 겨울 2026'), 60, 1560, 22, '#f2f2f2', KO(lang, 'Montserrat-W600', 'GothicA1-Bold'), 'la'); T(cv, KO(lang, 'shop.example.com', '동네상점.kr'), 1140, 1560, 22, '#f2f2f2', KO(lang, 'Montserrat-W600', 'GothicA1-Bold'), 'ra')
    grain(cv, 8); save(cv, f't139-giant-slip-{lang}')

# ---------- T140 정육면체 면 글자 ----------
def face_text(txt, font, quad, h=260):
    f = ImageFont.truetype(ff(font), int(h * .9)); w = int(f.getlength(txt)) + 20
    im = Image.new('L', (w, h), 0); ImageDraw.Draw(im).text((10, h // 2), txt, font=f, fill=255, anchor='lm'); a = np.asarray(im).astype(np.float32) / 255
    ys, xs = np.nonzero(a > .3); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; hh, ww = a.shape
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [ww, 0], [ww, hh], [0, hh]]), np.float32(quad)); return cv2.warpPerspective(a, M, (W, H))

def t140(lang):
    cv = canvas('#f2f2ee'); ink = '#111111'; cx, cy, s = 620, 800, 330; c30, s30 = math.cos(math.pi / 6) * s, math.sin(math.pi / 6) * s
    top = [(cx, cy - s), (cx + c30, cy - s + s30), (cx, cy), (cx - c30, cy - s + s30)]
    left = [(cx - c30, cy - s + s30), (cx, cy), (cx, cy + s), (cx - c30, cy + s30)]
    right = [(cx, cy), (cx + c30, cy - s + s30), (cx + c30, cy + s30), (cx, cy + s)]
    words = KO(lang, ['SOUND', 'LAB', 'LIVE'], ['소리', '실험', '공연']); font = KO(lang, 'Anton-Regular', 'BlackHanSans-Regular')
    paint(cv, face_text(words[0], font, [top[3], top[0], top[1], top[2]]), ink)
    paint(cv, face_text(words[1], font, [left[0], left[1], left[2], left[3]]), ink)
    paint(cv, face_text(words[2], font, [right[0], right[1], right[2], right[3]]), ink)
    T(cv, KO(lang, 'Electronic Thursdays', '목요일 전자음악'), 50, 40, 50, ink, KO(lang, 'Montserrat-W900', 'GothicA1-Black'), 'la')
    dates = KO(lang, ['06.03.', '13.03.', '20.03.', '27.03.'], ['3월 6일', '3월 13일', '3월 20일', '3월 27일'])
    acts = KO(lang, ['House & Bass with Juno', 'Rave 1990—2010 with Nova Row', 'Electro & Techno w/ Glass Atlas', 'Finest Electronic w/ Wren'], ['하우스와 베이스 · 주노', '레이브 1990—2010 · 노바', '일렉트로와 테크노 · 유리 지도', '전자음악 모음 · 굴뚝새'])
    for i, (d_, a_) in enumerate(zip(dates, acts)):
        x = [50, 720, 50, 720][i]; y = [140, 140, 1250, 1250][i]
        T(cv, d_, x, y, 64, ink, KO(lang, 'Montserrat-W900', 'GothicA1-Black'), 'la'); T(cv, a_, x, y + 80, 22, ink, KO(lang, 'Montserrat-W600', 'GothicA1-Bold'), 'la')
    cv[1500:1504, 50:1150] = hexc(ink); T(cv, KO(lang, 'March 2027', '2027년 3월'), 1150, 1550, 56, ink, KO(lang, 'Montserrat-W900', 'GothicA1-Black'), 'rm')
    save(cv, f't140-cube-text-{lang}')

# ---------- T141 여러 겹 윤곽선 ----------
def t141(lang):
    cv = canvas('#0b0b0b'); words = KO(lang, ['MANGO', 'PAPAYA', 'GUAVA', 'LIME'], ['망고', '파파야', '구아바', '라임'])
    font = KO(lang, 'Nunito-W900', 'Jua-Regular'); y = 150
    for w in words:
        m = tm(w, font, (80, y, 1040, 250), 2.4); b = (m > .5).astype(np.uint8); out = np.zeros((H, W), np.float32)
        for k in (range(-3, 5) if lang == 'en' else range(-1, 4)):
            r = abs(k) * (9 if lang == 'en' else 12) + 1; se = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
            sh = cv2.dilate(b, se) if k >= 0 else cv2.erode(b, se)
            if sh.sum() == 0: continue
            e = sh - cv2.erode(sh, np.ones((3, 3), np.uint8)); out = np.maximum(out, e.astype(np.float32))
        paint(cv, cv2.GaussianBlur(out, (0, 0), .7), '#f2efe6'); y += 290
    T(cv, KO(lang, 'TROPICAL TYPE', '열대 과일 글자'), 600, 1460, 30, '#f2efe6', KO(lang, 'Montserrat-W900', 'GothicA1-Black'), 'mm', .12)
    save(cv, f't141-multiline-{lang}')

# ---------- T142 점토 글자 ----------
def t142(lang):
    cv = canvas('#0a0a0a'); lines = KO(lang, [('HANDS', 360), ('MAKE', 280), ('THINGS', 360)], [('손으로', 380), ('빚은', 330), ('이야기', 380)])
    font = KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'); y = 170; m = np.zeros((H, W), np.float32)
    for w, h in lines: m = np.maximum(m, tm(w, font, (120, y, 960, h), 2.4)); y += h + 10
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); m = cv2.remap(m, xx + 30 * np.sin(yy / 90), yy + 25 * np.sin(xx / 110 + yy / 300), cv2.INTER_LINEAR)
    m = cv2.GaussianBlur(m, (0, 0), 3); m = np.clip((m - .35) * 3, 0, 1)
    d = cv2.distanceTransform((m > .5).astype(np.uint8), cv2.DIST_L2, 5); hm = cv2.GaussianBlur(np.sqrt(np.clip(d / 30, 0, 1)), (0, 0), 3) + noise(4, 2, 7) * .04
    L = lit(hm * 70, -.5, -.85); col = hexc('#d9cdb8') * (.25 + .9 * L[..., None])
    ao = np.clip(cv2.GaussianBlur(m, (0, 0), 14) * 1.2, 0, 1); col *= (.6 + .4 * ao[..., None])
    paint(cv, cv2.GaussianBlur(cv2.warpAffine(m, np.float32([[1, 0, 0], [0, 1, 20]]), (W, H)), (0, 0), 20) * .6, '#000000')
    a = m[..., None]; cv[:] = cv * (1 - a) + np.clip(col, 0, 255) * a
    T(cv, KO(lang, 'CERAMICS OPEN STUDIO', '도예 공방 열린 날'), 600, 1460, 22, '#bdb3a2', KO(lang, 'Montserrat-W800', 'GothicA1-Bold'), 'mm', .2)
    save(cv, f't142-clay-{lang}')

# ---------- T143 잘라 어긋낸 글자 ----------
def t143(lang):
    cv = canvas('#0b0b0b'); L = '#c6f432'; small = KO(lang, 'NOISE ', '혼돈 ')
    im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im); f = ImageFont.truetype(ff(KO(lang, 'Anton-Regular', 'BlackHanSans-Regular')), 16)
    for y in range(0, H, 22): d.text((-(y % 40), y), small * 120, font=f, fill=255)
    paint(cv, np.asarray(im).astype(np.float32) / 255 * .22, L)
    word = KO(lang, 'NOISE', '혼돈'); font = KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'); m = np.zeros((H, W), np.float32)
    n = len(word); hh = 1300 // n
    for i, ch in enumerate(word): m = np.maximum(m, tm(ch, font, (200 + (i % 2) * 260, 100 + i * hh, 640, hh + 40), 3.0))
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); out = np.zeros_like(m); r = np.random.default_rng(5)
    cuts = sorted(r.uniform(150, 1450, 5)); prev = -1e9
    for k, c in enumerate(cuts + [1e9]):
        band = ((xx * .35 + yy) > prev) & ((xx * .35 + yy) <= c); dx = r.uniform(-70, 70)
        out = np.maximum(out, cv2.warpAffine(m, np.float32([[1, 0, dx], [0, 1, 0]]), (W, H)) * band); prev = c
    paint(cv, cv2.dilate(out, np.ones((15, 15), np.uint8)), '#0b0b0b'); paint(cv, distress(out, 3, .03, .3, 40, .5), L)
    for i, s in enumerate(KO(lang, ['ORDER IS AN ILLUSION', 'CONTROL IS A CONSTRUCT', 'EMBRACE THE UNKNOWN'], ['질서는 착각', '통제는 만든 것', '모르는 쪽으로'])):
        T(cv, s, 760, 110 + i * 34, 22, L, KO(lang, 'SpaceMono-Bold', 'IBMPlexSansKR-Bold'), 'la')
    paint(cv, rrect(60, 1330, 520, 1500, 0, 3), L)
    for i, s in enumerate(KO(lang, ['BEYOND STRUCTURE', 'BEYOND LOGIC', 'BEYOND CONTROL'], ['구조 너머', '논리 너머', '통제 너머'])): T(cv, s, 80, 1360 + i * 40, 26, L, KO(lang, 'SpaceMono-Bold', 'IBMPlexSansKR-Bold'), 'la')
    save(cv, f't143-sliced-{lang}')

# ---------- T144 굵은 글자 위 손그림 선 ----------
def t144(lang):
    cv = canvas('#a9b2e8'); ink, G = '#111111', '#7dff9a'
    lines = KO(lang, ['SUNDAY BOOK', "CLUB'S", 'BIRTHDAY', 'PARTY'], ['동네 책모임', '열 번째', '생일', '파티'])
    font = KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'); ys = [150, 330, 1050, 1230]
    for l, y in zip(lines, ys): paint(cv, tm(l, font, (80, y, 1040, 160), 2.4), ink)
    m = np.zeros((H, W), np.float32)
    for cx, ang in [(470, 18), (760, -18)]:
        g = np.zeros((H, W), np.float32); cv2.ellipse(g, (cx, 640), (130, 150), 0, 0, 180, 1, 5, cv2.LINE_AA); cv2.line(g, (cx - 130, 640), (cx + 130, 640), 1, 5, cv2.LINE_AA)
        cv2.line(g, (cx, 790), (cx, 960), 1, 5, cv2.LINE_AA); cv2.ellipse(g, (cx, 965), (80, 16), 0, 0, 360, 1, 5, cv2.LINE_AA)
        cv2.ellipse(g, (cx, 700), (110, 60), 0, 0, 180, 1, 3, cv2.LINE_AA)
        m = np.maximum(m, cv2.warpAffine(g, cv2.getRotationMatrix2D((cx, 800), ang, 1), (W, H)))
    for a in range(5): x = 615 + 120 * math.cos(math.radians(200 + a * 35)); y = 520 + 120 * math.sin(math.radians(200 + a * 35)); cv2.line(m, (615, 560), (int(x), int(y)), 1, 5, cv2.LINE_AA)
    paint(cv, m, G)
    paint(cv, shear(tm(KO(lang, '10th', '10주년'), KO(lang, 'Pacifico-Regular', 'YeonSung-Regular'), (380, 560, 440, 260), 1.8), .1), G)
    T(cv, KO(lang, '06.10.2027', '2027. 6. 10'), 60, 50, 26, ink, KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'), 'la'); T(cv, KO(lang, '7PM TO 11PM', '저녁 7시 — 11시'), 1140, 50, 26, ink, KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'), 'ra')
    T(cv, KO(lang, 'LITTLE BOOKSHOP, 12 RIVER ROAD', '작은 책방 · 강변로 12'), 600, 1540, 24, ink, KO(lang, 'Anton-Regular', 'GothicA1-Black'), 'mm', .06)
    grain(cv, 7); save(cv, f't144-line-overlay-{lang}')

JOBS = {f'{k}{l}': (lambda k=k, l=l: globals()[k](l)) for k in [f't{i}' for i in range(137, 145)] for l in ['en', 'ko']}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
