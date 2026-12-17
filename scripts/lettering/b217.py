"""12/17 저녁 GPU 재료로 만든 사진 템플릿 3차-나(T217~T230), 한·영. 브랜드는 모두 지어낸 것.
 T217 아케이드 도시 + 네온 픽셀 제목   T218 검은 고무에 눌러 찍은 글자   T219 사탕 테두리 + 부푼 제목
 T220 빈 잡지 펼침면 목업   T221 슬라임 + 흘러내리는 제목   T222 흑백 망점 구슬 + 주황 점 하나
 T223 비단 + 금빛 세리프   T224 넓은 눈밭 + 작은 사람   T225 티셔츠 목업 + 해골 그림
 T226 분홍 사막 라인업   T227 찢어진 틈으로 보이는 판화 눈   T228 빈 금 액자 속 글
 T229 빛나는 양 새해 엽서   T230 수놓은 하트 패치 + 바느질 글자
python3 scripts/lettering/b217.py [t217en ...]"""
from kit import *
from b145 import TM, crisp
from b137 import lit
from b157 import dil
from fonts17b import glow
from photo1217b import drips
from b195 import puffy

KO = lambda lang, en, ko: en if lang == 'en' else ko
SANS = lambda lang, w='W800': KO(lang, f'Montserrat-{w}', 'GothicA1-Bold')
BLK = lambda lang: KO(lang, 'Montserrat-W900', 'GothicA1-Black')
def P(tag, s=1): return photo(tag, s)
def full(cv, img, m):
    a = m[..., None]; cv[:] = cv * (1 - a) + img * a
def big(cc):
    n, lab, st, _ = cv2.connectedComponentsWithStats(cc.astype(np.uint8))
    if n < 2: return cc.astype(np.float32)
    return (lab == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.float32)

def t217(lang):
    """아케이드 도시(글자 없는 판) + 네온 픽셀 제목."""
    src = P('e-arcade-clean', 13); src = src[:, :int(src.shape[1] * .78)]
    cv = cover(src, W, H, .5, .5).copy(); cv *= .8
    paint(cv, rect(0, 0, W, 480) * np.clip(1 - np.arange(H)[:, None] / 480, 0, 1) * .8, '#12062e')
    f = KO(lang, 'PressStart2P-Regular', 'Orbit-Regular')
    for i, w in enumerate(KO(lang, ['GAME', 'NIGHT'], ['게임의', '밤'])):
        t = tm(w, f, (90, 70 + i * 190, 1020, 160), 3); glow(cv, t, '#ff3df0', 18, .9); paint(cv, t, '#fff2ff')
    paint(cv, rrect(60, 1330, 1140, 1550, 24), '#12062e'); paint(cv, rrect(60, 1330, 1140, 1550, 24, 4), '#36f0ff')
    T(cv, KO(lang, 'FREE PLAY · FRI 8PM', '무료 플레이 · 금 밤 8시'), 600, 1395, 48, '#36f0ff', BLK(lang), 'mm')
    T(cv, KO(lang, 'Pixel Pier Arcade, Pier 3', '픽셀 피어 오락실, 3번 부두'), 600, 1480, 32, '#ffffff', SANS(lang, 'W600'), 'mm')
    grain(cv, 8); save(cv, f't217-arcade-neon-{lang}')

def t218(lang):
    """검은 고무에 눌러 찍은 큰 글자(같은 색, 빛으로만 보임)."""
    cv = cover(P('e-rubber', 2), W, H, .5, .5).copy() * .9
    t = np.maximum(tm(KO(lang, 'RAW', '날것'), KO(lang, 'ArchivoBlack-Regular', 'BlackHanSans-Regular'), (60, 260, 1080, 520), 2.2), tm(KO(lang, 'SOLE', '밑창'), KO(lang, 'ArchivoBlack-Regular', 'BlackHanSans-Regular'), (60, 820, 1080, 420), 2.2))
    hm = -cv2.GaussianBlur(t, (0, 0), 6) * 30; L = lit(hm)
    shade = (L - lit(np.zeros_like(hm)))[..., None] * 160; cv[:] = np.clip(cv + shade * cv2.GaussianBlur(dil(t, 10), (0, 0), 3)[..., None], 0, 255)
    paint(cv, t * .25, '#050505')
    T(cv, KO(lang, 'BLACK FORM', '블랙 폼'), 60, 70, 40, '#f2f2f2', BLK(lang), 'la', .25)
    T(cv, KO(lang, 'RUNNING SOLE 02', '러닝 밑창 02'), 1140, 78, 30, '#9a9a9a', SANS(lang, 'W800'), 'ra')
    T(cv, KO(lang, 'Pressed, not printed.', '찍어 낸, 인쇄하지 않은.'), 60, 1390, 52, '#f2f2f2', KO(lang, 'InstrumentSerif-Italic', 'NanumMyeongjo-ExtraBold'))
    T(cv, KO(lang, 'IN STORES JAN 5', '1월 5일 매장 출시'), 60, 1480, 34, '#ff5a2a', BLK(lang), 'la', .1)
    grain(cv, 10); save(cv, f't218-rubber-press-{lang}')

def t219(lang):
    """사탕 테두리 가운데 부푼 제목."""
    cv = cover(P('e-candy', 2), W, H, .5, .5).copy()
    f = 'BagelFatOne-Regular'; m = np.zeros((H, W), np.float32)
    for i, w in enumerate(KO(lang, ['CANDY', 'PARTY'], ['사탕', '파티'])): m = np.maximum(m, tm(w, f, (200, 470 + i * 290, 800, 270), 2.2))
    m = crisp(cv2.GaussianBlur(dil(m, 6), (0, 0), 4)); paint(cv, cv2.GaussianBlur(np.roll(m, 16, 0), (0, 0), 12) * .35, '#a01a5a'); puffy(cv, m, '#ff5fa8', '#ffffff', depth=26)
    T(cv, KO(lang, "MIA'S 7TH BIRTHDAY", '미아의 일곱 번째 생일'), 600, 420, 40, '#d81b72', BLK(lang), 'mm', .1)
    paint(cv, rrect(300, 1090, 900, 1250, 80), '#ffffff')
    T(cv, KO(lang, 'SAT, JAN 10 · 2PM', '1월 10일 토 · 오후 2시'), 600, 1140, 40, '#d81b72', BLK(lang), 'mm')
    T(cv, KO(lang, 'bring a sweet tooth', '단 거 좋아하는 입만 가져오기'), 600, 1205, 26, '#7a2a4f', SANS(lang, 'W600'), 'mm')
    grain(cv, 5); save(cv, f't219-candy-puffy-{lang}')

def t220(lang):
    """빈 잡지 펼침면 위에 지면 배치를 얹은 목업."""
    ph = P('e-magazine', 2); cv = cover(ph, W, H, .5, .5).copy()
    l = lum(cv); pg = big(cv2.morphologyEx((l > .86).astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)))
    ys, xs = np.nonzero(pg); x0, y0, x1, y1 = np.percentile(xs, 2), np.percentile(ys, 2), np.percentile(xs, 98), np.percentile(ys, 98)
    mx = (x0 + x1) / 2; pw = (x1 - x0) / 2; ph_ = y1 - y0
    ink = '#1d1a17'; pad = pw * .1
    lt = tm(KO(lang, 'Slow\nMaking', '천천히\n만들기').split('\n')[0], 'DMSerifDisplay-Regular' if lang == 'en' else 'NotoSerifKR-W900', (int(x0 + pad), int(y0 + ph_ * .12), int(pw - 2 * pad), int(ph_ * .2)), 2)
    lt2 = tm(KO(lang, 'Slow\nMaking', '천천히\n만들기').split('\n')[1], 'DMSerifDisplay-Regular' if lang == 'en' else 'NotoSerifKR-W900', (int(x0 + pad), int(y0 + ph_ * .34), int(pw - 2 * pad), int(ph_ * .2)), 2)
    paint(cv, np.maximum(lt, lt2) * pg, ink)
    for k in range(5): paint(cv, rect(x0 + pad, y0 + ph_ * (.62 + k * .055), x0 + pw - pad - (k == 4) * pw * .3, y0 + ph_ * (.62 + k * .055) + 5) * pg * .55, ink)
    paint(cv, rect(mx + pad * .6, y0 + ph_ * .1, x1 - pad, y0 + ph_ * .62) * pg, '#d9643a')
    for k in range(4): paint(cv, rect(mx + pad * .6, y0 + ph_ * (.7 + k * .055), x1 - pad, y0 + ph_ * (.7 + k * .055) + 5) * pg * .55, ink)
    paint(cv, cv2.GaussianBlur(np.roll(pg, 0, 1) * (np.abs(np.arange(W)[None, :] - mx) < 30), (0, 0), 12) * .25, '#000000')
    T(cv, KO(lang, 'EDITORIAL MOCKUP', '잡지 지면 목업'), 60, 70, 44, ink, BLK(lang), 'la', .2)
    T(cv, KO(lang, 'spread 01 · layout by Paper Hours', '펼침면 01 · 페이퍼 아워스 배치'), 60, 135, 30, '#5a544c', SANS(lang, 'W600'))
    T(cv, KO(lang, 'Drop your pages in. Shadows stay.', '지면만 바꿔 넣으면 그림자는 그대로.'), 60, 1500, 34, ink, KO(lang, 'InstrumentSerif-Italic', 'NanumMyeongjo-ExtraBold'))
    grain(cv, 5); save(cv, f't220-magazine-mock-{lang}')

def t221(lang):
    """흘러내리는 슬라임 아래, 같은 색으로 흘러내리는 제목."""
    cv = cover(P('e-slime', 1), W, H, .5, .2).copy(); G = '#9bff2a'
    t = tm(KO(lang, 'OOZE', '끈적'), KO(lang, 'RubikMonoOne-Regular', 'BlackHanSans-Regular'), (60, 1000, 1080, 300), 2.2)
    d = drips(t, 5, 22, (30, 160)); m = np.maximum(t, d)
    paint(cv, cv2.GaussianBlur(dil(m, 6), (0, 0), 18) * .6, '#2a0a4a'); paint(cv, m, G); paint(cv, np.clip(t - np.roll(t, 6, 0), 0, 1) * .6, '#ffffff')
    T(cv, KO(lang, 'HALLOWEEN SLIME LAB', '할로윈 슬라임 실험실'), 60, 70, 40, '#ffffff', BLK(lang), 'la', .15)
    paint(cv, rect(0, 1420, W, H) * .92, '#24083f')
    T(cv, KO(lang, 'kids 6–12 · OCT 31 · 3PM', '6~12세 · 10월 31일 · 오후 3시'), 60, 1460, 38, G, BLK(lang))
    T(cv, KO(lang, 'Gooey Science Club', '구이 과학 클럽'), 1140, 1530, 28, '#ffffff', SANS(lang, 'W600'), 'ra')
    grain(cv, 8); save(cv, f't221-slime-drip-{lang}')

def t222(lang):
    """흑백 망점 구슬 그림 + 주황 점 하나 + 좁은 세리프."""
    cv = cover(P('e-blob-bw', 2), W, H, .5, .5).copy(); cv[:] = bw(cv, 1.2) * np.array([1.0, .97, .9], np.float32); O = '#ff5a1f'
    paint(cv, rect(0, 1160, W, H), '#f4ede0'); paint(cv, disc(940, 1040, 110), O)
    t = tm(KO(lang, 'Soft Matter', '부드러운 물질'), KO(lang, 'Gloock-Regular', 'NotoSerifKR-W900'), (60, 1180, 1080, 200), 2)
    paint(cv, t, '#111111')
    T(cv, KO(lang, 'A TALK ON SHAPE AND WEIGHT', '모양과 무게에 관한 이야기'), 60, 1420, 32, '#111111', BLK(lang), 'la', .18)
    T(cv, KO(lang, 'JAN 22 · 7PM · Studio Halftone', '1월 22일 · 저녁 7시 · 스튜디오 하프톤'), 60, 1475, 30, '#111111', SANS(lang, 'W600'))
    T(cv, KO(lang, 'no. 3', '3회'), 1140, 1478, 34, O, BLK(lang), 'ra')
    grain(cv, 14); save(cv, f't222-halftone-blob-{lang}')

def t223(lang):
    """비단 바탕 + 금빛 그러데이션 세리프."""
    cv = cover(P('e-silk', 1), W, H, .5, .5).copy()
    f = KO(lang, 'CinzelDecorative-Bold', 'NotoSerifKR-W900')
    t = tm(KO(lang, 'AUREL', '오렐'), f, (120, 520, 960, 260), 2); paint(cv, cv2.GaussianBlur(np.roll(t, 8, 0), (0, 0), 8) * .35, '#6b4a1a')
    glow(cv, dil(t, 6), '#fffaf0', 22, .9); grad_fill(cv, t, '#4a2c06', '#a8761f', 520, 650); grad_fill(cv, t * (np.arange(H)[:, None] > 650), '#a8761f', '#4a2c06', 650, 780)
    T(cv, KO(lang, 'Maison', '메종'), 600, 470, 64, '#8a5f1d', KO(lang, 'PinyonScript-Regular', 'NanumMyeongjo-ExtraBold'), 'mm')
    paint(cv, rect(420, 840, 780, 842), '#8a5f1d')
    T(cv, KO(lang, 'EAU DE PARFUM · No. 9', '오 드 퍼퓸 · 9번'), 600, 890, 32, '#3e2a0c', KO(lang, 'CormorantGaramond-W700', 'NanumMyeongjo-ExtraBold'), 'mm', .2)
    T(cv, KO(lang, 'launch evening, by invitation', '초대받은 분들을 위한 출시 저녁'), 600, 1330, 40, '#3e2a0c', KO(lang, 'CormorantGaramond-W500', 'NanumMyeongjo-ExtraBold'), 'mm')
    T(cv, KO(lang, 'DECEMBER 30 · SEVEN O’CLOCK', '12월 30일 · 저녁 일곱 시'), 600, 1400, 34, '#5a3a0e', KO(lang, 'CormorantGaramond-W700', 'NanumMyeongjo-ExtraBold'), 'mm', .2)
    grain(cv, 5); save(cv, f't223-silk-gold-{lang}')

def t224(lang):
    """넓은 눈밭 + 작은 사람, 위 얇은 큰 글자."""
    cv = cover(P('e-snow-person', 2), W, H, .05, .5).copy(); N = '#1b2433'
    t = tm(KO(lang, 'QUIET', '고요'), KO(lang, 'Raleway-W300', 'IBMPlexSansKR-Thin'), (60, 120, 1080, 300), 3); paint(cv, t, N)
    T(cv, KO(lang, 'NORTHFOLD · WINTER LAYERS', '노스폴드 · 겨울 겹옷'), 60, 470, 30, N, SANS(lang, 'W800'), 'la', .25)
    T(cv, KO(lang, 'Warm enough to stand still.', '가만히 서 있어도 따뜻하게.'), 1140, 1380, 46, N, KO(lang, 'InstrumentSerif-Italic', 'NanumMyeongjo-ExtraBold'), 'ra')
    T(cv, KO(lang, 'new down jackets · northfold.example', '새 패딩 · northfold.example'), 1140, 1460, 28, '#4a5568', SANS(lang, 'W600'), 'ra')
    grain(cv, 6); save(cv, f't224-snow-quiet-{lang}')

def t225(lang):
    """노랑 바탕 검은 티셔츠 + 가슴에 해골 그림(밝은 곳만 얹음)."""
    cv = cover(P('e-tshirt', 2), W, H, .5, .5).copy()
    sm = big((lum(cv) < .25).astype(np.uint8)); ys, xs = np.nonzero(sm); cx = int(xs.mean()); top = int(np.percentile(ys, 3))
    sk = cv2.resize(P('e-skull', 1), (560, 560), interpolation=cv2.INTER_AREA); a = np.clip((lum(sk) - .15) * 2.2, 0, 1)
    img = np.zeros((H, W, 3), np.float32); m = np.zeros((H, W), np.float32); y0 = top + 200; x0 = cx - 280
    img[y0:y0 + 560, x0:x0 + 560] = sk * .92; m[y0:y0 + 560, x0:x0 + 560] = a; m *= cv2.erode(sm, np.ones((15, 15), np.uint8)); full(cv, img, m * .95)
    f = KO(lang, 'Rye-Regular', 'BlackHanSans-Regular')
    paint(cv, rect(0, 1240, W, H), '#111111')
    paint(cv, tm(KO(lang, 'BAD OMEN CLUB', '나쁜 징조 클럽'), f, (60, 1270, 1080, 130), 2.2), '#ffd21a')
    T(cv, KO(lang, 'TOUR TEE · LIMITED 200', '투어 티셔츠 · 200장 한정'), 60, 1430, 32, '#ffffff', BLK(lang), 'la', .15)
    T(cv, KO(lang, 'PRE-ORDER UNTIL DEC 24', '12월 24일까지 예약 주문'), 60, 1500, 38, '#ffd21a', BLK(lang))
    T(cv, KO(lang, 'S – XXL', 'S - XXL'), 1140, 1500, 32, '#ffffff', BLK(lang), 'ra')
    grain(cv, 6); save(cv, f't225-skull-tee-{lang}')

def t226(lang):
    """분홍 사막 라인업: 크롬 그러데이션 제목 + 크기가 다른 이름 줄."""
    cv = cover(P('e-chrome-desert', 1), W, H, .5, .5).copy(); V = '#5a2d82'
    t = tm(KO(lang, 'PAST THE DUNES', '모래언덕 너머'), KO(lang, 'Unbounded-W900', 'BlackHanSans-Regular'), (60, 70, 1080, 170), 2.2)
    paint(cv, dil(t, 5), '#ffffff'); grad_fill(cv, t, '#3a1f5c', '#b58ad6', 70, 240)
    T(cv, KO(lang, 'DESERT SOUND FESTIVAL · MAR 14–15', '사막 음악 축제 · 3월 14–15일'), 600, 285, 30, V, BLK(lang), 'mm', .12)
    rows = KO(lang, [('MOON PARADE', 72), ('Velvet Tide · Sola Kim', 48), ('Paper Wolves · Dune Radio · Lumen', 36), ('Glass Animals Club · Ivy & Rust · Halo Ten · June', 28)],
              [('달빛 행진', 72), ('벨벳 타이드 · 김솔라', 48), ('종이 늑대 · 듄 라디오 · 루멘', 38), ('유리 동물 클럽 · 아이비앤러스트 · 헤일로 텐 · 준', 30)])
    y = 1080
    for txt, s in rows:
        paint(cv, cv2.GaussianBlur(TM(txt, 600, y, s, BLK(lang), 'mm'), (0, 0), 6) * .6, '#ffffff'); T(cv, txt, 600, y, s, V, BLK(lang), 'mm'); y += int(s * 1.7)
    T(cv, KO(lang, 'tickets at pastthedunes.example', '예매 pastthedunes.example'), 600, 1540, 26, V, SANS(lang, 'W600'), 'mm')
    grain(cv, 5); save(cv, f't226-dune-lineup-{lang}')

def t227(lang):
    """빨간 포스터를 찢은 틈 사이로 판화 눈이 보임."""
    cv = canvas('#d62a1f'); eyes = cover(P('e-engraved-eyes', 1), W, 520, .5, .45)
    img = np.zeros((H, W, 3), np.float32); img[520:1040] = eyes; gap = torn_rect(-20, 560, W + 20, 1000, 3, 16)
    paint(cv, cv2.GaussianBlur(dil(gap, 6), (0, 0), 10) * .5, '#5a0a06'); paint(cv, dil(gap, 10) * 1.0, '#f3ece0'); full(cv, img, gap)
    f = KO(lang, 'Anton-Regular', 'BlackHanSans-Regular')
    paint(cv, tm(KO(lang, 'LOOK CLOSER', '자세히 보기'), f, (60, 120, 1080, 340), 2.5), '#f3ece0')
    T(cv, KO(lang, 'LINE BY LINE', '선 하나하나'), 60, 1110, 64, '#f3ece0', f)
    T(cv, KO(lang, 'engravings and banknote art, 1890–1960', '판화와 지폐 그림, 1890–1960').replace('–', '-') if lang == 'ko' else 'engravings and banknote art, 1890–1960', 60, 1210, 34, '#ffe2dc', SANS(lang, 'W600'))
    T(cv, KO(lang, 'Print Room Gallery · until Feb 28', '판화실 갤러리 · 2월 28일까지'), 60, 1500, 34, '#f3ece0', BLK(lang))
    grain(cv, 10); save(cv, f't227-torn-eyes-{lang}')

def t228(lang):
    """어두운 벽의 빈 금 액자 속에 제목."""
    ph = cover(P('e-candle-frame', 1), W, H, .5, .5); cv = ph.copy()
    b = ((ph[..., 2] > ph[..., 0] + 25) & (lum(ph) > .08)).astype(np.uint8); b = cv2.morphologyEx(b, cv2.MORPH_OPEN, np.ones((15, 15), np.uint8))
    fr = big(b); ys, xs = np.nonzero(fr); x0, y0, x1, y1 = np.percentile(xs, 3), np.percentile(ys, 3), np.percentile(xs, 97), np.percentile(ys, 97)
    cx = (x0 + x1) / 2; ww = x1 - x0; hh = y1 - y0; G = '#e9c46a'
    f = KO(lang, 'CinzelDecorative-Bold', 'SongMyung-Regular')
    for i, w in enumerate(KO(lang, ['The', 'Empty', 'Portrait'], ['빈', '초상화'])):
        n = 3 if lang == 'en' else 2; t = tm(w, f, (int(x0 + ww * .1), int(y0 + hh * (.12 + i * .8 / n)), int(ww * .8), int(hh * .8 / n * .75)), 2)
        glow(cv, t, '#ffcf6a', 10, .5); paint(cv, t, G)
    T(cv, KO(lang, 'A GHOST STORY NIGHT', '괴담의 밤'), 600, 80, 40, G, KO(lang, 'CinzelDecorative-Bold', 'SongMyung-Regular'), 'mm', .15)
    paint(cv, rect(0, 1440, W, H) * .85, '#05060c')
    T(cv, KO(lang, 'Old Hall Library · DEC 30 · 10PM · candles only', '올드홀 도서관 · 12월 30일 · 밤 10시 · 촛불만'), 600, 1515, 30, '#f1e6c8', SANS(lang, 'W600'), 'mm')
    grain(cv, 8); save(cv, f't228-empty-frame-{lang}')

def t229(lang):
    """빛으로 된 양 + 금빛 새해 인사(엽서)."""
    cv = cover(P('e-ram-glow', 2), W, H, .5, .5).copy(); G = '#f4d58d'
    paint(cv, ring(None, 600, 800, 0, 0) * 0, G)
    paint(cv, rrect(50, 50, 1150, 1550, 10, 3), G); paint(cv, rrect(70, 70, 1130, 1530, 8, 1), G)
    t = tm(KO(lang, 'Happy New Year', '새해 복 많이'), KO(lang, 'GreatVibes-Regular', 'SongMyung-Regular'), (120, 140, 960, 220), 2.2)
    glow(cv, t, '#ffe3a0', 14, .6); paint(cv, t, G)
    T(cv, KO(lang, '2 0 2 7', '2 0 2 7'), 600, 1300, 44, G, KO(lang, 'CormorantGaramond-W700', 'NanumMyeongjo-ExtraBold'), 'mm', .4)
    T(cv, KO(lang, 'may your year be soft and bright', '부드럽고 환한 한 해 되세요'), 600, 1380, 40, '#e8eefc', KO(lang, 'CormorantGaramond-W500', 'NanumMyeongjo-ExtraBold'), 'mm')
    T(cv, KO(lang, 'from all of us at Little North Press', '작은북쪽 출판사 드림'), 600, 1450, 28, G, SANS(lang, 'W600'), 'mm')
    grain(cv, 6); save(cv, f't229-ram-newyear-{lang}')

def dashed(m, w=5, on=18, off=12):
    e = stroke(m, w); yy, xx = np.mgrid[0:H, 0:W]; return e * (((xx + yy) % (on + off)) < on)

def t230(lang):
    """수놓은 하트 패치 + 바느질 점선 글자."""
    cv = canvas('#eef3fb'); pp = cover(P('e-patch-heart', 1), 1000, 1000, .5, .5); yy, xx = np.mgrid[0:1000, 0:1000]; fm = np.clip((480 - np.hypot(xx - 500, yy - 500)) / 60, 0, 1)
    img = np.zeros((H, W, 3), np.float32); m = np.zeros((H, W), np.float32); img[400:1400, 100:1100] = pp; m[400:1400, 100:1100] = fm; full(cv, img, m); M = '#d4126f'
    f = KO(lang, 'Pacifico-Regular', 'Jua-Regular')
    t = tm(KO(lang, 'Stitched', '한 땀 한 땀'), f, (100, 80, 1000, 240), 2.2); paint(cv, t * .15, M); paint(cv, dashed(t, 6), M)
    T(cv, KO(lang, 'EMBROIDERY PATCH CLASS', '자수 패치 만들기 수업'), 600, 380, 36, M, BLK(lang), 'mm', .15)
    paint(cv, rrect(160, 1400, 1040, 1560, 80), M)
    T(cv, KO(lang, 'FEB 7 · THREAD ROOM', '2월 7일 · 실방 공방'), 600, 1455, 44, '#ffffff', BLK(lang), 'mm')
    T(cv, KO(lang, 'all threads and hoops included', '실·수틀 모두 드려요'), 600, 1520, 28, '#ffe0ee', SANS(lang, 'W600'), 'mm')
    grain(cv, 5); save(cv, f't230-stitch-heart-{lang}')

JOBS = {f'{k}{l}': (lambda k=k, l=l: globals()[k](l)) for k in [f't{i}' for i in range(217, 231)] for l in ['en', 'ko']}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
