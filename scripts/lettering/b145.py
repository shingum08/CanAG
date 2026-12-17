"""12/17 오후 핀 20장(5차) 중 GPU 없이 되는 12가지(T145~T156), 한·영.
 T145 녹아 흐르는 글자(작은 글도 같은 흐름에 휨)   T146 쪼갠 거대 단어 + 틈에 이름   T147 대각선 + 선을 따라 누운 작은 글
 T148 벽에 집게로 건 포스터(잘린 거대 글자)   T149 초점 흐린 세리프(-b: 또렷한 기울인 세리프)   T150 한 글자씩 쌓아 가기 + 위로 끌린 자국
 T151 아치 슬랩 + 꼬리 손글씨(야구단 문장)   T152 꽃으로 바꾼 글자 + 글자표   T153 세리프 목록 + 흩뿌린 색 조각
 T154 세로로 긴 세리프 + 가로지르는 손글씨 + 풀 그림   T155 흩어진 명함 더미   T156 겹친 종이 카드(주사선 결)
python3 scripts/lettering/b145.py [t145en t145ko ...]"""
from kit import *
from fonts12 import flower

KO = lambda lang, en, ko: en if lang == 'en' else ko
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)

def TM(text, x, y, size, font, anchor='la', rot=0.0, track=0.0, lead=1.15):
    """글을 칠하지 않고 마스크로(여러 줄·회전). 회전 중심은 (x, y)."""
    tmp = np.zeros((H, W, 3), np.float32)
    for i, l in enumerate(text.split('\n')): T(tmp, l, x, int(y + i * size * lead), size, '#ffffff', font, anchor, track)
    m = tmp[..., 0] / 255
    if rot: m = cv2.warpAffine(m, cv2.getRotationMatrix2D((x, y), rot, 1.0), (W, H))
    return m

def field(seed, gw, gh, amp):
    r = np.random.default_rng(seed); g = r.uniform(-1, 1, (gh, gw)).astype(np.float32)
    return cv2.resize(g, (W, H), interpolation=cv2.INTER_CUBIC) * amp

def crisp(m, k=4): return np.clip((m - .5) * k + .5, 0, 1)

def bezier(p, n=120):
    t = np.linspace(0, 1, n)[:, None]; p = [np.array(q, np.float32) for q in p]
    return ((1 - t) ** 3 * p[0] + 3 * (1 - t) ** 2 * t * p[1] + 3 * (1 - t) * t * t * p[2] + t ** 3 * p[3])

def taper(pts, w0, w1):
    """굵기가 w0→w1로 변하는 획(꼬리·가지)."""
    L, R = [], []
    for i in range(len(pts)):
        a, b = pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)]; d = b - a; d = d / (np.hypot(*d) + 1e-6); n = np.array([-d[1], d[0]])
        w = w0 + (w1 - w0) * i / (len(pts) - 1); L.append(pts[i] + n * w / 2); R.append(pts[i] - n * w / 2)
    return poly([tuple(p) for p in L + R[::-1]])

def free_spot(occ, tw, th, region, rng, tries=4000, pad=14):
    x0, y0, x1, y1 = region
    for _ in range(tries):
        x = int(rng.uniform(x0, x1 - tw)); y = int(rng.uniform(y0, y1 - th))
        if occ[max(0, y - pad):y + th + pad, max(0, x - pad):x + tw + pad].max() < .05: return x, y
    return None

# ---------- T145 녹아 흐르는 글자 ----------
def t145(lang):
    bg, ink = KO(lang, ('#ffb3d1', '#1d0f2b'), ('#46d1c4', '#0c1a1c'))
    cv = canvas(bg); m = np.zeros((H, W), np.float32)
    rows = KO(lang, ['ve', 'lv', 'et'], ['여름', '재즈']); font = KO(lang, 'ArchivoBlack-Regular', 'BlackHanSans-Regular')
    top, bot = 190, 1330; rh = (bot - top) / len(rows)
    for i, w in enumerate(rows): m = np.maximum(m, tm(w, font, (110, int(top + i * rh), 980, int(rh) - 16), 4.0))
    hf, sf = 'Anton-Regular', KO(lang, 'Anton-Regular', 'BlackHanSans-Regular')
    s = np.zeros((H, W), np.float32)
    s = np.maximum(s, TM(KO(lang, 'FRI\n14\nFEB', '금\n7월\n18일'), 90, 60, 62, sf, lead=.95))
    s = np.maximum(s, TM(KO(lang, 'SOUL\nNIGHT', '여름밤\n공연'), 1110, 60, 62, sf, 'ra', lead=.95))
    s = np.maximum(s, TM(KO(lang, '9:00PM', '밤 9시'), 80, 1000, 64, sf, 'la', 90))
    r_ = TM(KO(lang, 'BY RUSTY RECORDS', '골목 레코드 주최'), 600, 800, 44, sf, 'mm', -90); s = np.maximum(s, cv2.warpAffine(r_, np.float32([[1, 0, 525], [0, 1, -60]]), (W, H)))
    s = np.maximum(s, TM(KO(lang, 'THE CELLAR', '지하 소극장'), 600, 1420, 120, sf, 'mm'))
    s = np.maximum(s, TM(KO(lang, 'DOORS OPEN EARLY\nBRING A FRIEND', '문은 일찍 열어요\n친구와 함께 오세요'), 1100, 1500, 22, KO(lang, 'Montserrat-W800', 'GothicA1-Bold'), 'ra'))
    a = KO(lang, 1, .6)
    dx = field(5, 4, 6, 95 * a) + 30 * a * np.sin(YY / 170 + XX / 400); dy = field(9, 4, 6, 70 * a) + 22 * a * np.sin(XX / 140)
    mx, my = XX + dx, YY + dy
    big = crisp(cv2.remap(m, mx, my, cv2.INTER_LINEAR)); sm = crisp(cv2.remap(s, XX + dx * .35, YY + dy * .35, cv2.INTER_LINEAR), 3)
    big = big * (1 - np.clip(cv2.GaussianBlur(cv2.dilate(sm, np.ones((23, 23), np.uint8)), (0, 0), 2), 0, 1))
    paint(cv, np.maximum(big, sm), ink); grain(cv, 6); save(cv, f't145-liquid-{lang}')

# ---------- T146 쪼갠 거대 단어 + 틈에 이름 ----------
def place_names(cv, occ, names, region, font, size, rng, ink):
    for nm in names:
        mk = TM(nm, 0, 0, size, font, lead=1.1); ys, xs = np.nonzero(mk > .3); tw, th = xs.max() + 2, ys.max() + 2
        p = free_spot(occ, tw, th, region, rng)
        if p is None: continue
        x, y = p; mm = cv2.warpAffine(mk, np.float32([[1, 0, x], [0, 1, y]]), (W, H)); paint(cv, mm, ink); occ[y:y + th, x:x + tw] = 1

def t146(lang):
    cv = canvas('#e4e4e0'); ink = '#111111'; rng = np.random.default_rng(46)
    A, B = KO(lang, ('LISBON', 'TURKU'), ('강릉바다', '여수밤바다'))
    font = KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'); sf = KO(lang, 'Montserrat-W600', 'GothicA1-Bold')
    occ = np.zeros((H, W), np.float32)
    for (word, box, half) in [(A, (-10, 10, 1220, 560), 0), (B, (24, 640, 640, 120), 0), (B, (-10, 820, 1220, 560), 1), (A, (520, 1430, 650, 120), 1)]:
        mk = tm(word, font, box, 6.0); paint(cv, mk, ink); occ = np.maximum(occ, cv2.dilate(mk, np.ones((9, 9), np.uint8)))
    paint(cv, rect(0, 796, W, 799), ink)
    for y0, y1 in [(0, 790), (806, H)]:
        info = KO(lang, ['LISBON_TURKU:\nQuiet Harbors', '20.3.–11.5.2027\nOpening 19.3., 18:00', 'Curated by\nAna Ruiz', 'Gallery Nord\nnord.example'],
                  ['강릉_여수:\n두 바다', '2027. 3. 20 – 5. 11\n여는 날 3. 19 저녁 6시', '기획\n윤바다', '갤러리 북쪽\n북쪽.kr'])
        names = KO(lang, ['Mira\nHolt', 'Juno\nArce', 'Teo\nValdés', 'Ines\nKawa', 'Rafa\nOduya', 'Lena\nBrook'], ['한소율', '도진우', '류하은', '백시온', '문이담', '고은채'])
        place_names(cv, occ, info, (20, y0 + 10, W - 20, y1 - 10), sf, 24, rng, ink)
        place_names(cv, occ, names, (20, y0 + 10, W - 20, y1 - 10), sf, 24, rng, ink)
    paint(cv, rect(1180, 0, 1183, H) * 0, ink); grain(cv, 5); save(cv, f't146-split-names-{lang}')

# ---------- T147 대각선 + 선을 따라 누운 작은 글 ----------
def t147(lang):
    cv = canvas('#efe9dc'); ink = '#24402e'
    if lang == 'en':
        paint(cv, TM('House', 120, 470, 330, 'Gloock-Regular', 'ls'), ink); paint(cv, TM('of', 560, 800, 300, 'DMSerifDisplay-Italic', 'ls'), ink)
        paint(cv, TM('Paper', 300, 1180, 330, 'Gloock-Regular', 'ls'), ink)
    else:
        paint(cv, TM('종이', 110, 520, 380, 'NanumMyeongjo-ExtraBold', 'ls'), ink)
        o = TM('의', 600, 830, 300, 'NanumMyeongjo-ExtraBold', 'ls'); o = cv2.warpAffine(o, np.float32([[1, -.18, .18 * 700], [0, 1, 0]]), (W, H)); paint(cv, o, ink)
        paint(cv, TM('집', 560, 1240, 420, 'NanumMyeongjo-ExtraBold', 'ls'), ink)
    p0, p1 = (40, 1040), (1160, 560); ang = math.degrees(math.atan2(p0[1] - p1[1], p1[0] - p0[0]))
    ln = np.zeros((H, W), np.float32); cv2.line(ln, p0, p1, 1, 4, cv2.LINE_AA); paint(cv, ln, ink)
    sf = KO(lang, 'Oswald-W500', 'GothicA1-Bold')
    a = KO(lang, 'HANDMADE STATIONERY\n3 PAPER WEIGHTS\nENDLESS NOTEBOOKS', '손으로 만든 문구\n종이 무게 세 가지\n끝없는 공책')
    b = KO(lang, 'PAPER SPECIMEN\nCOTTON & PULP\n2027', '종이 견본\n면과 펄프\n2027')
    def along(txt, t, off, anchor):
        x = p0[0] + (p1[0] - p0[0]) * t; y = p0[1] + (p1[1] - p0[1]) * t; nx, ny = math.sin(math.radians(ang)), math.cos(math.radians(ang))
        return TM(txt, int(x + nx * off), int(y + ny * off), 30, sf, anchor, ang, .06, 1.2)
    paint(cv, along(a, .14, -120, 'la'), ink); paint(cv, along(b, .74, 22, 'la'), ink)
    T(cv, KO(lang, 'Paper goods for slow writers', '천천히 쓰는 사람을 위한 종이'), 60, 1520, 26, ink, KO(lang, 'Oswald-W500', 'GothicA1-Bold'))
    T(cv, KO(lang, 'housepaper.example', '종이의집.kr'), 1140, 1520, 26, ink, KO(lang, 'Oswald-W500', 'GothicA1-Bold'), 'ra')
    grain(cv, 9); save(cv, f't147-diagonal-{lang}')

# ---------- T148 벽에 집게로 건 포스터 ----------
def poster148(lang):
    cv = canvas('#f4f2ec'); ink = '#111111'; f = KO(lang, 'Unbounded-W900', 'BlackHanSans-Regular')
    L = KO(lang, 'LUMA', '마을신문')
    boxes = KO(lang, [(520, -60, 760, 560), (-120, 480, 700, 540), (560, 600, 760, 540), (-40, 1100, 900, 580)], [(560, 10, 620, 470), (-50, 500, 600, 470), (590, 600, 610, 470), (80, 1110, 720, 500)])
    for ch, box in zip(L, boxes): paint(cv, tm(ch, f, box, 1.6), ink)
    bf = KO(lang, 'Montserrat-W600', 'GothicA1-Bold')
    para(cv, KO(lang, 'A small magazine about light, rooms and the people who keep the lamps on late.', '골목의 소식과 오래된 가게, 늦게까지 불을 켜 두는 이웃의 이야기를 담는 작은 신문.'), 60, 70, 28, ink, bf, 400)
    T(cv, KO(lang, 'Issue #3', '제3호'), 60, 290, 64, ink, KO(lang, 'Montserrat-W900', 'BlackHanSans-Regular')); T(cv, KO(lang, 'March — 2027', '2027년 3월'), 60, 370, 52, ink, KO(lang, 'Montserrat-W900', 'BlackHanSans-Regular'))
    para(cv, KO(lang, 'Inside: night shops, window light, a map of lamps.', '이번 호: 밤 가게, 창문 불빛, 가로등 지도.'), 780, 1000, 24, ink, bf, 360)
    T(cv, KO(lang, 'ISSN 0000-0003', '값 3,000원'), 780, 1120, 24, ink, bf)
    return cv

def t148(lang):
    p = poster148(lang); p = cv2.resize(p, (690, 920), interpolation=cv2.INTER_AREA)
    cv = canvas('#3436c9'); cv *= (.92 + .1 * noise(3, 1, 4))[..., None]
    src = np.float32([[0, 0], [690, 0], [690, 920], [0, 920]]); dst = np.float32([[270, 380], [962, 352], [990, 1278], [292, 1310]])
    M = cv2.getPerspectiveTransform(src, dst); a = cv2.warpPerspective(np.ones((920, 690), np.float32), M, (W, H)); img = cv2.warpPerspective(p, M, (W, H))
    light = cv2.warpPerspective(np.tile((.9 + .12 * np.sin(np.linspace(0, math.pi, 690)))[None, :], (920, 1)).astype(np.float32), M, (W, H))
    sh = cv2.GaussianBlur(cv2.warpAffine(a, np.float32([[1, 0, 22], [0, 1, 30]]), (W, H)), (0, 0), 22); paint(cv, sh * .55, '#0a0b40')
    cv[:] = cv * (1 - a[..., None]) + img * light[..., None] * a[..., None]
    cx, cy = 616, 372
    paint(cv, poly([(cx - 70, cy - 40), (cx + 70, cy - 44), (cx + 80, cy + 34), (cx - 80, cy + 38)]), '#151515')
    for sx in (-1, 1):
        w = np.zeros((H, W), np.float32); cv2.ellipse(w, (cx + sx * 34, cy - 38), (20, 58), sx * 12, 180, 360, 1, 7, cv2.LINE_AA); paint(cv, w, '#c9c9c9')
    paint(cv, rect(cx - 74, cy - 6, cx + 74, cy + 2), '#3a3a3a')
    T(cv, KO(lang, 'LUMA MAGAZINE — ISSUE 3', '마을신문 — 제3호'), 600, 1490, 30, '#e8e8ff', KO(lang, 'Montserrat-W800', 'GothicA1-Bold'), 'mm', .12)
    grain(cv, 7); save(cv, f't148-wall-poster-{lang}')

# ---------- T149 초점 흐린 세리프 ----------
def t149(lang, sharp=False):
    if not sharp:
        cv = canvas('#050806'); ink = '#b9f5c4'; f = KO(lang, 'DMSerifDisplay-Regular', 'NanumMyeongjo-ExtraBold')
        lines = KO(lang, [('Late', 0), ('Library', 0), ('12.–13.', 0), ('Jan.', 0), ('2027', 1)], [('밤의', 0), ('도서관', 0), ('1월', 0), ('12–13일', 0), ('2027', 1)])
    else:
        cv = canvas('#0f2a22'); ink = '#f39bd8'; f = KO(lang, 'DMSerifDisplay-Italic', 'NanumMyeongjo-ExtraBold')
        lines = KO(lang, [('The', 0), ('Quiet', 0), ('Garden', 0), ('Index', 0)], [('조용한', 0), ('정원의', 0), ('색인', 0)])
    n = len(lines); y = 70; hgt = ((1380 if sharp else 1440) - 70) / n; m = np.zeros((H, W), np.float32); occ = np.zeros((H, W), np.float32)
    for i, (w, right) in enumerate(lines):
        sz = fit(w, f, 1060, int(hgt * 1.25)); mk = TM(w, 1130 if right else 70, int(y + i * hgt), sz, f, 'ra' if right else 'la')
        if sharp and lang == 'ko': mk = cv2.warpAffine(mk, np.float32([[1, -.2, .2 * (y + i * hgt + hgt)], [0, 1, 0]]), (W, H))
        m = np.maximum(m, mk)
    occ = cv2.dilate(m, np.ones((15, 15), np.uint8)); s = np.zeros((H, W), np.float32); rng = np.random.default_rng(49)
    sf = KO(lang, 'Montserrat-W600', 'GothicA1-Bold')
    blocks = KO(lang, ['24 hours of\nreading aloud', 'Open stacks\nall night', 'Reading room\n2nd floor', 'City Library\nEast Wing', 'Free entry'] if not sharp else ['Vol. 04', 'Seed catalogue\nfor shade gardens', 'Get it now\ngarden.example'],
                ['스물네 시간\n소리 내어 읽기', '밤새 열린\n서가', '2층\n열람실', '시립도서관\n동관', '누구나 무료'] if not sharp else ['제4권', '그늘 정원을 위한\n씨앗 목록', '지금 받아 보기\n정원.kr'])
    for b in blocks:
        mk = TM(b, 0, 0, 22, sf, lead=1.2); ys, xs = np.nonzero(mk > .3); tw, th = xs.max() + 2, ys.max() + 2
        pt = free_spot(occ, tw, th, (30, 30, W - 30, H - 120), rng)
        if pt: s = np.maximum(s, cv2.warpAffine(mk, np.float32([[1, 0, pt[0]], [0, 1, pt[1]]]), (W, H))); occ[pt[1]:pt[1] + th, pt[0]:pt[0] + tw] = 1
    foot = KO(lang, 'Lantern Night — a festival of open rooms, quiet tables and borrowed books.' if not sharp else 'The Quiet Garden Index lists plants that grow under trees.',
              '등불의 밤 — 열린 방, 조용한 책상, 빌려 읽는 책의 축제.' if not sharp else '조용한 정원의 색인은 나무 아래에서 자라는 식물을 모읍니다.')
    para_m = np.zeros((H, W, 3), np.float32); para(para_m, foot, 70, 1490, 22, '#ffffff', sf, 540); s = np.maximum(s, para_m[..., 0] / 255)
    if sharp: paint(cv, np.maximum(m, s), ink); save(cv, f't149-defocus-{lang}-b'); return
    ghost = cv2.warpAffine(m, np.float32([[1, 0, 14], [0, 1, -6]]), (W, H))
    soft = np.clip(cv2.GaussianBlur(m, (0, 0), 7) * 1.1 + cv2.GaussianBlur(ghost, (0, 0), 10) * .35, 0, 1)
    paint(cv, np.clip(cv2.GaussianBlur(m, (0, 0), 30) * .5, 0, 1), '#3c8f55'); paint(cv, soft, ink)
    paint(cv, cv2.GaussianBlur(s, (0, 0), 1.3), ink); grain(cv, 16); save(cv, f't149-defocus-{lang}')

# ---------- T150 한 글자씩 쌓아 가기 ----------
def t150(lang):
    cv = canvas('#070707'); x0, y0, x1, y1 = 110, 130, 1090, 1470
    c0, c1 = KO(lang, ('#2a5bff', '#0a1450'), ('#ff7a1a', '#6e1200'))
    t = np.clip((YY - y0) / (y1 - y0), 0, 1)[..., None]; col = hexc(c1) * (1 - t) + hexc(c0) * t
    pm = rect(x0, y0, x1, y1); cv[:] = cv * (1 - pm[..., None]) + col * pm[..., None]
    rows = KO(lang, [ 'PATIENCE'[:i] for i in range(1, 9)], ['ㄲ', '꾸', '꾸ㅈ', '꾸주', '꾸준', '꾸준ㅎ', '꾸준하', '꾸준함'])
    f = KO(lang, 'Montserrat-W900', 'BlackHanSans-Regular'); full = rows[-1]; sz = fit(full, f, KO(lang, 820, 700), KO(lang, 150, 150))
    rh = KO(lang, 124, 124); yb = 1400; dark = KO(lang, '#060b26', '#2a0600')
    for i, r in enumerate(rows):
        y = yb - (len(rows) - 1 - i) * rh; paint(cv, TM(r, 150, y, sz, f, 'ls'), '#ffffff' if i == len(rows) - 1 else dark)
    top = yb - (len(rows) - 1) * rh
    echo = np.zeros((H, W), np.float32)
    for k in range(4): echo = np.maximum(echo, TM(full, 150, top - rh * (k + 1), sz, f, 'ls') * (1 - k * .2))
    kern = np.zeros((161, 1), np.float32); kern[80:, 0] = np.linspace(1, 0, 81); kern /= kern.sum()
    sm = cv2.filter2D(echo, -1, kern); sm = np.clip(sm * 2.2, 0, 1) * np.clip((YY - y0) / 260, 0, 1) * pm
    paint(cv, sm * .9, dark)
    pf = KO(lang, 'Montserrat-W900', 'BlackHanSans-Regular')
    for i, l in enumerate(KO(lang, ['Pays Off', 'Quietly.'], ['결국엔', '이깁니다.'])): T(cv, l, 610, 170 + i * 84, 76, '#ffffff', pf)
    T(cv, KO(lang, 'A 30-DAY HABIT CLUB', '30일 습관 모임'), 600, 1540, 26, '#bbbbbb', KO(lang, 'Montserrat-W800', 'GothicA1-Bold'), 'mm', .2)
    grain(cv, 6); save(cv, f't150-build-up-{lang}')

# ---------- T151 아치 슬랩 + 꼬리 손글씨 ----------
def arch(m, x0, x1, yb, lift):
    cx, hw = (x0 + x1) / 2, (x1 - x0) / 2; tt = np.clip((XX - cx) / hw, -1, 1); a = lift * (1 - tt * tt)
    ys, xs = np.nonzero(m > .3); h = yb - ys.min(); s = (h + a) / h
    return cv2.remap(m, XX, (yb - (yb - YY) / s).astype(np.float32), cv2.INTER_LINEAR)

def layered(cv, m, fill, mid, outer, shadow_c, r1=8, r2=16, off=(10, 12)):
    o1 = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r1 + 1,) * 2)); o2 = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r2 + 1,) * 2))
    paint(cv, cv2.warpAffine(o2, np.float32([[1, 0, off[0]], [0, 1, off[1]]]), (W, H)), shadow_c); paint(cv, o2, outer); paint(cv, o1, mid); paint(cv, m, fill)

def t151(lang):
    bg, fill, mid, outer, sh = KO(lang, ('#14213d', '#f3e9d2', '#e8702a', '#f3e9d2', '#0a1020'), ('#1f4a35', '#f3e9d2', '#c8322a', '#f3e9d2', '#0d2219'))
    cv = canvas(bg); cv *= (.94 + .08 * noise(4, 1, 8))[..., None]
    T(cv, KO(lang, 'PROUDLY PRESENTS', '자랑스럽게 소개합니다'), 600, 200, 34, fill, KO(lang, 'Montserrat-W800', 'GothicA1-Bold'), 'mm', .3)
    a = tm(KO(lang, 'HARBOR', '남해등대'), KO(lang, 'AlfaSlabOne-Regular', 'BlackHanSans-Regular'), (150, 330, 900, 300), 2.2)
    a = arch(a, 130, 1070, 630, 120); layered(cv, a, fill, mid, outer, sh, 9, 17)
    sc = tm(KO(lang, 'Rovers', '야구클럽'), KO(lang, 'Lobster-Regular', 'EastSeaDokdo-Regular'), KO(lang, (230, 600, 780, 300), (250, 610, 700, 260)), 2.0)
    if lang == 'ko': sc = cv2.dilate(sc, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    ys, xs = np.nonzero(sc > .3); ex, ey = xs.max(), ys[xs.argmax()]
    tail = bezier([(ex - 10, ey + 20), (ex + 60, ys.max() + 70), (600, ys.max() + 110), (170, ys.max() + 40)])
    sc = np.maximum(sc, taper(tail, 28, 4)); sc = np.maximum(sc, cv2.GaussianBlur(sc, (0, 0), .8))
    layered(cv, sc, mid, fill, sh, sh, 6, 13, (8, 10))
    sf = KO(lang, 'AlfaSlabOne-Regular', 'BlackHanSans-Regular')
    for x, txt in [(110, KO(lang, 'EST\n1987', '창단\n1987')), (1090, KO(lang, 'NO.\n24', '등번호\n24'))]:
        paint(cv, TM(txt, x, 1080, 40, sf, 'ma', lead=1.15), fill)
    T(cv, KO(lang, '— COASTAL BASEBALL CLUB —', '— 바닷가 동네 야구단 —'), 600, 1180, 34, fill, KO(lang, 'Montserrat-W800', 'GothicA1-Bold'), 'mm', .18)
    for x in (380, 600, 820): paint(cv, star4(x, 1280, 22), mid)
    T(cv, KO(lang, 'HOME GAMES EVERY SATURDAY', '토요일마다 홈 경기'), 600, 1400, 30, fill, KO(lang, 'Montserrat-W600', 'GothicA1-Bold'), 'mm', .2)
    grain(cv, 8); save(cv, f't151-varsity-{lang}')

# ---------- T152 꽃으로 바꾼 글자 + 글자표 ----------
def comps(m, box=None):
    b = (m > .5).astype(np.uint8)
    if box: z = np.zeros_like(b); x0, y0, x1, y1 = box; z[y0:y1, x0:x1] = b[y0:y1, x0:x1]; b = z
    cs, hier = cv2.findContours(b, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); return cs, hier

def replace_ring(cv, m, bgc, petal, center, box=None, pick='right'):
    """구멍 하나짜리 작은 덩어리(ㅇ·o)를 꽃으로 바꾼다."""
    cs, hier = comps(m, box); cand = []
    for i, c in enumerate(cs):
        if hier[0][i][3] != -1: continue
        ch = hier[0][i][2]
        if ch == -1 or hier[0][ch][0] != -1: continue
        x, y, w, h = cv2.boundingRect(c)
        if .35 < w / h < 2.2 and w * h < 0.6 * ((m > .5).sum() + 1): cand.append((x, y, w, h, c))
    if not cand: return
    x, y, w, h, c = max(cand, key=lambda q: q[0]) if pick == 'right' else max(cand, key=lambda q: q[2] * q[3])
    er = np.zeros((H, W), np.float32); cv2.drawContours(er, [c], -1, 1, -1); er = cv2.dilate(er, np.ones((5, 5), np.uint8)); paint(cv, er, bgc)
    flower(cv, x + w // 2, y + h // 2, int(max(w, h) * .56), petal, center, 9)

def dot_flower(cv, m, bgc, petal, center):
    cs, hier = comps(m); best = None
    for i, c in enumerate(cs):
        if hier[0][i][3] != -1: continue
        a = cv2.contourArea(c)
        if best is None or a < best[0]: best = (a, c)
    x, y, w, h = cv2.boundingRect(best[1]); er = np.zeros((H, W), np.float32); cv2.drawContours(er, [best[1]], -1, 1, -1); paint(cv, cv2.dilate(er, np.ones((5, 5), np.uint8)), bgc)
    flower(cv, x + w // 2, y + h // 2 - 10, int(max(w, h) * 1.05), petal, center, 9)

def t152(lang):
    tb, ti, bb, bi = KO(lang, ('#ffd6e0', '#2b0d12', '#2e5e3e', '#f4ecd8'), ('#fff1c9', '#1d1a14', '#1d3557', '#f4ecd8'))
    cv = canvas(tb); paint(cv, rect(0, 820, W, H), bb)
    T(cv, KO(lang, 'PETAL TYPE FOUNDRY', '꽃잎 글꼴 공방'), 600, 70, 26, ti, KO(lang, 'Montserrat-W800', 'GothicA1-Bold'), 'mm', .25)
    if lang == 'en':
        m = tm('tulip', 'AbrilFatface-Regular', (70, 150, 1060, 470), 1.4); paint(cv, m, ti); dot_flower(cv, m, tb, '#e8456b', '#ffd23f')
    else:
        m = tm('송이', 'BlackHanSans-Regular', (160, 150, 880, 470), 1.4); paint(cv, m, ti); replace_ring(cv, m, tb, '#e8456b', '#ffd23f')
    T(cv, KO(lang, 'display typeface', '제목용 글꼴'), 600, 690, 44, ti, KO(lang, 'DMSerifDisplay-Italic', 'NanumMyeongjo-ExtraBold'), 'mm')
    for x, txt in [(200, KO(lang, 'NEW\n2027', '새 글꼴\n2027')), (1000, KO(lang, '8\nSTYLES', '굵기\n8가지'))]:
        e = np.zeros((H, W), np.float32); cv2.ellipse(e, (x, 690), (110, 54), 0, 0, 360, 1, 3, cv2.LINE_AA); paint(cv, e, ti)
        paint(cv, TM(txt, x, 662, 22, KO(lang, 'Montserrat-W800', 'GothicA1-Bold'), 'ma', lead=1.15), ti)
    chars = KO(lang, list('ABCDEFGHIJKLMNOPQRSTUVWXYZ&!'), list('가나다라마바사아자차카타파하꽃잎봄들향빛뜰'))
    cols = 7; rws = math.ceil(len(chars) / cols); cw = 1080 / cols; chh = (1540 - 880) / rws; g = np.zeros((H, W), np.float32)
    f = KO(lang, 'AbrilFatface-Regular', 'BlackHanSans-Regular')
    for i, c in enumerate(chars):
        r, k = divmod(i, cols); g = np.maximum(g, TM(c, int(60 + cw * (k + .5)), int(880 + chh * (r + .5)), int(chh * .82), f, 'mm'))
    paint(cv, g, bi)
    k = chars.index(KO(lang, 'O', '아')); r, kk = divmod(k, cols); box = (int(60 + cw * kk), int(880 + chh * r), int(60 + cw * (kk + 1)), int(880 + chh * (r + 1)))
    if lang == 'en':
        cx, cy = (box[0] + box[2]) // 2, (box[1] + box[3]) // 2; flower(cv, cx, cy + 2, 40, '#f4ecd8', '#ffd23f', 9)
    else: replace_ring(cv, g, bb, '#f4ecd8', '#ffd23f', box, 'big')
    T(cv, KO(lang, 'PETAL', '꽃잎'), 600, 1570, 22, bi, KO(lang, 'Montserrat-W800', 'GothicA1-Bold'), 'mm', .3)
    grain(cv, 5); save(cv, f't152-flower-letter-{lang}')

# ---------- T153 세리프 목록 + 흩뿌린 색 조각 ----------
def t153(lang):
    cv = canvas('#ecebe6'); ink = '#141414'; rng = np.random.default_rng(153)
    lines = KO(lang, ['Here Is A Short', 'Guide To Keeping', 'Houseplants', 'Alive Through', 'The Long Winter'], ['겨울에도 화분을', '살려 두는', '작고 확실한', '방법', '열두 가지'])
    f = KO(lang, 'Gloock-Regular', 'NanumMyeongjo-ExtraBold'); y = 150; m = np.zeros((H, W), np.float32)
    for i, l in enumerate(lines):
        sz = min(fit(l, f, 1060, 230), 210); m = np.maximum(m, TM(l, 600, int(y + i * 250), sz, f, 'mt'))
    pal = ['#e8502f', '#2f6fe8', '#f2c230', '#3aa860', '#e86fb0', '#7a5af0', '#1fa3a3']
    for k in range(16):
        w = int(rng.uniform(60, 170)); h = int(w * rng.uniform(.7, 1.3)); x = int(rng.uniform(40, W - 40 - w)); yv = int(rng.uniform(100, 1380 - h))
        tile = rect(x, yv, x + w, yv + h)
        if k % 3 == 0:
            tex = noise(rng.uniform(8, 30), 3, k); tex = np.clip((tex - .5) * 2.4 + .5, 0, 1); c = hexc(pal[k % len(pal)])
            col = (c * .35 + 255 * .65 * tex[..., None]) * (.4 + .6 * tex[..., None]); cv[:] = cv * (1 - tile[..., None]) + col * tile[..., None]
        else: multiply(cv, tile * .92, pal[k % len(pal)])
    paint(cv, m, ink)
    nf = KO(lang, 'Gloock-Regular', 'NanumMyeongjo-ExtraBold')
    for txt, x, yy, a in [('I', 1110, 150, 'la'), ('II', 70, 410, 'ra'), ('III', 1120, 910, 'la'), ('IV', 80, 1150, 'ra')]: T(cv, txt, x, yy, 40, ink, nf, 'la')
    sw = np.zeros((H, W), np.float32)
    for p in [[(120, 1400), (400, 1450), (700, 1330), (1080, 1420)], [(160, 660), (420, 700), (760, 620), (1050, 690)]]:
        pts = bezier(p); cv2.polylines(sw, [pts.astype(np.int32)], False, 1, 3, cv2.LINE_AA)
    t = np.linspace(0, 2 * math.pi, 80); loop = np.stack([1060 + 40 * np.cos(t), 1395 + 26 * np.sin(t)], 1); cv2.polylines(sw, [loop.astype(np.int32)], False, 1, 3, cv2.LINE_AA)
    paint(cv, sw, ink)
    T(cv, KO(lang, 'thread-of-houseplant-care.example', '화분-돌보기-모음.kr'), 600, 1530, 22, ink, KO(lang, 'Montserrat-W600', 'GothicA1-Bold'), 'mm')
    grain(cv, 7); save(cv, f't153-tile-list-{lang}')

# ---------- T154 세로로 긴 세리프 + 가로지르는 손글씨 + 풀 그림 ----------
def leaf(cx, cy, L, wd, ang):
    t = np.linspace(0, 1, 40); a = math.radians(ang); ca, sa = math.cos(a), math.sin(a)
    up = [(cx + (L * u) * ca - (wd * math.sin(math.pi * u) ** .8) * sa, cy + (L * u) * sa + (wd * math.sin(math.pi * u) ** .8) * ca) for u in t]
    dn = [(cx + (L * u) * ca + (wd * math.sin(math.pi * u) ** .8) * sa, cy + (L * u) * sa - (wd * math.sin(math.pi * u) ** .8) * ca) for u in t[::-1]]
    return poly(up + dn)

def plants(cv, seed, base=1640):
    """수채 느낌 풀(잎 모양 3가지: 긴 잎·둥근 잎·씨앗 송이). 잎마다 농도를 조금씩 달리해 겹친 곳이 진해짐."""
    r = np.random.default_rng(seed); cols = ['#c97b4a', '#d9a35f', '#8a9a5b', '#b5653a', '#a7b07a', '#c98f6b']
    xs = np.linspace(110, 1090, 13) + r.uniform(-25, 25, 13)
    for k, x in enumerate(xs):
        h = r.uniform(330, 620) * (1 - .25 * abs(k - 6) / 6); lean = r.uniform(-90, 90); c = cols[k % len(cols)]
        st = bezier([(x, base), (x + lean * .2, base - h * .4), (x + lean * .8, base - h * .8), (x + lean, base - h)], 80)
        tex = .7 + .3 * noise(5, 2, k); lay = np.zeros((H, W), np.float32); lay = np.maximum(lay, taper(st, 7, 2))
        kind = k % 3; n = [9, 10, 16][kind]
        for j in range(n):
            t = .2 + .78 * j / n; i = min(79, int(t * 80)); px, py = st[i]; side = 1 if j % 2 else -1
            d = st[min(79, i + 2)] - st[max(0, i - 2)]; base_ang = math.degrees(math.atan2(d[1], d[0]))
            if kind == 0: lay = np.maximum(lay, leaf(px, py, 70 * (1.1 - t * .5), 15, base_ang + side * 38) * r.uniform(.75, 1))
            elif kind == 1: lay = np.maximum(lay, leaf(px, py, 40, 19, base_ang + side * 60) * r.uniform(.75, 1))
            else: lay = np.maximum(lay, disc(px + side * 10, py, 7 + 4 * (1 - t)) * r.uniform(.75, 1))
        if kind == 1: lay = np.maximum(lay, leaf(*st[-1], 46, 22, base_ang))
        lay = cv2.GaussianBlur(lay, (0, 0), 1.1) * tex * .92
        multiply(cv, lay, c)

def t154(lang):
    cv = canvas('#f1ece4'); cv *= (.95 + .07 * noise(5, 2, 2))[..., None]; ink = '#1d1d1d'; gold = '#c08552'
    hf = KO(lang, 'Montserrat-W600', 'GothicA1-Bold')
    for i, (a, b) in enumerate(KO(lang, [('Design', 'FIELD'), ('Sample', 'NO. 4'), ('Icons', 'SKETCHES')], [('디자인', '들판'), ('견본', '4번'), ('아이콘', '스케치')])):
        x = [70, 600, 1130][i]; an = ['la', 'ma', 'ra'][i]; T(cv, a, x, 70, 20, ink, hf, an); T(cv, b, x, 98, 20, ink, hf, an)
    tmk = tm(KO(lang, 'MEADOW', '들풀'), KO(lang, 'PlayfairDisplay-W900', 'NanumMyeongjo-ExtraBold'), KO(lang, (80, 200, 1040, 470), (190, 190, 820, 490)), 3.0); paint(cv, tmk, ink)
    sc = TM(KO(lang, 'Field Notes', '채집 노트'), 600, KO(lang, 610, 640), KO(lang, 230, 300), KO(lang, 'GreatVibes-Regular', 'NanumPenScript-Regular'), 'mm', 8)
    if lang == 'ko': sc = cv2.dilate(sc, np.ones((3, 3), np.uint8))
    paint(cv, cv2.dilate(sc, np.ones((7, 7), np.uint8)) * 0, '#f1ece4'); paint(cv, sc, gold)
    T(cv, KO(lang, 'FREE MEADOW', '무료 들풀'), 600, 820, 34, ink, KO(lang, 'Montserrat-W800', 'GothicA1-Bold'), 'mm', .25)
    T(cv, KO(lang, 'ILLUSTRATIONS & ICONS', '그림 & 아이콘'), 600, 870, 34, ink, KO(lang, 'Montserrat-W800', 'GothicA1-Bold'), 'mm', .25)
    plants(cv, 154); grain(cv, 8); save(cv, f't154-meadow-{lang}')

# ---------- T155 흩어진 명함 더미 ----------
def card_img(bg, ink, front, lang, k):
    cw, ch = 460, 270; im = Image.new('RGB', (cw, ch), bg); d = ImageDraw.Draw(im)
    if front:
        f = ImageFont.truetype(ff(KO(lang, 'Nunito-W900', 'Jua-Regular')), 70 if lang == 'en' else 64)
        d.text((cw // 2, ch // 2), KO(lang, 'Studio Mallow', '스튜디오 말랑'), font=f, fill=ink, anchor='mm')
    else:
        f = ImageFont.truetype(ff(KO(lang, 'Nunito-W800', 'GothicA1-Bold')), 20)
        for i, l in enumerate(KO(lang, ['MAY ROWE', 'Art Director', '0000 1234 / mallow.example'], ['노을비', '아트 디렉터', '010-0000-1234 / 말랑.kr'])): d.text((26, 30 + i * 30), l, font=f, fill=ink)
        pts = [(260 + 18 * i, 200 - 60 * ((i % 2) * 2 - 1) * (1 - i / 10)) for i in range(11)]; d.line(pts, fill=ink, width=5, joint='curve')
    a = np.asarray(im).astype(np.float32); n = noise(3, 1, k)[:ch, :cw]; return a * (.95 + .08 * n[..., None])

def t155(lang):
    cv = canvas('#d9d2f0'); rng = np.random.default_rng(155)
    pairs = [('#f6c21a', '#f08bb8'), ('#ef5a2a', '#ffd7c4'), ('#5a3df0', '#f6c21a'), ('#f3c9d3', '#ef5a2a'), ('#6c6a4b', '#e9e4d8'), ('#e9e4d8', '#5a3df0'), ('#f08bb8', '#2f2a8a')]
    spots = [(170, 160), (620, 120), (1060, 220), (330, 470), (850, 430), (120, 780), (560, 760), (1010, 760), (300, 1080), (780, 1060), (1100, 1150), (150, 1380), (560, 1400), (980, 1460), (640, 450), (420, 1250)]
    for k, (x, y) in enumerate(spots):
        bg, ink = pairs[k % len(pairs)]; img = card_img(bg, ink, k % 3 != 2, lang, k)
        ang = rng.uniform(-60, 60); M = cv2.getRotationMatrix2D((230, 135), ang, 1.0); M[0, 2] += x + rng.uniform(-30, 30) - 230; M[1, 2] += y + rng.uniform(-30, 30) - 135
        a = cv2.warpAffine(np.ones((270, 460), np.float32), M, (W, H)); im = cv2.warpAffine(img, M, (W, H))
        paint(cv, cv2.GaussianBlur(cv2.warpAffine(a, np.float32([[1, 0, 6], [0, 1, 10]]), (W, H)), (0, 0), 9) * .45, '#2a2440')
        cv[:] = cv * (1 - a[..., None]) + im * a[..., None]
    grain(cv, 6); save(cv, f't155-card-pile-{lang}')

# ---------- T156 겹친 종이 카드 ----------
def scan_card(cv, x0, y0, x1, y1, color, step=6):
    r = rect(x0, y0, x1, y1); paint(cv, cv2.GaussianBlur(cv2.warpAffine(r, np.float32([[1, 0, 12], [0, 1, 16]]), (W, H)), (0, 0), 16) * .7, '#000000'); paint(cv, r, color)
    lines = ((YY.astype(np.int32) % step) < 2).astype(np.float32) * r; multiply(cv, lines * .55, '#6b6b6b')

def t156(lang):
    cv = canvas('#050505'); ink = '#111111'; hf = KO(lang, 'ArchivoBlack-Regular', 'BlackHanSans-Regular'); bf = KO(lang, 'SourceSans3-W700', 'GothicA1-Bold')
    scan_card(cv, 250, 170, 960, 1180, '#9a9a96')
    paint(cv, tm(KO(lang, 'Call', '엄마에게'), hf, (290, 220, 560, 200), 1.6), ink); paint(cv, tm(KO(lang, 'Your Mom', '전화하기'), hf, (290, 430, 630, 200), 1.6), ink)
    body = KO(lang, 'Five minutes is enough. Ask about the weather, the garden, the neighbours. Tell her one small thing about your day. Hang up before she has to ask you to.',
              '오 분이면 충분해요. 날씨와 화분, 이웃 이야기를 물어보세요. 오늘 있었던 작은 일을 하나 말해 주세요. 끊기 전에 다음 통화를 약속하세요.')
    tmp = np.zeros((H, W, 3), np.float32)
    for k in range(3): para(tmp, body, 300, 680 + k * 140, 20, '#ffffff', bf, 600, 1.3)
    paint(cv, cv2.GaussianBlur(tmp[..., 0] / 255, (0, 0), .7) * .85, '#2b2b2b')
    scan_card(cv, 110, 900, 560, 1330, '#e9c34a')
    paint(cv, tm(KO(lang, 'TONIGHT', '오늘 밤'), hf, (140, 930, 390, 140), 1.5), ink)
    tmp = np.zeros((H, W, 3), np.float32); para(tmp, body, 140, 1100, 17, '#ffffff', bf, 380, 1.3); paint(cv, tmp[..., 0] / 255 * .8, '#3b3000')
    scan_card(cv, 600, 760, 1010, 1010, '#6d8fb3')
    paint(cv, tm(KO(lang, 'OFTEN', '자주'), hf, (640, 790, 330, 120), 1.5), ink)
    tmp = np.zeros((H, W, 3), np.float32); para(tmp, body[:80], 640, 930, 16, '#ffffff', bf, 330, 1.3); paint(cv, tmp[..., 0] / 255 * .8, '#14263a')
    T(cv, KO(lang, 'A REMINDER FROM YOUR PHONE', '휴대폰이 보내는 알림'), 600, 1480, 26, '#d0d0d0', KO(lang, 'Montserrat-W800', 'GothicA1-Bold'), 'mm', .2)
    grain(cv, 10); save(cv, f't156-paper-cards-{lang}')

JOBS = {f'{k}{l}': (lambda k=k, l=l: globals()[k](l)) for k in [f't{i}' for i in range(145, 157)] for l in ['en', 'ko']}
JOBS.update({f't149{l}b': (lambda l=l: t149(l, True)) for l in ['en', 'ko']})
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
