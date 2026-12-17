"""100개 채우기 1묶음(T39~T48), GPU 없이. 디자인 사조·용도별로 구조가 다른 것만.
python3 scripts/lettering/b100a.py [t39 ... t48]"""
from kit import *

def t39():  # 스위스 격자: 얇은 격자선, 거대 숫자, 빨간 원, 왼쪽 맞춤 글 덩어리
    cv = canvas('#f2f0ea'); ink, red = '#111111', '#e5322d'
    for x in range(100, W, 200): cv[:, x:x + 1] = hexc('#d6d2c8')
    for y in range(100, H, 200): cv[y:y + 1, :] = hexc('#d6d2c8')
    paint(cv, disc(820, 560, 300), red)
    m = tm('27', 'Montserrat-W900', (90, 160, 900, 760), 1.2); paint(cv, m, ink)
    T(cv, 'TYPE', 100, 1000, 150, ink, 'Montserrat-W900', 'la'); T(cv, 'TALKS', 100, 1150, 150, ink, 'Montserrat-W900', 'la')
    for i, (a, b) in enumerate([('01', 'Grid & Rhythm'), ('02', 'The Neutral Letter'), ('03', 'Asymmetric Balance'), ('04', 'Print to Screen')]):
        T(cv, a, 700 + (i % 2) * 260, 1340 + (i // 2) * 90, 18, red, 'Montserrat-W800', 'la'); T(cv, b, 700 + (i % 2) * 260, 1366 + (i // 2) * 90, 20, ink, 'Montserrat-W600', 'la')
    T(cv, 'Lecture series on modern typography', 100, 1360, 22, ink, 'Montserrat-W600', 'la'); T(cv, 'Thursdays 19:00\nDesign Library 3F', 100, 1400, 22, ink, 'Montserrat-W400', 'la')
    cv[1300:1302, 100:1100] = hexc(ink); save(cv, 't39-swiss')

def t40():  # 바우하우스: 원·삼각·사분원·막대, 원색, 돌린 글자
    cv = canvas('#efe6d2')
    paint(cv, disc(380, 470, 300), '#d7262b'); paint(cv, poly([(640, 160), (1140, 160), (1140, 660)]), '#1f3e9e')
    paint(cv, poly([(120, 1500), (600, 760), (1080, 1500)]), '#f2c12e'); paint(cv, rect(120, 1510, 1080, 1540), '#111111')
    c = np.zeros((H, W), np.float32); cv2.ellipse(c, (1080, 1000), (300, 300), 0, 90, 180, 1, -1, cv2.LINE_AA); paint(cv, c, '#111111')
    paint(cv, rect(80, 120, 110, 1480), '#111111')
    m = tm('형태와', 'BlackHanSans-Regular', (160, 780, 640, 170), 2.0); paint(cv, m, '#111111')
    m = tm('기능', 'BlackHanSans-Regular', (160, 960, 420, 200), 2.0); paint(cv, m, '#111111')
    im = Image.new('L', (900, 80), 0); ImageDraw.Draw(im).text((0, 0), '바우하우스 디자인 100년 · 특별전', font=ImageFont.truetype(ff('GothicA1-Black'), 46), fill=255)
    a = np.asarray(im.rotate(90, expand=True)).astype(np.float32) / 255; mm = np.zeros((H, W), np.float32); mm[560:560 + a.shape[0], 1110:1110 + a.shape[1]] = a; paint(cv, mm, '#111111')
    T(cv, '2027. 4. 1 — 6. 30  ·  국립 디자인관', 160, 1200, 28, '#111111', 'GothicA1-Bold', 'la')
    grain(cv, 12); save(cv, 't40-bauhaus')

def t41():  # 브루탈리즘: 굵은 테두리 상자, 고정폭 글꼴, 파란 밑줄 글, 거대 글자
    cv = canvas('#ffffff'); k = '#000000'
    def box(x0, y0, x1, y1, w=6): paint(cv, rrect(x0, y0, x1, y1, 0, w), k)
    box(40, 40, 1160, 1560, 8); m = tm('INDEX', 'SpaceMono-Bold', (70, 70, 1060, 330), 1.6); paint(cv, m, k)
    box(40, 420, 1160, 480, 6); T(cv, 'OPEN_STUDIO/2027 — 14 ROOMS — 3 FLOORS — FREE', 60, 450, 26, k, 'SpaceMono-Bold', 'lm')
    rows = [('001', 'Ceramics Lab', 'B1'), ('002', 'Risograph Room', '1F'), ('003', 'Sound Booth', '1F'), ('004', 'Type Foundry', '2F'), ('005', 'Bookbinding', '2F'), ('006', 'Rooftop Kiln', 'RF')]
    for i, (a, b, c) in enumerate(rows):
        y = 500 + i * 110; box(40, y, 1160, y + 110, 4)
        T(cv, a, 70, y + 55, 34, k, 'SpaceMono-Regular', 'lm'); T(cv, b, 250, y + 55, 52, '#0000ee', 'SpaceMono-Bold', 'lm'); cv[y + 82:y + 86, 250:250 + int(len(b) * 31.5)] = hexc('#0000ee'); T(cv, c, 1120, y + 55, 40, k, 'SpaceMono-Bold', 'rm')
    paint(cv, rect(40, 1180, 1160, 1560), k); T(cv, 'SAT 05.15', 80, 1250, 90, '#ffffff', 'SpaceMono-Bold', 'la'); T(cv, '11:00-21:00 // SEONGSU WAREHOUSE // NO RSVP', 80, 1400, 28, '#ffffff', 'SpaceMono-Regular', 'la')
    paint(cv, rect(900, 1470, 1130, 1530), '#ffff00'); T(cv, '[ENTER]', 1015, 1500, 30, k, 'SpaceMono-Bold', 'mm')
    save(cv, 't41-brutal')

def t42():  # 리소 두 색 겹침: 분홍·파랑 곱하기, 살짝 어긋난 판, 거친 결
    cv = canvas('#f5f1e8'); P, B = '#ff48b0', '#0078bf'
    multiply(cv, disc(430, 470, 330), P); multiply(cv, disc(760, 600, 330), B)
    multiply(cv, halftone(780, 120, 1120, 420, 16, 3), B)
    m = tm('같이', 'BlackHanSans-Regular', (120, 980, 960, 260), 2.0); multiply(cv, m, P); multiply(cv, cv2.warpAffine(m, np.float32([[1, 0, 10], [0, 1, 7]]), (W, H)) * .0, B)
    m2 = tm('인쇄해요', 'BlackHanSans-Regular', (120, 1240, 960, 220), 2.0); multiply(cv, m2, B); multiply(cv, cv2.warpAffine(m2, np.float32([[1, 0, -9], [0, 1, 6]]), (W, H)), P)
    for i in range(12): multiply(cv, disc(150 + i * 80, 160, 18), P if i % 2 else B)
    T(cv, '리소 인쇄 동아리 · 매주 수요일 저녁 7시 · 을지로', 120, 1540, 26, '#333366', 'GothicA1-Bold', 'la')
    g = noise(1.2, 1, 9); cv *= (0.93 + 0.07 * g)[..., None]; save(cv, 't42-riso')

def t43():  # 반복 줄: 속 빈 글자와 찬 글자 번갈아, 양끝 잘림, 한 줄만 강조색
    cv = canvas('#0e0e0e'); words = ['MORE', 'MORE', 'MORE', 'MUSIC', 'LESS', 'LESS', 'NOISE']; h = 222
    for i, w in enumerate(words):
        m = tm(w, 'Anton-Regular', (-40, 10 + i * h, W + 80, h - 10), 6.0)
        if w in ('MUSIC',): paint(cv, m, '#ff3b1f')
        elif w == 'NOISE': paint(cv, m, '#f2f2f2')
        else: paint(cv, stroke(m, 5), '#f2f2f2')
    paint(cv, rrect(820, 690, 1150, 760, 35), '#f2f2f2'); T(cv, 'LISTENING BAR', 985, 725, 28, '#0e0e0e', 'Montserrat-W800', 'mm')
    save(cv, 't43-repeat')

def t44():  # 원 위의 글자: 동심원 띠 글자 + 가운데 큰 글자
    cv = canvas('#1b2a6b'); y = '#ffd84a'
    for r, txt, sz in [(520, '돌고 돌아 다시 만나요 · 회전목마 야간 개장 · ', 46), (420, '밤 9시까지 불이 켜져요 · 반짝반짝 · ', 40), (325, '함께 타요 · 함께 웃어요 · ', 36)]:
        paint(cv, ring(0, 600, 700, r + sz * .75, 2), y); paint(cv, circle_text(txt * 2, 600, 700, r, sz, 'BlackHanSans-Regular', spread=358), y)
    m = tm('빙글', 'BagelFatOne-Regular', (380, 560, 440, 280), 2.0); paint(cv, m, '#ff6b9a')
    T(cv, '어린이대공원 회전목마 · 7월 매주 금·토', 600, 1360, 34, y, 'GothicA1-Black', 'mm')
    T(cv, '입장 무료 · 탑승 2,000원', 600, 1420, 26, '#ffffff', 'GothicA1-Bold', 'mm')
    for i in range(16): a = i / 16 * 2 * math.pi; paint(cv, star4(600 + 600 * math.cos(a), 700 + 600 * math.sin(a), 12), y)
    save(cv, 't44-circle')

def t45():  # 거대 숫자 카운트다운: D-7, 망점 그림자, 작은 정보
    cv = canvas('#ff5a1f'); k = '#111111'
    m = tm('D-7', 'Anton-Regular', (40, 160, 1120, 1000), 1.6)
    sh = cv2.warpAffine(m, np.float32([[1, 0, 30], [0, 1, 30]]), (W, H)); paint(cv, sh * halftone(0, 0, W, H, 12, 3), k); paint(cv, m, '#fff4e6')
    T(cv, 'LAUNCH IN SEVEN DAYS', 60, 90, 40, k, 'Montserrat-W900', 'la', .05); T(cv, 'NEW SNEAKER DROP — 05.21 — 10AM KST', 60, 1260, 36, k, 'Montserrat-W800', 'la')
    for i, d in enumerate(['FRI', 'SAT', 'SUN', 'MON', 'TUE', 'WED', 'THU']):
        x = 60 + i * 160; paint(cv, rrect(x, 1340, x + 140, 1480, 12, 0 if i else 0), k if i == 6 else '#fff4e6'); T(cv, d, x + 70, 1385, 26, '#fff4e6' if i == 6 else k, 'Montserrat-W800', 'mm'); T(cv, str(15 + i), x + 70, 1440, 40, '#fff4e6' if i == 6 else k, 'Anton-Regular', 'mm')
    save(cv, 't45-countdown')

def t46():  # 티켓: 떼는 부분, 점선 구멍, 바코드, 좌석 정보
    cv = canvas('#101820'); y0, y1 = 260, 1340; tx = 880
    tk = rrect(120, y0, 1080, y1, 30)
    for yy in range(y0 + 30, y1, 46): tk *= 1 - disc(tx, yy, 9)
    tk *= 1 - disc(tx, y0, 40) * 1; tk *= 1 - disc(tx, y1, 40)
    shadow(cv, tk, (0, 20), 25, .6); paint(cv, tk, '#f3e3c2'); paint(cv, tk * rect(120, y0, tx, y0 + 260), '#e6463a')
    m = tm('야간', 'BlackHanSans-Regular', (170, y0 + 30, 600, 200), 1.6); paint(cv, m, '#f3e3c2')
    m = tm('영화제', 'BlackHanSans-Regular', (170, y0 + 300, 680, 300), 1.6); paint(cv, m, '#101820')
    for i, (a, b) in enumerate([('날짜', '2027.08.14 토'), ('시간', '밤 9시 30분'), ('장소', '한강 잔디 마당'), ('좌석', 'C열 12번')]):
        T(cv, a, 180 + (i % 2) * 340, y0 + 680 + (i // 2) * 130, 24, '#8a6f4a', 'GothicA1-Bold', 'la'); T(cv, b, 180 + (i % 2) * 340, y0 + 716 + (i // 2) * 130, 40, '#101820', 'GothicA1-Black', 'la')
    im = Image.new('L', (900, 120), 0); ImageDraw.Draw(im).text((0, 0), 'ADMIT ONE · 입장권', font=ImageFont.truetype(ff('GothicA1-Black'), 60), fill=255)
    a = np.asarray(im.rotate(90, expand=True)).astype(np.float32) / 255; mm = np.zeros((H, W), np.float32); mm[y0 + 120:y0 + 120 + a.shape[0], tx + 50:tx + 50 + a.shape[1]] = a; paint(cv, mm, '#e6463a')
    barcode(cv, 200, y1 - 120, 600, 70, '#101820', 4); T(cv, '한강 야간 영화제 2027 · 무료 입장 · 돗자리 지참', 600, 1450, 28, '#f3e3c2', 'GothicA1-Bold', 'mm')
    save(cv, 't46-ticket')

def t47():  # 가격표: 줄에 매단 큰 꼬리표, 구멍, 거대 할인 숫자
    cv = canvas('#e9e3d6'); c = '#1d4d3a'
    tag = poly([(300, 380), (900, 380), (1000, 520), (1000, 1420), (200, 1420), (200, 520)])
    shadow(cv, tag, (14, 22), 20, .35); paint(cv, tag, c); paint(cv, disc(600, 500, 46), '#e9e3d6')
    s = np.zeros((H, W), np.float32); cv2.line(s, (600, 0), (600, 470), 1, 5, cv2.LINE_AA); cv2.line(s, (600, 470), (560, 520), 1, 5, cv2.LINE_AA); paint(cv, s, '#8a6a3a')
    T(cv, 'VINTAGE', 600, 640, 80, '#f0e6cf', 'PlayfairDisplay-W900', 'mm'); T(cv, 'CLOTHING SALE', 600, 730, 36, '#f0e6cf', 'Montserrat-W800', 'mm', .2)
    m = tm('50%', 'Anton-Regular', (260, 790, 680, 380), 1.6); paint(cv, m, '#f2c94c'); T(cv, 'OFF EVERYTHING', 600, 1230, 44, '#f0e6cf', 'Montserrat-W900', 'mm', .1)
    cv[1290:1292, 300:900] = hexc('#f0e6cf'); T(cv, 'SAT & SUN · MANGWON MARKET', 600, 1340, 26, '#f0e6cf', 'Montserrat-W600', 'mm', .1)
    save(cv, 't47-pricetag')

def t48():  # 잡지 표지: 제호, 인물 사진, 왼쪽 표지 문구, 바코드
    cv = canvas('#dddddd'); place(cv, cover(photo('p-portrait-street', 1), W, H, .5, .15), 0, 0)
    g = np.zeros((H, W), np.float32); g[:] = np.linspace(.0, .55, H)[:, None] ** 2; paint(cv, g, '#000000')
    m = tm('오늘', 'NotoSerifKR-W900', (40, 30, 1120, 320), 2.0); paint(cv, m, '#ffffff')
    T(cv, 'VOL.27  ·  2027 봄호  ·  12,000원', 60, 370, 24, '#ffffff', 'GothicA1-Bold', 'la')
    for i, (a, b) in enumerate([('특집', '스무 살의 도시'), ('인터뷰', '밤을 걷는 사람들'), ('여행', '바다 끝 작은 마을'), ('책', '봄에 읽는 열 권')]):
        y = 900 + i * 120; T(cv, a, 60, y, 24, '#ffd84a', 'GothicA1-Black', 'la'); T(cv, b, 60, y + 34, 44, '#ffffff', 'NotoSerifKR-W900', 'la')
    paint(cv, rect(960, 1400, 1150, 1540), '#ffffff'); barcode(cv, 975, 1415, 160, 90, '#000000', 2)
    save(cv, 't48-magazine')

JOBS = {k: v for k, v in globals().items() if k.startswith('t') and k[1:].isdigit()}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
