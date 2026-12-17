"""12/17 저녁 GPU 재료로 만든 사진 템플릿 3차-가(T206~T216), 한·영. 브랜드는 모두 지어낸 것.
 T206 장난감 로봇 + 속 빈 글자 벽   T207 스피커 우퍼를 도는 글자   T208 붓 띠 위 거리 인물
 T209 잡지 표지: 큰 세리프 제목 앞에 선 모델   T210 하늘 덩크 + 인물 뒤 큰 글자   T211 노랑 바탕 찻주전자 + 둥근 띠 글
 T212 파란 두 손 사이 한 단어   T213 흑백 인물 + 종이테이프 글   T214 크롬 캔 + 물결 제목
 T215 사이키델릭 바탕 + 녹는 크롬 얼굴   T216 레코드 꺼내는 손 + 둥근 굵은 제목
python3 scripts/lettering/b206.py [t206en ...]"""
from kit import *
from b145 import TM, crisp
from b137 import lit
from b157 import dil, brush_band
from fonts17b import glow

KO = lambda lang, en, ko: en if lang == 'en' else ko
SANS = lambda lang, w='W800': KO(lang, f'Montserrat-{w}', 'GothicA1-Bold')
def P(tag, s=1): return photo(tag, s)
def full(cv, img, m):
    a = m[..., None]; cv[:] = cv * (1 - a) + img * a
def onto(img):
    out = np.zeros((H, W, 3), np.float32); h, w = img.shape[:2]; out[:h, :w] = img[:H, :W]; return out
def pill(cv, x, y, text, size, bg, fg, font, pad=22):
    f = ImageFont.truetype(ff(font), size); w = f.getlength(text)
    paint(cv, rrect(x, y, x + w + pad * 2, y + size + pad * 1.2, int(size)), bg); T(cv, text, x + pad, y + pad * .6, size, fg, font)
    return x + w + pad * 2

def t206(lang):
    """장난감 가게: 속 빈 글자가 줄줄이 반복되는 벽 앞에 오려 낸 로봇."""
    cv = canvas('#f4ecdc'); R = '#e0392b'; f = KO(lang, 'Anton-Regular', 'BlackHanSans-Regular')
    w = KO(lang, 'BEEP BOOP', '삐빅 뿌뽀')
    for i in range(9):
        m = tm(w, f, (30, 40 + i * 150, 1140, 130), 4); paint(cv, stroke(m, 5) if i % 3 else m * .9, R)
    ph = cover(P('e-robot', 1), 860, 1180, .5, .5); sm = subject(ph, (.18, .04, .64, .9))
    img = np.zeros((H, W, 3), np.float32); m = np.zeros((H, W), np.float32)
    img[200:1380, 170:1030] = ph; m[200:1380, 170:1030] = sm
    paint(cv, cv2.GaussianBlur(np.roll(np.roll(m, 22, 0), 18, 1), (0, 0), 14) * .35, '#3a1a10'); paint(cv, dil(m, 9), '#ffffff'); full(cv, img, m)
    paint(cv, rect(0, 1390, W, H), R)
    T(cv, KO(lang, 'TINKER TOY FAIR', '팅커 장난감 장터'), 60, 1420, 64, '#ffffff', KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'))
    T(cv, KO(lang, 'DEC 20 SAT · 11AM', '12.20 토 · 오전 11시'), 60, 1510, 46, '#ffe9a8', SANS(lang, 'W900'))
    T(cv, KO(lang, 'wind-up robots\nand old tin friends', '태엽 로봇과\n오래된 양철 친구들').split('\n')[0], 1140, 1440, 28, '#ffffff', SANS(lang, 'W600'), 'ra')
    T(cv, KO(lang, 'wind-up robots\nand old tin friends', '태엽 로봇과\n오래된 양철 친구들').split('\n')[1], 1140, 1480, 28, '#ffffff', SANS(lang, 'W600'), 'ra')
    grain(cv, 8); save(cv, f't206-toy-robot-{lang}')

def t207(lang):
    """스피커 우퍼 둘레를 도는 글자 + 아래 큰 제목."""
    ph = cover(P('e-speaker', 1), W, H, .5, .45); cv = ph * .9; O = '#ff6a1a'
    g = cv2.GaussianBlur(lum(ph).astype(np.float32), (0, 0), 3); u8 = (g * 255).astype(np.uint8)
    cs = cv2.HoughCircles(u8, cv2.HOUGH_GRADIENT, 1.5, 300, param1=80, param2=60, minRadius=250, maxRadius=520)
    cx, cy, r = (float(cs[0][0][0]), float(cs[0][0][1]), float(cs[0][0][2])) if cs is not None else (W * .53, H * .45, 380)
    paint(cv, ring(None, cx, cy, r + 26, 3), O)
    cf = KO(lang, 'Montserrat-W900', 'GothicA1-Black'); unit = KO(lang, 'TURN IT UP · ', '크게 틀어 · '); fo = ImageFont.truetype(ff(cf), 40)
    k = max(1, int(2 * math.pi * (r + 70) / fo.getlength(unit))); ring_t = circle_text(unit * k, cx, cy, r + 70, 40, cf, -90, 359)
    paint(cv, rect(0, 1240, W, H) * .75, '#0b0908'); paint(cv, ring_t * (np.arange(H)[:, None] < 1235), '#ffffff')
    paint(cv, tm(KO(lang, 'LOUD ROOM', '큰 소리 방'), KO(lang, 'BebasNeue-Regular', 'BlackHanSans-Regular'), (50, 1260, 1100, 210), 3), O)
    T(cv, KO(lang, 'LISTENING SESSION VOL.3', '음악 감상회 3회'), 60, 60, 34, '#ffffff', SANS(lang, 'W800'), 'la', .15)
    T(cv, KO(lang, 'FRI 9PM · ROOM 404', '금 밤 9시 · 404호'), 60, 1500, 40, '#ffffff', SANS(lang, 'W800'))
    T(cv, KO(lang, 'bring one record', '음반 한 장 들고 오기'), 1140, 1508, 30, '#ffb48a', SANS(lang, 'W600'), 'ra')
    grain(cv, 10); save(cv, f't207-speaker-ring-{lang}')

def t208(lang):
    """거리 인물: 비스듬한 마른 붓 띠 + 띠를 따라 기운 손글씨 제목."""
    cv = canvas('#ebe5d9'); B = '#2346d6'
    paint(cv, brush_band((-80, 1180), (1280, 760), 430, 4), B)
    paint(cv, brush_band((-60, 420), (900, 260), 120, 7) * .9, '#ff5a3c')
    ph = cover(P('e-person-brush', 1), 900, 1400, .5, .5); sm = subject(ph, (.25, .02, .5, .96))
    img = np.zeros((H, W, 3), np.float32); m = np.zeros((H, W), np.float32); img[160:1560, 150:1050] = ph; m[160:1560, 150:1050] = sm
    paint(cv, dil(m, 7), '#ffffff'); full(cv, img, m)
    t = tm(KO(lang, 'OFF DUTY', '쉬는 날'), KO(lang, 'PermanentMarker-Regular', 'EastSeaDokdo-Regular'), (60, 820, 1080, 300), 3, 17)
    if lang == 'ko': t = dil(t, 3)
    paint(cv, np.roll(np.roll(t, 8, 0), 8, 1) * .8, '#0d1a5c'); paint(cv, t, '#ffffff')
    T(cv, KO(lang, 'LOOM STUDIO', '룸 스튜디오'), 60, 70, 40, '#111111', SANS(lang, 'W900'), 'la', .2)
    T(cv, KO(lang, 'DENIM DROP 04', '데님 4번째 출시'), 1140, 78, 30, '#111111', SANS(lang, 'W600'), 'ra')
    T(cv, KO(lang, 'Online Dec 22, 10AM', '12월 22일 오전 10시 온라인'), 60, 1520, 34, '#111111', SANS(lang, 'W800'))
    grain(cv, 8); save(cv, f't208-brush-street-{lang}')

def t209(lang):
    """잡지 표지: 큰 세리프 제목을 모델 머리가 살짝 가림."""
    ph = cover(P('e-model-vertical', 1), W, H, .5, .55); cv = ph.copy(); ink = '#1a1512'
    sm = subject(ph, (.3, .05, .42, .93))
    t = tm(KO(lang, 'MODE', '모드'), KO(lang, 'BodoniModa_opsz_wght_', 'NotoSerifKR-W900'), (40, 60, 1120, 380), 2.2)
    paint(cv, t, ink); full(cv, ph, sm * (t > .01))
    T(cv, KO(lang, 'N°12  WINTER ISSUE', '12호  겨울호'), 60, 470, 28, ink, SANS(lang, 'W800'), 'la', .25)
    for i, l in enumerate(KO(lang, ['The long coat', 'returns', 'p.24'], ['긴 코트의', '귀환', '24쪽'])):
        T(cv, l, 60, 1180 + i * 56, 44 if i < 2 else 28, ink, KO(lang, 'InstrumentSerif-Italic', 'NanumMyeongjo-ExtraBold'))
    for i, l in enumerate(KO(lang, ['Quiet colours', 'for loud days', 'p.58'], ['시끄러운 날의', '조용한 색', '58쪽'])):
        T(cv, l, 1140, 900 + i * 56, 44 if i < 2 else 28, ink, KO(lang, 'InstrumentSerif-Italic', 'NanumMyeongjo-ExtraBold'), 'ra')
    T(cv, KO(lang, 'ATELIER NORD', '아틀리에 노르'), 600, 1540, 30, ink, SANS(lang, 'W800'), 'mm', .3)
    grain(cv, 6); save(cv, f't209-mode-cover-{lang}')

def t210(lang):
    """하늘 덩크: 실루엣 뒤에 큰 글자, 아래 날짜 크게."""
    ph = cover(P('e-hoops', 1), W, H, .5, .4); cv = ph.copy()
    l = lum(ph); m = (l < .3).astype(np.float32); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8)); k = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]); m = cv2.GaussianBlur((lab == k).astype(np.float32), (0, 0), 1.2)
    t = np.maximum(tm(KO(lang, 'RISE', '날아'), KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'), (40, 240, 1120, 520), 2.5), tm(KO(lang, 'UP', '올라'), KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'), (40, 780, 1120, 520), 2.5))
    paint(cv, cv2.GaussianBlur(t, (0, 0), 10) * .35, '#0a2a55'); paint(cv, t, '#ffffff'); full(cv, ph, m)
    paint(cv, rect(0, 1350, W, H), '#ff4d1c')
    T(cv, KO(lang, 'CITY HOOPS CUP', '시티 농구컵'), 60, 1378, 44, '#ffffff', SANS(lang, 'W900'), 'la', .1)
    T(cv, KO(lang, 'DEC 27 – 28', '12.27 – 12.28'), 60, 1440, 96, '#ffffff', 'Anton-Regular')
    T(cv, KO(lang, 'RIVERSIDE COURT', '강변 코트'), 1140, 1390, 30, '#ffe3d6', SANS(lang, 'W800'), 'ra')
    T(cv, KO(lang, '3 ON 3 · OPEN', '3대3 · 누구나'), 1140, 1440, 30, '#ffe3d6', SANS(lang, 'W800'), 'ra')
    grain(cv, 6); save(cv, f't210-sky-dunk-{lang}')

def t211(lang):
    """노랑 바탕 찻주전자 + 주전자 둘레를 도는 글, 아래 남색 띠."""
    ph = cover(P('e-teapot', 1), W, H, .5, .5); cv = ph.copy(); C = '#1b2fa8'
    b = ((ph[..., 2] - ph[..., 0]) > 50).astype(np.uint8); ys, xs = np.nonzero(b); cx, cy = float(xs.mean()), float(ys.mean())
    bx, by = 1010, 560; paint(cv, disc(bx, by, 125), C)
    paint(cv, circle_text(KO(lang, 'BLUEHOUR · SLOW POUR · ', '블루아워 · 천천히 따르기 · '), bx, by, 96, 22, SANS(lang, 'W800')), '#ffd84a')
    T(cv, KO(lang, 'TEA', '차'), bx, by, 46, '#ffd84a', KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'), 'mm')
    t = tm(KO(lang, 'Slow Tea', '느린 차'), KO(lang, 'DMSerifDisplay-Regular', 'NotoSerifKR-W900'), (60, 70, 1080, 260), 2.2); paint(cv, t, C)
    T(cv, KO(lang, 'a quiet hour, every sunday', '일요일마다, 조용한 한 시간'), 600, 380, 40, C, KO(lang, 'InstrumentSerif-Italic', 'NanumMyeongjo-ExtraBold'), 'mm')
    paint(cv, rect(0, 1400, W, H), C)
    T(cv, KO(lang, 'SUN 3–4PM', '일 오후 3-4시'), 60, 1440, 64, '#ffd84a', KO(lang, 'Anton-Regular', 'GothicA1-Black'))
    T(cv, KO(lang, 'Bluehour Tea House', '블루아워 찻집'), 1140, 1448, 30, '#ffffff', SANS(lang, 'W800'), 'ra')
    T(cv, KO(lang, '14 Linden St.', '린든길 14'), 1140, 1496, 28, '#ffffff', SANS(lang, 'W600'), 'ra')
    grain(cv, 6); save(cv, f't211-teapot-ring-{lang}')

def t212(lang):
    """파란 두 손 사이에 한 단어."""
    cv = canvas('#06103a'); ph = cover(P('e-blue-hands', 2), W, 760, .5, .5)
    d = np.clip(ph * np.array([1.6, 1.9, 2.4], np.float32) + 10, 0, 255); img = np.zeros((H, W, 3), np.float32); img[420:1180] = d
    fade = np.zeros((H, W), np.float32); yy = np.arange(H)[:, None].repeat(W, 1); fade = np.clip(np.minimum((yy - 420) / 160, (1180 - yy) / 160), 0, 1); full(cv, img, fade)
    T(cv, KO(lang, 'closer', '가까이'), 600, 780, 120, '#ffffff', KO(lang, 'InstrumentSerif-Italic', 'NanumMyeongjo-ExtraBold'), 'mm')
    T(cv, KO(lang, 'CONTACT TALKS 2027', '컨택트 토크 2027'), 600, 150, 54, '#ffffff', SANS(lang, 'W900'), 'mm', .2)
    T(cv, KO(lang, 'six talks on how we reach each other', '서로에게 닿는 방법에 관한 여섯 강연'), 600, 230, 32, '#9fb8ff', SANS(lang, 'W600'), 'mm')
    T(cv, KO(lang, 'JAN 16 · HALL C', '1월 16일 · C홀'), 600, 1330, 72, '#ffffff', KO(lang, 'Anton-Regular', 'GothicA1-Black'), 'mm')
    T(cv, KO(lang, 'free entry, book a seat', '무료, 자리 예약 필요'), 600, 1430, 32, '#9fb8ff', SANS(lang, 'W600'), 'mm')
    grain(cv, 8); save(cv, f't212-hands-word-{lang}')

def tape(cv, cx, cy, w, h, rot, text, size, font, seed):
    r = np.random.default_rng(seed); a = math.radians(rot); pts = []
    for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        x, y = sx * w / 2 + r.uniform(-4, 4), sy * h / 2; pts.append((cx + x * math.cos(a) + y * math.sin(a), cy - x * math.sin(a) + y * math.cos(a)))
    m = poly(pts); paint(cv, cv2.GaussianBlur(np.roll(m, 6, 0), (0, 0), 6) * .4, '#000000'); paint(cv, m * .95, '#f3efe4')
    paint(cv, TM(text, int(cx), int(cy), size, font, 'mm', rot), '#151515')

def t213(lang):
    """흑백 인물 위 종이테이프 글 + 스텐실 제목."""
    ph = cover(P('e-jack', 1), W, H, .5, .3); cv = bw(ph, 1.45) * np.array([1.0, .98, .93], np.float32)
    TF = KO(lang, 'SpecialElite-Regular', 'NanumGothicCoding-Bold')
    tape(cv, 300, 150, 480, 90, 4, KO(lang, 'ISSUE 07 / NIGHT SHIFT', '7호 / 밤 근무'), 34, TF, 1)
    tape(cv, 900, 1010, 420, 80, -6, KO(lang, 'who builds the city?', '도시는 누가 짓나?'), 32, TF, 2)
    tape(cv, 330, 1120, 380, 76, 3, KO(lang, '12 voices, 48 pages', '목소리 12개, 48쪽'), 30, TF, 3)
    t = tm(KO(lang, 'NO NAME', '이름 없는'), KO(lang, 'StardosStencil-Bold', 'BlackHanSans-Regular'), (40, 1220, 1120, 200), 2.5)
    t2 = tm(KO(lang, 'ZINE', '잡지'), KO(lang, 'StardosStencil-Bold', 'BlackHanSans-Regular'), (40, 1430, 600, 140), 2.5)
    for m in (t, t2): paint(cv, dil(m, 6), '#111111'); paint(cv, m, '#ffd21a')
    T(cv, KO(lang, '$5 · ZINE FAIR DEC 21', '5천원 · 12.21 잡지 장터'), 1140, 1500, 32, '#ffd21a', SANS(lang, 'W800'), 'ra')
    grain(cv, 16); save(cv, f't213-tape-zine-{lang}')

def t214(lang):
    """사이키델릭 바탕 크롬 캔 + 물결로 흔들리는 제목."""
    ph = cover(P('e-chrome-can', 2), W, H, .5, .5); cv = ph.copy()
    f = KO(lang, 'RammettoOne-Regular', 'BlackHanSans-Regular'); t = tm(KO(lang, 'FIZZWAVE', '피즈웨이브'), f, (50, 90, 1100, 260), 2.5)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); t = cv2.remap(t, xx, yy + 28 * np.sin(xx / 95), cv2.INTER_LINEAR)
    paint(cv, dil(t, 12), '#3b0a5e'); paint(cv, cv2.GaussianBlur(dil(t, 12), (0, 0), 16) * .5, '#3b0a5e'); paint(cv, t, '#ffffff')
    paint(cv, rect(0, 1390, W, H) * .9, '#3b0a5e')
    T(cv, KO(lang, 'sparkling water, but louder', '탄산수인데, 더 시끄럽게'), 60, 1420, 38, '#ffffff', KO(lang, 'Montserrat-W800', 'GothicA1-Black'))
    x = 60
    for w in KO(lang, ['ZERO SUGAR', '0 KCAL', 'NEW'], ['설탕 0', '0 칼로리', '신제품']): x = pill(cv, x, 1490, w, 34, '#ffffff', '#3b0a5e', SANS(lang, 'W900')) + 18
    grain(cv, 6); save(cv, f't214-chrome-can-{lang}')

def t215(lang):
    """사이키델릭 바탕 + 검은 원 속 녹는 크롬 얼굴."""
    cv = cover(P('e-psyche', 1), W, H, .5, .5).copy()
    fp = cover(P('e-melt-face', 1), 900, 900, .5, .45); fm = (lum(fp) > .12).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(fm); k = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]); fm = cv2.GaussianBlur(cv2.morphologyEx((lab == k).astype(np.float32), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)), (0, 0), 1.2)
    paint(cv, disc(600, 790, 480), '#0a0a0a'); paint(cv, ring(None, 600, 790, 496, 10), '#fff4d6')
    img = np.zeros((H, W, 3), np.float32); m = np.zeros((H, W), np.float32); img[340:1240, 150:1050] = fp; m[340:1240, 150:1050] = fm; m *= disc(600, 790, 478); full(cv, img, m)
    f = KO(lang, 'Shrikhand-Regular', 'BlackHanSans-Regular'); t = tm(KO(lang, 'Liquid Dreams', '녹는 꿈'), f, (50, 40, 1100, 230), 2.2)
    paint(cv, dil(t, 10), '#0a0a0a'); paint(cv, t, '#fff4d6')
    paint(cv, rrect(60, 1340, 1140, 1560, 30), '#0a0a0a')
    T(cv, KO(lang, 'PSYCH NIGHT · JAN 9', '사이키 나이트 · 1월 9일'), 600, 1400, 56, '#fff4d6', KO(lang, 'Anton-Regular', 'GothicA1-Black'), 'mm')
    T(cv, KO(lang, 'three bands · light show · 8PM', '밴드 셋 · 조명 쇼 · 밤 8시'), 600, 1490, 34, '#ffb3e6', SANS(lang, 'W800'), 'mm')
    grain(cv, 8); save(cv, f't215-melt-psyche-{lang}')

def t216(lang):
    """레코드 꺼내는 손 사진 위, 아래 연보라 면에 둥근 굵은 제목."""
    cv = canvas('#d8ccf0'); ph = cover(P('e-vinyl-sleeve', 1), W, 920, .5, .5); place(cv, ph, 0, 0)
    f = KO(lang, 'Unbounded-W900', 'BlackHanSans-Regular')
    paint(cv, tm(KO(lang, 'SIDE B', 'B면'), f, (60, 970, 1080 if lang == 'en' else 520, 300), 2.2), '#141414')
    if lang == 'ko':
        cx, cy = 930, 1120; paint(cv, disc(cx, cy, 150), '#141414')
        for rr in range(70, 150, 12): paint(cv, ring(None, cx, cy, rr, 1) * .35, '#7a6f8f')
        paint(cv, disc(cx, cy, 48), '#ff6a3d'); paint(cv, disc(cx, cy, 7), '#d8ccf0')
    T(cv, KO(lang, 'RECORD FAIR', '레코드 장터'), 60, 1310, 60, '#141414', SANS(lang, 'W900'), 'la', .1)
    T(cv, KO(lang, 'DEC 28 SUN · 12–6PM', '12.28 일 · 낮 12시–6시'), 60, 1400, 44, '#ff4f2a', SANS(lang, 'W900'))
    T(cv, KO(lang, 'Side B Records, 2F', '사이드비 레코드 2층'), 60, 1475, 32, '#141414', SANS(lang, 'W600'))
    T(cv, KO(lang, 'dig · swap · listen', '찾고 · 바꾸고 · 듣기'), 1140, 1475, 32, '#141414', SANS(lang, 'W600'), 'ra')
    grain(cv, 6); save(cv, f't216-side-b-{lang}')

JOBS = {f'{k}{l}': (lambda k=k, l=l: globals()[k](l)) for k in [f't{i}' for i in range(206, 217)] for l in ['en', 'ko']}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
