"""12/17 오후 핀 6·7차 중 GPU 없이 되는 것(T157~T168), 한·영.
 T157 거친 붓 띠 + 기울인 스포츠 글자   T158 등각(아이소메트릭)으로 누운 글자 덩어리 + 두께   T159 휘어진 체크 + 물결 띠 + 꼬리 손글씨
 T160 거대 따옴표·괄호 + 반투명 형광 상자   T161 끈적 부푼 글자(흘러내림·방울 빛)   T162 번지는 동심원 빛 + 기울인 숫자
 T163 신스웨이브 격자 바닥 + 해 + 화면 틀   T164 아주 가늘고 긴 세리프 + 돌린 글자 + 밀랍 도장   T165 세로 막대로 번지는 신호 글자
 T166 손으로 그린 흔들리는 굵은 글자(속 선)   T167 픽셀 입체 글자(계단 옆면)   T168 글자가 상자 두 면을 감싸는 원근
python3 scripts/lettering/b157.py [t157en ...]"""
from kit import *
from b145 import TM, field, crisp, bezier, taper, YY, XX
from b137 import lit
from photo1217b import drips
from fonts17b import glow

KO = lambda lang, en, ko: en if lang == 'en' else ko
def shear_m(m, k, cy=H / 2): return cv2.warpAffine(m, np.float32([[1, -k, k * cy], [0, 1, 0]]), (W, H))
def dil(m, r): return cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)))

# ---------- T157 거친 붓 띠 + 기울인 스포츠 글자 ----------
def brush_band(p0, p1, w, seed):
    """마른 붓 한 번: 가장자리가 들쭉날쭉하고 결(빈 줄)이 있는 띠."""
    r = np.random.default_rng(seed); L = int(math.hypot(p1[0] - p0[0], p1[1] - p0[1])); ww = int(w * 1.6)
    yy = np.arange(ww, dtype=np.float32)[:, None] - ww / 2
    e1 = cv2.resize(r.uniform(-1, 1, (1, max(4, L // 60))).astype(np.float32), (L, 1), interpolation=cv2.INTER_CUBIC) * w * .12
    e2 = cv2.resize(r.uniform(-1, 1, (1, max(4, L // 60))).astype(np.float32), (L, 1), interpolation=cv2.INTER_CUBIC) * w * .12
    taperx = np.clip(np.minimum(np.arange(L) / (L * .08), (L - np.arange(L)) / (L * .2)), 0, 1)[None, :] ** .5
    band = ((yy > -w / 2 * taperx + e1) & (yy < w / 2 * taperx + e2)).astype(np.float32)
    streak = cv2.resize(r.random((max(4, ww // 3), 10)).astype(np.float32), (L, ww), interpolation=cv2.INTER_LINEAR)
    band *= (streak > .22 + .5 * (1 - taperx)).astype(np.float32)
    ang = math.degrees(math.atan2(p1[1] - p0[1], p1[0] - p0[0])); M = cv2.getRotationMatrix2D((0, ww / 2), -ang, 1); M[0, 2] += p0[0]; M[1, 2] += p0[1] - ww / 2
    return cv2.GaussianBlur(cv2.warpAffine(band, M, (W, H)), (0, 0), .8)

def t157(lang):
    cv = canvas('#0c0c0c'); R = '#e0231c'; f = KO(lang, 'Montserrat-W900', 'BlackHanSans-Regular')
    bgw = KO(lang, 'FINALS', '결승전')
    for i in range(4): paint(cv, shear_m(tm(bgw, f, (-60, 60 + i * 390, 1320, 360), 3), .22) * .16, '#ffffff')
    for k, (a, b, w) in enumerate([((-40, 520), (1240, 300), 230), ((-60, 980), (1260, 760), 200), ((80, 1300), (1150, 1130), 120)]): paint(cv, brush_band(a, b, w, k + 3), R)
    t1 = shear_m(tm(KO(lang, 'GAME', '결승'), f, (110, 300, 980, 360), 2.2), .24, 480); t2 = shear_m(tm(KO(lang, 'DAY', '당일'), f, (160, 680, 920, 380), 2.2), .24, 870)
    t = np.maximum(t1, t2); t = t * np.clip(1.2 - distress(t, 7, .02, .3, 30, .35) * 0 - (noise(3, 2, 4) > .78) * .9, 0, 1)
    paint(cv, cv2.GaussianBlur(cv2.warpAffine(t, np.float32([[1, 0, 14], [0, 1, 14]]), (W, H)), (0, 0), 6) * .8, '#000000'); paint(cv, t, '#f6f6f2')
    r = np.random.default_rng(57)
    for _ in range(140):
        x, y, s = r.uniform(0, W), r.uniform(0, H), r.uniform(1, 9) ** 1.3; paint(cv, disc(x, y, s) * (r.random() < .5), R if r.random() < .7 else '#f6f6f2')
    paint(cv, rrect(330, 150, 870, 220, 35), '#f6f6f2'); T(cv, KO(lang, 'CITY LEAGUE · FINALS', '동네 리그 · 결승'), 600, 186, 30, '#0c0c0c', KO(lang, 'Montserrat-W900', 'BlackHanSans-Regular'), 'mm', .08)
    paint(cv, poly([(170, 1380), (1040, 1340), (1060, 1450), (190, 1490)]), R)
    T(cv, KO(lang, 'SAT 14:00 · RIVERSIDE COURT', '토 오후 2시 · 강변 코트'), 615, 1418, 44, '#f6f6f2', KO(lang, 'Montserrat-W900', 'BlackHanSans-Regular'), 'mm')
    grain(cv, 14); save(cv, f't157-sport-brush-{lang}')

# ---------- T158 등각으로 누운 글자 덩어리 ----------
def t158(lang):
    cv = canvas('#141414'); f = KO(lang, 'ArchivoBlack-Regular', 'BlackHanSans-Regular')
    flat = np.zeros((H, W), np.float32)
    for i, w in enumerate(KO(lang, ['SLOW', 'DOWN', 'TODAY'], ['천천히', '쉬어요'])): flat = np.maximum(flat, tm(w, f, KO(lang, (300, 420 + i * 260, 600, 240), (280, 470 + i * 360, 640, 300)), 3))
    flat = crisp(flat)
    M = np.float32([[.87, .87 * .55, 0], [-.5, .5 * 1.1, 0]]); c = np.array([600, 800], np.float32); M[:, 2] = c - M[:, :2] @ c
    top = cv2.warpAffine(flat, M, (W, H)); ol = dil(top, 9)
    for d in range(KO(lang, 46, 30), 0, -2): paint(cv, cv2.warpAffine(ol, np.float32([[1, 0, 0], [0, 1, d]]), (W, H)), '#7d0d12' if d > 6 else '#b3151d')
    paint(cv, ol, '#d61f26')
    knit = .82 + .18 * np.sin(XX / 3.2 + YY / 3.2) * np.sin(XX / 3.2 - YY / 3.2) + .1 * (noise(2, 1, 5) - .5)
    col = np.clip(np.array([244, 242, 236], np.float32) * knit[..., None], 0, 255); a = top[..., None]; cv[:] = cv * (1 - a) + col * a
    hf = KO(lang, 'Montserrat-W600', 'GothicA1-Bold')
    T(cv, KO(lang, 'Step-by-step guide', '하나씩 따라 하기'), 600, 120, 26, '#cfcfcf', hf, 'mm')
    T(cv, KO(lang, 'A ten-minute evening routine', '저녁 10분 쉬는 법'), 600, 1360, 30, '#f2f2f2', hf, 'mm'); T(cv, KO(lang, 'slowdown.example', '쉬어요.kr'), 600, 1410, 26, '#a0a0a0', hf, 'mm')
    T(cv, KO(lang, 'calm_doodles', '쉼표_낙서'), 70, 1530, 22, '#8a8a8a', hf); T(cv, '10 / 10', 1130, 1530, 22, '#8a8a8a', hf, 'ra')
    grain(cv, 6); save(cv, f't158-isometric-{lang}')

# ---------- T159 휘어진 체크 + 물결 띠 + 꼬리 손글씨 ----------
def t159(lang):
    sq = 70; cx1, cy1, cx2, cy2 = 180, 260, 1000, 1360
    def swirl(cx, cy, s, rad):
        dx, dy = XX - cx, YY - cy; r = np.sqrt(dx * dx + dy * dy); a = s * np.exp(-r / rad); c, si = np.cos(a), np.sin(a)
        return cx + dx * c - dy * si, cy + dx * si + dy * c
    x1, y1 = swirl(cx1, cy1, 3.2, 330); x2, y2 = swirl(cx2, cy2, -3.2, 360)
    w1 = np.exp(-np.hypot(XX - cx1, YY - cy1) / 500); w2 = np.exp(-np.hypot(XX - cx2, YY - cy2) / 500)
    mx = XX + (x1 - XX) * w1 / (w1 + w2 + .3) + (x2 - XX) * w2 / (w1 + w2 + .3); my = YY + (y1 - YY) * w1 / (w1 + w2 + .3) + (y2 - YY) * w2 / (w1 + w2 + .3)
    chk = (((np.floor(mx / sq) + np.floor(my / sq)) % 2) == 0).astype(np.float32); chk = cv2.GaussianBlur(chk, (0, 0), 1)
    cv = canvas('#f6a3b0'); paint(cv, chk, '#e5262d'); cv *= (.9 + .12 * noise(4, 2, 3))[..., None]
    t = np.linspace(0, 1, 200); top = [(60 + 1080 * u, 360 + 40 * math.sin(u * 7) - 160 * u) for u in t]; bot = [(60 + 1080 * u, 1260 + 40 * math.sin(u * 7 + 1) - 160 * u) for u in t]
    band = poly(top + bot[::-1]); paint(cv, cv2.GaussianBlur(cv2.warpAffine(band, np.float32([[1, 0, 10], [0, 1, 14]]), (W, H)), (0, 0), 10) * .5, '#5a0a10'); paint(cv, band, '#f7e07a')
    ink = '#1d2fa8'; sf = KO(lang, 'Lobster-Regular', 'EastSeaDokdo-Regular')
    lines = KO(lang, [('2027,', 200, 380), ('What a', 130, 560), ('Beautiful', 230, 750), ('Plot Twist!', 230, 990)], [('2027,', 200, 400), ('올해는', 200, 600), ('멋진', 260, 820), ('반전!', 270, 1060)])
    m = np.zeros((H, W), np.float32)
    for s_, sz, y in lines: m = np.maximum(m, TM(s_, 600, y, sz, sf, 'mm', 8))
    if lang == 'ko': m = dil(m, 3)
    tail = bezier([(880, 1110), (1000, 1150), (700, 1190), (260, 1150)]); m = np.maximum(m, cv2.warpAffine(taper(tail, 16, 3), cv2.getRotationMatrix2D((600, 1100), 8, 1), (W, H)))
    paint(cv, m, ink); grain(cv, 10); save(cv, f't159-plot-twist-{lang}')

# ---------- T160 거대 따옴표·괄호 + 반투명 형광 상자 ----------
def t160(lang):
    cv = canvas('#ecebe7'); ink = '#111111'; G = '#3dff5a'; f = KO(lang, 'Anton-Regular', 'BlackHanSans-Regular')
    paint(cv, tm(KO(lang, 'NEW', '작가'), f, (40, 120, 1120, 640), 2.6), ink); paint(cv, tm(KO(lang, 'VOICES', '모집'), f, (40, 820, 1120, 640), 2.6), ink)
    q1 = TM('“', 0, 0, 900, 'Anton-Regular'); q2 = TM('”', 0, 0, 900, 'Anton-Regular')
    def place_(m, x, y):
        ys, xs = np.nonzero(m > .3); return cv2.warpAffine(m, np.float32([[1, 0, x - xs.min()], [0, 1, y - ys.min()]]), (W, H))
    paint(cv, place_(q1, 20, 560), G); paint(cv, place_(q2, 960, 560), G)
    for x, ch in [(150, '('), (965, ')')]:
        b = TM(ch, 0, 0, 380, 'Anton-Regular'); paint(cv, place_(b, x, 600), G)
    box = rect(260, 640, 940, 900); paint(cv, cv2.GaussianBlur(cv2.warpAffine(box, np.float32([[1, 0, 10], [0, 1, 12]]), (W, H)), (0, 0), 10) * .35, '#000000'); paint(cv, box * .94, '#b9ffc8'); paint(cv, stroke(box, 4), ink)
    T(cv, KO(lang, 'How do machines see the river?', '기계는 강을 어떻게 볼까?'), 290, 680, KO(lang, 33, 40), ink, KO(lang, 'Montserrat-W800', 'GothicA1-Black'))
    T(cv, KO(lang, '기계는 강을 어떻게 볼까?', 'How do machines see the river?'), 290, 740, KO(lang, 34, 30), ink, KO(lang, 'GothicA1-Bold', 'Montserrat-W800'))
    paint(cv, rect(260, 860, 940, 900), G); T(cv, KO(lang, 'OPEN CALL', '작가 모집'), 290, 880, 26, ink, KO(lang, 'Montserrat-W900', 'BlackHanSans-Regular'), 'lm'); T(cv, '27.03.2027', 910, 880, 26, ink, 'Montserrat-W900', 'rm')
    sf = KO(lang, 'Montserrat-W600', 'GothicA1-Bold')
    for (x, y, s_) in [(60, 60, KO(lang, 'Artist residency\nby the riverside', '강가 작업실\n입주 작가')), (900, 60, KO(lang, 'Deadline\n27 March', '마감\n3월 27일')), (60, 1500, KO(lang, 'Host: Riverside Lab', '주최: 강가 연구소')), (900, 1500, KO(lang, 'river.example', '강가.kr'))]:
        paint(cv, TM(s_, x, y, 22, sf, lead=1.25), ink)
    grain(cv, 6); save(cv, f't160-quote-brackets-{lang}')

# ---------- T161 끈적 부푼 글자 ----------
def t161(lang):
    cv = canvas('#2a0f3d'); f = KO(lang, 'BagelFatOne-Regular', 'BlackHanSans-Regular'); r = np.random.default_rng(61)
    m = np.zeros((H, W), np.float32)
    for i, w in enumerate(KO(lang, ['BLOB', 'BLOB', 'BASH'], ['말랑', '말랑', '파티'])): m = np.maximum(m, tm(w, f, (170 + (i % 2) * 40, 260 + i * 330, 860, 300), 2.2))
    m = crisp(cv2.GaussianBlur(dil(m, 6), (0, 0), 4))
    d = drips(m, 61, 18, (40, 150)); body = np.maximum(m, d)
    paint(cv, dil(body, 26), '#6a1fa0'); paint(cv, dil(body, 12), '#123d0c')
    dist = cv2.distanceTransform((body > .5).astype(np.uint8), cv2.DIST_L2, 5); hmap = np.sqrt(np.clip(dist / 30, 0, 1)) * 40
    L = lit(cv2.GaussianBlur(hmap, (0, 0), 3)); col = hexc('#8fe31b') * (.45 + .75 * L[..., None]); a = body[..., None]; cv[:] = cv * (1 - a) + np.clip(col, 0, 255) * a
    ys, xs = np.nonzero(dist > 14)
    for i in r.choice(len(xs), 60, replace=False):
        x, y = xs[i], ys[i]; e = np.zeros((H, W), np.float32); cv2.ellipse(e, (int(x), int(y)), (int(r.uniform(4, 11)), int(r.uniform(3, 7))), -30, 0, 360, 1, -1, cv2.LINE_AA); paint(cv, e * body * .85, '#f4ffd8')
    for _ in range(14):
        paint(cv, star4(r.uniform(40, 1160), r.uniform(40, 1560), r.uniform(10, 24)), '#f7f3c8')
    paint(cv, rrect(220, 120, 980, 200, 40), '#f7f3c8'); T(cv, KO(lang, 'A GOOEY HALLOWEEN', '끈적한 핼러윈 파티'), 600, 160, 34, '#2a0f3d', KO(lang, 'Montserrat-W900', 'BlackHanSans-Regular'), 'mm', .1)
    paint(cv, dil(rrect(240, 1360, 960, 1450, 45), 0), '#8fe31b'); paint(cv, stroke(rrect(240, 1360, 960, 1450, 45), 8), '#6a1fa0')
    T(cv, KO(lang, 'OCT 31 · SLIME LAB', '10월 31일 · 슬라임 연구소'), 600, 1405, 38, '#2a0f3d', KO(lang, 'Montserrat-W900', 'BlackHanSans-Regular'), 'mm')
    grain(cv, 6); save(cv, f't161-slime-puffy-{lang}')

# ---------- T162 번지는 동심원 빛 ----------
def t162(lang):
    cv = canvas('#04030a'); cx, cy = 600, 760; rr = np.hypot(XX - cx, (YY - cy) * 1.08)
    ring = np.exp(-((rr - 430) / 120) ** 2) * 1.0 + np.exp(-((rr - 600) / 60) ** 2) * .35 + np.exp(-((rr - 260) / 40) ** 2) * .25
    ring *= (.85 + .3 * noise(60, 2, 2)); paint(cv, np.clip(ring, 0, 1), '#6a4cff'); paint(cv, np.clip(ring - .55, 0, 1) * 1.6, '#c9b8ff')
    paint(cv, np.clip(1 - rr / 330, 0, 1) ** .6, '#04030a')
    t = shear_m(tm('2027', 'Montserrat-W900', (370, 640, 460, 170), 2.2), .18, 725); glow(cv, t, '#7fb2ff', 16, .5); paint(cv, t, '#9cc4ff')
    T(cv, KO(lang, 'A YEAR IN ROTATION', '한 해 동안 돌려 들은 노래'), 600, 860, 22, '#b9c9ff', KO(lang, 'Montserrat-W600', 'GothicA1-Bold'), 'mm', .2)
    T(cv, KO(lang, '2027 WRAPPED', '2027 결산'), 600, 90, 22, '#8f8fb8', KO(lang, 'Montserrat-W600', 'GothicA1-Bold'), 'mm', .3)
    T(cv, KO(lang, 'Ninthe', '아홉째'), 600, 1490, 44, '#e9e6ff', KO(lang, 'PlayfairDisplay-W700', 'NanumMyeongjo-ExtraBold'), 'mm')
    T(cv, '1/10', 70, 60, 26, '#cfcfe8', 'Montserrat-W800'); grain(cv, 9); save(cv, f't162-glow-rings-{lang}')

# ---------- T163 신스웨이브 격자 + 해 + 화면 틀 ----------
def t163(lang):
    cv = canvas('#12061f'); hz = 900; P = '#ff2fa8'; C = '#3ff0ff'
    t = np.clip((YY - 200) / (hz - 200), 0, 1)[..., None]; cv[:] = cv * (1 - t * .0) + (hexc('#3a0a52') * t + hexc('#12061f') * (1 - t)) * 1
    sun = disc(600, hz - 30, 250) * (YY < hz); cuts = ((YY > hz - 160) & (((YY - (hz - 160)) // 18) % 2 == 1)).astype(np.float32); sun = sun * (1 - cuts)
    tt = np.clip((YY - (hz - 280)) / 280, 0, 1)[..., None]; col = hexc('#ffd23f') * (1 - tt) + hexc('#ff2f6d') * tt; a = sun[..., None]; cv[:] = cv * (1 - a) + col * a
    g = np.zeros((H, W), np.float32)
    for k in range(-12, 13): cv2.line(g, (600, hz), (int(600 + k * 260), H), 1, 2, cv2.LINE_AA)
    for i in range(1, 16): y = int(hz + (H - hz) * (i / 15) ** 2.2); cv2.line(g, (0, y), (W, y), 1, 2, cv2.LINE_AA)
    g *= (YY >= hz); glow(cv, g, P, 6, .6); paint(cv, g, P)
    fr = np.zeros((H, W), np.float32); cv2.rectangle(fr, (150, 330), (1050, 1180), 1, 3, cv2.LINE_AA); paint(cv, fr, P)
    for x in (70,): paint(cv, rect(x, 330, x + 50, 1180) * (((XX + YY) // 22) % 2 == 0), P)
    v = TM(KO(lang, 'MIDNIGHT ROUTE', '한밤 국도'), 600, 800, 64, KO(lang, 'Audiowide-Regular', 'BlackHanSans-Regular'), 'mm', -90); paint(cv, stroke(cv2.warpAffine(v, np.float32([[1, 0, 510], [0, 1, -50]]), (W, H)), 3), P)
    T(cv, KO(lang, 'FUTURISTIC', '미래로'), 70, 120, 30, '#f4e9ff', 'Audiowide-Regular' if lang == 'en' else 'GothicA1-Black'); T(cv, KO(lang, 'RETRO', '복고'), 1130, 120, 30, '#f4e9ff', 'Audiowide-Regular' if lang == 'en' else 'GothicA1-Black', 'ra')
    tt_ = tm(KO(lang, 'NIGHT DRIVE', '밤 드라이브'), KO(lang, 'Audiowide-Regular', 'BlackHanSans-Regular'), (70, 170, 1060, 130), 3); glow(cv, tt_, C, 10, .5); paint(cv, tt_, '#f4fbff')
    box = np.zeros((H, W), np.float32); cv2.rectangle(box, (150, 1260), (1050, 1500), 1, 3, cv2.LINE_AA); paint(cv, box, P)
    para(cv, KO(lang, 'A synth playlist for empty highways: twelve tracks, one long road, no destination until sunrise.', '텅 빈 국도를 위한 신스 음악 목록. 열두 곡, 긴 길 하나, 해 뜰 때까지 목적지 없음.'), 190, 1300, 24, '#e9dcff', KO(lang, 'SpaceMono-Regular', 'GothicA1-Bold'), 620)
    for k in range(4): paint(cv, ring(None, 960, 1380, 30 + k * 16, 2), C)
    grain(cv, 7); save(cv, f't163-synth-grid-{lang}')

# ---------- T164 가늘고 긴 세리프 + 돌린 글자 + 밀랍 도장 ----------
def seal(cv, cx, cy, r, letter, base='#b98a4e'):
    rng = np.random.default_rng(cx); th = np.linspace(0, 2 * math.pi, 60); rad = r * (1 + .07 * np.sin(th * 5 + 1) + .05 * rng.uniform(-1, 1, 60))
    m = cv2.GaussianBlur(poly([(cx + a * math.cos(t), cy + a * math.sin(t)) for a, t in zip(rad, th)]), (0, 0), 1.5)
    emb = ring(None, cx, cy, r * .72, 6) + TM(letter, cx, cy, int(r * .9), 'CormorantGaramond-W700', 'mm')
    hm = cv2.GaussianBlur(m * 30 - np.clip(emb, 0, 1) * 10, (0, 0), 3); L = lit(hm)
    col = hexc(base) * (.5 + .7 * L[..., None]); a = m[..., None]; paint(cv, cv2.GaussianBlur(cv2.warpAffine(m, np.float32([[1, 0, 8], [0, 1, 10]]), (W, H)), (0, 0), 8) * .6, '#000000'); cv[:] = cv * (1 - a) + np.clip(col, 0, 255) * a

def t164(lang):
    cv = canvas('#0b0b0b'); ink = '#f2efe8'; f = KO(lang, 'Italiana-Regular', 'GowunBatang-Regular')
    rows = KO(lang, ['NORTH', 'HARB', 'OR LIGHTS'], ['북쪽', '항구의', '불빛'])
    for i, w in enumerate(rows):
        mk = tm(w, f, (60, 60 + i * 170, 1080, 160), 4.5)
        if i == 1 and lang == 'en':
            ys, xs = np.nonzero(mk > .3); x1 = xs.max(); sub = mk.copy(); sub[:, :x1 - 210] = 0; mk[:, x1 - 210:] = 0
            cxs, cys = float(x1 - 105), float(ys.min() + ys.max()) / 2; mk = np.maximum(mk, cv2.warpAffine(sub, cv2.getRotationMatrix2D((cxs, cys), 90, 1), (W, H)))
        paint(cv, mk, ink)
    seal(cv, 1110, 560, 62, 'H')
    paint(cv, rect(0, 600, 590, 960), '#e9e6df')
    T(cv, KO(lang, 'MOON', '달의'), 300, 700, 90, '#0b0b0b', f, 'mm'); T(cv, KO(lang, 'RESONANCE', '울림'), 300, 830, 90, '#0b0b0b', f, 'mm')
    paint(cv, rect(610, 600, W, 960), '#1b1b1b'); T(cv, KO(lang, 'MOMENTO', '찰나'), 900, 660, 70, ink, f, 'mm')
    para(cv, KO(lang, 'Harbor Lights is a display serif for concert posters, record sleeves and quiet book covers.', '항구의 불빛은 공연 포스터, 음반 표지, 조용한 책 표지를 위한 제목용 세리프입니다.'), 650, 730, 20, '#bdbab2', KO(lang, 'Montserrat-W400', 'GothicA1-Regular'), 500)
    for i, w in enumerate(KO(lang, ['MARGO', 'ELLEN ROCK', 'SALTMARSH'], ['바다', '소금밭', '등대지기'])): paint(cv, tm(w, f, (60, 1010 + i * 180, 1080, 165), 4.5), ink)
    seal(cv, 1120, 1520, 56, 'S', '#a8763a')
    for i, s_ in enumerate(KO(lang, ['PRESET', 'DISPLAY SERIF', 'FREE FOR PERSONAL USE'], ['견본', '제목용 세리프', '개인 사용 무료'])): T(cv, s_, 30, 500 + i * 150, 14, '#7a7770', 'Montserrat-W600' if lang == 'en' else 'GothicA1-Bold')
    grain(cv, 5); save(cv, f't164-thin-serif-seal-{lang}')

# ---------- T165 세로 막대로 번지는 신호 글자 ----------
def t165(lang):
    cv = canvas('#060806'); f = KO(lang, 'Orbitron-W900', 'BlackHanSans-Regular'); m = tm(KO(lang, 'PULSE', '파동'), f, (190, 620, 820, 230), 3)
    bars = ((XX.astype(np.int32) // 9) % 2 == 0).astype(np.float32); mb = m * bars
    gain = .3 + 1.2 * cv2.resize(np.random.default_rng(5).random((1, 60)).astype(np.float32), (W, H), interpolation=cv2.INTER_LINEAR) * np.exp(-((XX - 600) / 420) ** 2)
    k = np.exp(-np.abs(np.arange(-260, 261)) / 55).astype(np.float32)[:, None]; k /= k.max()
    streak = cv2.filter2D(mb, -1, k / 40) * gain; streak = np.clip(streak, 0, 1)
    paint(cv, np.clip(cv2.GaussianBlur(streak, (0, 0), 3) * 1.1, 0, 1), '#2f7a0e'); paint(cv, streak * bars * .55, '#9cff3a')
    paint(cv, m, '#2f6b1a'); paint(cv, mb, '#e2ff9a'); glow(cv, m, '#9cff3a', 10, .35)
    T(cv, KO(lang, 'SOUND LAB', '소리 연구소'), 600, 1180, 24, '#9cff3a', KO(lang, 'Montserrat-W800', 'GothicA1-Bold'), 'mm', .25)
    T(cv, KO(lang, 'SINCE 2027', '2027년부터'), 600, 1220, 24, '#9cff3a', KO(lang, 'Montserrat-W800', 'GothicA1-Bold'), 'mm', .25)
    grain(cv, 6); save(cv, f't165-signal-bars-{lang}')

# ---------- T166 손으로 그린 흔들리는 굵은 글자 ----------
def t166(lang):
    cv = canvas('#ffd91a'); ink = '#151515'; f = KO(lang, 'ArchivoBlack-Regular', 'BlackHanSans-Regular')
    dx = field(66, 18, 24, 7); dy = field(67, 18, 24, 7)
    def wob(m): return crisp(cv2.remap(m, XX + dx, YY + dy, cv2.INTER_LINEAR))
    def arc_(m, cy, amt):
        return cv2.remap(m, XX, YY - amt * (1 - ((XX - 600) / 600) ** 2) + amt * .5, cv2.INTER_LINEAR)
    parts = [(KO(lang, 'SPRING', '봄맞이'), (80, 130, 1040, 250), 40), (KO(lang, 'SWAP', '옷 교환'), (140, 390, 920, 260), -10), (KO(lang, '30%', '3벌'), (110, 780, 980, 330), 0), (KO(lang, 'FREE ENTRY', '입장 무료'), (120, 1140, 960, 120), 0)]
    for w, box, amt in parts:
        m = wob(arc_(tm(w, f, box, 2.4), 0, amt)); paint(cv, m, ink)
        inner = stroke(cv2.erode((m > .5).astype(np.float32), np.ones((15, 15), np.uint8)), 3); paint(cv, inner * .9, '#ffd91a')
    paint(cv, rect(120, 700, 1080, 708), ink); paint(cv, rect(120, 1110, 1080, 1118), ink)
    T(cv, KO(lang, 'bring 3, take 3 · Sat at the library', '세 벌 가져오고 세 벌 가져가요 · 토요일 도서관'), 600, 1320, 34, ink, KO(lang, 'Montserrat-W800', 'GothicA1-Black'), 'mm')
    T(cv, KO(lang, 'swap.example', '옷교환.kr'), 600, 1400, 60, ink, KO(lang, 'ArchivoBlack-Regular', 'BlackHanSans-Regular'), 'mm')
    for (x, y) in [(90, 1500), (1110, 120), (1100, 1500)]: paint(cv, stroke(star4(x, y, 46), 6), ink)
    grain(cv, 5); save(cv, f't166-wobbly-hand-{lang}')

# ---------- T167 픽셀 입체 글자 ----------
def pixelate(m, s=16):
    small = cv2.resize(m, (W // s, H // s), interpolation=cv2.INTER_AREA); return cv2.resize((small > .45).astype(np.float32), (W, H), interpolation=cv2.INTER_NEAREST)

def t167(lang):
    cv = canvas('#0e1a5a'); f = KO(lang, 'PressStart2P-Regular', 'BlackHanSans-Regular')
    m = np.maximum(pixelate(tm(KO(lang, 'LEVEL', '레벨'), f, (160, 330, 880, 300), 2.5)), pixelate(tm(KO(lang, 'UP!', '업!'), f, (260, 700, 680, 330), 2.5)))
    for d in range(64, 0, -16):
        sh = cv2.warpAffine(m, np.float32([[1, 0, d * .5], [0, 1, d]]), (W, H)); paint(cv, sh, ['#7a1f0a', '#a83213', '#d24a18', '#f06a1c'][min(3, d // 16 - 1)])
    t = np.clip((YY - 330) / 700, 0, 1)[..., None]; col = hexc('#fff176') * (1 - t) + hexc('#ffb300') * t; a = m[..., None]; cv[:] = cv * (1 - a) + col * a
    hl = m * (1 - np.roll(m, 16, 0)); paint(cv, hl * .8, '#ffffff'); paint(cv, stroke(m, 4) * .5, '#5a1a08')
    r = np.random.default_rng(67)
    for _ in range(12):
        x, y = int(r.uniform(40, 1160)), int(r.uniform(40, 1560))
        if 300 < y < 1100 and 120 < x < 1080: continue
        T(cv, '*', x, y, 70, '#dfe8ff', 'PressStart2P-Regular', 'mm')
    T(cv, KO(lang, 'GAME NIGHT IN PIXELS', '픽셀 게임의 밤'), 600, 180, 30, '#dfe8ff', KO(lang, 'PressStart2P-Regular', 'BlackHanSans-Regular'), 'mm')
    T(cv, KO(lang, 'FRI 8PM · ARCADE BAR', '금 밤 8시 · 오락실 바'), 600, 1300, 30, '#dfe8ff', KO(lang, 'PressStart2P-Regular', 'BlackHanSans-Regular'), 'mm')
    grain(cv, 4); save(cv, f't167-pixel-3d-{lang}')

# ---------- T168 글자가 상자 두 면을 감싸는 원근 ----------
def t168(lang):
    cv = canvas('#141414'); Y = '#d7e636'; f = KO(lang, 'Oswald-W700', 'BlackHanSans-Regular')
    left = np.float32([[160, 380], [600, 560], [600, 1380], [160, 1150]]); right = np.float32([[600, 560], [1060, 360], [1060, 1140], [600, 1380]])
    words = KO(lang, ['ALWAYS', 'BETTER', 'EVERY', 'CHALLENGE', 'NEVER', 'SETTLE'], ['언제나', '한 걸음', '더 멀리', '포기는', '없다', '끝까지'])
    flat = np.zeros((H, W), np.float32)
    for i, w in enumerate(words): flat = np.maximum(flat, tm(w, f, (40, 40 + i * 255, 1120, 240), 3))
    half = flat.copy(); src = np.float32([[0, 0], [600, 0], [600, H], [0, H]]); src2 = np.float32([[600, 0], [1200, 0], [1200, H], [600, H]])
    lm = flat * (XX < 600); rm = flat * (XX >= 600)
    L = cv2.warpPerspective(lm, cv2.getPerspectiveTransform(src, left), (W, H)); R = cv2.warpPerspective(rm, cv2.getPerspectiveTransform(src2, right), (W, H))
    paint(cv, L, '#b2bf2c'); paint(cv, R, Y)
    T(cv, KO(lang, 'BETTER', '더 멀리'), 70, 1470, 36, '#f2f2f2', KO(lang, 'Rye-Regular', 'BlackHanSans-Regular'))
    para(cv, KO(lang, '"Perspective turns a flat page into a place: depth, space and a direction to walk."', '"원근은 평평한 종이를 하나의 장소로 바꾼다: 깊이, 공간, 걸어갈 방향."'), 70, 1520, 18, '#bdbdbd', KO(lang, 'Montserrat-W600', 'GothicA1-Bold'), 700)
    T(cv, KO(lang, 'PERSPECTIVE / VOL. 01', '원근 / 1호'), 1130, 60, 18, '#8a8a8a', KO(lang, 'Montserrat-W600', 'GothicA1-Bold'), 'ra')
    grain(cv, 5); save(cv, f't168-box-wrap-{lang}')

JOBS = {f'{k}{l}': (lambda k=k, l=l: globals()[k](l)) for k in [f't{i}' for i in range(157, 169)] for l in ['en', 'ko']}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
