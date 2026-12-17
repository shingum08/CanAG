"""100개 채우기 5묶음(T79~T88), GPU 없이.
python3 scripts/lettering/b100e.py [t79 ... t88]"""
from kit import *

def t79():  # 붓글씨 한 글자 + 먹 튐 + 낙관
    cv = canvas('#f4efe4'); cv += ((noise(3, 3, 4) - .5) * 16)[..., None]; ink = '#191714'
    m = tm('봄', 'NanumBrushScript-Regular', (120, 160, 960, 1000), 1.2); m = cv2.dilate(m, np.ones((9, 9), np.uint8)); paint(cv, m, ink)
    r = np.random.default_rng(2)
    for _ in range(26): paint(cv, disc(r.uniform(150, 1050), r.uniform(150, 1150), r.uniform(3, 16)), ink)
    paint(cv, rrect(930, 1180, 1070, 1320, 10), '#c0392b'); T(cv, '봄날', 1000, 1250, 50, '#f4efe4', 'SongMyung-Regular', 'mm')
    for i, l in enumerate(['꽃 피는 날', '붓글씨 교실']): T(cv, l, 180 + i * 60, 1220, 36, ink, 'SongMyung-Regular', 'la') if False else None
    im = Image.new('L', (640, 60), 0); ImageDraw.Draw(im).text((0, 0), '꽃 피는 날 · 붓글씨 교실', font=ImageFont.truetype(ff('SongMyung-Regular'), 44), fill=255)
    a = np.asarray(im.rotate(-90, expand=True)).astype(np.float32) / 255; mm = np.zeros((H, W), np.float32); mm[860:860 + a.shape[0], 100:100 + a.shape[1]] = a; paint(cv, mm, ink)
    T(cv, '4월 매주 토요일 오전 10시 · 동네 문화센터 · 붓과 먹 드려요', 600, 1500, 28, ink, 'GowunBatang-Bold', 'mm')
    save(cv, 't79-calligraphy')

def t80():  # 한글 자모 해체: 커다란 자음·모음을 도형처럼 흩어 놓고 제목
    cv = canvas('#f7f3ea'); cols = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#073b4c']; r = np.random.default_rng(5)
    for i, (j, x, y, s, rot) in enumerate([('ㄱ', 260, 330, 520, -8), ('ㄴ', 900, 300, 420, 10), ('ㅎ', 600, 760, 560, 0), ('ㅇ', 250, 1100, 380, 0), ('ㅏ', 980, 1050, 460, -6), ('ㅡ', 600, 1300, 300, 0)]):
        m = tm(j, 'BlackHanSans-Regular', (x - s // 2, y - s // 2, s, s), 1.3, rot); multiply(cv, m, cols[i % 5])
    paint(cv, rect(0, 1400, W, H), '#073b4c'); T(cv, '한글날 글자 놀이터', 80, 1470, 56, '#f7f3ea', 'BlackHanSans-Regular', 'la'); T(cv, '자음과 모음을 오리고 붙여 내 이름 만들기 · 10월 9일', 80, 1540, 26, '#ffd166', 'GothicA1-Bold', 'la')
    save(cv, 't80-jamo')

def t81():  # 점으로 만든 글자: 글자 마스크를 망점 크기로
    cv = canvas('#101010'); m = tm('DOTS', 'Anton-Regular', (60, 160, 1080, 560), 1.6); m2 = tm('& LINES', 'Anton-Regular', (60, 760, 1080, 360), 2.4)
    full = cv2.GaussianBlur(np.maximum(m, m2), (0, 0), 14)
    for y in range(140, 1150, 18):
        for x in range(40, 1170, 18):
            v = full[y, x]
            if v > .05: c = disc(x, y, 9 * v ** .7); paint(cv, c, '#ffd23f' if y < 740 else '#ff4f79')
    for k in range(9): cv[1220 + k * 26:1222 + k * 26, 60:60 + 120 * (k + 1)] = hexc('#f2f2f2')
    T(cv, 'RISO & SCREEN PRINT FAIR', 1140, 1260, 36, '#f2f2f2', 'Montserrat-W900', 'ra', .1); T(cv, 'MAY 9-10 · TYPE GARAGE', 1140, 1320, 28, '#f2f2f2', 'Montserrat-W600', 'ra', .1)
    save(cv, 't81-dotletters')

def t82():  # 입체 블록 글자: 같은 글자를 대각선으로 쌓아 옆면, 윗면 밝게
    cv = canvas('#ffe8d6'); m = tm('BUILD', 'ArchivoBlack-Regular', (80, 300, 980, 360), 2.0)
    for k in range(60, 0, -1): paint(cv, cv2.warpAffine(m, np.float32([[1, 0, k], [0, 1, k * .6]]), (W, H)), '#3d348b' if k > 2 else '#2b2463')
    paint(cv, m, '#f7b801'); paint(cv, np.clip(m - cv2.warpAffine(m, np.float32([[1, 0, 0], [0, 1, 6]]), (W, H)), 0, 1), '#fff3b0')
    m2 = tm('BLOCKS', 'ArchivoBlack-Regular', (160, 760, 900, 300), 2.0)
    for k in range(50, 0, -1): paint(cv, cv2.warpAffine(m2, np.float32([[1, 0, k], [0, 1, k * .6]]), (W, H)), '#f35b04')
    paint(cv, m2, '#7678ed')
    T(cv, 'KIDS LEGO-STYLE BUILD DAY', 600, 1260, 44, '#3d348b', 'Montserrat-W900', 'mm', .05); T(cv, 'SUNDAY 2PM · TOY LIBRARY · BRICKS PROVIDED', 600, 1330, 28, '#3d348b', 'Montserrat-W600', 'mm', .1)
    save(cv, 't82-blocks')

def t83():  # 산책 지도: 점선 길 + 핀 + 이름
    cv = canvas('#f1ede2'); r = np.random.default_rng(3)
    for _ in range(18):
        x, y = r.uniform(0, W), r.uniform(200, 1400); paint(cv, rrect(int(x), int(y), int(x + r.uniform(80, 220)), int(y + r.uniform(60, 160)), 10), '#e2dccb')
    paint(cv, poly([(0, 900), (W, 760), (W, 840), (0, 980)]), '#bfe0e6')
    pts = [(160, 1320), (300, 1120), (520, 1180), (640, 940), (460, 720), (700, 520), (980, 600), (1040, 360)]
    path = np.zeros((H, W), np.float32)
    for (a, b), (c, d) in zip(pts, pts[1:]):
        n = int(math.hypot(c - a, d - b) / 26)
        for k in range(n): t = k / n; paint(cv, disc(a + (c - a) * t, b + (d - b) * t, 6), '#e63946')
    labs = ['출발 · 시장 입구', '붕어빵 노점', '오래된 책방', '돌다리', '벽화 골목', '작은 공원', '전망 계단', '도착 · 옥상 카페']
    for i, ((x, y), l) in enumerate(zip(pts, labs)):
        pin = poly([(x, y), (x - 26, y - 46), (x + 26, y - 46)]); paint(cv, pin + disc(x, y - 56, 28), '#1d3557'); T(cv, str(i + 1), x, y - 56, 28, '#f1ede2', 'Anton-Regular', 'mm')
        T(cv, l, x + 40, y - 56, 28, '#1d3557', 'GothicA1-Black', 'lm')
    m = tm('골목 산책 지도', 'BlackHanSans-Regular', (60, 50, 900, 140), 2.0); paint(cv, m, '#1d3557'); T(cv, '천천히 걸어서 약 1시간 · 2.4km', 60, 220, 30, '#e63946', 'GothicA1-Bold', 'la')
    paint(cv, ring(0, 1080, 1400, 70, 3), '#1d3557'); T(cv, 'N', 1080, 1340, 40, '#1d3557', 'Anton-Regular', 'mm'); paint(cv, poly([(1080, 1350), (1060, 1420), (1100, 1420)]), '#1d3557')
    save(cv, 't83-map')

def t84():  # 전광판: 점 글꼴 숫자, 팀 이름, 시간
    cv = canvas('#0b0b0b'); amber, green = '#ffb000', '#39ff14'
    paint(cv, rrect(80, 200, 1120, 1200, 30, 8), '#3a3a3a')
    T(cv, 'FUTSAL LEAGUE FINAL', 600, 120, 54, '#f2f2f2', 'Montserrat-W900', 'mm', .1)
    T(cv, 'HOME', 330, 300, 60, amber, 'PressStart2P-Regular', 'mm'); T(cv, 'AWAY', 870, 300, 60, amber, 'PressStart2P-Regular', 'mm')
    for x, n in ((330, '3'), (870, '2')):
        m = tm(n, 'VT323-Regular', (x - 220, 380, 440, 520), 1.0); paint(cv, cv2.GaussianBlur(m, (0, 0), 14) * .7, green); paint(cv, m, green)
    T(cv, ':', 600, 640, 200, green, 'VT323-Regular', 'mm')
    T(cv, "2ND HALF  38'", 600, 1000, 70, amber, 'VT323-Regular', 'mm'); T(cv, 'MANGWON FC  vs  RIVER UNITED', 600, 1110, 40, '#f2f2f2', 'VT323-Regular', 'mm')
    T(cv, 'FINAL · SAT 7PM · RIVERSIDE FUTSAL PARK', 600, 1320, 34, '#f2f2f2', 'Montserrat-W800', 'mm', .08); T(cv, 'FREE ENTRY · BRING YOUR CHEERS', 600, 1380, 28, amber, 'Montserrat-W600', 'mm', .1)
    cv[::5] *= .85; save(cv, 't84-scoreboard')

def bubble(cv, x, y, w, h, tail, text):
    b = rrect(x, y, x + w, y + h, 40) + poly([(tail[0], tail[1]), (x + w * .3, y + h - 5), (x + w * .5, y + h - 5)]); paint(cv, outline(b, 4), '#111111'); paint(cv, b, '#ffffff')
    para(cv, text, x + 30, y + 26, 30, '#111111', 'Jua-Regular', w - 60, 1.3)
def t85():  # 네 칸 만화: 칸 테두리 + 그림 + 말풍선
    cv = canvas('#fffbe6'); T(cv, '우리 동네 만화 교실', 600, 80, 56, '#111111', 'BlackHanSans-Regular', 'mm')
    panels = [(40, 150, 580, 780, 'i-roller3', 4, '벽에다 그려도 돼요?'), (620, 150, 1160, 780, 'i-popart', 1, '안 돼애애!'), (40, 820, 580, 1450, 'i-astronaut', 2, '그럼 종이에 그릴래요'), (620, 820, 1160, 1450, 'i-paintroller', 1, '이번 주 토요일, 같이 그려요!')]
    for x0, y0, x1, y1, tg, sd, txt in panels:
        paint(cv, rect(x0, y0, x1, y1), '#111111'); place(cv, cover(photo(tg, sd), x1 - x0 - 12, y1 - y0 - 12, .5, .3), x0 + 6, y0 + 6)
        bubble(cv, x0 + 30, y0 + 30, x1 - x0 - 140, 140, (x0 + 200, y0 + 220), txt)
    T(cv, '토요일 오후 2시, 어린이 도서관, 연필만 들고 오세요', 600, 1520, 30, '#111111', 'Jua-Regular', 'mm')
    save(cv, 't85-comic')

def t86():  # 3단 접지 펼친 면: 세 칸(표지·안내·연락처), 접는 선
    cv = canvas('#f4efe8'); pw = 400; ink, acc = '#3b2a20', '#c56a3a'
    place(cv, cover(photo('p-bakery', 1), pw, H, .5, .5), 2 * pw, 0); paint(cv, rect(2 * pw, 980, W, H), '#3b2a20')
    T(cv, 'OAK', 1000, 1080, 110, '#f4efe8', 'PlayfairDisplay-W900', 'mm'); T(cv, 'BAKEHOUSE', 1000, 1190, 40, acc, 'Montserrat-W800', 'mm', .2); T(cv, 'Bread baked before sunrise', 1000, 1260, 26, '#f4efe8', 'Lora-W400', 'mm')
    T(cv, 'Our Breads', 200, 100, 50, ink, 'PlayfairDisplay-W700', 'mm')
    for i, (n, p) in enumerate([('Country Sourdough', '6.5'), ('Butter Croissant', '3.8'), ('Rye & Seeds', '5.9'), ('Cinnamon Knot', '4.2'), ('Olive Fougasse', '5.5'), ('Milk Bread', '4.8')]):
        y = 200 + i * 150; T(cv, n, 40, y, 26, ink, 'Lora-W700', 'la'); T(cv, p, 370, y + 34, 26, acc, 'Lora-W700', 'ra'); T(cv, 'Baked daily from 6am', 50, y + 44, 22, '#7a6a5e', 'Lora-W400', 'la')
    T(cv, 'Visit Us', 600, 100, 50, ink, 'PlayfairDisplay-W700', 'mm')
    for i, (k, v) in enumerate([('Hours', 'Tue–Sun\n7am – 3pm'), ('Address', '21 Oak Lane\nOld Town'), ('Classes', 'Bread school\nSaturdays 10am'), ('Order', 'Whole loaves by\nthe day before')]):
        y = 200 + i * 260; T(cv, k.upper(), 450, y, 24, acc, 'Montserrat-W800', 'la', .2); T(cv, v.split('\n')[0], 450, y + 40, 32, ink, 'Lora-W700', 'la'); T(cv, v.split('\n')[1], 450, y + 84, 32, ink, 'Lora-W700', 'la')
    for x in (pw, 2 * pw): cv[:, x - 1:x + 1] *= .8
    save(cv, 't86-trifold')

def t87():  # 하루 일정표: 세로 선 위 시각·동그라미·설명
    cv = canvas('#f8f1ee'); ink, acc = '#4a3b3b', '#c9827a'
    T(cv, 'Our Day', 600, 140, 130, ink, 'GreatVibes-Regular', 'mm'); T(cv, 'HANA & JUN · 05.22.2027', 600, 260, 30, acc, 'Marcellus-Regular', 'mm', .3)
    cv[340:1460, 598:602] = hexc(acc)
    ev = [('11:30', 'Guests Arrive', 'tea in the garden'), ('12:00', 'Ceremony', 'under the old pine'), ('12:40', 'Photos', 'family & friends'), ('13:00', 'Lunch', 'long table feast'), ('15:00', 'Cake & Toasts', 'speeches welcome'), ('16:00', 'Farewell', 'see you soon')]
    for i, (t_, a, b) in enumerate(ev):
        y = 400 + i * 200; paint(cv, disc(600, y, 20), acc); paint(cv, disc(600, y, 10), '#f8f1ee')
        left = i % 2 == 0; T(cv, t_, 560 if left else 640, y, 50, ink, 'PlayfairDisplay-W700', 'rm' if left else 'lm')
        T(cv, a, 640 if left else 560, y - 18, 40, ink, 'Lora-W700', 'lm' if left else 'rm'); T(cv, b, 640 if left else 560, y + 26, 28, acc, 'Lora-W400', 'lm' if left else 'rm')
    save(cv, 't87-timeline')

def pix(cv, pattern, x, y, s, c):
    for r_, row in enumerate(pattern):
        for c_, ch in enumerate(row):
            if ch == '#': cv[y + r_ * s:y + (r_ + 1) * s, x + c_ * s:x + (c_ + 1) * s] = hexc(c)
def t88():  # 8비트: 점 글꼴, 점 그림 하트·구름, 게임 화면
    cv = canvas('#5c94fc'); HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']; CLOUD = ['...###....', '.#######..', '##########', '##########']
    pix(cv, CLOUD, 80, 160, 16, '#ffffff'); pix(cv, CLOUD, 780, 260, 20, '#ffffff'); pix(cv, CLOUD, 420, 80, 12, '#ffffff')
    for i in range(3): pix(cv, HEART, 820 + i * 100, 60, 12, '#e52521')
    paint(cv, rect(0, 1300, W, H), '#c84c0c')
    for x in range(0, W, 80):
        for y in range(1300, H, 80): cv[y:y + 4, x:x + 80] = hexc('#8c2c00'); cv[y:y + 80, x:x + 4] = hexc('#8c2c00')
    T(cv, 'GAME', 600, 520, 130, '#ffffff', 'PressStart2P-Regular', 'mm'); T(cv, 'NIGHT', 600, 700, 130, '#fbd000', 'PressStart2P-Regular', 'mm')
    T(cv, 'RETRO CONSOLES', 600, 880, 36, '#ffffff', 'PressStart2P-Regular', 'mm'); T(cv, 'FRI 7PM · YOUTH CENTER', 600, 950, 30, '#ffffff', 'PressStart2P-Regular', 'mm')
    T(cv, '> PRESS START', 600, 1130, 40, '#fbd000', 'PressStart2P-Regular', 'mm')
    for i, (x, y) in enumerate([(200, 1220), (950, 1220)]): pix(cv, ['..##..', '.####.', '######', '##..##'], x, y, 14, '#00a800')
    save(cv, 't88-8bit')

JOBS = {k: v for k, v in globals().items() if k.startswith('t') and k[1:].isdigit()}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
