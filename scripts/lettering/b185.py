"""12/17 저녁 GPU 재료(FLUX)로 만든 사진 템플릿 1차(T185~T194), 한·영. 재료는 workspace/comfy/gen/e-*(글자·상표 없음, 실존 인물 아님).
 T185 형광 바탕 + 거대 기울인 제목 + 하늘을 뺀 콘크리트 계단   T186 긴 세리프 줄 사이 사진 칸(의자)   T187 필름 사진 + 세로 거대 글자
 T188 산 뒤로 들어간 제목   T189 두 색 UFO 레트로 콜라주   T190 레코드 둘레 글자   T191 금 간 벽 + 크롬 글자 + 형광 빛
 T192 크롬 물결 틀 + 빛 고리 안 글자   T193 눈 덮인 신문 띠 + 굵은 제호   T194 흑백 눈·무용수 콜라주
python3 scripts/lettering/b185.py [t185en ...]"""
from kit import *
from b145 import TM, crisp, YY, XX
from b157 import shear_m, dil
from fonts17b import glow, chrome_fill

KO = lambda lang, en, ko: en if lang == 'en' else ko
SANS = lambda lang, w='W800': KO(lang, f'Montserrat-{w}', 'GothicA1-Bold')
def P(tag, s=1): return photo(tag, s)
def hsv(img): return cv2.cvtColor(np.clip(img, 0, 255).astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)

# ---------- T185 ----------
def t185(lang):
    cv = canvas('#c8ff1f'); ink = '#111111'
    st = cover(P('e-stairs', 2), W, 860, .5, .6); l = lum(st)
    sky = (l > .72).astype(np.float32); sky = cv2.morphologyEx(sky, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); sky = cv2.GaussianBlur(sky, (0, 0), 2)
    g = bw(st, 1.5); a = np.zeros((H, W), np.float32); a[740:1600] = 1 - sky
    img = np.zeros((H, W, 3), np.float32); img[740:1600] = g
    f = KO(lang, 'Anton-Regular', 'BlackHanSans-Regular')
    m = np.zeros((H, W), np.float32)
    for i, w in enumerate(KO(lang, ['LATE', 'SHIFT'], ['야간', '근무'])): m = np.maximum(m, tm(w, f, (-60, 0 + i * 400, 1320, 350), 3))
    m = cv2.warpAffine(shear_m(m, .18, 500), cv2.getRotationMatrix2D((600, 420), 5, 1), (W, H)); paint(cv, m, ink)
    cv[:] = cv * (1 - a[..., None]) + img * a[..., None]
    T(cv, KO(lang, 'NIGHT RADIO · 03.03', '밤 라디오 · 3월 3일'), 60, 1540, 28, '#c8ff1f', SANS(lang, 'W900'))
    grain(cv, 9); save(cv, f't185-stairs-signal-{lang}')

# ---------- T186 ----------
def t186(lang):
    cv = canvas('#efe6d8'); ink = '#1d1915'; f = KO(lang, 'PlayfairDisplay-W400', 'NanumMyeongjo-ExtraBold')
    rows = KO(lang, [('CANE', 1080), ('CHAIR', 1080), ('(1962)', 560), ('STUDIO', 1080), ('NORTE', 640)], [('등나무', 1080), ('의자', 760), ('(1962)', 560), ('북쪽', 640), ('공방', 1080)])
    hh = 250
    for i, (w, wd) in enumerate(rows):
        y = 70 + i * (hh + 50); paint(cv, tm(w, f, (60, y, wd, hh), 3.2), ink)
        if wd < 1000:
            x0 = 60 + wd + 40; bw_ = 1140 - x0
            if i == 2: paint(cv, rect(x0, y, x0 + 160, y + hh), '#d9572a'); place(cv, cover(P('e-chair', 1), bw_ - 180, hh, .5, .55), x0 + 180, y)
            else: place(cv, cover(P('e-chair', 2 if i > 2 else 1), bw_, hh, .5, .6), x0, y)
    T(cv, KO(lang, 'furnitureshop · since 1962', '가구점 · 1962년부터'), 60, 30, 20, ink, SANS(lang, 'W600'))
    T(cv, '1/6', 1140, 30, 20, ink, 'Montserrat-W600', 'ra')
    grain(cv, 6); save(cv, f't186-chair-serif-{lang}')

# ---------- T187 ----------
def t187(lang):
    cv = canvas('#efe6d2'); ph = cover(P('e-poolside', 2), 1080, 1480, .5, .5); place(cv, ph, 60, 60)
    f = KO(lang, 'ArchivoBlack-Regular', 'BlackHanSans-Regular'); cream = '#f3ead6'
    if lang == 'ko':
        for i, w in enumerate(['느린', '여름']): paint(cv, tm(w, f, (620, 1000 + i * 260, 500, 240), 1.6), cream)
    for x, w in ([(820, 'SLOW'), (995, 'DAYS')] if lang == 'en' else []):
        fnt = ImageFont.truetype(ff(f), 220); bb = fnt.getbbox(w); im = Image.new('L', (bb[2] - bb[0] + 20, bb[3] - bb[1] + 20), 0); ImageDraw.Draw(im).text((10 - bb[0], 10 - bb[1]), w, font=fnt, fill=255)
        if lang == 'en': im = im.rotate(90, expand=True).resize((175, 1300), Image.LANCZOS)
        else:
            parts = []
            for ch in w:
                g = Image.new('L', (300, 300), 0); ImageDraw.Draw(g).text((150, 150), ch, font=fnt, fill=255, anchor='mm'); g = g.crop(g.getbbox()).resize((175, 420), Image.LANCZOS); parts.append(g)
            im = Image.new('L', (175, 420 * len(parts) + 24 * (len(parts) - 1)), 0)
            for k, g in enumerate(parts): im.paste(g, (0, k * 444))
        m = np.zeros((H, W), np.float32); a_ = np.asarray(im).astype(np.float32) / 255; y0 = 1500 - a_.shape[0]; m[y0:1500, x:x + a_.shape[1]] = a_[:, :min(a_.shape[1], W - x)]; paint(cv, m, cream)
    T(cv, KO(lang, 'summer playlist · vol. 3', '여름 노래 모음 · 3집'), 60, 1570, 22, '#3a3a3a', SANS(lang, 'W600'))
    grain(cv, 14); save(cv, f't187-film-vertical-{lang}')

# ---------- T188 ----------
def t188(lang):
    ph = cover(P('e-mountain', 1), W, H, .5, .5); cv = ph.copy(); h = hsv(ph)
    l = cv2.GaussianBlur(lum(ph).astype(np.float32), (0, 0), 2); e = np.hypot(cv2.Sobel(l, cv2.CV_32F, 1, 0), cv2.Sobel(l, cv2.CV_32F, 0, 1))
    ridge = np.array([(np.argmax(e[150:, x] > .05) + 150) if (e[150:, x] > .05).any() else H for x in range(W)]); ridge = cv2.medianBlur(ridge.astype(np.float32).reshape(1, -1), 5).ravel()
    sky = (YY < ridge[None, :] - 2).astype(np.float32); sky = cv2.GaussianBlur(sky, (0, 0), 1.2)
    f = KO(lang, 'Anton-Regular', 'BlackHanSans-Regular')
    m = tm(KO(lang, 'CLIMB', '더 높이'), f, (40, 90, 1120, 330), 3) if lang == 'ko' else np.maximum(tm('CLIMB', f, (40, 70, 1120, 300), 3), tm('HIGHER', f, (40, 390, 1120, 300), 3))
    if lang == 'ko': m = tm('더 높이', f, (40, 120, 1120, 440), 3)
    paint(cv, m * sky, '#ffffff')
    T(cv, KO(lang, 'ALPINE CLUB · WINTER ASCENT 2027', '산악회 · 2027 겨울 등반'), 600, 1480, 30, '#ffffff', SANS(lang, 'W800'), 'mm', .15)
    grain(cv, 6); save(cv, f't188-mountain-behind-{lang}')

# ---------- T189 ----------
def t189(lang):
    cv = canvas('#14213d'); u = cover(P('e-ufo', 1), 1000, 900, .5, .45); d = duotone(u, '#14213d', '#f2a65a', 1.0, 1.3)
    tr = torn_rect(100, 520, 1100, 1420, 89, 10); img = np.zeros((H, W, 3), np.float32); img[520:1420, 100:1100] = d
    paint(cv, cv2.GaussianBlur(cv2.warpAffine(tr, np.float32([[1, 0, 10], [0, 1, 14]]), (W, H)), (0, 0), 8) * .6, '#000000'); cv[:] = cv * (1 - tr[..., None]) + img * tr[..., None]
    f = KO(lang, 'DMSerifDisplay-Regular', 'NanumMyeongjo-ExtraBold')
    for i, w in enumerate(KO(lang, ['They came', 'at dusk'], ['해질녘의', '방문자'])): paint(cv, tm(w, f, (90, 70 + i * 210, 1020, 200), 3), '#f6e7c8')
    T(cv, KO(lang, 'A RADIO DRAMA IN SIX PARTS', '여섯 편의 라디오 드라마'), 600, 1490, 30, '#f2a65a', SANS(lang, 'W800'), 'mm', .2)
    grain(cv, 12); save(cv, f't189-ufo-retro-{lang}')

# ---------- T190 ----------
def t190(lang):
    cv = cover(P('e-vinyl-hand', 1), W, H, .5, .45); h = hsv(cv)
    wl = ((lum(cv) > .85) & (YY < 1200)).astype(np.uint8); n, lab, st_, cen = cv2.connectedComponentsWithStats(wl)
    k = 1 + int(np.argmax([st_[i][4] if st_[i][0] > 100 else 0 for i in range(1, n)])); cx, cy = cen[k]; rl = max(st_[k][2], st_[k][3]) / 2
    m = circle_text(KO(lang, 'SIDE A · LATE NIGHT TAPES · SIDE A · LATE NIGHT TAPES · ', 'A면 · 늦은 밤 테이프 · A면 · 늦은 밤 테이프 · '), cx, cy, rl * 1.32, 34, SANS(lang, 'W900'))
    paint(cv, m, '#f4efe6')
    f = KO(lang, 'ArchivoBlack-Regular', 'BlackHanSans-Regular')
    paint(cv, tm(KO(lang, 'SIDE A', 'A면'), f, (80, 1230, 1040, 300), 3), '#1b1b1b')
    T(cv, KO(lang, 'new record · out friday', '새 음반 · 금요일 발매'), 600, 1560, 26, '#1b1b1b', SANS(lang, 'W600'), 'mm', .15)
    grain(cv, 6); save(cv, f't190-vinyl-ring-{lang}')

# ---------- T191 ----------
def t191(lang):
    cv = cover(P('e-crack-wall', 1), W, H, .5, .5)
    f = KO(lang, 'Anton-Regular', 'BlackHanSans-Regular')
    m = np.maximum(tm(KO(lang, 'MIDNIGHT', '한밤'), f, (100, 520, 1000, 300), 3), tm(KO(lang, 'SALE', '세일'), f, (180, 840, 840, 320), 3))
    glow(cv, m, '#7dff3a', 40, .7); paint(cv, dil(m, 8), '#0c0c0c')
    chrome_fill(cv, m, ['#3a3d44', '#f5f7fb', '#7d828f', '#ffffff', '#2b2d33'], 5); paint(cv, stroke(m, 3) * .8, '#ffffff')
    T(cv, KO(lang, 'UP TO 60% OFF · TONIGHT ONLY', '최대 60% · 오늘 밤만'), 600, 1300, 40, '#c8ff8a', SANS(lang, 'W900'), 'mm', .1)
    grain(cv, 7); save(cv, f't191-crack-chrome-{lang}')

# ---------- T192 ----------
def t192(lang):
    cv = cover(P('e-chrome-frame', 2), W, H, .5, .5)
    T(cv, '2027', 600, 720, 150, '#ffffff', 'PlayfairDisplay-W400' if lang == 'en' else 'NanumMyeongjo-ExtraBold', 'mm')
    T(cv, KO(lang, 'Winter Gala', '겨울 연회'), 600, 850, 64, '#ffffff', KO(lang, 'PlayfairDisplay-W700', 'NanumMyeongjo-ExtraBold'), 'mm')
    T(cv, KO(lang, 'Dinner & Dance · Dec 30', '저녁과 춤 · 12월 30일'), 600, 935, 30, '#dfe6ff', SANS(lang, 'W600'), 'mm')
    v = TM(KO(lang, 'WINTER GALA · WINTER GALA', '겨울 연회 · 겨울 연회'), 600, 800, 26, SANS(lang, 'W600'), 'mm', 90); paint(cv, cv2.warpAffine(v, np.float32([[1, 0, -520], [0, 1, 0]]), (W, H)), '#ffffff')
    T(cv, KO(lang, 'Bring in 2027 with the River Hotel', '리버 호텔과 함께 2027을'), 600, 1480, 26, '#ffffff', SANS(lang, 'W600'), 'mm')
    grain(cv, 5); save(cv, f't192-chrome-ring-{lang}')

# ---------- T193 ----------
def t193(lang):
    cv = cover(P('e-snow-paper', 1), W, H, .5, .5)
    f = KO(lang, 'ArchivoBlack-Regular', 'BlackHanSans-Regular')
    m = tm(KO(lang, 'COLD', '겨울'), f, (180, 540, 860, 330), 3); m = shear_m(m, .15, 700); m = cv2.warpAffine(m, cv2.getRotationMatrix2D((600, 700), -10, 1), (W, H))
    paint(cv, m, '#111111')
    T(cv, KO(lang, 'THE MORNING', '아침 신문'), 300, 470, 44, '#111111', 'PlayfairDisplay-W900' if lang == 'en' else 'NanumMyeongjo-ExtraBold')
    T(cv, KO(lang, 'Edition No. 27 · Snow Day Special', '제27호 · 눈 오는 날 특별호'), 70, 1540, 26, '#ffffff', SANS(lang, 'W800'))
    grain(cv, 6); save(cv, f't193-snow-paper-{lang}')

# ---------- T194 ----------
def t194(lang):
    cv = canvas('#ece9e3'); ink = '#141414'; R = '#d7261e'
    e = bw(cover(P('e-eye', 1), W, 380, .5, .5), 1.4); place(cv, e, 0, 120)
    paint(cv, rect(760, 560, 1140, 1500), R)
    d = cover(P('e-dancer', 1), 760, 980, .5, .4); dm = np.clip((lum(d) - .12) * 3, 0, 1)
    img = np.zeros((H, W, 3), np.float32); a = np.zeros((H, W), np.float32); img[540:1520, 300:1060] = bw(d, 1.3); a[540:1520, 300:1060] = dm
    cv[:] = cv * (1 - a[..., None]) + img * a[..., None]
    f = KO(lang, 'Anton-Regular', 'BlackHanSans-Regular')
    for i, w in enumerate(KO(lang, ['MOVE', 'WITH', 'INTENT'], ['몸으로', '말하는', '저녁'])): T(cv, w, 60, 560 + i * 170, 150, ink, f)
    T(cv, KO(lang, 'CONTEMPORARY DANCE · 3 NIGHTS', '현대 무용 · 사흘 밤'), 60, 60, 28, ink, SANS(lang, 'W900'))
    T(cv, KO(lang, 'city stage · hall b', '시립 무대 · B홀'), 60, 1540, 26, ink, SANS(lang, 'W600'))
    grain(cv, 9); save(cv, f't194-eye-dancer-{lang}')

JOBS = {f'{k}{l}': (lambda k=k, l=l: globals()[k](l)) for k in [f't{i}' for i in range(185, 195)] for l in ['en', 'ko']}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
