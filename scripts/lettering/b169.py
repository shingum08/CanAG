"""12/17 저녁 핀 8차 중 GPU 없이 되는 것(T169~T174), 한·영.
 T169 SNS 9칸 피드 세트(같은 브랜드 정사각 9장)   T170 접힌 포스터(접힌 자국 명암 + 라벨 띠)   T171 바랜 옛 간판(손글씨 + 꼬리 + 별 터짐 + 어긋난 인쇄)
 T172 불꽃놀이 손글씨(불티)   T173 브랜드 굿즈 세트 목업(상자·공책·가방)   T174 꼬마전구 줄 + 무지개 손글씨
python3 scripts/lettering/b169.py [t169en ...]"""
from kit import *
from b145 import TM, field, crisp, bezier, taper, YY, XX
from b137 import lit
from b157 import shear_m, dil, brush_band
from fonts17b import glow

KO = lambda lang, en, ko: en if lang == 'en' else ko

# ---------- T169 SNS 9칸 피드 세트 ----------
def t169(lang):
    cv = canvas('#0e1f17'); G, L, C, ink = '#1d3d2c', '#c6f36a', '#f4efe1', '#0e1f17'
    hf, bf = KO(lang, 'Montserrat-W900', 'BlackHanSans-Regular'), KO(lang, 'Montserrat-W600', 'GothicA1-Bold')
    paint(cv, disc(120, 150, 70), L); paint(cv, TM('S', 120, 150, 80, 'Montserrat-W900', 'mm'), ink)
    T(cv, KO(lang, 'sprout.app', '새싹.앱'), 220, 105, 40, C, hf); T(cv, KO(lang, 'Plant care, on schedule', '화분 돌보기, 제때제때'), 220, 160, 26, '#9fb8a8', bf)
    for i, (n, l) in enumerate(KO(lang, [('128', 'posts'), ('24k', 'followers'), ('9', 'following')], [('128', '게시물'), ('2.4만', '팔로워'), ('9', '팔로잉')])):
        T(cv, n, 760 + i * 150, 110, 34, C, hf, 'ma'); T(cv, l, 760 + i * 150, 155, 20, '#9fb8a8', bf, 'ma')
    s, gap, y0 = 390, 15, 390
    def cell(i):
        r, c = divmod(i, 3); return c * (s + gap), y0 + r * (s + gap)
    bgs = [G, L, G, '#253f30', G, L, C, G, L]
    for i in range(9):
        x, y = cell(i); paint(cv, rect(x, y, x + s, y + s), bgs[i]); dark = bgs[i] in (L, C); tc = ink if dark else C
        paint(cv, disc(x + 34, y + 34, 14), ink if dark else L); T(cv, KO(lang, 'sprout', '새싹'), x + 56, y + 34, 18, tc, bf, 'lm')
        cx, cy = x + s // 2, y + s // 2
        if i == 0:
            ph = rrect(cx - 70, cy - 120, cx + 70, cy + 120, 24); paint(cv, cv2.GaussianBlur(ph, (0, 0), 18) * .7, L); paint(cv, ph, '#0b140f'); paint(cv, rrect(cx - 60, cy - 106, cx + 60, cy + 106, 16), '#2f5a40')
            for k in range(3): paint(cv, rrect(cx - 50, cy - 80 + k * 50, cx + 50, cy - 50 + k * 50, 8), L)
            T(cv, KO(lang, 'Water on time', '물 줄 때를 알려요'), cx, y + s - 30, 24, C, hf, 'mm')
        elif i == 1:
            for k, w in enumerate(KO(lang, ['YOUR', 'PLANTS,', 'ON TIME.'], ['내 화분,', '제때', '물 주기.'])): T(cv, w, x + 30, y + 90 + k * 82, 72, ink, hf)
        elif i == 2:
            T(cv, KO(lang, 'FREE', '무료'), x + 30, y + 80, 64, L, hf); T(cv, KO(lang, 'APP', '앱'), x + 30, y + 150, 64, C, hf)
            r = np.random.default_rng(i)
            for a in range(9):
                for b in range(9):
                    if r.random() < .5 or (a < 3 and b < 3) or (a < 3 and b > 5) or (a > 5 and b < 3): paint(cv, rect(x + 210 + a * 16, y + 200 + b * 16, x + 224 + a * 16, y + 214 + b * 16), C)
        elif i == 3:
            o = np.exp(-((np.hypot(XX - cx, YY - cy) - 110) / 30) ** 2) * rect(x, y, x + s, y + s); paint(cv, o, L); T(cv, '2027', cx, cy, 80, C, hf, 'mm'); T(cv, KO(lang, 'grow more', '더 많이 키우기'), cx, cy + 70, 22, L, bf, 'mm')
        elif i == 4:
            paint(cv, rrect(cx - 110, cy - 100, cx + 110, cy + 110, 22), C); paint(cv, rrect(cx - 110, cy - 100, cx + 110, cy - 40, 22) * (YY < cy - 40), '#e0623a')
            for a in range(5):
                for b in range(3): paint(cv, disc(cx - 80 + a * 40, cy + b * 40, 9), '#2f5a40' if (a + b) % 3 else '#e0623a')
            T(cv, KO(lang, 'WEEK 12', '12주째'), cx, cy - 70, 26, C, hf, 'mm')
        elif i == 5:
            for k, w in enumerate(KO(lang, ['HOW', 'TO', 'REPOT'], ['분갈이', '하는', '법'])): T(cv, w, x + 30, y + 80 + k * 90, 84, ink, hf)
        elif i == 6:
            T(cv, '92%', cx, cy - 30, 120, ink, hf, 'mm'); T(cv, KO(lang, 'survived the winter', '겨울을 났어요'), cx, cy + 60, 28, ink, bf, 'mm')
        elif i == 7:
            st = bezier([(cx, y + s - 40), (cx - 10, cy + 40), (cx + 20, cy - 40), (cx, y + 70)], 60); paint(cv, taper(st, 8, 3), L)
            for k in range(6):
                px, py = st[10 + k * 8]; sd = 1 if k % 2 else -1; lf = np.zeros((H, W), np.float32)
                cv2.ellipse(lf, (int(px + sd * 50), int(py)), (55, 22), sd * 25, 0, 360, 1, -1, cv2.LINE_AA); paint(cv, lf, L)
        else:
            T(cv, KO(lang, 'Start today', '오늘 시작하기'), cx, cy - 50, 40, ink, hf, 'mm'); paint(cv, rrect(cx - 130, cy + 10, cx + 130, cy + 80, 35), ink); T(cv, KO(lang, 'DOWNLOAD', '내려받기'), cx, cy + 45, 28, L, hf, 'mm')
    grain(cv, 4); save(cv, f't169-feed-grid-{lang}')

# ---------- T170 접힌 포스터 ----------
def poster170(lang):
    cv = canvas('#141414'); f = KO(lang, 'ArchivoBlack-Regular', 'BlackHanSans-Regular')
    paint(cv, tm(KO(lang, 'ZINE', '종이'), f, (-40, 40, 1280, 620), 2.2), '#efefef'); paint(cv, tm(KO(lang, 'FAIR!', '장터!'), f, (-40, 700, 1280, 620), 2.2), '#efefef')
    for y, w in [(560, KO(lang, 'fold it', '접고')), (760, KO(lang, 'print it', '찍고'))]:
        m = TM(w, 600, y, 120, KO(lang, 'Shrikhand-Regular', 'BlackHanSans-Regular'), 'mm'); ys, xs = np.nonzero(m > .3)
        paint(cv, rect(xs.min() - 30, ys.min() - 20, xs.max() + 30, ys.max() + 24), '#e03a2c'); paint(cv, m, '#f6efe2')
    T(cv, KO(lang, 'LIFE IS SHORT', '인생은 짧으니'), 70, 1380, 60, '#efefef', KO(lang, 'ArchivoBlack-Regular', 'BlackHanSans-Regular'))
    T(cv, KO(lang, 'MAKE MORE ZINES', '종이책을 더 만들자'), 70, 1450, 60, '#efefef', KO(lang, 'ArchivoBlack-Regular', 'BlackHanSans-Regular'))
    T(cv, KO(lang, 'SAT 12.06 · OLD PRINT HALL', '12월 6일 토 · 옛 인쇄소'), 70, 1540, 22, '#bdbdbd', KO(lang, 'Montserrat-W600', 'GothicA1-Bold'))
    return cv

def t170(lang):
    p = poster170(lang)
    fx = np.abs(((XX / 600) % 2) - 1); fy = np.abs(((YY / 800) % 2) - 1)
    shade = 1 - .10 * (XX % 600 > 300) * 0 + .08 * np.sign(np.sin(XX / 600 * math.pi)) * 0
    sx = np.where(XX < 600, .93 + .07 * XX / 600, 1.0 - .05 * (XX - 600) / 600); sy = np.where(YY < 800, 1.0, .95)
    crease = np.exp(-((XX - 600) / 4) ** 2) * .5 + np.exp(-((YY - 800) / 4) ** 2) * .45; hi = np.exp(-((XX - 607) / 3) ** 2) * .3 + np.exp(-((YY - 806) / 3) ** 2) * .25
    p = p * (sx * sy)[..., None] * (1 - crease[..., None] * .6) + 255 * hi[..., None] * .35
    p = np.clip(p + ((noise(3, 2, 7) - .5) * 10)[..., None], 0, 255)
    small = cv2.resize(p, (860, 1147), interpolation=cv2.INTER_AREA)
    cv = canvas('#6b6b6b'); cv *= (.9 + .12 * noise(5, 2, 1))[..., None]
    src = np.float32([[0, 0], [860, 0], [860, 1147], [0, 1147]]); dst = np.float32([[190, 210], [1030, 150], [1080, 1360], [150, 1420]])
    M = cv2.getPerspectiveTransform(src, dst); a = cv2.warpPerspective(np.ones((1147, 860), np.float32), M, (W, H)); img = cv2.warpPerspective(small, M, (W, H))
    paint(cv, cv2.GaussianBlur(cv2.warpAffine(a, np.float32([[1, 0, 18], [0, 1, 24]]), (W, H)), (0, 0), 24) * .7, '#1a1a1a')
    cv[:] = cv * (1 - a[..., None]) + img * a[..., None]; grain(cv, 7); save(cv, f't170-folded-poster-{lang}')

# ---------- T171 바랜 옛 간판 ----------
def t171(lang):
    cv = canvas('#ead9b4'); P = '#5b2a8c'; Yc = '#f2c230'
    stain = cv2.GaussianBlur(noise(90, 3, 5), (0, 0), 8); cv *= (.92 + .1 * stain)[..., None]; cv -= ((noise(2, 2, 9) > .8) * 25)[..., None]
    burst = np.zeros((H, W), np.float32); pts = []
    for k in range(32): a = k / 32 * 2 * math.pi; r_ = 330 if k % 2 == 0 else 150; pts.append((250 + r_ * math.cos(a), 520 + r_ * math.sin(a)))
    paint(cv, poly(pts) * .9, Yc)
    m = KO(lang, None, None)
    if lang == 'en': m = shear_m(TM('Young Days', 600, 720, 230, 'Lobster-Regular', 'mm', 6), .12, 720)
    else: m = shear_m(dil(TM('청춘시절', 600, 720, 260, 'Jua-Regular', 'mm', 6), 3), .22, 720)
    tail = bezier([(160, 980), (420, 940), (800, 900), (1110, 820)]); m = np.maximum(m, taper(tail, 6, 38))
    off = cv2.warpAffine(m, np.float32([[1, 0, 10], [0, 1, 8]]), (W, H)); paint(cv, off * .55, '#2a1240')
    ht = ((np.sin(XX / 5) * np.sin(YY / 5)) > (np.clip((YY - 600) / 400, 0, 1) * 2 - 1)).astype(np.float32)
    col_m = m * (.75 + .25 * ht); paint(cv, col_m, P); paint(cv, stroke(star4(1030, 900, 70), 6) * 0, P)
    s = np.zeros((H, W), np.float32); pts = []
    for k in range(10): a = -math.pi / 2 + k / 10 * 2 * math.pi; r_ = 60 if k % 2 == 0 else 26; pts.append((1060 + r_ * math.cos(a), 900 + r_ * math.sin(a)))
    paint(cv, stroke(poly(pts), 6), '#f6ecd4'); paint(cv, poly(pts) * .0, P)
    wear = (noise(4, 3, 21) > .72).astype(np.float32) * (noise(80, 2, 3) > .5); cv[:] = cv * (1 - wear[..., None] * .35) + hexc('#ead9b4') * wear[..., None] * .35
    T(cv, KO(lang, 'SODA FOUNTAIN · SINCE 1968', '1968년부터 · 동네 다방'), 600, 1180, 40, P, KO(lang, 'AlfaSlabOne-Regular', 'BlackHanSans-Regular'), 'mm', .05)
    T(cv, KO(lang, 'Open every day till late', '매일 늦게까지 열어요'), 600, 1260, 30, '#3a2a1a', KO(lang, 'Montserrat-W800', 'GothicA1-Bold'), 'mm')
    grain(cv, 10); save(cv, f't171-retro-sign-{lang}')

# ---------- T172 불꽃놀이 손글씨 ----------
def t172(lang):
    t = np.clip(YY / H, 0, 1)[..., None]; cv = canvas('#000000'); cv[:] = hexc('#0a1030') * (1 - t) + hexc('#1a1d2e') * t
    r = np.random.default_rng(72)
    for k in range(9):
        x = r.uniform(-50, 1250); h = r.uniform(400, 900); tri = poly([(x, H - 300 - h), (x - h * .35, H - 200), (x + h * .35, H - 200)]); paint(cv, cv2.GaussianBlur(tri, (0, 0), 14) * .55, '#05070f')
    paint(cv, rect(0, H - 260, W, H) * np.clip((YY - (H - 300)) / 60, 0, 1), '#c9d3e6');
    bok = np.zeros((H, W), np.float32)
    for _ in range(160): cv2.circle(bok, (int(r.uniform(0, W)), int(r.uniform(0, H))), int(r.uniform(1, 6)), float(r.uniform(.2, 1)), -1, cv2.LINE_AA)
    paint(cv, cv2.GaussianBlur(bok, (0, 0), 1.5) * .7, '#f3e7c8')
    m = np.zeros((H, W), np.float32)
    for s_, y, sz in KO(lang, [('Warm', 560, 300), ('Wishes', 900, 300)], [('따뜻한', 560, 260), ('겨울', 900, 330)]):
        m = np.maximum(m, TM(s_, 600, y, sz, KO(lang, 'GreatVibes-Regular', 'NanumBrushScript-Regular'), 'mm', 6))
    core = cv2.erode((m > .5).astype(np.float32), np.ones((3, 3), np.uint8)) if lang == 'en' else m
    glow(cv, m, '#ff9a1f', 26, .5); glow(cv, m, '#ffc45a', 8, .8); paint(cv, m, '#ffd98a'); paint(cv, core * .9, '#fff8e8')
    ys, xs = np.nonzero(m > .5); sp = np.zeros((H, W), np.float32)
    for i in r.choice(len(xs), 900, replace=False):
        a = r.uniform(0, 2 * math.pi); L_ = r.uniform(6, 40); x0, y0 = xs[i], ys[i]
        cv2.line(sp, (int(x0), int(y0)), (int(x0 + L_ * math.cos(a)), int(y0 + L_ * math.sin(a))), float(r.uniform(.4, 1)), 1, cv2.LINE_AA)
    glow(cv, sp, '#ffb347', 3, .6); paint(cv, sp, '#fff1c8')
    T(cv, KO(lang, 'WINTER NIGHT MARKET · DEC 20', '겨울밤 장터 · 12월 20일'), 600, 1460, 34, '#1a2240', KO(lang, 'Montserrat-W600', 'GothicA1-Bold'), 'mm', .15)
    save(cv, f't172-sparkler-{lang}')

# ---------- T173 브랜드 굿즈 세트 ----------
def pattern(w, h, lang, seed=0, text=True):
    p = Image.new('RGB', (w, h), '#f5f1e8'); d = ImageDraw.Draw(p); r = np.random.default_rng(seed); cols = ['#ff3d7f', '#18c3d8', '#ffc21a', '#3b2bd1']
    step = 120
    for y in range(0, h, step):
        for x in range(0, w, step):
            c = cols[int(r.integers(0, 4))]; k = int(r.integers(0, 3))
            if k == 0: d.ellipse([x + 10, y + 10, x + step - 10, y + step - 10], fill=c)
            elif k == 1: d.pieslice([x - step + 10, y + 10, x + step - 10, y + 2 * step - 10], 270, 360, fill=c)
            else: d.rectangle([x + 10, y + 10, x + step - 10, y + step - 10], fill=c)
    if not text: return np.asarray(p).astype(np.float32)
    d.rectangle([w * .04, h * .58, w * .96, h * .95], fill='#111111')
    f = ImageFont.truetype(ff(KO(lang, 'Unbounded-W900', 'BlackHanSans-Regular')), int(h * .18)); d.text((w * .08, h * .61), KO(lang, 'ORBIT', '궤도'), font=f, fill='#f5f1e8')
    f2 = ImageFont.truetype(ff(KO(lang, 'Montserrat-W800', 'GothicA1-Bold')), int(h * .05)); d.text((w * .09, h * .85), KO(lang, 'BOOKS · 2027', '책방 · 2027'), font=f2, fill='#ffc21a')
    return np.asarray(p).astype(np.float32)

def put(cv, img, quad, dark=1.0):
    h, w = img.shape[:2]; M = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), np.float32(quad))
    a = cv2.warpPerspective(np.ones((h, w), np.float32), M, (W, H)); im = cv2.warpPerspective(img, M, (W, H)); cv[:] = cv * (1 - a[..., None]) + im * dark * a[..., None]; return a

def t173(lang):
    cv = canvas('#2b2b2d'); cv *= (.85 + .2 * noise(6, 2, 3))[..., None]
    pat = pattern(720, 720, lang, 3)
    box = [(140, 300), (640, 220), (720, 520), (220, 610)]; sh = poly([(150, 640), (740, 540), (760, 980), (170, 1080)])
    paint(cv, cv2.GaussianBlur(sh, (0, 0), 30) * .6, '#000000')
    side = pattern(720, 720, lang, 5, False); put(cv, pat, box); put(cv, side * .62, [(220, 610), (720, 520), (720, 860), (220, 980)]); put(cv, side * .8, [(140, 300), (220, 610), (220, 980), (140, 650)])
    nb = pattern(600, 820, lang, 7); paint(cv, cv2.GaussianBlur(poly([(560, 880), (1080, 820), (1140, 1490), (620, 1560)]), (0, 0), 26) * .6, '#000000')
    put(cv, nb, [(540, 860), (1060, 800), (1120, 1470), (600, 1540)]); paint(cv, poly([(590, 880), (612, 878), (668, 1540), (646, 1542)]), '#3b2bd1')
    bag = pattern(460, 520, lang, 11); paint(cv, cv2.GaussianBlur(poly([(60, 1040), (520, 1020), (540, 1560), (40, 1580)]), (0, 0), 26) * .6, '#000000')
    hd = np.zeros((H, W), np.float32); cv2.ellipse(hd, (290, 1040), (110, 120), 0, 180, 360, 1, 12, cv2.LINE_AA); paint(cv, hd, '#151515')
    put(cv, bag, [(60, 1040), (520, 1030), (540, 1550), (40, 1560)])
    T(cv, KO(lang, 'ORBIT BOOKS — brand kit', '궤도 책방 — 브랜드 세트'), 70, 110, 40, '#f5f1e8', KO(lang, 'Unbounded-W900', 'BlackHanSans-Regular'))
    T(cv, KO(lang, 'box · notebook · tote', '상자 · 공책 · 가방'), 70, 170, 26, '#b9b9b9', KO(lang, 'Montserrat-W600', 'GothicA1-Bold'))
    grain(cv, 6); save(cv, f't173-brand-kit-{lang}')

# ---------- T174 꼬마전구 줄 + 무지개 손글씨 ----------
def bulbs(cv, y0, sag, seed):
    r = np.random.default_rng(seed); wire = np.zeros((H, W), np.float32); pts = [(x, y0 + sag * (1 - ((x - 600) / 600) ** 2)) for x in range(-20, 1230, 10)]
    cv2.polylines(wire, [np.int32(pts)], False, 1, 3, cv2.LINE_AA); paint(cv, wire, '#3a3a2a')
    cols = ['#ff3b3b', '#ffb020', '#3bd16f', '#2f9bff', '#c04bff', '#ff4fa8', '#fff04a']
    for k, x in enumerate(range(40, 1200, 95)):
        y = y0 + sag * (1 - ((x - 600) / 600) ** 2); c = cols[k % len(cols)]; e = np.zeros((H, W), np.float32)
        cv2.ellipse(e, (x, int(y + 34)), (16, 26), r.uniform(-20, 20), 0, 360, 1, -1, cv2.LINE_AA); glow(cv, e, c, 22, .6); paint(cv, e, c); paint(cv, disc(x - 5, y + 26, 5) * .9, '#ffffff'); paint(cv, rect(x - 8, y + 2, x + 8, y + 12), '#8a7a3a')

def t174(lang):
    cv = canvas('#070707'); bulbs(cv, 60, 90, 1); bulbs(cv, 1400, 70, 2)
    lines = KO(lang, [('Keep', 'Lobster-Regular', 250, 420), ('shining', 'GreatVibes-Regular', 300, 690), ('every night', 'Lobster-Regular', 210, 980)], [('반짝반짝', 'Jua-Regular', 230, 430), ('빛나는', 'EastSeaDokdo-Regular', 340, 700), ('겨울밤', 'Jua-Regular', 260, 990)])
    m = np.zeros((H, W), np.float32)
    for s_, f, sz, y in lines: mk = TM(s_, 600, y, sz, f, 'mm', 5); m = np.maximum(m, dil(mk, 2) if f == 'EastSeaDokdo-Regular' else mk)
    paint(cv, dil(m, 7), '#c9a24a'); paint(cv, dil(m, 3), '#3a2a10')
    hue = ((XX / W + YY / H * .6) % 1 * 180).astype(np.uint8); hsv = np.stack([hue, np.full_like(hue, 200), np.full_like(hue, 255)], -1)
    rain = cv2.cvtColor(hsv, cv2.COLOR_HSV2RGB).astype(np.float32); a = m[..., None]; cv[:] = cv * (1 - a) + rain * a
    hl = m * np.clip(1 - cv2.warpAffine(m, np.float32([[1, 0, 0], [0, 1, 6]]), (W, H)), 0, 1); paint(cv, hl * .8, '#ffffff')
    glow(cv, m, '#ffe7a0', 18, .15)
    T(cv, KO(lang, '@lights_and_letters', '@반짝_글씨'), 1130, 1570, 18, '#8a8a8a', 'Montserrat-W600', 'ra')
    grain(cv, 5); save(cv, f't174-light-string-{lang}')

JOBS = {f'{k}{l}': (lambda k=k, l=l: globals()[k](l)) for k in [f't{i}' for i in range(169, 175)] for l in ['en', 'ko']}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
