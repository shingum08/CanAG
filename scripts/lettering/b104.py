"""12/17 오후 핀 20장 중 GPU 없이 되는 새 기법 8가지(T104~T111) × 한글·영문, 원본과 다른 주제.
 T104 글자 꼬리 번짐(아래로 길게 끌린 자국)   T105 겹친 소문자(겹친 곳만 진하게)   T106 유리 방울·튜브(뒤 글자 굴절)
 T107 잉크 번짐 대칭 장식 목록                T108 점으로 그린 꽃 + 보라 빛       T109 빛 번지는 글자 + 세로 반복 글자
 T110 홀로그램 호일 글자 + 형광 흘림          T111 반복 글자 기둥 + 가운데 본문
python3 scripts/lettering/b104.py [t104en t104ko ...]"""
from kit import *
from fonts17b import glow
from photo1217b import drips

def smear(m, n=70, step=7, decay=.955):
    out = np.zeros_like(m); a = 1.0
    for k in range(1, n):
        a *= decay; out = np.maximum(out, cv2.warpAffine(m, np.float32([[1, 0, 0], [0, 1, k * step]]), (W, H)) * a)
    return cv2.GaussianBlur(cv2.blur(out, (1, 31)), (0, 0), 2)

# ---------- T104 글자 꼬리 번짐 ----------
def t104(lang):
    cv = canvas('#e9ebee'); ink = '#0a0c14'
    lines = ['SLOW', 'DOWN', 'AND', 'LISTEN'] if lang == 'en' else ['깊은', '밤의', '생각들']
    font = 'JosefinSans-W300' if lang == 'en' else 'NotoSansKR-W300'
    hh = 250 if lang == 'en' else 300; y0 = 200
    m = np.zeros((H, W), np.float32)
    for i, l in enumerate(lines): m = np.maximum(m, tm(l, font, (80, y0 + i * (hh + 40), 1040, hh), 3.5))
    sm = smear(m, 60 if lang == 'en' else 70, 6)
    paint(cv, np.clip(sm * 1.3, 0, 1) * .95, ink)
    body = cv2.erode((m > .5).astype(np.float32), np.ones((5, 5), np.uint8)); edge = np.clip(m - body, 0, 1)
    yy = np.linspace(0, 1, H, dtype=np.float32)[:, None] * np.ones((1, W), np.float32)
    paint(cv, m, ink); paint(cv, body * (.55 + .4 * (1 - yy)), '#f4f6fa'); paint(cv, edge * .9, ink)
    meta = [('012', 'la'), ('LISTENING ROOM' if lang == 'en' else '심야 라디오', 'la')]
    T(cv, '012', 70, 60, 22, ink, 'SpaceMono-Bold', 'la'); T(cv, 'TYPEFACE  THIN SANS\nEFFECT  LONG TRAIL' if lang == 'en' else '서체  가는 고딕\n효과  긴 꼬리', 70, 100, 16, ink, 'SpaceMono-Regular' if lang == 'en' else 'IBMPlexSansKR-Medium', 'la')
    T(cv, 'SOUND ARCHIVE · VOL.3' if lang == 'en' else '매일 밤 12시 · 89.1MHz', 1130, 60, 20, ink, 'SpaceMono-Bold' if lang == 'en' else 'IBMPlexSansKR-Bold', 'ra')
    T(cv, 'A WEEKLY SESSION OF QUIET RECORDS — FRI 21:00' if lang == 'en' else '잠들기 전 한 시간, 느린 음악과 짧은 이야기', 600, 1540, 22, ink, 'SpaceMono-Bold' if lang == 'en' else 'IBMPlexSansKR-Bold', 'mm')
    grain(cv, 8); save(cv, f't104-trail-{lang}')

# ---------- T105 겹친 소문자 ----------
def t105(lang):
    if lang == 'en':
        cv = canvas('#f3f1e8'); cols = ['#1f5f3a', '#5f9d6b', '#a9cf9a']; acc = '#e0532b'
        rows = [('bloom', -60, 60, 470), ('wood', -30, 480, 470), ('farm', 60, 900, 470)]; font = 'Nunito-W900'
        tag = 'bloomwoodfarm'; sub = 'cut flowers · saturdays only'
    else:
        cv = canvas('#f6efe6'); cols = ['#b8442f', '#e38a5d', '#f2c49b']; acc = '#2b4f9a'
        rows = [('봄날', 30, 80, 560), ('산책', 90, 600, 560)]; font = 'Jua-Regular'
        tag = '봄날산책 클럽'; sub = '매주 일요일 아침 · 한강 반포'
    k = 0
    for word, dx, y, h in rows:
        x = dx; n = len(word); wch = (W + 260) / n if lang == 'en' else (W - 120 - dx) / n
        for j, ch in enumerate(word):
            ov = .86 if lang == 'en' else .97
            m = tm(ch, font, (int(x + j * wch * ov), y + (j % 2) * 30, int(wch * (1.15 if lang == 'en' else 1.0)), h), 1.6)
            multiply(cv, m, cols[k % 3]); k += 1
    paint(cv, disc(870 if lang == 'en' else 300, 1150 if lang == 'en' else 1180, 46), acc)
    T(cv, tag, 1140, 1440, 34, cols[0], 'Nunito-W900' if lang == 'en' else 'Jua-Regular', 'ra'); T(cv, sub, 1140, 1490, 22, cols[0], 'Nunito-W800' if lang == 'en' else 'GothicA1-Bold', 'ra')
    grain(cv, 7); save(cv, f't105-overlap-{lang}')

# ---------- T106 유리 방울·튜브 ----------
def glass(cv, mask, k=26, seed=0):
    """마스크 안을 유리처럼: 뒤 그림을 가장자리 쪽으로 굴절 + 위쪽 하이라이트 + 테두리 어둠."""
    b = (mask > .5).astype(np.uint8); d = cv2.distanceTransform(b, cv2.DIST_L2, 5); dm = d.max() + 1e-6
    h = np.sqrt(np.clip(d / (np.percentile(d[b > 0], 98) + 1e-6), 0, 1)); h = cv2.GaussianBlur(h, (0, 0), 2)
    gx = cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=5); gy = cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=5); n = np.sqrt(gx * gx + gy * gy) + 1e-6
    sx = np.clip(gx / n * (1 - h) * k * 2.2, -80, 80); sy = np.clip(gy / n * (1 - h) * k * 2.2, -80, 80)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    ref = cv2.remap(cv, xx - sx * 4.5, yy - sy * 4.5, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    ref = ref * .85 + 255 * .15 * h[..., None] * .4
    a = cv2.GaussianBlur(mask, (0, 0), 1.2)[..., None]; cv[:] = cv * (1 - a) + ref * a
    rim = np.clip((1 - h) ** 4 * b, 0, 1); paint(cv, rim * .5, '#08080c')
    spec = np.clip(-(gx * .7 + gy * .7) / n, 0, 1) * np.clip(h * 1.6 - .2, 0, 1) * b; spec = np.clip((spec - .55) * 4, 0, 1); paint(cv, cv2.GaussianBlur(spec, (0, 0), 2), '#ffffff')

def t106(lang):
    cv = canvas('#dcdcde'); ink = '#0d0d0f'
    lines = ['YOU ARE', 'ALLOWED', 'TO REST', 'TODAY'] if lang == 'en' else ['오늘도', '충분히', '잘했어']
    font = 'Anton-Regular' if lang == 'en' else 'BlackHanSans-Regular'
    y = 260; hh = 270 if lang == 'en' else 360
    for l in lines: paint(cv, tm(l, font, (40, y, 1120, hh - 30), 5.0), ink); y += hh
    T(cv, '07:42', 600, 90, 64, '#1d1d22', 'IBMPlexSansKR-Medium', 'mm'); T(cv, 'Thu 17 December' if lang == 'en' else '12월 17일 목요일', 600, 150, 24, '#1d1d22', 'IBMPlexSansKR-Medium', 'mm')
    m = np.zeros((H, W), np.float32); r = np.random.default_rng(5 if lang == 'en' else 9)
    for _ in range(11):
        cx, cy, rr = r.uniform(80, 1120), r.uniform(320, 1500), r.uniform(30, 95); cv2.circle(m, (int(cx), int(cy)), int(rr), 1, -1, cv2.LINE_AA)
    pts = np.array([[150 + 900 * t + 120 * math.sin(t * 9), 380 + 1050 * t + 160 * math.sin(t * 5.5 + 1)] for t in np.linspace(0, 1, 120)], np.int32)
    cv2.polylines(m, [pts], False, 1, 34, cv2.LINE_AA)
    glass(cv, m, 26)
    paint(cv, rrect(470, 1555, 730, 1563, 4), '#1d1d22'); save(cv, f't106-glass-{lang}')

# ---------- T107 잉크 번짐 대칭 장식 ----------
def blot(cx, cy, w, h, seed):
    """좌우 대칭 잉크 번짐(로르샤흐)."""
    r = np.random.default_rng(seed); hw, hh = w // 2, h; loc = np.zeros((2 * hh, hw), np.float32)
    for _ in range(40):
        x = hw * r.random() ** 1.6 * .9; y = hh + r.normal(0, h * .18); rr = (r.uniform(.18, .42) * h * (1 - .7 * x / hw) + 3)
        cv2.ellipse(loc, (int(x), int(y)), (int(rr * r.uniform(1, 2.2)), int(rr)), r.uniform(-30, 30), 0, 360, 1, -1, cv2.LINE_AA)
    for _ in range(10):
        x = r.uniform(hw * .3, hw); y = hh + r.normal(0, h * .35); cv2.circle(loc, (int(x), int(y)), int(r.uniform(2, 7)), 1, -1, cv2.LINE_AA)
    loc = cv2.GaussianBlur(loc, (0, 0), 2.5); full = np.concatenate([loc[:, ::-1], loc], 1)
    m = np.zeros((H, W), np.float32); x0, y0 = cx - hw, cy - hh
    xa, ya = max(0, x0), max(0, y0); xb, yb = min(W, x0 + 2 * hw), min(H, y0 + 2 * hh)
    if xa < xb and ya < yb: m[ya:yb, xa:xb] = full[ya - y0:yb - y0, xa - x0:xb - x0]
    n = noise(6, 2, seed); return np.clip((m * (0.8 + .4 * n) - .3) * 2.5, 0, 1)

def t107(lang):
    cv = canvas('#f4efe6'); ink, red = '#2a2224', '#7c2233'
    items = ['CEDAR', 'Amber', 'VETIVER', 'Rosewood', 'IRIS', 'Neroli'] if lang == 'en' else ['삼나무', '호박', '베티버', '장미목', '아이리스', '네롤리']
    T(cv, 'SIX SCENTS' if lang == 'en' else '여섯 가지 향', 600, 110, 74, red, 'PlayfairDisplay-W900' if lang == 'en' else 'NanumMyeongjo-ExtraBold', 'mm')
    T(cv, 'TO WEAR THIS WINTER' if lang == 'en' else '이번 겨울에 입는 향', 600, 200, 40, ink, 'PlayfairDisplay-W700' if lang == 'en' else 'GowunBatang-Bold', 'mm')
    for i, it in enumerate(items):
        y = 360 + i * 175; b = blot(600, y, 760, 95, 30 + i); paint(cv, cv2.GaussianBlur(b, (0, 0), 10) * .25, [ink, red][i % 2]); paint(cv, b * .9, [ink, red][i % 2])
        if lang == 'en': T(cv, it, 600, y, 46 if it.isupper() else 52, '#f7efe6', 'CormorantGaramond-W700' if it.isupper() else 'DancingScript-W700', 'mm', .06 if it.isupper() else 0)
        else: T(cv, it, 600, y, 44, '#f7efe6', 'NanumMyeongjo-ExtraBold' if i % 2 == 0 else 'GowunBatang-Bold', 'mm', .08)
    paint(cv, rect(220, 1430, 980, 1500), red); T(cv, 'BOOK A BLENDING CLASS · SAT 2PM' if lang == 'en' else '향 조향 클래스 · 토요일 오후 2시', 600, 1465, 28, '#f4efe6', 'Montserrat-W800' if lang == 'en' else 'GothicA1-Bold', 'mm')
    grain(cv, 9); save(cv, f't107-inkblot-{lang}')

# ---------- T108 점으로 그린 꽃 ----------
def flower_mask(kind, cx, cy, s, seed):
    m = np.zeros((H, W), np.float32); r = np.random.default_rng(seed)
    n = 6 if kind == 'lily' else 10
    for i in range(n):
        a = i / n * 2 * math.pi + r.uniform(-.1, .1); L = s * (1.0 if kind == 'lily' else .62); w = s * (.3 if kind == 'lily' else .42)
        pts = []
        for t in np.linspace(0, 1, 30):
            rr = L * t; ww = w * math.sin(math.pi * t) * (1 - .4 * t)
            pts.append((cx + rr * math.cos(a) - ww * math.sin(a), cy + rr * math.sin(a) * .8 + ww * math.cos(a)))
        for t in np.linspace(1, 0, 30):
            rr = L * t; ww = -w * math.sin(math.pi * t) * (1 - .4 * t)
            pts.append((cx + rr * math.cos(a) - ww * math.sin(a), cy + rr * math.sin(a) * .8 + ww * math.cos(a)))
        pm = poly(pts); d = cv2.distanceTransform((pm > .5).astype(np.uint8), cv2.DIST_L2, 5); m = np.maximum(m, np.clip(d / (s * .08), 0, 1) * .8 + pm * .2)
    return m

def t108(lang):
    cv = canvas('#07060c'); P = '#b48cff'
    m = np.zeros((H, W), np.float32)
    specs = [('lily', 560, 820, 330, 1), ('lily', 860, 600, 220, 2)] if lang == 'en' else [('lily', 420, 700, 250, 3), ('lily', 780, 900, 300, 4), ('lily', 330, 1150, 160, 5)]
    for k, cx, cy, s, sd in specs:
        m = np.maximum(m, flower_mask(k, cx, cy, s, sd)); cv2.line(m, (cx, cy), (cx - 80 + sd * 30, 1500), .7, 10, cv2.LINE_AA)
    m = cv2.GaussianBlur(m, (0, 0), 6); m = m / (m.max() + 1e-6); st = 8; dots_m = np.zeros((H, W), np.float32)
    for y in range(0, H, st):
        for x in range(0, W, st):
            v = m[y, x]
            if v > .05: cv2.circle(dots_m, (x, y), max(1, int(v * st * .5)), 1, -1, cv2.LINE_AA)
    glow(cv, dots_m, P, 18, .5); paint(cv, dots_m, P); paint(cv, dots_m * (m > .7), '#efe6ff')
    tt = tm('NIGHT' if lang == 'en' else '야간', 'Unbounded-W800' if lang == 'en' else 'BlackHanSans-Regular', (120, 110, 960, 150), 3.0)
    t2 = tm('GARDEN' if lang == 'en' else '식물원', 'Unbounded-W800' if lang == 'en' else 'BlackHanSans-Regular', (120, 280, 960, 150), 3.0)
    for t_ in (tt, t2): glow(cv, t_, P, 16, .6); paint(cv, t_, '#f2eaff')
    for y in range(110, 440, 6): cv[y:y + 2] *= .82
    T(cv, '[  AFTER DARK TOURS  ]' if lang == 'en' else '[  밤 9시까지 열어요  ]', 600, 1390, 30, '#f2eaff', 'SpaceMono-Bold' if lang == 'en' else 'IBMPlexSansKR-Bold', 'mm')
    for i in range(60): cv[1440:1470, 300 + i * 10:304 + i * 10] = hexc(P) * (.4 + .6 * (i % 3 == 0))
    T(cv, 'GLASSHOUSE  ✦  MOONLIGHT  ✦  BOTANY' if lang == 'en' else '온실 ✦ 달빛 ✦ 식물', 600, 1530, 20, '#a99cc8', 'SpaceMono-Regular' if lang == 'en' else 'IBMPlexSansKR-Medium', 'mm')
    save(cv, f't108-dotflower-{lang}')

# ---------- T109 빛 번지는 글자 + 세로 반복 ----------
def t109(lang):
    cv = canvas('#1b1a8f'); dark = '#14136b'
    side = 'UNSTOPPABLE' if lang == 'en' else '멈추지않는'
    for x in (40, 560, 1080):
        im = Image.new('L', (H + 400, 220), 0); ImageDraw.Draw(im).text((0, 0), (side + ' ') * 2, font=ImageFont.truetype(ff('Anton-Regular' if lang == 'en' else 'BlackHanSans-Regular'), 190), fill=255)
        a = np.asarray(im.rotate(90, expand=True)).astype(np.float32) / 255; a = a[:H, :]; mm = np.zeros((H, W), np.float32); w_ = min(a.shape[1], W - x + 60)
        mm[:, max(0, x - 60):max(0, x - 60) + w_] = a[:, :w_]; paint(cv, stroke(mm, 3), dark); paint(cv, mm * .35, dark)
    lines = ['THE NIGHT', 'IS STILL', 'YOUNG'] if lang == 'en' else ['지금이', '시작이야']
    m = np.zeros((H, W), np.float32); y = 430 if lang == 'en' else 470; hh = 200 if lang == 'en' else 280
    for l in lines: m = np.maximum(m, tm(l, 'Archivo_wdth_wght_' if False else ('Oswald-W700' if lang == 'en' else 'NotoSansKR-W900'), (200, y, 800, hh), 2.2)); y += hh + 30
    glow(cv, m, '#ff2a1a', 40, .7); glow(cv, m, '#ff4a2a', 12, .9)
    shifted = cv2.warpAffine(m, np.float32([[1, 0, 5], [0, 1, 0]]), (W, H)); paint(cv, shifted * .6, '#ff9a1a'); paint(cv, cv2.GaussianBlur(m, (0, 0), 1.5), '#ff3622')
    T(cv, 'LATE CLUB · SAT 23:00' if lang == 'en' else '심야 클럽 · 토요일 밤 11시', 600, 1500, 26, '#ff8a7a', 'SpaceMono-Bold' if lang == 'en' else 'IBMPlexSansKR-Bold', 'mm')
    grain(cv, 16); save(cv, f't109-glowstack-{lang}')

# ---------- T110 홀로그램 호일 ----------
def holo(m, seed):
    """구겨진 홀로그램 호일: 무지개 색상 + 주름 명암."""
    n1 = noise(160, 2, seed); n2 = noise(30, 3, seed + 1)
    gx = cv2.Sobel(n2, cv2.CV_32F, 1, 0, ksize=7); gy = cv2.Sobel(n2, cv2.CV_32F, 0, 1, ksize=7)
    shade = np.clip(.55 + (gx - gy) / (np.abs(gx).max() + 1e-6) * 1.8, 0, 1)
    hue = (n1 * 1.5 + np.linspace(0, 1, W, dtype=np.float32)[None, :] * .5 + shade * .3) % 1
    hsv = np.stack([hue * 179, 40 + 70 * n1, 90 + 165 * shade], -1).astype(np.uint8)
    return cv2.cvtColor(hsv, cv2.COLOR_HSV2RGB).astype(np.float32)

def t110(lang):
    cv = canvas('#0b0b0b'); G = '#c6ff2e'
    rows = ['BASS', 'DROP', 'NIGHT'] if lang == 'en' else ['밤새', '춤추자']
    hh = 1400 // len(rows); y = 90; letters = []
    for ri, w in enumerate(rows):
        n = len(w); cw = 1120 / n
        for j, ch in enumerate(w):
            letters.append((tm(ch, 'Anton-Regular' if lang == 'en' else 'BlackHanSans-Regular', (int(40 + j * cw), y, int(cw - 8), hh - 30), 3.0), (ri + j) % 3 == 1))
        y += hh
    hol = holo(np.ones((H, W), np.float32), 4); green = np.zeros((H, W), np.float32)
    for m, isg in letters:
        if isg: green = np.maximum(green, m)
        else: a = m[..., None]; cv[:] = cv * (1 - a) + hol * a
    paint(cv, np.clip(green + drips(green, 7, 18), 0, 1), G)
    r = np.random.default_rng(3)
    for _ in range(7):
        x, yy, a = r.uniform(100, 1100), r.uniform(150, 1450), r.uniform(-35, 35); tp = np.zeros((H, W), np.float32)
        cv2.fillPoly(tp, [cv2.boxPoints(((x, yy), (110, 30), a)).astype(np.int32)], 1); paint(cv, tp * .75, '#d9d6cc')
    T(cv, 'WAREHOUSE 9 · FRI 22:00 — 05:00' if lang == 'en' else '성수 창고 9 · 금요일 밤 10시부터 새벽 5시', 600, 1565, 24, G, 'SpaceMono-Bold' if lang == 'en' else 'IBMPlexSansKR-Bold', 'mm')
    grain(cv, 10); save(cv, f't110-holofoil-{lang}')

# ---------- T111 반복 글자 기둥 ----------
def t111(lang):
    dark = lang == 'ko'; bg, ink, red = ('#16161a', '#f2efe8', '#e2382b') if dark else ('#f3dcd6', '#17171a', '#e2382b')
    cv = canvas(bg); L, R = ('AR', 'K') if lang == 'en' else ('건', '축')
    font = 'Montserrat-W900' if lang == 'en' else 'BlackHanSans-Regular'; rowh = 265
    for i in range(6):
        y = 20 + i * rowh; col = (ink if i == 3 else red)
        paint(cv, tm(L, font, (-70, y, 560, rowh - 25), 2.2), col); paint(cv, tm(R, font, (1000, y, 290, rowh - 25), 2.2), col)
    x0 = 520; T(cv, 'Architecture' if lang == 'en' else '건축 주간', x0, 90, 46, ink, 'Montserrat-W800' if lang == 'en' else 'GothicA1-Black', 'la')
    T(cv, 'Week 2027' if lang == 'en' else '2027 서울', x0, 145, 46, ink, 'Montserrat-W800' if lang == 'en' else 'GothicA1-Black', 'la')
    para(cv, 'Seven days of open studios, walking tours and talks about how the city is built and rebuilt.' if lang == 'en' else '일주일 동안 설계 사무소가 문을 열고, 골목 걷기와 강연으로 도시가 지어지는 방식을 함께 봅니다.', x0, 230, 21, ink, 'Montserrat-W600' if lang == 'en' else 'GothicA1-Bold', 440)
    ph = bw(cover(photo('p-building', 1), 440, 380), 1.3); place(cv, ph, x0, 470)
    para(cv, 'Opening talk: concrete, light and the long afternoon. Free entry with registration.' if lang == 'en' else '개막 강연: 콘크리트와 빛, 그리고 긴 오후. 사전 신청 시 무료 입장.', x0, 880, 20, ink, 'Montserrat-W400' if lang == 'en' else 'GothicA1-Regular', 440)
    T(cv, 'Thursday' if lang == 'en' else '5월 13일 목요일', x0, 1090, 40, ink, 'Montserrat-W800' if lang == 'en' else 'GothicA1-Black', 'la')
    T(cv, 'May 13 at 6:00pm' if lang == 'en' else '저녁 6시 · 성수 공장 3층', x0, 1145, 40, ink, 'Montserrat-W800' if lang == 'en' else 'GothicA1-Black', 'la')
    T(cv, 'seoularchiweek.kr' if lang == 'en' else '서울건축주간.kr', x0, 1210, 22, red, 'Montserrat-W800' if lang == 'en' else 'GothicA1-Bold', 'la')
    grain(cv, 8); save(cv, f't111-columns-{lang}')

JOBS = {f'{k}{l}': (lambda k=k, l=l: globals()[k](l)) for k in ['t104', 't105', 't106', 't107', 't108', 't109', 't110', 't111'] for l in ['en', 'ko']}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
