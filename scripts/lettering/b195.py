"""12/17 저녁 GPU 재료로 만든 사진 템플릿 2차(T195~T204), 한·영. 브랜드는 모두 지어낸 것.
 T195 손에 든 컵 뒤 부푼 글자   T196 원근 방 벽에 글자 + 가운데 두 사람   T197 찢은 종이로 나눈 흑백 점프 + 파란 인물
 T198 흑백 판화 그림 + 굵은 손글씨 광고(페이로)   T199 비단 봉투 뉴스레터(벨벳 레터)   T200 노을 물 위 병 + 세일(루마 네일)
 T201 빨간 연말 소품 + 굵은 글자 + 손글씨   T202 귤 장식 + 좁고 긴 제목   T203 털 카세트 + 제목   T204 얼음 조각 + 새해 큰 글자
python3 scripts/lettering/b195.py [t195en ...]"""
from kit import *
from b145 import TM, crisp, YY, XX
from b137 import lit
from b157 import shear_m, dil
from fonts17b import glow, chrome_fill

KO = lambda lang, en, ko: en if lang == 'en' else ko
SANS = lambda lang, w='W800': KO(lang, f'Montserrat-{w}', 'GothicA1-Bold')
def P(tag, s=1): return photo(tag, s)
def puffy(cv, m, base, rim, hi='#fff2f6', depth=30):
    dist = cv2.distanceTransform((m > .5).astype(np.uint8), cv2.DIST_L2, 5); hm = np.sqrt(np.clip(dist / depth, 0, 1)) * 40
    L = lit(cv2.GaussianBlur(hm, (0, 0), 3)); paint(cv, dil(m, 10), rim)
    col = hexc(base) * (.55 + .6 * L[..., None]); a = m[..., None]; cv[:] = cv * (1 - a) + np.clip(col, 0, 255) * a
    paint(cv, np.clip(L - .85, 0, 1) * 6 * m, hi)

def t195(lang):
    ph = cover(P('e-hand-cup', 1), W, H, .5, .5); cv = canvas('#ff6f91')
    f = KO(lang, 'BagelFatOne-Regular', 'BlackHanSans-Regular'); m = np.zeros((H, W), np.float32)
    for i, w in enumerate(KO(lang, ['PINK', 'SHAKE'], ['딸기', '우유'])): m = np.maximum(m, tm(w, f, (40, 120 + i * 640, 1120, 640), 2.0))
    m = crisp(cv2.GaussianBlur(dil(m, 8), (0, 0), 5)); puffy(cv, m, '#ff9ab0', '#c2264f')
    sm = subject(ph, (.22, .02, .6, .96)); a = sm[..., None]; cv[:] = cv * (1 - a) + ph * a
    T(cv, KO(lang, 'PLAN B CAFE', '플랜비 카페'), 600, 70, 34, '#ffffff', SANS(lang, 'W900'), 'mm', .2)
    para(cv, KO(lang, 'New on the menu: a thick strawberry shake, sweet enough for a long night.', '새 메뉴: 진한 딸기 셰이크. 긴 밤을 버틸 만큼 달콤해요.'), 80, 1460, 26, '#ffffff', SANS(lang, 'W800'), 620)
    grain(cv, 6); save(cv, f't195-cup-bubble-{lang}')

def t196(lang):
    cv = canvas('#cfff3a'); ink = '#111111'
    inner = (300, 380, 900, 1180)
    walls = [((0, 0), (W, 0), (inner[2], inner[1]), (inner[0], inner[1]), '#b8ec22'), ((0, H), (W, H), (inner[2], inner[3]), (inner[0], inner[3]), '#a8d81c'), ((0, 0), (inner[0], inner[1]), (inner[0], inner[3]), (0, H), '#c4f52e'), ((W, 0), (inner[2], inner[1]), (inner[2], inner[3]), (W, H), '#c4f52e')]
    for *pts, c in walls: paint(cv, poly(pts), c)
    ph = cover(P('e-duo', 1), 600, 800, .5, .35); place(cv, ph, 300, 380)
    f = KO(lang, 'Anton-Regular', 'BlackHanSans-Regular')
    def onto(mask_src, quad, box=(0, 0, W, H)):
        x0, y0, x1, y1 = box; M = cv2.getPerspectiveTransform(np.float32([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), np.float32(quad)); return cv2.warpPerspective(mask_src, M, (W, H))
    top = tm(KO(lang, 'AFTERGLOW', '여운의 밤'), f, (40, 20, 1120, 360), 3.5); paint(cv, onto(top, [(0, 0), (W, 0), (inner[2], inner[1]), (inner[0], inner[1])], (0, 0, W, 400)), ink)
    l = tm('1', f, (0, 0, W, H), 1.0); paint(cv, onto(l, [(0, 0), (inner[0], inner[1]), (inner[0], inner[3]), (0, H)]), ink)
    r = tm('9', f, (0, 0, W, H), 1.0); paint(cv, onto(r, [(inner[2], inner[1]), (W, 0), (W, H), (inner[2], inner[3])]), ink)
    T(cv, KO(lang, 'Sun. 19.04', '4월 19일 일'), 80, 1500, 64, ink, KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'))
    for i, s_ in enumerate(KO(lang, ['Genre: indie pop', 'Doors: 21:00', 'Tickets: link in bio'], ['장르: 인디 팝', '문 열림: 밤 9시', '예매: 소개 링크'])): T(cv, s_, 620, 1400 + i * 40, 26, ink, SANS(lang, 'W800'))
    grain(cv, 6); save(cv, f't196-room-duo-{lang}')

def t197(lang):
    cv = canvas('#0d0d10'); a = cover(P('e-jump-bw', 1), W, 900, .5, .4); place(cv, bw(a, 1.3), 0, 0)
    b = cover(P('e-portrait-blue', 2), W, 900, .5, .3); r = np.random.default_rng(97)
    edge = [(x, 820 + 60 * math.sin(x / 140) + r.uniform(-14, 14)) for x in np.linspace(-10, W + 10, 120)]
    low = poly(edge + [(W + 10, H), (-10, H)]); img = np.zeros((H, W, 3), np.float32); img[700:1600] = b
    tear = np.clip(dil(low, 10) - low, 0, 1); paint(cv, cv2.GaussianBlur(dil(low, 16), (0, 0), 12) * .7, '#000000'); paint(cv, tear, '#efe9df')
    cv[:] = cv * (1 - low[..., None]) + img * low[..., None]
    T(cv, KO(lang, 'LUMEN', '틈새빛'), 60, 60, 150, '#f2f2f2', KO(lang, 'Oswald-W500', 'GothicA1-Regular'))
    T(cv, KO(lang, 'short film · 2027', '단편 영화 · 2027'), 60, 1540, 24, '#cfd8ff', SANS(lang, 'W600'))
    grain(cv, 12); save(cv, f't197-torn-split-{lang}')

def t198(lang):
    cv = canvas('#ebe3d3'); ph = cover(P('e-cardholder', 1), 980, 820, .5, .4); place(cv, ph, 110, 110)
    paint(cv, stroke(rect(110, 110, 1090, 930), 4), '#1b1b1b')
    t = np.maximum(TM(KO(lang, 'Payro', '페이로'), 600, 1040, 150, KO(lang, 'Lobster-Regular', 'BlackHanSans-Regular'), 'mm', 4), TM(KO(lang, 'prepaid shopping', '선불 쇼핑'), 600, 1180, 90, KO(lang, 'Lobster-Regular', 'BlackHanSans-Regular'), 'mm', 4))
    paint(cv, cv2.warpAffine(t, np.float32([[1, 0, 6], [0, 1, 8]]), (W, H)), '#8a8a8a'); paint(cv, t, '#1b1b1b')
    for i, ft in enumerate(KO(lang, ['Safe top-ups', 'No bank details', 'Set a budget'], ['안전한 충전', '은행 정보 없이', '예산 정하기'])): T(cv, ft, 240 + i * 360, 1320, 30, '#1b1b1b', SANS(lang), 'mm')
    paint(cv, rrect(300, 1400, 900, 1500, 50), '#1b1b1b'); T(cv, KO(lang, 'Read the guide  →', '사용법 보기  →'), 600, 1450, 38, '#ebe3d3', SANS(lang), 'mm')
    grain(cv, 12); save(cv, f't198-engraved-ad-{lang}')

def t199(lang):
    cv = cover(P('e-envelope', 2), W, H, .5, .55)
    t = TM(KO(lang, 'VELVET LETTER', '벨벳 편지'), 600, 170, 110, KO(lang, 'PlayfairDisplay-W900', 'NanumMyeongjo-ExtraBold'), 'mm')
    glow(cv, t, '#e9b8ff', 22, .6); paint(cv, t, '#fdf4ff')
    T(cv, KO(lang, 'VELVETLETTER', '벨벳레터'), 600, 70, 22, '#fbeaff', SANS(lang, 'W800'), 'mm', .4)
    card = rrect(330, 520, 870, 880, 10); paint(cv, card * .96, '#f7f0e6')
    for i, l in enumerate(KO(lang, ['Get a little', 'sweetness in', 'your inbox.'], ['달콤한 편지를', '받은편지함으로', '보내 드려요.'])): T(cv, l, 600, 600 + i * 66, 52, '#3a1a4a', KO(lang, 'DMSerifDisplay-Italic', 'NanumMyeongjo-ExtraBold'), 'mm')
    T(cv, KO(lang, 'Music. Confidence. Chaos.', '음악. 자신감. 약간의 혼돈.'), 600, 830, 26, '#6a4a7a', KO(lang, 'DMSerifDisplay-Italic', 'GothicA1-Bold'), 'mm')
    paint(cv, rrect(260, 1420, 940, 1520, 50), '#3a1a5a'); paint(cv, stroke(rrect(260, 1420, 940, 1520, 50), 3), '#e9b8ff'); T(cv, KO(lang, 'JOIN THE NEWSLETTER', '소식지 받기'), 600, 1470, 36, '#fbeaff', SANS(lang, 'W900'), 'mm', .1)
    grain(cv, 5); save(cv, f't199-velvet-letter-{lang}')

def t200(lang):
    cv = cover(P('e-polish', 1), W, H, .5, .5)  # s2는 병에 실제 상표 같은 글자가 있어 쓰지 않음
    T(cv, KO(lang, 'Glow', '반짝'), 600, 230, 170, '#fff4e8', KO(lang, 'PlayfairDisplay-W900', 'NanumMyeongjo-ExtraBold'), 'mm')
    T(cv, KO(lang, 'Week', '주간'), 600, 400, 170, '#fff4e8', KO(lang, 'PlayfairDisplay-W900', 'NanumMyeongjo-ExtraBold'), 'mm')
    T(cv, '15% off', 600, 1250, 120, '#e4ff5a', KO(lang, 'Lobster-Regular', 'Jua-Regular'), 'mm')
    paint(cv, rrect(470, 1380, 730, 1450, 35), '#e4ff5a'); T(cv, KO(lang, 'Shop now', '구경하기'), 600, 1415, 30, '#202020', SANS(lang), 'mm')
    T(cv, KO(lang, 'LUMA NAILS', '루마 네일'), 600, 80, 26, '#fff4e8', SANS(lang, 'W800'), 'mm', .4)
    grain(cv, 5); save(cv, f't200-polish-sale-{lang}')

def t201(lang):
    cv = cover(P('e-festive', 1), W, H, .5, .5)
    m = tm(KO(lang, 'MERRY', '메리'), KO(lang, 'Montserrat-W900', 'BlackHanSans-Regular'), (150, 600, 900, 260), 3)
    glow(cv, m, '#ffd6d6', 24, .5); grad_fill(cv, m, '#ffffff', '#ffd2d2', 600, 860)
    s = TM(KO(lang, 'little night', '작은 밤'), 640, 880, 150, KO(lang, 'GreatVibes-Regular', 'NanumPenScript-Regular'), 'mm', 4); paint(cv, s, '#fff4f4')
    paint(cv, ring(None, 600, 1100, 60, 3), '#ffffff'); T(cv, '19+', 600, 1100, 40, '#ffffff', 'Montserrat-W800', 'mm')
    T(cv, KO(lang, 'holiday dinner · dec 24', '연말 저녁 · 12월 24일'), 600, 470, 30, '#ffe9e9', SANS(lang, 'W600'), 'mm', .15)
    grain(cv, 6); save(cv, f't201-festive-red-{lang}')

def t202(lang):
    cv = cover(P('e-tangerine', 1), W, H, .55, .5); cream = '#f4e6c8'; f = KO(lang, 'Oswald-W700', 'BlackHanSans-Regular')
    paint(cv, np.clip((600 - XX) / 600, 0, 1) * .45, '#0f1a10')
    for i, w in enumerate(KO(lang, ['KEEP', 'A LITTLE', 'WARMTH'], ['작은', '햇살', '하나'])): paint(cv, tm(w, f, (60, 240 + i * 330, 560, 310), 2.2), cream)
    T(cv, KO(lang, 'WINTER CITRUS MARKET', '겨울 귤 장터'), 60, 80, 26, cream, SANS(lang, 'W900'), 'la', .15)
    grain(cv, 7); save(cv, f't202-citrus-ornament-{lang}')

def t203(lang):
    cv = cover(P('e-fur-cassette', 1), W, H, .5, .55); f = KO(lang, 'Anton-Regular', 'BlackHanSans-Regular')
    paint(cv, tm(KO(lang, 'SOFT TAPES', '포근한 테이프'), f, (70, 90, 1060, 260), 3), '#ffe14a')
    paint(cv, rrect(60, 1380, 1140, 1540, 24) * .85, '#2a0716')
    para(cv, KO(lang, 'A fluffy yellow player, plush earphones and a mixtape for slow evenings. Limited run of 200.', '말랑한 노란 플레이어와 폭신한 이어폰, 느린 저녁을 위한 믹스테이프. 200개 한정.'), 90, 1405, 26, '#ffe9f0', SANS(lang, 'W600'), 1000)
    T(cv, KO(lang, 'BLO LAB', '블로 랩'), 70, 50, 24, '#ffe14a', SANS(lang, 'W900'))
    grain(cv, 6); save(cv, f't203-fur-tape-{lang}')

def t204(lang):
    cv = cover(P('e-ice', 1), W, H, .5, .6); ink = '#0b1f3a'; f = KO(lang, 'Montserrat-W900', 'BlackHanSans-Regular')
    paint(cv, tm('2027', 'Montserrat-W900', (60, 40, 1080, 260), 3), ink)
    paint(cv, tm(KO(lang, 'Hello', '안녕,'), f, (60, 300, 1080, 220), 3), ink); paint(cv, dil(tm(KO(lang, 'Winter', '겨울'), f, (60, 520, 1080, 220), 3), 6), ink); paint(cv, tm(KO(lang, 'Winter', '겨울'), f, (60, 520, 1080, 220), 3), '#ffffff')
    paint(cv, rect(0, 1410, W, H) * .85, ink)
    T(cv, KO(lang, 'Cold Weather Deals', '추위 대비 특가'), 70, 1470, 40, '#ffffff', SANS(lang, 'W900'))
    T(cv, KO(lang, 'Extra 20% off clearance', '정리 상품 20% 추가 할인'), 1130, 1470, 32, '#ffffff', SANS(lang, 'W800'), 'ra')
    grain(cv, 5); save(cv, f't204-ice-newyear-{lang}')

def t205(lang, seed=2):
    cv = canvas('#120512'); M = '#ff2bd6'; paint(cv, noise(4, 3, 5) * .35, '#5a0a50')
    f = KO(lang, 'Anton-Regular', 'BlackHanSans-Regular')
    paint(cv, tm(KO(lang, 'NEVER STOP', '멈추지 말고'), f, (40, 40, 1120, 300), 3), M); paint(cv, tm(KO(lang, 'ASKING', '질문하기'), f, (40, 1260, 1120, 300), 3), M)
    pts = []
    for k in range(10):
        a = -math.pi / 2 + k / 10 * 2 * math.pi; rr = 470 if k % 2 == 0 else 250; pts.append((600 + rr * math.cos(a), 800 + rr * math.sin(a)))
    star = cv2.GaussianBlur(cv2.dilate(poly(pts), np.ones((3, 3), np.uint8)), (0, 0), 1)
    ph = cover(P('e-mouth-pop', seed), 900, 900, .5, .5); d = ph
    img = np.zeros((H, W, 3), np.float32); img[350:1250, 150:1050] = d
    paint(cv, dil(star, 14), '#ffffff'); cv[:] = cv * (1 - star[..., None]) + img * star[..., None]
    T(cv, KO(lang, 'Know your questions', '궁금한 건'), 60, 420, 34, '#ffffff', KO(lang, 'DMSerifDisplay-Italic', 'NanumMyeongjo-ExtraBold'))
    T(cv, KO(lang, 'and ask them loud', '크게 물어보기'), 1140, 1215, 34, '#ffffff', KO(lang, 'DMSerifDisplay-Italic', 'NanumMyeongjo-ExtraBold'), 'ra')
    grain(cv, 16); save(cv, f't205-acid-star-{lang}')

def t205b(lang, seed=1, mat='e-mouth-pop', suf='b'):
    """원본 핀(NEVER STOP COMPLAINING) 구성에 더 가깝게: 꽉 찬 길쭉한 분홍 제목 + 연기 바탕 + 부푼 크롬 별 + 두 색 입."""
    M = '#ff3cdc'; cv = canvas('#0a0309')
    smoke = cv2.GaussianBlur(noise(160, 4, 7), (0, 0), 10); paint(cv, np.clip(smoke - .35, 0, 1) * 1.1, '#6b0f5e'); paint(cv, np.clip(smoke - .7, 0, 1) * 1.6, '#b8209f')
    r = np.random.default_rng(5)
    for _ in range(26):
        y = int(r.uniform(0, H)); h = int(r.uniform(2, 9)); paint(cv, rect(0, y, W, y + h) * float(r.uniform(.05, .25)), M)
    f = KO(lang, 'Anton-Regular', 'BlackHanSans-Regular')
    top = tm(KO(lang, 'NEVER STOP.', '멈추지 말고'), f, (20, 10, 1160, 400), 6); bot = tm(KO(lang, 'QUESTIONING', '질문하기'), f, (20, 1190, 1160, 400), 6)
    tt = np.maximum(top, bot); tt = tt * (1 - (noise(2, 1, 9) > .82) * .7); paint(cv, tt, M)
    pts = []
    for k in range(10):
        a = -math.pi / 2 + k / 10 * 2 * math.pi; rr = 500 if k % 2 == 0 else 270; pts.append((600 + rr * math.cos(a), 810 + rr * math.sin(a)))
    star = poly(pts); star = crisp(cv2.GaussianBlur(cv2.dilate(star, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41))), (0, 0), 14), 6)
    dist = cv2.distanceTransform((star > .5).astype(np.uint8), cv2.DIST_L2, 5); hm = np.sqrt(np.clip(dist / 60, 0, 1)) * 40; L = lit(cv2.GaussianBlur(hm, (0, 0), 3))
    rim = np.clip(star - cv2.erode(star, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (71, 71))), 0, 1)
    paint(cv, cv2.GaussianBlur(dil(star, 8), (0, 0), 22) * .7, M); paint(cv, dil(star, 6), '#ffffff')
    col = hexc('#ff5ae0') * (.35 + .85 * L[..., None]); a = rim[..., None]; cv[:] = cv * (1 - a) + np.clip(col, 0, 255) * a
    inner = cv2.erode(star, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (71, 71)))
    ph = cover(P(mat, seed), 860, 860, .5, .55); d = duotone(ph, '#14020f', '#ff8be9', 1.0, 1.5)
    img = np.zeros((H, W, 3), np.float32); img[380:1240, 170:1030] = d; a = inner[..., None]; cv[:] = cv * (1 - a) + img * a
    paint(cv, np.clip(L - .82, 0, 1) * 5 * rim, '#ffffff')
    T(cv, KO(lang, 'Know your questions', '궁금한 건'), 60, 450, 36, '#ffffff', KO(lang, 'DMSerifDisplay-Italic', 'NanumMyeongjo-ExtraBold'))
    T(cv, KO(lang, 'and ask them loud', '크게 물어보기'), 1180, 1120, 30, '#ffffff', KO(lang, 'DMSerifDisplay-Italic', 'NanumMyeongjo-ExtraBold'), 'ra')
    grain(cv, 18); save(cv, f't205-acid-star-{lang}-{suf}')

JOBS = {f'{k}{l}': (lambda k=k, l=l: globals()[k](l)) for k in [f't{i}' for i in range(195, 206)] for l in ['en', 'ko']}
JOBS.update({f't205{l}b': (lambda l=l: t205b(l)) for l in ['en', 'ko']})
JOBS.update({f't205{l}c': (lambda l=l: t205b(l, 2, 'e-teeth-star', 'c')) for l in ['en', 'ko']})  # 원본 괴물 입(운영자 17:43 궁금)
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
